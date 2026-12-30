/* eslint-disable @typescript-eslint/no-require-imports */
// 업체가 어디 있는지 보여 주는 3D 그림을 찍는다. spots24/todo.json 과 spots24/site(지도 화면)를 읽어 spots24/<이름>.webp 로 저장한다.
// 업체 페이지에 넣을 것(4:3)과 카톡 미리보기에 넣을 것(2:1) 두 장씩. 1km 안에 역이 있으면 역까지 한 화면에 담는다. 3D 를 못 쓰는 컴퓨터면 만들지 않고 그렇다고 적는다.
const fs = require('fs'), path = require('path'), http = require('http'), { open, listen, save } = require('./browser.cjs'), dir = path.join(__dirname, '..', 'spots24'), site = path.join(dir, 'site')
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8' }, jobs = JSON.parse(fs.readFileSync(path.join(dir, 'todo.json'), 'utf8'))
const css = (process.env.BBC_FONT ? '@font-face{font-family:Pretendard;font-weight:100 900;src:url(data:font/woff2;base64,' + fs.readFileSync(process.env.BBC_FONT).toString('base64') + ')}' : '')
  + '#chart{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;z-index:99;aspect-ratio:auto!important;border:0!important;border-radius:0!important}[data-ui24]{display:none!important}'
const server = http.createServer((q, r) => {
  const f = path.join(site, decodeURIComponent(q.url.split('?')[0]))
  if (!type[path.extname(f)] || !fs.existsSync(f)) { r.writeHead(404); return r.end() }
  const b = fs.readFileSync(f); r.writeHead(200, { 'content-type': type[path.extname(f)] }); r.end(f.endsWith('map.html') ? b.toString('utf8').replace('</head>', () => '<style>' + css + '</style></head>') : b)
})
// 크기마다 화면을 하나씩 열어 동시에 찍는다. pad 는 위, 오른쪽, 아래, 왼쪽에 비워 둘 자리(간판과 역 이름이 잘리지 않게)
const SIZE = { page: { w: 390, h: 292, dpr: 3, pad: [68, 46, 24, 46] }, card: { w: 300, h: 150, dpr: 2, pad: [52, 40, 40, 40] } }
async function shoot(b, at, kind) {
  const z = SIZE[kind], c = await b.newContext({ viewport: { width: z.w, height: z.h }, deviceScaleFactor: z.dpr, reducedMotion: 'reduce' }), p = await c.newPage(), ink = await c.newPage(); let n = 0, fail; const broken = new Promise((_, no) => { fail = no }); broken.catch(() => {}); p.on('pageerror', e => fail(Error('지도 화면 오류: ' + e.message)))
  await c.addInitScript(() => { try { localStorage.setItem('bbc-map', 'sky') } catch {} }); await c.route(u => !u.href.startsWith(at), r => r.abort()); await p.goto(at + 'map.html')
  await Promise.race([broken, p.waitForFunction(() => typeof sky !== 'undefined' && sky && sky.state.W > 0 && sky.state.triangles > 5e4 && !sky.state.busy, null, { timeout: 60000 })]); await p.evaluate(() => document.fonts.ready)
  for (const j of jobs) {
    if (!j[kind]) continue
    const seen = await p.evaluate(async ([name, pad]) => {
      const me = spot(name), near = stops.map(s => [gap(me, s.slice(1)), xy(s.slice(1))]).sort((a, b) => a[0] - b[0])[0], r = data.find(r => r[0] === name)
      sky.show({ pins: [{ id: name, kind: r[1], no: '' }], lands: [], frame: null, lit: '', ring: null, me: null, at: name, with: near[0] <= 1000 ? [near[1]] : [], pad }, 0); sky.snap()
      await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))); const s = sky.state, e = document.querySelector('.sign24')?.getBoundingClientRect()
      return s.signs.length === 1 && s.signs[0].full && e.left >= 0 && e.top >= 0 && e.right <= innerWidth && e.bottom <= innerHeight
    }, [j.name, z.pad])
    if (!seen) throw Error('간판이 화면에 들어오지 않음: ' + j.name)
    const png = (await p.screenshot({ type: 'png' })).toString('base64'), out = await ink.evaluate(async src => {
      const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.naturalWidth, height: i.naturalHeight }), g = c.getContext('2d'); g.drawImage(i, 0, 0)
      const d = g.getImageData(0, 0, c.width, c.height).data, set = new Set(); for (let k = 0; k < d.length; k += 4 * 997) set.add((d[k] >> 4) + ',' + (d[k + 1] >> 4) + ',' + (d[k + 2] >> 4))
      return set.size < 24 ? '' : c.toDataURL('image/webp', .8)   // 색이 몇 가지 안 되면 3D 가 그려지지 않은 것이다
    }, png)
    if (!out.startsWith('data:image/webp')) throw Error('그림이 비어 있음: ' + j.name)
    save(path.join(dir, j[kind]), Buffer.from(out.split(',')[1], 'base64')); n++
  }
  await c.close(); return n
}
;(async () => {
  const at = await listen(server), t0 = Date.now(); let b
  try { b = await open(true); const n = await Promise.all(Object.keys(SIZE).map(k => shoot(b, at, k))); console.log('3D 위치 그림 ' + (n[0] + n[1]) + '장', ((Date.now() - t0) / 1000).toFixed(1) + '초') }
  finally { await b?.close(); server.close() }
})().catch(e => { console.log('[확인] 3D 위치 그림을 만들지 못해 평면 그림을 씁니다: ' + e.message.split('\n')[0].slice(0, 200)); process.exitCode = 3 })
