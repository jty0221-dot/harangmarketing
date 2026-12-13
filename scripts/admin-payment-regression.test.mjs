import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const nextServer = require('next/server');
let passed = 0;

function load(relative, mocks, globals = {}) {
  const code = ts.transpileModule(fs.readFileSync(new URL(relative, import.meta.url), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(code, {
    exports, Buffer, File, URL, process: { env: { GITHUB_TOKEN: 'synthetic-test-token' } },
    require(name) {
      if (name === 'next/server') return nextServer;
      assert.ok(name in mocks, `Unexpected dependency: ${name}`);
      return mocks[name];
    },
    ...globals,
  });
  return exports;
}

const completePath = '../app/api/sns/charge/complete/route.ts';
async function complete(options = {}) {
  const calls = { charge: 0, payment: 0, approve: 0 };
  const pending = { id: 17, memberId: 7, amount: 10000, status: 'pending' };
  const chargeSequence = options.charges ?? [pending];
  const endpoint = load(completePath, {
    '../../../../lib/member-auth': {
      MEMBER_COOKIE_NAME: 'test-member', verifyMemberToken: () => options.memberId === undefined ? 7 : options.memberId,
    },
    '../../../../lib/portone': {
      portoneConfigured: () => options.configured !== false,
      chargeIdFromPaymentId: value => /^harang-charge-\d+$/.test(value) ? Number(value.split('-').at(-1)) : null,
      getPayment: async () => {
        calls.payment++;
        if (options.paymentError) throw new Error('synthetic network failure');
        return options.payment ?? { status: 'PAID', amount: { total: 10000 } };
      },
    },
    '../../../../lib/charges': {
      getChargeById: async () => chargeSequence[Math.min(calls.charge++, chargeSequence.length - 1)],
      approveChargeByPayment: async (...args) => {
        calls.approve++;
        assert.deepEqual(args, [17, 'harang-charge-17', 10000]);
        return 'approval' in options ? options.approval : { memberId: 7, amount: 10000, balanceAfter: 12000 };
      },
    },
  });
  const response = await endpoint.POST({
    cookies: { get: () => ({ value: 'synthetic' }) },
    json: async () => 'body' in options ? options.body : { paymentId: 'harang-charge-17' },
  });
  return { response, body: await response.json(), calls };
}

for (const options of [
  { memberId: null, expected: 401 },
  { configured: false, expected: 503 },
  { body: null, expected: 400 },
  { body: { paymentId: 'invalid' }, expected: 400 },
  { charges: [null], expected: 404 },
  { charges: [{ id: 17, memberId: 99, status: 'pending' }], expected: 404 },
  { charges: [{ id: 17, memberId: 7, status: 'failed' }], expected: 409 },
]) {
  const result = await complete(options);
  assert.equal(result.response.status, options.expected);
  assert.equal(result.body.ok, false);
  assert.equal(result.calls.payment, 0, 'Rejected requests must not contact payment provider');
  assert.equal(result.calls.approve, 0, 'Rejected requests must not mutate balances');
  passed++;
}
{
  const result = await complete();
  assert.equal(result.response.status, 200);
  assert.equal(result.body.balanceAfter, 12000);
  assert.equal(result.calls.approve, 1);
  passed++;
}
{
  const result = await complete({ charges: [{ id: 17, memberId: 7, status: 'paid' }] });
  assert.equal(result.body.status, 'paid');
  assert.equal(result.calls.payment, 0);
  assert.equal(result.calls.approve, 0, 'Paid charges must not be approved twice');
  passed++;
}
for (const latest of ['paid', 'failed', 'pending', null]) {
  const result = await complete({
    charges: [{ id: 17, memberId: 7, status: 'pending' }, latest && { id: 17, memberId: 7, status: latest }],
    approval: null,
  });
  assert.equal(result.body.ok, latest === 'paid', 'Only confirmed paid state counts as success');
  assert.equal(result.response.status, latest === 'paid' ? 200 : 409);
  passed++;
}
{
  const result = await complete({ approval: 'mismatch' });
  assert.equal(result.body.ok, false);
  passed++;
}
for (const status of ['FAILED', 'CANCELLED', 'PARTIAL_CANCELLED', 'READY']) {
  const result = await complete({ payment: { status, amount: { total: 10000 } } });
  assert.equal(result.body.ok, status === 'READY');
  assert.equal(result.calls.approve, 0);
  passed++;
}
{
  const result = await complete({ paymentError: true });
  assert.equal(result.response.status, 500);
  assert.equal(result.body.ok, false);
  assert.equal(result.calls.approve, 0);
  passed++;
}

// Real content helper with fake network: admin posts and image upload must share the production repo.
const calls = [];
const content = load('../app/lib/github-content.ts', {}, {
  fetch: async (url, options) => {
    calls.push({ url, options });
    return new Response(JSON.stringify({ content: Buffer.from('[]').toString('base64'), sha: 'test-sha' }));
  },
});
assert.equal(content.CONTENT_REPOSITORY, 'jty0221-dot/harangmarketing');
await content.fetchPostsFromGitHub();
await content.commitPostsToGitHub([], 'test-sha', 'synthetic-test');
assert.equal(calls[0].url, 'https://api.github.com/repos/jty0221-dot/harangmarketing/contents/content/blog-posts.json?ref=main');
assert.equal(calls[1].url, 'https://api.github.com/repos/jty0221-dot/harangmarketing/contents/content/blog-posts.json');
assert.equal(calls[1].options.method, 'PUT');
assert.equal(JSON.parse(calls[1].options.body).branch, 'main');
passed++;
{
  const uploadCalls = [];
  const upload = load('../app/api/admin/upload/route.ts', {
    'next/headers': { cookies: async () => ({ get: () => ({ value: 'synthetic' }) }) },
    '../../../lib/admin-auth': { ADMIN_COOKIE_NAME: 'test-admin', verifySessionToken: () => true },
    '../../../lib/github-content': content,
  }, {
    fetch: async (url, options) => { uploadCalls.push({ url, options }); return new Response('{}'); },
  });
  const response = await upload.POST({ formData: async () => ({ get: () => new File(['test'], 'test.png', { type: 'image/png' }) }) });
  assert.equal(response.status, 200);
  assert.equal(uploadCalls.length, 1);
  assert.ok(uploadCalls[0].url.startsWith('https://api.github.com/repos/jty0221-dot/harangmarketing/contents/public/images/blog/'));
  assert.equal(JSON.parse(uploadCalls[0].options.body).branch, 'main');
  passed++;
}

// Malformed editor requests must return a useful 400 before touching GitHub.
for (const body of [null, [], { title: 7, body: 'text', published: true }, { title: 'title', body: {}, published: true }, { title: 'title', body: 'text', published: 'yes' }]) {
  const post = load('../app/api/admin/posts/route.ts', {
    'next/headers': { cookies: async () => ({ get: () => ({ value: 'synthetic' }) }) },
    '../../../lib/admin-auth': { ADMIN_COOKIE_NAME: 'test-admin', verifySessionToken: () => true },
    '../../../lib/github-content': {
      fetchPostsFromGitHub: () => assert.fail('Invalid input must not read GitHub'),
      commitPostsToGitHub: () => assert.fail('Invalid input must not write GitHub'),
    },
  });
  const response = await post.POST({ json: async () => body });
  assert.equal(response.status, 400);
  passed++;
}

// Run each protected handler unauthenticated. Database, external sends and wallet mutations are forbidden in this harness.
const protectedRoutes = [
  ['admin/posts', ['GET', 'POST']], ['admin/upload', ['POST']],
  ['admin/sns', ['GET', 'POST']], ['admin/sns/members', ['GET', 'POST']],
  ['admin/sns/orders', ['GET', 'POST']], ['admin/sns/charges', ['GET', 'POST']],
  ['admin/notify-test', ['GET', 'POST']], ['admin/kakao', ['GET', 'DELETE']],
  ['admin/inquiries', ['GET', 'POST']], ['admin/reports', ['GET', 'POST', 'DELETE']],
  ['admin/inquiries/feed', ['GET']], ['sns/me', ['GET']], ['sns/orders', ['GET']],
  ['sns/charge', ['GET']], ['sns/charge/complete', ['POST']],
];
for (const [route, methods] of protectedRoutes) {
  const relative = `../app/api/${route}/route.ts`;
  const source = fs.readFileSync(new URL(relative, import.meta.url), 'utf8');
  const mocks = {};
  for (const [, dependency] of source.matchAll(/from\s+["']([^"']+)["']/g)) {
    if (dependency === 'next/server') continue;
    if (dependency === 'next/headers') mocks[dependency] = { cookies: async () => ({ get: () => undefined }) };
    else if (dependency.endsWith('/admin-auth')) mocks[dependency] = { ADMIN_COOKIE_NAME: 'test-admin', verifySessionToken: () => false };
    else if (dependency.endsWith('/member-auth')) mocks[dependency] = { MEMBER_COOKIE_NAME: 'test-member', verifyMemberToken: () => null };
    else mocks[dependency] = new Proxy({}, { get: (_, name) => () => assert.fail(`Unauthenticated ${route} called ${String(name)}`) });
  }
  const endpoint = load(relative, mocks, { fetch: () => assert.fail('Unauthenticated external request') });
  for (const method of methods) {
    const response = await endpoint[method]({
      cookies: { get: () => undefined }, headers: new Headers(),
      nextUrl: new URL(`https://example.test/api/${route}`),
      json: async () => assert.fail('Read authentication before mutation input'),
    });
    assert.equal(response.status, 401, `${method} ${route}`);
    passed++;
  }
}

// Exercise the actual editor submit handler with hooks stubbed; drafts survive network and JSON failures.
for (const mode of ['network-error', 'invalid-json', 'server-error', 'success']) {
  const draft = { slug: '', title: 'Synthetic draft', excerpt: '', body: '<p>Draft content</p>', published: false };
  const state = [[], true, draft, false, '', ''];
  let hookIndex = 0;
  let requests = 0;
  const jsx = (type, props) => ({ type, props });
  const page = load('../app/admin/page.tsx', {
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'fragment' },
    react: {
      useState: () => { const index = hookIndex++; return [state[index], value => { state[index] = value; }]; },
      useEffect: () => {},
    },
    'next/navigation': { useRouter: () => ({ push: () => {} }) },
    'lucide-react': {}, './RichTextEditor': {}, './AdminNav': {},
  }, {
    fetch: async () => {
      requests++;
      if (mode === 'network-error') throw new Error('synthetic offline');
      if (mode === 'invalid-json') return new Response('not-json');
      if (mode === 'server-error') return new Response(JSON.stringify({ ok: false, error: 'Synthetic save failure' }), { status: 500 });
      return new Response(JSON.stringify(requests === 1 ? { ok: true } : { ok: true, posts: [] }));
    },
  });
  function findForm(node) {
    if (!node || typeof node !== 'object') return null;
    if (Array.isArray(node)) return node.map(findForm).find(Boolean);
    return node.type === 'form' ? node : findForm(node.props?.children);
  }
  const form = findForm(page.default());
  assert.ok(form);
  await form.props.onSubmit({ preventDefault() {} });
  assert.equal(state[3], false, 'Save button must recover after completion or failure');
  if (mode === 'success') {
    assert.equal(state[2].body, '');
    assert.equal(requests, 2);
  } else {
    assert.equal(state[2], draft, 'Failed submission must preserve the draft');
    assert.ok(state[4], 'Show an actionable failure message');
  }
  passed++;
}

console.log(`Admin content and payment regressions passed: ${passed} (mock network and DB only)`);
