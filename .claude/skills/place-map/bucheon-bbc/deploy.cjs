/* eslint-disable @typescript-eslint/no-require-imports */
// 부천 사장님 지도 올리기. 더블클릭하면 끝까지 알아서 간다.
// 'CLI 가 성공이라고 했다'가 아니라 공개 주소에서 받은 파일이 새 파일과 같을 때만 '공개 완료'라고 적는다.
// 그 사이 다른 작업이 공개됐으면 지우지 않고, 그 내용을 이어받아 지도를 다시 만든 뒤에 올린다.
// node deploy.cjs --check : 올리지는 않고 바로 올릴 수 있는지만 확인한다.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto')
const here = f => path.join(__dirname, f), json = f => { try { return JSON.parse(fs.readFileSync(here(f), 'utf8')) } catch { return {} } }
const log = here('지도올리기_결과.txt'), at = new Date(Date.now() + 324e5).toISOString().slice(0, 19).replace('T', ' '), CHECK = process.argv.includes('--check')
let rel = json('release.json'), scope = '', tmp = ''
const HOST = rel.project + '.vercel.app', SITE = process.env.BBC_SITE || 'https://' + HOST, WAIT = +process.env.BBC_WAIT || 4000, mark = 'version24.txt'
const note = s => { try { fs.appendFileSync(log, s) } catch {} }
const say = s => { console.log(s); note(s + '\n') }
const end = (code, m) => { say('\n' + m + '\n\n기록: ' + log); if (tmp) try { fs.rmSync(tmp, { recursive: true, force: true }) } catch {} process.exit(code) }
const no = m => end(1, '[아직 공개되지 않았습니다] ' + m)
const sha = b => crypto.createHash('sha1').update(b).digest('hex'), sleep = ms => new Promise(r => setTimeout(r, ms))

const run = (cmd, cwd, keyboard) => new Promise(done => {
  note('> ' + cmd + '\n'); let out = '', err = ''
  const c = spawn(cmd, { shell: true, cwd, stdio: keyboard ? 'inherit' : ['ignore', 'pipe', 'pipe'], env: { ...process.env, VERCEL_TELEMETRY_DISABLED: '1', NO_COLOR: '1' } })
  c.stdout?.setEncoding('utf8').on('data', d => out += d); c.stderr?.setEncoding('utf8').on('data', d => { err += d; note(d) })
  c.on('error', e => done({ code: -1, out, err: String(e) })).on('close', code => done({ code, out, err }))
})
// 임시 폴더에서 실행해서 결과 폴더가 잠기지 않게 한다
const cli = (args, keyboard) => run('npx -y vercel@69.10.0 ' + args + scope, os.tmpdir(), keyboard)
const last = r => r.err.trim().split(/\r?\n/).filter(x => x.trim()).slice(-2).join(' / ')
const liveId = async () => { const r = await cli('inspect https://' + HOST); return ((r.out + r.err).match(/\bdpl_\w+/) || [''])[0] }
const liveFiles = async id => {
  const m = {}, walk = (l, p) => l.forEach(x => x.children ? walk(x.children, p + x.name + '/') : m[(p + x.name).replace(/^src\//, '')] = x.uid)
  try { const { out } = await cli('api "/v6/deployments/' + id + '/files?slug=' + rel.team + '" --raw'); walk(JSON.parse(out.slice(out.indexOf('['))), ''); return Object.keys(m).length ? m : null } catch { return null }
}
// 공개 주소에서 받은 파일의 해시. 없으면 빈 글, 연결이 안 되면 off
const get = async f => { try { const r = await fetch(SITE + '/' + encodeURI(f) + '?v=' + Date.now(), { cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15000) }); return r.status === 200 ? sha(Buffer.from(await r.arrayBuffer())) : '' } catch { return 'off' } }
const differ = async files => { const q = Object.entries(files), bad = []; await Promise.all(Array.from({ length: 8 }, async () => { for (let x; x = q.shift();) if (await get(x[0]) !== x[1]) bad.push(x[0]) })); return bad }
// 우리가 마지막으로 공개한 것을 적어 둔다. 다음에 만들 때 build.py 가 여기서 이어 간다
const saved = async previous => { fs.rmSync(here('live_now.json'), { force: true }); fs.writeFileSync(here('published.json'), JSON.stringify({ id: await liveId(), previous, at, build: rel.build, made: rel.made, files: rel.files })) }
// 만들어 둔 파일을 하나씩 맞춰 보고 임시 폴더로 옮긴다
const pack = () => {
  if (!rel.dir || !rel.files) no('만들어 둔 결과가 없습니다. build.py 를 먼저 실행해야 합니다.')
  tmp ||= fs.mkdtempSync(path.join(os.tmpdir(), 'bbc-')); const site = path.join(tmp, 'site'); fs.rmSync(site, { recursive: true, force: true })
  for (const [f, h] of Object.entries(rel.files)) {
    let b; try { b = fs.readFileSync(here(rel.dir + '/' + f)) } catch {}
    if (!b || sha(b) !== h) no('만들다 만 폴더입니다 (' + f + '). build.py 를 다시 실행해야 합니다.')
    fs.mkdirSync(path.dirname(path.join(site, f)), { recursive: true }); fs.writeFileSync(path.join(site, f), b)
  }
  return site
}

;(async () => {
  note('\n===== ' + at + ' =====\n')
  say((CHECK ? '올리지는 않고 바로 올릴 수 있는지만 확인합니다.' : '부천 사장님 지도를 공개 사이트에 올립니다. 1분에서 3분쯤 걸립니다.\n처음 실행이면 프로그램을 내려받느라 더 걸릴 수 있습니다.\n그만두려면 지금 이 창을 닫으세요.') + '\n\n1/4 만들어 둔 파일 확인')
  let site = pack()

  say('2/4 로그인과 지금 공개된 버전 확인')
  const out = r => r.code && /not valid|log ?in|credential/i.test(r.err)
  let who = await cli('whoami'); if (out(who) && !CHECK) { await cli('login', true); who = await cli('whoami') }
  if (who.code) no(out(who) ? '로그인이 끝나지 않았습니다. 다시 실행해 주세요.' : 'Vercel 에 연결하지 못했습니다. 인터넷을 확인하고 다시 실행해 주세요. ' + last(who))
  if (await get(mark) === rel.files[mark] && !(await differ(rel.files)).length) { await saved(json('published.json').previous); end(0, '[이미 공개되어 있습니다] ' + SITE + '/map.html\n지금 공개된 지도가 이 버전입니다. 더 올릴 것이 없습니다.') }
  let before = await liveId(); if (!before) { scope = ' --scope ' + rel.team; before = await liveId() }  // 다른 팀이 골라져 있을 때
  if (!before) no('지금 로그인한 계정(' + who.out.trim() + ')으로는 공개된 사이트를 읽지 못했습니다. 사이트를 만든 계정이 맞는지, 인터넷이 되는지 확인해 주세요.')
  for (let again = false; before !== rel.base.id && before !== json('published.json').id; again = true) {
    // 이 폴더를 만든 뒤에 다른 작업이 공개됐다. 내용까지 같으면 그대로 올리고, 다르면 한 번 이어받아 다시 만든다
    const now = await liveFiles(before); if (!now) no('지금 공개된 파일 목록을 읽지 못해 멈췄습니다. 잠시 뒤 다시 실행해 주세요.')
    const moved = [rel.base.files, json('published.json').files].filter(Boolean).map(ref => [...new Set([...Object.keys(now), ...Object.keys(ref)])].filter(f => now[f] !== ref[f])).sort((x, y) => x.length - y.length)[0]
    if (!moved.length) break
    const stop = why => no('그 사이 다른 작업이 공개됐는데 합치지 못했습니다. 그대로 올리면 그 작업이 지워져서 멈췄습니다.\n바뀐 파일: ' + moved.slice(0, 6).join(', ') + why + '\nClaude 에게 이 화면을 보여 주세요.')
    fs.writeFileSync(here('live_now.json'), JSON.stringify({ id: before, files: now })); if (again) stop('')
    say('    그 사이 다른 작업이 공개됐습니다(바뀐 파일 ' + moved.length + '개). 그 내용을 이어받아 지도를 다시 만듭니다. 1분쯤 걸립니다.')
    const made = await run((process.platform === 'win32' ? 'python' : 'python3') + ' -X utf8 build.py', __dirname); note(made.out)
    if (made.code) stop('\n' + last(made))
    rel = json('release.json'); site = pack(); before = await liveId()
  }
  const size = '업체 ' + rel.shops + '곳, 파일 ' + Object.keys(rel.files).length + '개'
  if (CHECK) end(0, '[올릴 준비가 끝났습니다] 지도올리기.bat 을 더블클릭하면 ' + size + '가 공개됩니다.')

  say('3/4 올리는 중')
  const up = await cli('deploy "' + site + '" --prod --yes --project ' + rel.project), url = (up.out.match(/https:\/\/[^\s"]+\.vercel\.app/) || [''])[0]

  say('4/4 공개 주소에서 새 지도가 나오는지 확인')
  let seen = ''
  for (let i = 0; i < (up.code ? 4 : 16) && (seen = await get(mark)) !== rel.files[mark]; i++) {
    if (i === (up.code ? 1 : 7) && url) await cli('promote ' + url + ' --yes --timeout 90s')  // 주소가 자동으로 옮겨 가지 않을 때
    await sleep(WAIT)
  }
  const retry = '\n조금 뒤 다시 실행해 주세요. 이미 올라갔다면 확인만 합니다.'
  if (seen === 'off') end(1, '[확인하지 못했습니다] 공개 주소에 연결하지 못해 올라갔는지 알 수 없습니다. 인터넷을 확인해 주세요.' + retry)
  if (seen !== rel.files[mark]) no((up.code ? '올리지 못했습니다. ' + last(up) : '올렸지만 공개 주소는 아직 이전 지도입니다.') + retry)
  let left = []; for (let i = 0; i < 4 && (left = await differ(rel.files)).length; i++) await sleep(WAIT)
  if (left.length) end(1, '[공개됐지만 확인이 덜 끝났습니다] 파일 ' + left.length + '개가 아직 다릅니다: ' + left.slice(0, 6).join(', ') + '\n조금 뒤 다시 실행해 주세요.')
  await saved(before)
  if (process.platform === 'win32') spawn('start "" "' + SITE + '/map.html"', { shell: true, cwd: os.tmpdir(), stdio: 'ignore' })
  end(0, '[공개 완료, 확인함] ' + SITE + '/map.html\n' + size + '가 공개 주소에서 모두 새 버전입니다.\n이전 지도로 되돌리려면 Vercel 사이트의 Deployments 에서 바로 전 배포를 Promote 하세요.')
})().catch(e => end(1, '[끝까지 가지 못했습니다] 예상하지 못한 오류: ' + (e && e.message)))
