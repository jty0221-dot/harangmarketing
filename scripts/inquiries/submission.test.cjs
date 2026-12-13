/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');

// No environment file or real DB/network module is loaded by this suite.
function fixture(options = {}) {
  const saved = [], notifications = [], conversions = [], deferred = [], logs = [], requests = [];
  const context = vm.createContext({
    console: { error: (...args) => logs.push(args) },
    process: { env: options.env || {} },
    URLSearchParams, AbortSignal, Date,
    fetch: async (...args) => {
      requests.push(args);
      if (options.fetch) return options.fetch(...args);
      throw new Error('External network disabled in regression suite');
    },
  });
  const cache = new Map();
  function load(file) {
    file = path.resolve(root, file);
    if (cache.has(file)) return cache.get(file);
    const source = fs.readFileSync(file, 'utf8');
    const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
    const loadedModule = { exports: {} };
    const localRequire = (id) => {
      if (id === 'next/server') return { NextResponse: { json: (body, init) => Response.json(body, init) }, after: (callback) => deferred.push(callback) };
      if (id.endsWith('/inquiries')) return { saveInquiry: async (input) => {
        if (options.saveError) throw new Error('fixture secret must not be logged');
        saved.push(input);
        return options.invalidId ? NaN : 101;
      }};
      if (id.endsWith('/kakao-notify')) return {
        inquiryAdminLink: (id) => `https://fixture.invalid/admin/inquiries?id=${id}`,
        sendKakaoNotify: async (...args) => { notifications.push(args); if (options.notifyError) throw new Error('fixture notification error'); return { ok: true }; },
      };
      if (id.endsWith('/openai-capi')) return {
        safeEventId: (id) => id || 'fixture-event',
        sendOpenAIConversion: async (input) => { conversions.push(input); if (options.conversionError) throw new Error('fixture conversion error'); },
      };
      if (id.startsWith('.')) return load(path.resolve(path.dirname(file), id + '.ts'));
      if (id === 'node:crypto') return require(id);
      throw new Error(`Unexpected dependency: ${id}`);
    };
    vm.runInContext(`(function(require,module,exports){${output}\n})`, context, { filename: file })(localRequire, loadedModule, loadedModule.exports);
    cache.set(file, loadedModule.exports);
    return loadedModule.exports;
  }
  const req = (body, ip = 'fixture-ip', malformed = false) => ({
    headers: new Headers({ 'x-forwarded-for': ip }),
    cookies: { get: () => undefined },
    json: async () => { if (malformed) throw new SyntaxError('bad JSON'); return body; },
  });
  return { load, req, saved, notifications, conversions, deferred, logs, requests };
}
const input = { name: '검증 업체', phone: '010-1234-5678', message: '스토어 https://smartstore.naver.com/fixture 내용을 검토해 주세요.' };

test('contact rejects malformed and non-object bodies before any persistence', async () => {
  for (const body of [null, [], 'text', 42]) {
    const f = fixture();
    const { POST } = f.load('app/api/contact/route.ts');
    const res = await POST(f.req(body));
    assert.equal(res.status, 400);
    assert.equal(f.saved.length, 0);
    assert.equal(f.deferred.length, 0);
  }
  const f = fixture();
  const res = await f.load('app/api/contact/route.ts').POST(f.req(null, 'fixture', true));
  assert.equal(res.status, 400);
});

test('contact rejects blank, invalid and overlong fields without silently truncating supplied links', async () => {
  for (const invalid of [
    { name: '   ' }, { phone: 'call-me' }, { phone: '1234' }, { name: {} },
    { goals: [42] }, { goals: { length: 1 } }, { message: 'x'.repeat(2001) },
  ]) {
    const f = fixture();
    const res = await f.load('app/api/contact/route.ts').POST(f.req({ ...input, ...invalid }));
    assert.equal(res.status, 400);
    assert.equal(f.saved.length, 0);
    assert.equal(f.notifications.length, 0);
  }
});

test('a DB failure is 503 and never a saved lead or notification', async () => {
  const f = fixture({ saveError: true });
  const res = await f.load('app/api/contact/route.ts').POST(f.req(input));
  assert.equal(res.status, 503);
  assert.equal((await res.json()).saved, false);
  assert.equal(f.deferred.length, 0);
  assert.equal(f.conversions.length, 0);
  assert.doesNotMatch(JSON.stringify(f.logs), /fixture secret/);
});

test('invalid storage receipt cannot become success', async () => {
  const f = fixture({ invalidId: true });
  const res = await f.load('app/api/contact/route.ts').POST(f.req(input));
  assert.equal(res.status, 503);
  assert.equal(f.deferred.length, 0);
});

test('valid persistence preserves supplied URLs and string/array goals before returning saved:true', async () => {
  for (const goals of ['온라인 매출', ['온라인 매출', '상세페이지']]) {
    const f = fixture();
    const res = await f.load('app/api/contact/route.ts').POST(f.req({ ...input, goals }));
    assert.equal(res.status, 200);
    assert.equal((await res.json()).saved, true);
    assert.equal(f.saved[0].message, input.message);
    assert.equal(f.saved[0].goals, Array.isArray(goals) ? goals.join(', ') : goals);
    assert.equal(f.notifications.length, 0, 'response must not wait for an external notification');
    await f.deferred[0]();
    assert.equal(f.notifications.length, 1);
    assert.equal(f.conversions.length, 1);
    assert.match(f.notifications[0][0], /smartstore\.naver\.com\/fixture/);
  }
});

test('all notification failures stay separate from a saved inquiry and webhook has timeout', async () => {
  const f = fixture({ notifyError: true, conversionError: true, env: { CONTACT_WEBHOOK_URL: 'https://fixture.invalid/webhook' } });
  const res = await f.load('app/api/contact/route.ts').POST(f.req(input));
  assert.equal((await res.json()).saved, true);
  await assert.doesNotReject(() => f.deferred[0]());
  assert.equal(f.requests.length, 1);
  assert.ok(f.requests[0][1].signal instanceof AbortSignal);
  assert.equal(f.logs.length, 3);
});

test('bot trap does not persist, notify or count a lead', async () => {
  const f = fixture();
  const res = await f.load('app/api/contact/route.ts').POST(f.req({ ...input, website: 'bot' }));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).saved, false);
  assert.equal(f.saved.length, 0);
  assert.equal(f.deferred.length, 0);
});

test('contact rate limit returns retry interval', async () => {
  const f = fixture();
  const { POST } = f.load('app/api/contact/route.ts');
  for (let i = 0; i < 5; i++) assert.equal((await POST(f.req(null))).status, 400);
  const res = await POST(f.req(input));
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('retry-after'), '60');
  assert.equal(f.saved.length, 0);
});

test('client only confirms the server storage receipt, not HTTP 200 alone', async () => {
  const f = fixture();
  const { submitInquiry } = f.load('app/lib/inquiry-submission.ts');
  for (const payload of [{ ok: true }, { ok: true, saved: false }, { ok: false }, null]) {
    const result = await submitInquiry(input, async () => Response.json(payload));
    assert.equal(result.ok, false);
  }
  assert.equal((await submitInquiry(input, async () => Response.json({ ok: true, saved: true }))).ok, true);
  assert.equal((await submitInquiry(input, async () => Response.json({ ok: true, saved: true }, { status: 503 }))).ok, false);
  assert.equal((await submitInquiry(input, async () => new Response('not JSON'))).ok, false);
  assert.equal((await submitInquiry(input, async () => { throw new Error('offline'); })).ok, false);
  let requested = false;
  assert.equal((await submitInquiry({ ...input, phone: 'bad' }, async () => { requested = true; })).ok, false);
  assert.equal(requested, false);
});

test('instant diagnosis rejects malformed input without contacting external services', async () => {
  for (const body of [null, [], 42, { name: {}, region: '부천' }, { name: '  ', region: '부천' }, { name: 'x'.repeat(41), region: '부천' }]) {
    const f = fixture();
    const res = await f.load('app/api/free-check/instant/route.ts').POST(f.req(body));
    assert.equal(res.status, 400);
    assert.equal(f.requests.length, 0);
  }
});

test('instant diagnosis represents unavailable providers honestly', async () => {
  const f = fixture();
  const res = await f.load('app/api/free-check/instant/route.ts').POST(f.req({ name: '검증 업체', region: '부천' }));
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.place.status, 'unavailable');
  assert.equal(body.keywords.status, 'skipped');
  assert.equal(body.blog.status, 'unavailable');
  assert.equal(f.requests.length, 0);
});

test('contact prefill preserves service, region, plan and industry from incoming CTA links', () => {
  const f = fixture();
  const { inquiryPrefill } = f.load('app/lib/inquiry-prefill.ts');
  const photo = inquiryPrefill(new URLSearchParams({ industry: '사진촬영', region: '부산', plan: '기본형' }));
  assert.equal(photo.industryId, 'other');
  assert.match(photo.message, /사진촬영/);
  assert.match(photo.message, /지역: 부산/);
  assert.match(photo.message, /선택한 상품: 기본형/);
  const restaurant = inquiryPrefill(new URLSearchParams('industry=음식점&service=place&checklist=3'));
  assert.equal(restaurant.industryId, 'food');
  assert.equal(restaurant.count, 3);
  assert.match(restaurant.message, /관심 서비스: 플레이스 마케팅/);
  assert.equal(inquiryPrefill(new URLSearchParams('checklist=-10')).count, 0);
  assert.equal(inquiryPrefill(new URLSearchParams('checklist=Infinity')).count, 0);
});

test('long campaign metadata cannot block a legitimate inquiry', async () => {
  const f = fixture();
  const res = await f.load('app/api/contact/route.ts').POST(f.req({ ...input, source: 'campaign'.repeat(40) }));
  assert.equal(res.status, 200);
  assert.equal(f.saved[0].source.length, 120);
  assert.equal(f.saved[0].message, input.message);
});
