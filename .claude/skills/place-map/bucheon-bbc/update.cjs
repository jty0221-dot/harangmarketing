/* eslint-disable @typescript-eslint/no-require-imports */
// 새 지도 코드를 받아 설치하고, 화면 검사를 통과하면 공개 사이트에 올린다. 작업 폴더에서: node update.cjs <커밋 번호> [업체 자료]
// 하나라도 받지 못하면 아무것도 바꾸지 않는다. 올리기와 공개 확인은 deploy.cjs 가 맡는다. --build 를 붙이면 만들기까지만 한다.
// 업체 자료(대표 이미지 주소 등)는 공개 저장소에 둘 수 없어 명령 뒤에 묶어 싣는다. 묶기: node update.cjs --pack 파일.json. data24.json 의 같은 칸에 더하고, 전 것은 옆에 남긴다.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { spawn } = require('child_process'), here = f => path.join(__dirname, f), [id, ...more] = process.argv.slice(2), only = more.includes('--build'), pack = more.find(a => a !== '--build')
if (id === '--pack') { console.log(zlib.deflateSync(JSON.stringify(JSON.parse(fs.readFileSync(pack, 'utf8'))), { level: 9 }).toString('base64url')); process.exit() }
const FROM = (process.env.BBC_FROM || 'https://raw.githubusercontent.com/jty0221-dot/harangmarketing/') + id + '/.claude/skills/place-map/bucheon-bbc/'
const LIST = ['build.py', 'deploy.cjs', 'test.cjs', ...['app24.js', 'app24.css', 'sky24.js', 'map24.json', 'copy.js', 'shop.css', 'shop.js', 'card.html', 'cards.cjs', 'browser.cjs', 'check.cjs', 'cover.cjs', 'cover.jpg', 'photo.cjs', 'spots.cjs', 'qr.cjs', 'qr.html', 'qr.css', 'qr.js', 'poster.cjs', 'poster.html'].map(f => 'src24/' + f)]
const note = s => { try { fs.appendFileSync(here('지도올리기_결과.txt'), s) } catch {} }, say = s => { console.log(s); note(s + '\n') }
const no = m => { say('\n[아직 공개되지 않았습니다] ' + m + '\n공개 사이트는 그대로입니다. 이 화면을 Claude 에게 보여 주세요.'); process.exit(1) }
const load = async f => {
  for (let i = 0; ; i++) try {
    const r = await fetch(FROM + f, { signal: AbortSignal.timeout(60000) }), b = Buffer.from(await r.arrayBuffer())
    if (!r.ok || !b.length) throw Error(r.ok ? '빈 파일' : '응답 ' + r.status)
    return b
  } catch (e) { if (i > 2) throw Error(f + ' (' + e.message + ')'); await new Promise(r => setTimeout(r, 1500)) }
}
// 화면에 보여 주면서 기록에도 남긴다
const build = () => new Promise(done => {
  const c = spawn((process.platform === 'win32' ? 'python' : 'python3') + ' -X utf8 build.py', { shell: true, cwd: __dirname, stdio: ['ignore', 'pipe', 'pipe'] })
  for (const o of ['stdout', 'stderr']) c[o].setEncoding('utf8').on('data', s => { process[o].write(s); note(s) })
  c.on('error', () => done(1)).on('close', done)
})
// 글자가 하나라도 빠지거나 바뀌면 풀리지 않는다
const open = () => { try { return pack ? JSON.parse(zlib.inflateSync(Buffer.from(pack, 'base64url'))) : {} } catch { no('명령 뒤쪽 글자가 잘렸습니다. 명령 한 줄을 처음부터 끝까지 다시 복사해 붙여 주세요.') } }
const merge = add => {
  const f = here('data24.json'), old = fs.readFileSync(f, 'utf8'), d = JSON.parse(old), was = JSON.stringify(d), map = v => v && typeof v === 'object' && !Array.isArray(v)
  for (const [k, v] of Object.entries(add)) d[k] = map(v) && (map(d[k]) || !d[k]) ? { ...d[k], ...v } : v
  if (JSON.stringify(d) === was) return
  fs.writeFileSync(here('data24_' + new Date(Date.now() + 324e5).toISOString().slice(5, 19).replace(/\D/g, '') + '.json'), old)
  fs.writeFileSync(f + '.new', JSON.stringify(d, null, 1)); fs.renameSync(f + '.new', f)
  const was0 = JSON.parse(old).closed || [], out = (d.closed || []).filter(n => !was0.includes(n)), back = was0.filter(n => !(d.closed || []).includes(n))
  if (out.length) say('지도에서 뺄 업체: ' + out.join(' / '))
  if (back.length) say('지도에 다시 넣을 업체: ' + back.join(' / '))
  if (add.photos) say('대표 이미지를 바꿀 업체: ' + Object.keys(add.photos).join(', '))
}
;(async () => {
  note('\n===== 새 지도 받기 ' + new Date(Date.now() + 324e5).toISOString().slice(0, 19).replace('T', ' ') + ' ' + id + ' =====\n')
  if (!/^[0-9a-f]{40}$/.test(id || '')) no('받을 버전 번호가 없습니다.')
  if (!fs.existsSync(here('data24.json'))) no('업체 자료(data24.json)가 없는 폴더입니다.')
  const add = open()
  say('새 3D 지도를 받아 만들고, 검사를 통과하면 공개 사이트에 올립니다. 5분쯤 걸립니다.\n그만두려면 이 창을 닫으세요.\n\n[1/3] 새 지도 코드 받는 중')
  const got = await Promise.all(LIST.map(load)).catch(e => no('지도 코드를 받지 못했습니다. 인터넷을 확인해 주세요. ' + e.message))
  fs.mkdirSync(here('src24'), { recursive: true }); LIST.forEach((f, i) => fs.writeFileSync(here(f), got[i])); merge(add)
  say('[2/3] 지도를 만들고 화면을 검사하는 중')
  if (await build()) no('지도를 만들다 멈췄습니다.')
  if (only) return say('\n[만들기 끝] 아직 올리지 않았습니다.')
  say('[3/3] 공개 사이트에 올리기\n')
  spawn('node deploy.cjs', { shell: true, cwd: __dirname, stdio: 'inherit' }).on('exit', c => process.exit(c ?? 1))
})().catch(e => no('예상하지 못한 오류: ' + e.message))
