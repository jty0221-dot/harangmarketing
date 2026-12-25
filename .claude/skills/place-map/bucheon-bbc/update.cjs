/* eslint-disable @typescript-eslint/no-require-imports */
// 새 지도 코드를 받아 설치하고, 화면 검사를 통과하면 공개 사이트에 올린다. 작업 폴더에서: node update.cjs <커밋 번호>
// 하나라도 받지 못하면 아무것도 바꾸지 않는다. 올리기와 공개 확인은 deploy.cjs 가 맡는다. --build 를 붙이면 만들기까지만 한다.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), here = f => path.join(__dirname, f), [id, how] = process.argv.slice(2)
const FROM = (process.env.BBC_FROM || 'https://raw.githubusercontent.com/jty0221-dot/harangmarketing/') + id + '/.claude/skills/place-map/bucheon-bbc/'
const LIST = ['build.py', 'deploy.cjs', 'test.cjs', ...['app24.js', 'app24.css', 'sky24.js', 'map24.json', 'copy.js', 'shop.css', 'shop.js', 'card.html', 'cards.cjs', 'browser.cjs', 'check.cjs', 'cover.cjs', 'cover.jpg'].map(f => 'src24/' + f)]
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
;(async () => {
  note('\n===== 새 지도 받기 ' + new Date(Date.now() + 324e5).toISOString().slice(0, 19).replace('T', ' ') + ' ' + id + ' =====\n')
  if (!/^[0-9a-f]{40}$/.test(id || '')) no('받을 버전 번호가 없습니다.')
  if (!fs.existsSync(here('data24.json'))) no('업체 자료(data24.json)가 없는 폴더입니다.')
  say('새 3D 지도를 받아 만들고, 검사를 통과하면 공개 사이트에 올립니다. 5분쯤 걸립니다.\n그만두려면 이 창을 닫으세요.\n\n[1/3] 새 지도 코드 받는 중')
  const got = await Promise.all(LIST.map(load)).catch(e => no('지도 코드를 받지 못했습니다. 인터넷을 확인해 주세요. ' + e.message))
  fs.mkdirSync(here('src24'), { recursive: true }); LIST.forEach((f, i) => fs.writeFileSync(here(f), got[i]))
  say('[2/3] 지도를 만들고 화면을 검사하는 중')
  if (await build()) no('지도를 만들다 멈췄습니다.')
  if (how === '--build') return say('\n[만들기 끝] 아직 올리지 않았습니다.')
  say('[3/3] 공개 사이트에 올리기\n')
  spawn('node deploy.cjs', { shell: true, cwd: __dirname, stdio: 'inherit' }).on('exit', c => process.exit(c ?? 1))
})().catch(e => no('예상하지 못한 오류: ' + e.message))
