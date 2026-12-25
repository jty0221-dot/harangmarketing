/* eslint-disable @typescript-eslint/no-require-imports */
// 가게에 붙일 QR 안내판(A4, 1860x2631)과 휴대폰에 까는 앱 그림을 만든다. qr24/todo.json 을 읽어 qr24/ 에 저장한다.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'qr24'), { open, save } = require('./browser.cjs'), { svg } = require('./qr.cjs')
const { mark, posters, icons } = JSON.parse(fs.readFileSync(path.join(dir, 'todo.json'), 'utf8')), html = fs.readFileSync(path.join(__dirname, 'poster.html'), 'utf8')
const type = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' }, uri = f => 'data:' + type[path.extname(f)] + ';base64,' + fs.readFileSync(path.join(dir, 'use', f)).toString('base64')
// 앱 그림: 지도처럼 색 건물이 서 있고 금색 핀이 꽂힌 모양. 휴대폰이 모서리를 둥글게 깎는 것은 바탕을 끝까지 채우고 그림을 가운데로 모은다
const icon = (scale, round) => {
  const at = (x, y, z) => [256 + (x - y) * 26, 372 + (x + y) * 14 - z * 26].map(n => n.toFixed(1)).join(' '), face = (c, ...p) => '<path fill="' + c + '" d="M' + p.map(q => at(...q)).join('L') + 'z"/>'
  const box = (x, y, w, d, h, [t, l, r]) => face(t, [x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]) + face(l, [x, y + d, h], [x + w, y + d, h], [x + w, y + d, 0], [x, y + d, 0]) + face(r, [x + w, y, h], [x + w, y + d, h], [x + w, y + d, 0], [x + w, y, 0])
  const red = ['#ff5570', '#f3d3cf', '#d8aeb0'], tan = ['#ffa564', '#f4e2d2', '#d9bfae'], blue = ['#3a8bff', '#d2e3fb', '#a9c4ea'], pur = ['#9674ff', '#ddd6fb', '#bcb0ea']
  const town = face('#a3d98c', [-5, -5, 0], [5, -5, 0], [5, 5, 0], [-5, 5, 0]) + face('#fffaf0', [-5, -.7, 0], [5, -.7, 0], [5, .7, 0], [-5, .7, 0]) + face('#fffaf0', [-.7, -5, 0], [.7, -5, 0], [.7, 5, 0], [-.7, 5, 0])
    + box(-4.3, -4.3, 2.9, 2.9, 4.6, tan) + box(1.4, -4.3, 2.9, 2.9, 2.9, blue) + box(-4.3, 1.4, 2.9, 2.9, 2.4, red) + box(1.4, 1.4, 2.9, 2.9, 1.5, pur)
  const pin = '<ellipse cx="256" cy="374" rx="30" ry="14" fill="#0a231d" opacity=".35"/><path d="M256 372c-20-54-88-86-88-156a88 88 0 0 1 176 0c0 70-68 102-88 156z" fill="#ffc915" stroke="#123d38" stroke-width="12" stroke-linejoin="round"/><circle cx="256" cy="216" r="35" fill="#123d38"/>'
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="' + round + '" fill="#123d38"/><g transform="translate(256 256) scale(' + scale + ') translate(-256 -316)">' + town + pin + '</g></svg>'
}
;(async () => {
  const b = await open(), t0 = Date.now(), font = process.env.BBC_FONT && fs.readFileSync(process.env.BBC_FONT).toString('base64'); let next = 0
  try {
    const p = await b.newPage()
    for (const [f, size, scale, round] of icons) { await p.setViewportSize({ width: size, height: size }); await p.setContent('<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>' + icon(scale, round)); save(path.join(dir, f), await p.screenshot({ type: 'png', omitBackground: true })) }
    await Promise.all(Array.from({ length: Math.min(3, posters.length) }, async () => {
      const p = await b.newPage({ viewport: { width: 1240, height: 1754 }, deviceScaleFactor: 1.5 }); await p.setContent(html)
      if (font) { await p.addStyleTag({ content: '@font-face{font-family:Pretendard;font-weight:100 900;src:url(data:font/woff2;base64,' + font + ')}' }); await p.evaluate(() => document.fonts.load('700 20px Pretendard', '가')) }
      for (let j; j = posters[next++];) {
        const fits = await p.evaluate(async ([j, code, pic, mark]) => {
          const q = s => document.querySelector(s), [a, i] = [q('.pic img'), q('.brand img')]; q('h1').innerHTML = j.quiet ? '위치 <b>안내</b>' : '부천 <b>사장님 지도</b>'; q('.sub').textContent = j.quiet ? '지도에서 위치와 길찾기를 볼 수 있습니다' : '우리 동네 가게를 3D 지도로 찾아보세요'
          q('.scan p').textContent = '휴대폰 카메라로 비춰 주세요'; q('#qr').innerHTML = code; q('.do').innerHTML = ''; for (const t of j.can) { const x = document.createElement('span'); x.textContent = t; q('.do').append(x) }
          q('.pic').classList.toggle('fit', j.fit); a.src = pic; i.src = mark; await Promise.all([a.decode(), i.decode()]); q('.kind').textContent = j.kind; q('.at').innerText = j.at.join('\n'); q('.src').textContent = j.map ? '지도 © OpenStreetMap contributors, Overture Maps' : ''
          const h = q('h2'); h.textContent = j.name; for (let z = 72; z >= 38; z -= 2) { h.style.fontSize = z + 'px'; if (h.scrollWidth <= h.clientWidth && h.offsetHeight <= z * 1.16 * 2 + 2 && q('.who').scrollHeight <= 426) return true }
        }, [j, svg(j.url), uri(j.pic), uri(mark)])
        if (!fits) throw Error('이름이 너무 깁니다: ' + j.name)
        save(path.join(dir, j.file), await p.screenshot({ type: 'jpeg', quality: 84 }))
      }
    }))
    console.log('QR 안내판 ' + posters.length + '장' + (icons.length ? ', 앱 그림 ' + icons.length + '장' : ''), ((Date.now() - t0) / 1000).toFixed(1) + '초')
  } finally { await b.close() }
})().catch(e => { console.log('[그림 오류]', e.message.slice(0, 500)); process.exitCode = 1 })
