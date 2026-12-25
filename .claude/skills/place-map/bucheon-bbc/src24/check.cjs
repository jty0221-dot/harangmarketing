/* eslint-disable @typescript-eslint/no-require-imports */
// 만든 폴더를 실제 브라우저로 열어 본다. 하나라도 틀리면 종료 코드 1 (build.py 가 올릴 파일을 바꾸지 않는다)
const fs = require('fs'), path = require('path'), http = require('http'), { open } = require('./browser.cjs')
const dir = path.resolve(process.argv[2]), type = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }
const server = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), hit = f.startsWith(dir) && fs.existsSync(f); r.writeHead(hit ? 200 : 404, { 'content-type': type[path.extname(f)] || 'text/plain' }); r.end(hit ? fs.readFileSync(f) : '') })
const bad = [], ok = (c, ...t) => { if (!c) bad.push(t.join(' ')) }
server.listen(0, '127.0.0.1', async () => {
  const B = 'http://127.0.0.1:' + server.address().port + '/', b = await open()
  const page = async w => { const c = await b.newContext({ viewport: { width: w, height: 850 }, reducedMotion: 'reduce' }), p = await c.newPage(); await c.route(u => !u.href.startsWith(B), r => r.abort()); p.on('pageerror', e => bad.push('화면 오류 ' + e.message)); p.on('response', r => { if (r.status() > 399) bad.push(r.status() + ' ' + r.url()) }); return p }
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
    })()])
  await b.close(); server.close()
  console.log(bad.length ? '화면 검사 실패 ' + bad.length + '건\n  ' + bad.slice(0, 12).join('\n  ') : '화면 검사 통과: 업체 ' + total + '곳, 동네 ' + D.dong.length + '곳, 휴대폰과 PC 폭'); process.exit(bad.length ? 1 : 0)
})
process.on('unhandledRejection', e => { console.log('화면 검사를 끝내지 못했습니다:', e.message, bad.slice(0, 3)); process.exit(1) })
