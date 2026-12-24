/* 업체별 공유 카드(1200x630)를 만든다. build_site.py --site 로 만든 컬러판(city) 폴더에서 돌린다.
     node make_cards.js <지도폴더> [업체id ...] [--npm <폴더>]
   <지도폴더>/s/<업체id>.jpg 가 생긴다. 그다음 build_site.py 를 한 번 더 돌리면 업체별 페이지가 만들어진다.
   config 의 업체에 "card": false 가 있으면 건너뛴다. 회원 혜택은 손님이 오해할 수 있어 카드에 넣지 않는다.
   --npm : cdn.jsdelivr.net 이 막힌 곳에서 npm pack 으로 받아 푼 <폴더>/<패키지>/package 를 대신 물려 준다 (three, pretendard) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), n = args.indexOf('--npm'), npm = n < 0 ? '' : args.splice(n, 2)[1];
const [dir, ...only] = args, TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8'));
const list = cfg.places.filter(p => p.card !== false && (!only.length || only.includes(p.id)));
const CSS = `body{overflow:hidden}aside,.tools{display:none!important}#main{display:block!important}#map{position:fixed!important;left:400px;top:0;width:400px!important;height:420px!important}
#cd{position:fixed;inset:0 400px 0 0;background:#fff;color:#171719;padding:34px 30px 30px 36px;display:flex;flex-direction:column}
#cd i{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;color:#fff}#cd i svg{width:26px;height:26px}
#cd small{font-size:20px;font-weight:600;color:#5a5c63;margin-top:20px}#cd b{font-size:46px;line-height:1.22;letter-spacing:-.03em;font-weight:800;margin-top:2px}#cd b.l{font-size:33px}
#cd p{font-size:22px;line-height:1.5;margin-top:14px;color:#37383c}#cd span{margin-top:auto;font-size:18px;font-weight:700;color:#0066ff}
#no{position:fixed;inset:0 0 0 400px;display:grid;place-items:center;color:#fff}#no svg{width:150px;height:150px;stroke-width:1.5}`;
const file = (r, f) => fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: TYPE[path.extname(f)], headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404 });
(async () => {
  fs.mkdirSync(path.join(dir, 's'), { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const p of list) {
    const c = await b.newContext({ viewport: { width: 800, height: 420 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce', colorScheme: 'light' }), page = await c.newPage();
    page.on('pageerror', e => { console.error(p.id, e.message); process.exitCode = 1; });
    await c.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname === 'cards.test') {
        const f = u.pathname === '/' ? 'index.html' : u.pathname.split('/').pop();
        // 남의 업체 간판이 카드에 들어가지 않게 이 업체만 남긴다
        return f === 'config.json' ? r.fulfill({ json: { ...cfg, places: [{ ...p, perk: '' }] } }) : file(r, path.join(dir, f));
      }
      const m = npm && u.hostname === 'cdn.jsdelivr.net' && u.pathname.match(/^\/npm\/([^@]+)@[^/]+\/(.+)$/);
      return m ? file(r, path.join(npm, m[1], 'package', m[2].replace(/\.min\.css$/, '.css'))) : r.continue();
    });
    await page.goto('http://cards.test/#' + p.id);
    if (p.lon) await page.waitForSelector('#map.is3d', { timeout: 60000 });
    await page.waitForSelector('.card h2');
    await page.addStyleTag({ content: CSS });
    await page.evaluate(p => {
      document.querySelector('#back').click();
      const color = { eat: '#e4482e', play: '#8b35d6', beauty: '#d6336c', life: '#0066ff' }[p.group];
      document.body.insertAdjacentHTML('beforeend', `<div id="cd"><i style="background:${color}">${icon(p.icon)}</i><small>${esc([p.area, p.cat].filter(Boolean).join(' · '))}</small><b class="${p.name.length > 9 || /\S{9}/.test(p.name) ? 'l' : ''}">${esc(p.name)}</b><p>${esc(p.line)}</p><span>부천 컬러 3D 지도</span></div>${p.lon ? '' : `<div id="no" style="background:${color}">${icon(p.icon)}</div>`}`);
    }, p);
    await page.waitForTimeout(300);
    if (p.lon) await page.evaluate(id => document.querySelector(`[data-id="${id}"]`).click(), p.id);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(p.lon ? 1500 : 200);
    const over = await page.evaluate(() => { const c = document.querySelector('#cd'); return c.scrollHeight > c.clientHeight || c.querySelector('span').offsetTop < c.querySelector('p').offsetTop + c.querySelector('p').offsetHeight + 8; });
    if (over) { console.error(p.id, p.name, '글이 카드를 넘칩니다'); process.exitCode = 1; }
    await page.screenshot({ path: path.join(dir, 's', p.id + '.jpg'), type: 'jpeg', quality: 84 });
    await c.close();
  }
  await b.close();
  console.log(list.length + '장');
})();
