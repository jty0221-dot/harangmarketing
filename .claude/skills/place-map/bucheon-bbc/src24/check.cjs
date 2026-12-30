/* eslint-disable @typescript-eslint/no-require-imports */
// 만든 폴더를 실제 브라우저로 열어 본다. 하나라도 틀리면 종료 코드 1 (build.py 가 올릴 파일을 바꾸지 않는다)
const fs = require('fs'), path = require('path'), http = require('http'), { open, listen } = require('./browser.cjs')
const dir = path.resolve(process.argv[2]), type = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json' }
const server = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), hit = f.startsWith(dir) && fs.existsSync(f); r.writeHead(hit ? 200 : 404, { 'content-type': type[path.extname(f)] || 'text/plain' }); r.end(hit ? fs.readFileSync(f) : '') })
const bad = [], ok = (c, ...t) => { if (!c) bad.push(t.join(' ')) }
listen(server).then(async B => {
  const b = await open()
  // how: 평면(flat)이나 3D(sky) 가운데 어느 지도로 열지
  const page = async (w, how = 'flat', B0 = b) => { const c = await B0.newContext({ viewport: { width: w, height: 850 }, reducedMotion: 'reduce' }), p = await c.newPage(); await c.addInitScript(h => localStorage.setItem('bbc-map', h), how); await c.route(u => !u.href.startsWith(B), r => r.abort()); p.on('pageerror', e => bad.push('화면 오류 ' + e.message)); p.on('response', r => { if (r.status() > 399) bad.push(r.status() + ' ' + r.url()) }); return p }
  const go = async (p, u) => { await p.goto(B + u); await p.waitForLoadState('load') }
  const look = p => p.evaluate(() => ({ n: document.querySelectorAll('#list h3 a').length, first: document.querySelector('#list h3 a')?.textContent, pins: document.querySelectorAll('.pin24').length, wide: document.documentElement.scrollWidth > innerWidth }))
  const [m, s, d] = await Promise.all([page(390), page(390), page(1280)])
  await go(m, 'map.html'); const D = await m.evaluate(() => ({ data, geo: map24.geo, keys: keys24, slug: slug24, dong: Object.keys(gu96) })), total = D.data.length
  await Promise.all([
    (async () => {
      for (const p of [m, d]) {
        await go(p, 'map.html'); let v = await look(p); ok(v.n === total && !v.wide, '전체 목록', v.n)
        for (const x of D.dong) { await p.click('#bydong [data-dong="' + x + '"]'); v = await look(p); const l = D.data.filter(r => r[3] === x); ok(v.n === l.length && v.pins === l.filter(r => D.geo[r[0]]).length && !v.wide, '동네', x, v.n, v.pins) }
      }
      for (const r of D.data) { await go(m, 'map.html?shop=' + encodeURIComponent(r[0])); ok((await look(m)).first === r[0], '예전 공유 주소', r[0]) }
      for (const [g, x] of Object.entries(D.slug)) { await go(m, 's/' + x + '.html'); await m.waitForSelector('#list h3 a'); ok((await m.textContent('#count')).startsWith(g + ' '), '동네·업종 주소', g) }
      await go(m, '?m=member'); await m.waitForSelector('#list h3 a'); ok((await look(m)).n === total, '모임 홈의 지도 주소')
      await go(d, '?m=support'); ok(await d.evaluate(() => [...document.images].filter(i => i.src.includes('/grant/')).length > 0), '지원사업 화면')
    })(),
    (async () => {
      for (const r of D.data) {
        await go(s, 's/' + D.keys[r[0]] + '.html')
        const e = await s.evaluate(async () => { const i = new Image(); i.src = new URL(document.querySelector('[property="og:image"]').content).pathname; for (const x of [i, ...document.images]) { x.loading = 'eager'; await x.decode() } return [document.querySelector('h1').textContent, i.naturalWidth / i.naturalHeight > 1.5, document.documentElement.scrollWidth <= innerWidth].join() }).catch(e => e.message)
        ok(e === r[0] + ',true,true', '업체 페이지', r[0], e)
      }
      // 가게용 QR 안내판이 업체마다 있는지, 앱으로 깔 때 쓰는 그림이 있는지
      await go(s, 'qr.html'); const q = await s.evaluate(async () => { const miss = []; for (const [, n, f] of all) { const i = new Image(); i.src = '/' + f; await i.decode().catch(() => miss.push(n)) } return [all.length, document.documentElement.scrollWidth <= innerWidth, miss.join('/')] }); ok(q[0] === total && q[1] && !q[2], 'QR 안내판', ...q)
      const app = await (await fetch(B + 'app24.webmanifest')).json(); for (const i of app.icons) ok((await fetch(B + i.src.slice(1))).ok, '앱 그림', i.src)
    })()])
  // 3D: 켜지는지, 동네마다 간판이 모두 서는지. 그림 기능이 없는 컴퓨터에서는 건너뛰고 그렇다고 적는다 (방문자 화면은 평면 지도로 나온다)
  let sky3 = '3D 는 이 컴퓨터의 검사용 브라우저로 확인하지 못했습니다(방문자 화면과는 상관없음)'
  for (const f of ['sky24.js', 'three.module.min.js', 'base.json', 'buildings.json']) { const r = await fetch(B + 'd3/' + f), t = await r.text(); let good = r.ok && t.length > 9000; if (good && f.endsWith('json')) try { JSON.parse(t) } catch { good = false } ok(good, '3D 파일', f) }
  const b3 = await open(true).catch(() => null)
  if (b3) {
    const p = await page(1280, 'sky', b3), off = bad.length; await go(p, 'map.html')
    if (await p.waitForFunction(() => in3d() && sky.state.triangles > 5e4 && !sky.state.busy, null, { timeout: 40000 }).then(() => true, () => false)) {
      const one = await p.evaluate(() => sky.state), pins = D.data.filter(r => D.geo[r[0]]).length
      ok(one.near && one.signs.length >= Math.min(6, pins) && one.signs.every(a => a.id), '3D 첫 화면 간판', one.near, one.signs.length)
      for (const x of ['', ...D.dong]) {
        await p.evaluate(x => { area = x; at = lead = ''; render(); if (!x) sky.home(0) }, x); await p.waitForTimeout(60); await p.waitForFunction(() => !sky.state.busy, null, { timeout: 15000 }).catch(() => {})
        const l = await p.evaluate(() => sky.state.signs.map(a => a.id || a.land)), want = x ? D.data.filter(r => r[3] === x && D.geo[r[0]]).map(r => r[0]) : D.dong.filter(d => D.data.some(r => r[3] === d)); ok(l.length === want.length && want.every(n => l.includes(n)), '3D 간판', x || '전체', l.length + '/' + want.length)
      }
      if (bad.length === off) sky3 = '3D 확인'
    }
    await b3.close()
  }
  await b.close(); server.close()
  console.log(bad.length ? '화면 검사 실패 ' + bad.length + '건\n  ' + bad.slice(0, 12).join('\n  ') : '화면 검사 통과: 업체 ' + total + '곳, 동네 ' + D.dong.length + '곳, 휴대폰과 PC 폭, ' + sky3); process.exit(bad.length ? 1 : 0)
})
process.on('unhandledRejection', e => { console.log('화면 검사를 끝내지 못했습니다:', e.message, bad.slice(0, 3)); process.exit(1) })
