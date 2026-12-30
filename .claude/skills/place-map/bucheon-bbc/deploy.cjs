/* eslint-disable @typescript-eslint/no-require-imports */
// 부천 사장님 지도 올리기. 더블클릭하면 끝까지 알아서 간다.
// 'CLI 가 성공이라고 했다'가 아니라 공개 주소에서 받은 파일이 새 파일과 같을 때만 '공개 완료'라고 적는다.
// 그 사이 다른 작업이 공개됐으면 지우지 않고, 그 내용을 이어받아 지도를 다시 만든 뒤에 올린다.
// node deploy.cjs --check : 올리지는 않고 바로 올릴 수 있는지만 확인한다.
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto')
const here = f => path.join(__dirname, f), json = f => { try { return JSON.parse(fs.readFileSync(here(f), 'utf8')) } catch { return {} } }
const log = here('지도올리기_결과.txt'), at = new Date(Date.now() + 324e5).toISOString().slice(0, 19).replace('T', ' '), CHECK = process.argv.includes('--check')
let rel = json('release.json'), scope = '', tmp = ''
const HOST = rel.project + '.vercel.app', SITE = process.env.BBC_SITE || 'https://' + HOST, WAIT = +process.env.BBC_WAIT || 4000, mark = 'version24.txt'
const note = s => { try { fs.appendFileSync(log, s) } catch {} }
const say = s => { console.log(s); note(s + '\n') }
const end = (code, m) => { say('\n' + m + '\n\n기록: ' + log); if (tmp) try { fs.rmSync(tmp, { recursive: true, force: true }) } catch {} process.exit(code) }
const no = m => end(1, '[아직 공개되지 않았습니다] ' + m)
const sha = b => crypto.createHash('sha1').update(b).digest('hex'), sleep = ms => new Promise(r => setTimeout(r, ms))

const WIN = process.platform === 'win32', LIMIT = +process.env.BBC_LIMIT || 1e9, until = CHECK ? Date.now() + 150e3 : Infinity   // LIMIT: 시험할 때만 쓰는 제한 시간(초)
// 명령 하나를 돌린다. 출력은 파일로 받아서, 딸려 뜬 프로그램이 남아 있어도 명령이 끝나면 바로 넘어간다.
// 정한 시간(초)을 넘기면 여기서 띄운 것만 끄고 late 로 알린다. 확인만 할 때(--check)는 모두 합쳐 150초를 넘기지 않는다
const run = (cmd, cwd, sec, keyboard) => new Promise(done => {
  note('> ' + cmd + '\n'); const t0 = Date.now(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bbc-run-')), files = ['out', 'err'].map(n => path.join(dir, n)), io = keyboard ? [] : files.map(f => fs.openSync(f, 'w'))
  const read = () => files.map(f => { try { return fs.readFileSync(f, 'utf8') } catch { return '' } }), spent = () => Math.round((Date.now() - t0) / 1000)
  const c = spawn(cmd, { shell: true, cwd, detached: !WIN && !keyboard, windowsHide: !keyboard, stdio: keyboard ? 'inherit' : ['ignore', ...io], env: { ...process.env, VERCEL_TELEMETRY_DISABLED: '1', NO_COLOR: '1' } })
  io.forEach(f => fs.closeSync(f)); let late = false, over = false
  const finish = (code, extra = '') => {
    if (over) return
    over = true; clearInterval(bell); clearTimeout(stop); const [out, err] = read(); note(err + extra + '\n  (' + spent() + '초, ' + (late ? '시간을 넘겨 멈춤' : '종료 ' + code) + ')\n')
    try { fs.rmSync(dir, { recursive: true, force: true }) } catch {}
    done({ code: late ? -2 : code, out, err: err + extra, late })
  }
  const bell = setInterval(() => { console.log('    기다리는 중입니다 (' + spent() + '초)'); note('  ' + spent() + '초째: ' + read().join(' ').trim().slice(-200) + '\n') }, 20000)
  const stop = keyboard ? 0 : setTimeout(() => {
    late = true; try { if (WIN) spawnSync('taskkill', ['/PID', String(c.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true, timeout: 10000 }); else process.kill(-c.pid, 'SIGKILL') } catch {}
    setTimeout(() => finish(-2), 3000)
  }, Math.max(1000, Math.min(sec * 1000, LIMIT * 1000, until - Date.now())))
  c.on('error', e => finish(-1, String(e))).on('exit', code => finish(code))
})
// 임시 폴더에서 실행해서 결과 폴더가 잠기지 않게 한다
const cli = (args, sec, keyboard) => run('npx -y vercel@69.10.0 ' + args + scope, os.tmpdir(), sec, keyboard)
// 읽기만 하는 명령은 답이 없으면 한 번 더 해 본다
const ask = async (args, sec, ok) => { let r = await cli(args, sec); if (r.late && !ok(r) && Date.now() < until - 5000) { say('    답이 없어 한 번 더 확인합니다.'); r = await cli(args, sec) } return r }
const last = r => r.err.trim().split(/\r?\n/).filter(x => x.trim()).slice(-2).join(' / ')
const idOf = r => ((r.out + r.err).match(/\bdpl_\w+/) || [''])[0], liveId = async () => idOf(await ask('inspect https://' + HOST, 50, idOf))
const liveFiles = async id => {
  const m = {}, walk = (l, p) => l.forEach(x => x.children ? walk(x.children, p + x.name + '/') : m[(p + x.name).replace(/^src\//, '')] = x.uid)
  const list = r => { try { return JSON.parse(r.out.slice(r.out.indexOf('['))) } catch { return null } }, all = list(await ask('api "/v6/deployments/' + id + '/files?slug=' + rel.team + '" --raw', 50, list))
  if (all) walk(all, ''); return Object.keys(m).length ? m : null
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
  const name = r => r.out.trim(), first = CHECK ? 60 : 240   // 처음 실행이면 프로그램을 내려받는 시간까지 기다린다
  let who = await ask('whoami', first, name); if (out(who) && !CHECK) { await cli('login', 0, true); who = await ask('whoami', first, name) }
  if (who.late && !name(who)) no('Vercel 프로그램이 답하지 않아 멈췄습니다. 인터넷을 확인하고 잠시 뒤 다시 실행해 주세요. ' + last(who))
  if (who.code && !who.late) no(out(who) ? '로그인이 끝나지 않았습니다. 다시 실행해 주세요.' : 'Vercel 에 연결하지 못했습니다. 인터넷을 확인하고 다시 실행해 주세요. ' + last(who))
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
    const made = await run((WIN ? 'python' : 'python3') + ' -X utf8 build.py', __dirname, 420); note(made.out)
    if (made.code) stop('\n' + last(made))
    rel = json('release.json'); site = pack(); before = await liveId()
  }
  const size = '업체 ' + rel.shops + '곳, 파일 ' + Object.keys(rel.files).length + '개'
  if (CHECK) end(0, '[올릴 준비가 끝났습니다] 지도올리기.bat 을 더블클릭하면 ' + size + '가 공개됩니다.')

  say('3/4 올리는 중')
  // 답이 늦어도 이미 올라갔을 수 있으니 다시 올리지 않고 공개 주소로 확인한다
  const up = await cli('deploy "' + site + '" --prod --yes --project ' + rel.project, 420), url = ((up.out + ' ' + up.err).match(/https:\/\/[^\s"]+\.vercel\.app/g) || []).find(u => u !== 'https://' + HOST) || '', lost = up.code && !up.late

  say('4/4 공개 주소에서 새 지도가 나오는지 확인')
  let seen = ''
  for (let i = 0; i < (lost ? 4 : 16) && (seen = await get(mark)) !== rel.files[mark]; i++) {
    if (i === (lost ? 1 : 7) && url) await cli('promote ' + url + ' --yes --timeout 90s', 120)  // 주소가 자동으로 옮겨 가지 않을 때
    await sleep(WAIT)
  }
  const retry = '\n조금 뒤 다시 실행해 주세요. 이미 올라갔다면 확인만 합니다.'
  if (seen === 'off') end(1, '[확인하지 못했습니다] 공개 주소에 연결하지 못해 올라갔는지 알 수 없습니다. 인터넷을 확인해 주세요.' + retry)
  if (seen !== rel.files[mark]) no((lost ? '올리지 못했습니다. ' + last(up) : '올렸지만 공개 주소는 아직 이전 지도입니다.') + retry)
  let left = []; for (let i = 0; i < 4 && (left = await differ(rel.files)).length; i++) await sleep(WAIT)
  if (left.length) end(1, '[공개됐지만 확인이 덜 끝났습니다] 파일 ' + left.length + '개가 아직 다릅니다: ' + left.slice(0, 6).join(', ') + '\n조금 뒤 다시 실행해 주세요.')
  await saved(before)
  if (WIN) spawn('start "" "' + SITE + '/map.html"', { shell: true, cwd: os.tmpdir(), stdio: 'ignore' })
  end(0, '[공개 완료, 확인함] ' + SITE + '/map.html\n' + size + '가 공개 주소에서 모두 새 버전입니다.\n이전 지도로 되돌리려면 Vercel 사이트의 Deployments 에서 바로 전 배포를 Promote 하세요.')
})().catch(e => end(1, '[끝까지 가지 못했습니다] 예상하지 못한 오류: ' + (e && e.message)))
