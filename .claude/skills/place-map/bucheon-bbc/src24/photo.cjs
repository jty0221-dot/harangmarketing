/* eslint-disable @typescript-eslint/no-require-imports */
// 업체 대표 이미지(640x640) 만들기. photos24/todo.json 을 읽는다.
// photo 사진을 보기 좋은 자리로 자른다   logo 로고를 바탕색 위에 얹는다   sign 사진이 없는 업체의 이름을 적은 간판 그림을 그린다
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'photos24'), { open } = require('./browser.cjs')
const todo = JSON.parse(fs.readFileSync(path.join(dir, 'todo.json'), 'utf8')), uri = (b, type) => 'data:' + type + ';base64,' + b.toString('base64')
const type = b => b[0] === 0xff ? 'image/jpeg' : b[0] === 0x89 ? 'image/png' : b[0] === 0x47 ? 'image/gif' : 'image/webp'
// 그림과 이름은 위에서 80 부터 480 사이에 둔다(전체 640). 업체 페이지는 위아래를 80 씩 자르고, 목록은 480 아래 오른쪽에 딱지를 붙인다
const SIGN = `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box;margin:0}body{width:640px;height:640px;overflow:hidden;background:var(--c);color:#fff;font-family:"Pretendard","Malgun Gothic",sans-serif;text-align:center;word-break:keep-all}
i{position:absolute;inset:0 0 auto;display:grid;grid-template-columns:repeat(11,1fr);opacity:.2}b{height:62px;border-radius:0 0 30px 30px}b:nth-child(odd){background:#fff}
img{position:absolute;left:213px;top:106px;width:214px;height:214px;object-fit:cover;border-radius:50%;box-shadow:0 0 0 10px #fff}
div{position:absolute;left:46px;right:46px;top:338px;height:150px;display:grid;grid-template-columns:100%;align-content:center}h1{font-weight:800;line-height:1.12;letter-spacing:-.06em}</style><i>${'<b></b>'.repeat(11)}</i><img alt=""><div><h1></h1></div>`
;(async () => {
  const b = await open(), t0 = Date.now(); let n = 0
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 640 } }), font = process.env.BBC_FONT && fs.readFileSync(process.env.BBC_FONT)
    for (const j of todo) try {
      let from = j.from && fs.readFileSync(path.join(dir, j.from))
      if (j.how === 'sign') {
        await p.setContent(SIGN)
        if (font) { await p.addStyleTag({ content: '@font-face{font-family:Pretendard;font-weight:100 900;src:url(' + uri(font, 'font/woff2') + ')}' }); await p.evaluate(() => document.fonts.load('800 90px Pretendard', '가')) }
        const fits = await p.evaluate(async ([name, color, icon]) => {
          const h = document.querySelector('h1'), i = document.querySelector('img'), box = document.querySelector('div')
          document.body.style.setProperty('--c', color); h.textContent = name; i.src = icon; await i.decode()
          // 한 줄이면 크게, 길면 두 줄로 줄여 넣는다
          for (let z = 132; z >= 40; z -= 4) { h.style.fontSize = z + 'px'; if (h.scrollWidth <= h.clientWidth && h.offsetHeight <= z * 1.12 * (z > 84 ? 1 : 2) + 2 && box.scrollHeight <= box.clientHeight) return true }
        }, [j.name, j.color, 'data:image/svg+xml;base64,' + Buffer.from(j.icon).toString('base64')])
        if (!fits) throw Error('이름이 너무 깁니다')
        from = await p.screenshot({ type: 'png' })
      }
      const out = await p.evaluate(async ([src, j]) => {
        const i = new Image(); i.src = src; await i.decode()
        const w = i.naturalWidth, h = i.naturalHeight, c = Object.assign(document.createElement('canvas'), { width: 640, height: 640 }), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'
        if (Math.max(w, h) < (j.how === 'logo' ? 120 : 300)) throw Error('그림이 너무 작습니다 ' + w + 'x' + h)
        // 큰 사진은 절반씩 줄여서 깨끗하게 만든다
        const paint = (x, y, sw, sh, dx, dy, dw, dh) => { let s = i, sx = x, sy = y; while (sw > dw * 2) { const t = Object.assign(document.createElement('canvas'), { width: Math.round(sw / 2), height: Math.round(sh / 2) }), q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(s, sx, sy, sw, sh, 0, 0, t.width, t.height); s = t; sx = sy = 0; sw = t.width; sh = t.height } g.drawImage(s, sx, sy, sw, sh, dx, dy, dw, dh) }
        if (j.how === 'logo') {
          const room = 640 * (1 - 2 * (j.pad ?? 16) / 100), k = Math.min(room / w, room / h), dw = w * k, dh = h * k, x = 320 - dw / 2 + 6.4 * (j.dx || 0), y = 320 - dh / 2
          if (j.color === '#blend') {
            // 바탕이 있는 그림: 바탕색을 번지게 깔고, 위아래 끝을 흐려 이음매가 보이지 않게 한다
            const t = Object.assign(document.createElement('canvas'), { width: 6, height: 6 }), q = t.getContext('2d'), s = Math.min(w, h); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, w, h, 0, 0, 6, 6); g.drawImage(t, .5, .5, 5, 5, 0, 0, 640, 640)
            const l = Object.assign(document.createElement('canvas'), { width: 640, height: 640 }), o = l.getContext('2d'), m = o.createLinearGradient(0, y, 0, y + dh); o.imageSmoothingQuality = 'high'; o.drawImage(i, x, y, dw, dh)
            for (const [a, b] of [[0, 0], [.16, 1], [.84, 1], [1, 0]]) m.addColorStop(a, 'rgba(0,0,0,' + b + ')')
            o.globalCompositeOperation = 'destination-in'; o.fillStyle = m; o.fillRect(0, 0, 640, 640); g.drawImage(l, 0, 0)
          } else { g.fillStyle = j.color || '#fff'; g.fillRect(0, 0, 640, 640); paint(0, 0, w, h, x, y, dw, dh) }
        } else { const s = Math.min(w, h) / (j.zoom || 1); paint((w - s) * (j.x ?? 50) / 100, (h - s) * (j.y ?? 50) / 100, s, s, 0, 0, 640, 640) }
        return c.toDataURL('image/webp', j.how === 'photo' ? .84 : .92)
      }, [uri(from, type(from)), j])
      if (!out.startsWith('data:image/webp')) throw Error('webp 를 만들지 못하는 브라우저입니다')
      const f = path.join(dir, j.to); fs.writeFileSync(f + '.tmp', Buffer.from(out.split(',')[1], 'base64')); fs.renameSync(f + '.tmp', f); n++
    } catch (e) { console.log('  그림을 만들지 못함: ' + j.name + ' (' + e.message.split('\n')[0].replace(/^page\.\w+: (Error: )?/, '').slice(0, 120) + ')') }
    if (todo.length) console.log('대표 이미지 ' + n + '장', ((Date.now() - t0) / 1000).toFixed(1) + '초')
  } finally { await b.close() }
})().catch(e => { console.log('[그림 오류]', e.message.slice(0, 500)); process.exitCode = 1 })
