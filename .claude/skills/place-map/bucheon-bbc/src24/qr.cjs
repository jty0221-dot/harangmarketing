/* eslint-disable @typescript-eslint/no-require-imports */
// 주소를 QR 칸 배열로 바꾼다. 붙여 두고 쓰는 안내판이라 4분의 1쯤 가려지거나 긁혀도 읽히는 단계(Q)로 만든다. 주소는 74자까지(버전 6)
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0
const BLOCKS = [[13, [13]], [22, [22]], [18, [17, 17]], [26, [24, 24]], [18, [15, 15, 16, 16]], [24, [19, 19, 19, 19]]]   // 버전마다 [묶음당 고침 글자, 묶음별 자료 글자]
function check(data, n) {   // 리드 솔로몬 고침 글자
  let g = [1]; for (let i = 0; i < n; i++) { const h = [...g, 0]; g.forEach((c, j) => { h[j + 1] ^= mul(c, EXP[i]) }); g = h }
  const r = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) g.forEach((c, j) => { r[i + j] ^= mul(c, f) }) }
  return r.slice(data.length)
}
exports.qr = text => {
  const bytes = [...Buffer.from(text, 'utf8')], v = BLOCKS.findIndex(([, l]) => l.reduce((a, b) => a + b) - 2 >= bytes.length) + 1; if (!v) throw Error('QR 에 넣기에는 주소가 깁니다: ' + text)
  const [ec, sizes] = BLOCKS[v - 1], room = sizes.reduce((a, b) => a + b), bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1) }
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, room * 8 - bits.length)); while (bits.length % 8) bits.push(0)
  const all = []; for (let i = 0; i < bits.length; i += 8) all.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; all.length < room; i++) all.push(i % 2 ? 17 : 236)
  let at = 0; const data = sizes.map(n => all.slice(at, at += n)), fix = data.map(d => check(d, ec)), line = []
  for (let i = 0; i < Math.max(...sizes); i++) for (const d of data) if (i < d.length) line.push(d[i]); for (let i = 0; i < ec; i++) for (const f of fix) line.push(f[i])
  const N = 17 + 4 * v, m = Array.from({ length: N }, () => Array(N).fill(0)), set = Array.from({ length: N }, () => Array(N).fill(0)), dot = (r, c, x) => { if (r >= 0 && c >= 0 && r < N && c < N) { m[r][c] = +x; set[r][c] = 1 } }
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const a = Math.max(Math.abs(i - 3), Math.abs(j - 3)); dot(r + i, c + j, a !== 2 && a < 4) }
  for (let i = 8; i < N - 8; i++) { dot(6, i, i % 2 === 0); dot(i, 6, i % 2 === 0) }
  if (v > 1) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) dot(N - 7 + i, N - 7 + j, Math.max(Math.abs(i), Math.abs(j)) !== 1)
  const sign = k => { let x = (3 << 3 | k) << 10; for (let i = 14; i > 9; i--) if (x >> i & 1) x ^= 0x537 << (i - 10); x = ((3 << 3 | k) << 10 | x) ^ 0x5412
    for (let i = 0; i < 15; i++) { const b = x >> i & 1; if (i < 6) dot(i, 8, b); else if (i < 8) dot(i + 1, 8, b); else dot(N - 15 + i, 8, b); if (i < 8) dot(8, N - 1 - i, b); else if (i < 9) dot(8, 7, b); else dot(8, 14 - i, b) } dot(N - 8, 8, 1) }
  sign(0); const free = set.map(r => r.map(x => !x)), path = []
  for (let c = N - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < N; i++) { const r = up ? N - 1 - i : i; for (const x of [c, c - 1]) if (free[r][x]) path.push([r, x]) } }
  path.forEach(([r, c], i) => { m[r][c] = (line[i >> 3] ?? 0) >> (7 - i % 8) & 1 })
  const MASK = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2], flip = k => path.forEach(([r, c]) => { if (!MASK[k](r, c)) m[r][c] ^= 1 })
  // 여덟 가지 무늬 가운데 읽기 가장 쉬운 것을 고른다
  const cost = () => {
    let s = 0; const T = m[0].map((_, c) => m.map(r => r[c]))
    for (const l of [...m, ...T]) { let n = 1; for (let i = 1; i <= N; i++) if (l[i] === l[i - 1]) n++; else { if (n > 4) s += n - 2; n = 1 } const t = l.join(''); for (let i = 0; i < N - 10; i++) if (['10111010000', '00001011101'].includes(t.slice(i, i + 11))) s += 40 }
    for (let r = 1; r < N; r++) for (let c = 1; c < N; c++) if (m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) s += 3
    return s + Math.floor(Math.abs(m.flat().reduce((a, b) => a + b) / N / N * 100 - 50) / 5) * 10
  }
  let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { flip(k); sign(k); const s = cost(); if (s < low) { low = s; best = k } flip(k) }
  flip(best); sign(best); return m
}
// 그림: 칸을 이어 붙인 길 하나. 둘레에 네 칸을 비운다
exports.svg = (text, color = '#0f2f2b') => { const m = exports.qr(text), n = m.length + 8; let d = ''; m.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; d += 'M' + (x + 4) + ' ' + (y + 4) + 'h' + w + 'v1h-' + w + 'z'; x += w } }); return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + ' ' + n + '" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + n + 'v' + n + 'H0z"/><path fill="' + color + '" d="' + d + '"/></svg>' }
