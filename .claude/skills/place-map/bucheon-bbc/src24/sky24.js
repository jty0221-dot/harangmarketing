// 부천 사장님 지도의 3D 화면. app24.js 가 3D 를 쓸 수 있는 기기에서만 불러온다.
// 바닥(base.json)과 건물(buildings.json)은 OpenStreetMap · Overture Maps 자료이고 단위는 미터, x 는 동쪽, y 는 남쪽이다.
// 업체 이름과 위치, 동네 경계는 app24.js 가 넘겨준다. 높이를 모르는 건물은 둘레에 맞춘 추정이고 나무는 장식이다.
import * as T from './three.module.min.js'

// 건물 색 순서: 용도 8가지(자료 없음, 주거, 상업, 교육, 공공·문화, 의료, 산업·교통, 종교), 업체 분류 6가지, 고른 업체
const DAY = { city: '#f7efdd', green: '#a3d98c', farm: '#ebdf9b', water: '#5fbcf2', r4: '#fffaf0', r3: '#ffffff', r2: '#ffe8a3', r1: '#ffd257', r0: '#ffae42', rail: '#8b7da3', edge: '#ffffff', side: '#b9c7b6', wall: '#ffffff', glass: '#7fb4e0', tree: '#63b851', lit: '#fff7cf', fence: '#f0a818', veil: '#f3efe3', fade: '#f1ede2', ring: '#1f6b59',
  pal: ['#ecd6b4', '#ffa564', '#ff5570', '#9674ff', '#3a8bff', '#12c2a2', '#7d9fc0', '#e78bd2', '#ff5a2b', '#9b4dff', '#ff3f8e', '#10b58c', '#2f7bff', '#7b8a93', '#ffc915'] }
const NIGHT = { city: '#18213f', green: '#17402f', farm: '#2a3323', water: '#174f93', r4: '#2a3558', r3: '#3a4875', r2: '#7a6436', r1: '#c08a34', r0: '#e39a34', rail: '#7a88b8', edge: '#5a6da8', side: '#2a3968', wall: '#4a5680', glass: '#0d1430', tree: '#2c6b41', lit: '#2a3a72', fence: '#ffd23f', veil: '#10172e', fade: '#1b2442', ring: '#54d5bd',
  pal: ['#4b5478', '#8f5c48', '#b83a55', '#6a52c4', '#2c66c4', '#128a76', '#52708f', '#9c5390', '#ff6a3c', '#b48aff', '#ff5fa2', '#27dcae', '#5b9bff', '#93a3ad', '#ffe45f'] }
const BEAM = ['#ff5a2b', '#9b4dff', '#ff3f8e', '#10b58c', '#2f7bff', '#7b8a93'], POLE = ['#d63c12', '#7a35d6', '#cf2370', '#0b7d62', '#1a5fe0', '#56636b'], INK = { me: '#2374e1' }
const TAN = Math.tan(Math.PI / 10), TILT = .94, AZ = -.32, DEEP = 260
let SIGN = 32

const turnIn = (rings, x, y) => { let c = false; for (const o of rings) for (let i = 0, j = o.length - 1; i < o.length; j = i++) if (o[i][1] > y !== o[j][1] > y && x < (o[j][0] - o[i][0]) * (y - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) c = !c; return c }
const boxOf = l => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of l) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) } return [a, b, c, d] }
const steps = a => { let x = a[0], y = a[1]; const o = [[x, y]]; for (let i = 2; i < a.length; i += 2) o.push([x += a[i], y += a[i + 1]]); return o }
const rub = (o, x, y) => Math.min(...o.map(([a, b], i) => { const [c, d] = o[(i + 1) % o.length], L = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / L)); return Math.hypot(a + t * (c - a) - x, b + t * (d - b) - y) }))

// box 지도 칸, lands [{name, rings}] 동네 경계, shops [{id, x, y, c, i}] 업체 자리(i 는 간판 그림), marks 길잡이 건물, parts 구 이름, roads [{name, at}] 큰길 이름과 적을 만한 자리들, holder 간판을 넣을 곳
// on: pick(업체) land(동네) grab(손으로 움직이기 시작) near(가까이 보는지가 바뀜) turn(방향) hint(말) fail()
export async function createSky({ box, holder, base, blds, lands, shops, marks, parts, roads, on }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(pointer: coarse)').matches, sharp = () => Math.min(2, devicePixelRatio || 1)
  const gl = document.createElement('canvas'), cv = document.createElement('canvas'), g = cv.getContext('2d')
  gl.className = 'gl24'; cv.className = 'cv24'; cv.tabIndex = 0; cv.setAttribute('role', 'img')
  cv.setAttribute('aria-label', '부천 3D 지도. 끌어서 돌리거나 옮기고, 화살표와 더하기 빼기 키로 움직입니다. 업체는 아래 목록에서도 볼 수 있습니다.')
  const R = new T.WebGLRenderer({ canvas: gl, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' })
  R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 1, 1e5)
  let rest = performance.now(); const breathe = async () => { if (performance.now() - rest > 14) { await new Promise(r => setTimeout(r)); rest = performance.now() } }

  // 바닥 ------------------------------------------------------------------
  // 부천 땅 모양을 먼저 찍고(스텐실 1) 나머지는 그 안에만 그린다. 고른 동네는 2 로 찍어 둔다
  // 비치는 것(transparent)은 건물보다 늦게 그려지므로 깊이를 견주어 건물 위를 덮지 않게 한다. 땅은 깊이를 적지 않아 서로 부딪히지 않는다
  const mats = {}, flat = (geo, name, order, more) => {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: !!more?.transparent, depthWrite: false, stencilWrite: true, stencilFunc: T.LessEqualStencilFunc, stencilRef: 1, ...more }))
    m.renderOrder = order; (mats[name] ||= []).push(m.material); scene.add(m); return m
  }
  const geo = (p, i) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(i); return q }
  const V = l => l.map(q => new T.Vector2(...q))
  function area(list) {
    const P = [], I = []; let out = null, holes = []
    const done = () => { if (!out) return; const at = P.length / 3; for (const v of [out, ...holes].flat()) P.push(v.x, 0, v.y); for (const t of T.ShapeUtils.triangulateShape(out, holes)) I.push(at + t[0], at + t[1], at + t[2]) }
    for (const a of list) { const v = V(a); if (v[0].equals(v.at(-1))) v.pop(); if (v.length < 3) continue; if (T.ShapeUtils.area(v) < 0 && out) holes.push(v); else { done(); out = v; holes = [] } }
    done(); return geo(P, I)
  }
  function ribbon(list, w) {
    const P = [], I = []
    for (const v of list) for (let i = 1; i < v.length; i++) {
      const [x0, y0] = v[i - 1], [x1, y1] = v[i], l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l * w / 2, uy = (y1 - y0) / l * w / 2, e = .35, n = P.length / 3
      P.push(x0 - ux * e - uy, 0, y0 - uy * e + ux, x0 - ux * e + uy, 0, y0 - uy * e - ux, x1 + ux * e - uy, 0, y1 + uy * e + ux, x1 + ux * e + uy, 0, y1 + uy * e - ux)
      I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
    }
    return geo(P, I)
  }
  const line = n => (base[n] || []).map(steps), city = line('city')[0], cityBox = boxOf(city), land = (x, y) => turnIn([city], x, y)
  flat(area([city]), 'city', 1, { stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp })
  flat(area(line('green')), 'green', 2); flat(area(line('farm')), 'farm', 2); flat(area(line('water')), 'water', 3); flat(ribbon(line('stream'), 9), 'water', 3); await breathe()
  const lanes = flat(ribbon(line('r4'), 5), 'r4', 5); await breathe()
  flat(ribbon(line('r3'), 11), 'r3', 6); flat(ribbon(line('r2'), 17), 'r2', 7); flat(ribbon(line('r1'), 24), 'r1', 8); flat(ribbon(line('r0'), 26), 'r0', 9); flat(ribbon(line('rail'), 6), 'rail', 10)
  const lines = flat(ribbon(lands.flatMap(d => d.rings), 12), 'edge', 11, { transparent: true, opacity: .75 }), rimline = flat(ribbon([[...city, city[0]]], 26), 'edge', 11); await breathe()
  const shade = new T.Mesh(new T.PlaneGeometry(4e4, 4e4).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .2, depthWrite: false, stencilWrite: true, stencilFunc: T.LessEqualStencilFunc, stencilRef: 1 }))
  shade.renderOrder = 13; shade.receiveShadow = true; scene.add(shade)
  const disc = flat(new T.CircleGeometry(1, 96).rotateX(-Math.PI / 2), 'ring', 14, { transparent: true, opacity: .07 }), rim = flat(new T.RingGeometry(.992, 1, 160).rotateX(-Math.PI / 2), 'ring', 15)
  disc.visible = rim.visible = false
  // 고른 동네: 땅을 밝히고 나머지는 옅게, 둘레에는 빛 울타리
  const spotOn = flat(geo([], []), 'lit', 1.5, { stencilFunc: T.EqualStencilFunc, stencilRef: 1, stencilZPass: T.IncrementStencilOp }), veil = flat(new T.PlaneGeometry(4e4, 4e4).rotateX(-Math.PI / 2), 'veil', 12, { transparent: true, opacity: 0, stencilFunc: T.EqualStencilFunc })
  const hedge = flat(geo([], []), 'fence', 12.5, { stencilFunc: T.LessEqualStencilFunc }), fence = new T.Mesh(geo([], []), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, opacity: 0 }))
  ;(mats.fence ||= []).push(fence.material); fence.renderOrder = 29; fence.frustumCulled = false; scene.add(fence)
  for (const m of [spotOn, hedge]) m.frustumCulled = false
  // 땅의 옆면과 바닥 그림자. 부천이 상 위에 놓인 모형처럼 보이게 한다
  {
    const P = [], K = [], I = []
    city.forEach(([x, y], i) => { const [a, b] = city[(i + 1) % city.length], n = P.length / 3; for (const [u, v, h] of [[x, y, 0], [a, b, 0], [x, y, -DEEP], [a, b, -DEEP]]) { P.push(u, h, v); const s = h ? .62 : 1; K.push(s, s, s) } I.push(n, n + 2, n + 1, n + 1, n + 2, n + 3) })
    const q = geo(P, I); q.setAttribute('color', new T.Float32BufferAttribute(K, 3))
    const m = new T.Mesh(q, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })); m.renderOrder = 0; (mats.side ||= []).push(m.material); scene.add(m)
    const c = document.createElement('canvas'), n = c.width = c.height = 512, k = n / 15000, x = c.getContext('2d'); x.shadowColor = 'rgba(0,8,6,.5)'; x.shadowBlur = 26; x.shadowOffsetX = 2000; x.beginPath()
    for (const [u, v] of city) x.lineTo(u * k + n / 2 - 2000, v * k + n / 2); x.fill()
    const under = new T.Mesh(new T.PlaneGeometry(15000, 15000).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0 })); under.position.set(180, -DEEP, 260); under.renderOrder = -1; scene.add(under)
  }

  // 건물 ------------------------------------------------------------------
  // 꼭짓점마다 색 번호와 동네 번호를 달아 두고 색은 화면 카드가 고른다. 그래서 낮과 밤, 고른 동네가 부드럽게 바뀐다
  const col = () => new T.Color(), U = { uWall: { value: col() }, uGlass: { value: col() }, uFade: { value: col() }, uNight: { value: 0 }, uPlain: { value: 0 }, uSel: { value: -1 }, uDim: { value: 0 }, uGrow: { value: 0 }, uPal: { value: DAY.pal.map(col) } }
  const lift = `float gw = clamp(uGrow * 2.4 - length(position.xz) / 4600., 0., 1.); gw = gw * gw * (3. - 2. * gw);`
  const skin = new T.MeshLambertMaterial({ flatShading: true })
  skin.onBeforeCompile = s => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTag; uniform vec3 uPal[15]; uniform float uSel, uGrow; varying vec3 vW, vHue; varying float vOff;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvW = position; ${lift} transformed.y *= gw; vHue = uPal[int(aTag.x + .5)]; vOff = uSel < -.5 || aTag.x > 7.5 || abs(aTag.y - uSel) < .5 ? 0. : 1.;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW, vHue; varying float vOff; uniform vec3 uWall, uGlass, uFade; uniform float uNight, uDim, uPlain;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float off = vOff * uDim; vec3 hue = mix(vHue, uFade, off), glow = vec3(0.), wn = normalize(cross(dFdx(vW), dFdy(vW)));
        diffuseColor.rgb = hue;
        if (abs(wn.y) < .5 && uPlain > .5) { glow = vec3(1., .66, .26) * .15 * uNight * (1. - off); diffuseColor.rgb = mix(mix(hue, uWall, .6 - .35 * uNight), uGlass, .13 + .12 * uNight); }
        else if (abs(wn.y) < .5) {
          vec2 c = vec2(dot(vW.xz, normalize(vec2(-wn.z, wn.x))) / 3.8, (vW.y - .5) / 3.1), f = fract(c), w = fwidth(c) + 1e-4;
          vec2 e = smoothstep(vec2(.2, .28) - w, vec2(.2, .28) + w, f) * (1. - smoothstep(vec2(.8, .8) - w, vec2(.8, .8) + w, f));
          float far = smoothstep(.3, .9, max(w.x, w.y)), win = mix(e.x * e.y, .31, far) * (1. - off * .7);
          float lit = mix(step(.52, fract(sin(dot(floor(c) + floor(wn.xz * 7.), vec2(12.99, 78.23))) * 43758.5)), .48, far);
          diffuseColor.rgb = mix(hue, uWall, (.6 - .35 * uNight) * (1. - off)) * (.86 + .14 * smoothstep(0., 9., vW.y));
          diffuseColor.rgb = mix(diffuseColor.rgb, uGlass, win * (.42 + .4 * uNight));
          glow = mix(vec3(1., .66, .26), hue, .15) * win * lit * uNight * 1.25 * (1. - off * .85);
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += glow;')
  }
  for (const d of lands) d.box = boxOf(d.rings.flat())
  const landAt = (x, y) => lands.findIndex(({ box: [a, b, c, d], rings }) => x >= a && x <= c && y >= b && y <= d && turnIn(rings, x, y))
  const outline = b => { const o = []; let x = b[2], y = b[3]; o.push([x / 2, y / 2]); for (let i = 4; i < b.length; i += 2) o.push([(x += b[i]) / 2, (y += b[i + 1]) / 2]); return o }
  // 동네 이름표의 자리: 경계에서 가장 먼 안쪽
  for (const d of lands) {
    const [x0, y0, x1, y1] = d.box; let far = -1
    for (let i = 1; i < 18; i++) for (let j = 1; j < 18; j++) { const x = x0 + (x1 - x0) * i / 18, y = y0 + (y1 - y0) * j / 18; if (!turnIn(d.rings, x, y)) continue; const m = Math.min(...d.rings.map(r => rub(r, x, y))); if (m > far) { far = m; d.mid = [x, y] } }
    await breathe()
  }
  const roof = {}, own = new Map(), part = {}
  for (const p of [...shops, ...marks]) {   // 업체가 있는 건물. 자리를 덮는 건물이 없으면 25m 안에서 가장 가까운 건물
    let best = -1, d = 25
    for (let i = 0; i < blds.length; i++) { const b = blds[i]; if (Math.abs(b[2] / 2 - p.x) > 250 || Math.abs(b[3] / 2 - p.y) > 250) continue; const o = outline(b), e = turnIn([o], p.x, p.y) ? 0 : rub(o, p.x, p.y); if (e < d) { d = e; best = i } }
    if (best < 0) continue; if (!p.id) p.h = blds[best][0]; else { roof[p.id] = blds[best][0]; own.set(best, [...(own.get(best) || []), p]) }
  }
  await breathe()
  const solid = list => {
    const P = [], I = [], K = []
    for (const [b, tag, dong, mark] of list) {
      const o = outline(b), n = o.length, at = P.length / 3, h = b[0]
      if (mark) mark(at, n * 2)
      for (const y0 of [0, h]) for (const [x, y] of o) { P.push(x, y0, y); K.push(tag, dong) }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(at + i, at + n + i, at + n + j, at + i, at + n + j, at + j) }
      for (const [a, c, d] of T.ShapeUtils.triangulateShape(V(o), [])) { const up = (o[c][0] - o[a][0]) * (o[d][1] - o[a][1]) - (o[c][1] - o[a][1]) * (o[d][0] - o[a][0]) < 0; I.push(at + n + a, at + n + (up ? c : d), at + n + (up ? d : c)) }
    }
    const q = geo(P, I); q.setAttribute('aTag', new T.BufferAttribute(new Uint8Array(K), 2))
    const m = new T.Mesh(q, skin); m.castShadow = m.receiveShadow = true; m.renderOrder = 20; scene.add(m); return m
  }
  const tiles = new Map(), special = [], town = []
  for (let i = 0; i < blds.length; i++) {
    const b = blds[i], x = b[2] / 2, y = b[3] / 2, mine = own.get(i)
    if (!mine && !land(x, y)) continue
    const dong = Math.max(0, landAt(x, y))
    if (mine) { special.push([b, 8 + mine[0].c, dong, (at, n) => { for (const p of mine) part[p.id] = [at, n, 8 + mine[0].c] }]); continue }
    // 1km 칸으로 나눠 화면 밖은 그리지 않고, 작은 집은 따로 묶어 멀리서는 뺀다
    let a = 0; const o = outline(b); o.forEach((q, j) => { const n = o[(j + 1) % o.length]; a += q[0] * n[1] - n[0] * q[1] })
    const key = Math.floor(x / 1000) + ',' + Math.floor(y / 1000) + (Math.abs(a) < 260 && b[0] < 14 ? ',s' : ''), one = [b, b[1] >> 1, dong]
    tiles.has(key) ? tiles.get(key).push(one) : tiles.set(key, [one]); await breathe()
  }
  for (const [key, l] of tiles) { const m = solid(l); m.userData.small = key.endsWith('s'); town.push(m); await breathe() }
  const star = solid(special), tags = star.geometry.attributes.aTag

  // 나무. 녹지 안에 고르게 흩어 심는 장식이고 실제 나무 자리가 아니다
  const woods = [], leaf = new T.MeshLambertMaterial({ flatShading: true })
  leaf.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uSel: U.uSel, uDim: U.uDim, uGrow: U.uGrow, uFade: U.uFade })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDong; uniform float uSel, uGrow; varying float vOff;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed *= smoothstep(.35, .9, uGrow); vOff = uSel < -.5 || abs(aDong - uSel) < .5 ? 0. : 1.;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vOff; uniform vec3 uFade; uniform float uDim;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uFade, vOff * uDim * .8);')
  }; (mats.tree ||= []).push(leaf)
  {
    const spots = [[], []], set = []; for (const r of line('green')) T.ShapeUtils.area(V(r)) < 0 && set.length ? set.at(-1).push(r) : set.push([r])
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
    for (const s of set) {
      const [x0, y0, x1, y1] = boxOf(s[0]), a = Math.abs(T.ShapeUtils.area(V(s[0]))), gap = a > 2e5 ? 42 : 25
      for (let x = x0; x < x1; x += gap) for (let y = y0; y < y1; y += gap) { const p = x + rnd() * gap, q = y + rnd() * gap; if (turnIn(s, p, q) && land(p, q)) spots[a > 2e5 && rnd() < .5 ? 1 : 0].push([p, q, 5 + rnd() * 4, rnd()]) }
      await breathe()
    }
    const M = new T.Matrix4(), c = col()
    for (const [i, shape] of [new T.IcosahedronGeometry(1, 0).translate(0, 1.1, 0), new T.ConeGeometry(.8, 2.9, 6).translate(0, 1.45, 0)].entries()) {
      const plots = new Map(); for (const t of spots[i]) { const key = Math.floor(t[0] / 1500) + ',' + Math.floor(t[1] / 1500); plots.has(key) ? plots.get(key).push(t) : plots.set(key, [t]) }
      for (const l of plots.values()) {
        l.sort((a, b) => a[3] * 97 % 1 - b[3] * 97 % 1)   // 앞에서부터 일부만 그려도 고르게 남도록 섞는다
        const q = shape.clone(); q.setAttribute('aDong', new T.InstancedBufferAttribute(new Uint8Array(l.map(t => Math.max(0, landAt(t[0], t[1])))), 1))
        const w = new T.InstancedMesh(q, leaf, l.length); l.forEach(([x, y, r, z], n) => { w.setMatrixAt(n, M.makeScale(r, r, r).setPosition(x, 0, y)); w.setColorAt(n, c.setScalar(.62 + z * .7)) })
        w.computeBoundingSphere(); w.userData.n = l.length; w.castShadow = true; w.renderOrder = 20; scene.add(w); woods.push(w)
      }
      await breathe()
    }
  }
  // 업체 자리의 빛기둥과 바닥 원
  const beam = new T.InstancedMesh(new T.CylinderGeometry(.5, 1, 1, 20, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({ transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false }), 60)
  const spot = new T.InstancedMesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false }), 60)
  beam.renderOrder = 30; spot.renderOrder = 16; for (const m of [beam, spot]) { m.count = 0; m.frustumCulled = false; scene.add(m) }
  const sky = new T.HemisphereLight(0xffffff, 0x9fb0c8, 2.7), sun = new T.DirectionalLight(0xffffff, 2)
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .6; scene.add(sky, sun, sun.target)

  // 낮(0)과 밤(1) 사이 색 ---------------------------------------------------
  let dark = 0; const lerp = (c, n) => c.set(DAY[n]).lerp(tmp.set(NIGHT[n]), dark), tmp = col(), noon = col().set('#fff1d6'), moon = col().set('#9db8ff')
  function paintColors() {
    for (const n in mats) for (const m of mats[n]) lerp(m.color, n)
    lerp(U.uWall.value, 'wall'); lerp(U.uGlass.value, 'glass'); lerp(U.uFade.value, 'fade'); U.uNight.value = dark
    U.uPal.value.forEach((c, i) => c.set(DAY.pal[i]).lerp(tmp.set(NIGHT.pal[i]), dark))
    sky.intensity = 2.7 - 1.75 * dark; sun.intensity = 2 - 1.5 * dark; sun.color.copy(noon).lerp(moon, dark); shade.material.opacity = (.22 + .13 * dark) * grown
  }

  // 시점 -------------------------------------------------------------------
  const v = new T.Vector3(), ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), s = { x: 0, y: 0, k: .06, az: AZ, tilt: TILT }
  let W = 0, H = 0, whole = .05, grown = 0
  function look(q = s) {
    const d = H / (2 * q.k * TAN) * .95, st = Math.sin(q.tilt), ct = Math.cos(q.tilt)
    cam.aspect = W / H; cam.near = Math.max(2, d * .04); cam.far = d * 4 + 12000
    cam.up.set(Math.sin(q.az), 0, -Math.cos(q.az)).multiplyScalar(ct).add(v.set(0, st + 1e-4, 0))
    cam.position.set(q.x - Math.sin(q.az) * st * d, ct * d, q.y + Math.cos(q.az) * st * d)
    cam.lookAt(q.x, 0, q.y); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  }
  const pos = (x, y, h = 0) => { v.set(x, h, y).project(cam); return v.z > 1 ? [-999, -999] : [(v.x + 1) * W / 2, (1 - v.y) * H / 2] }
  const onGround = (px, py) => { ray.setFromCamera(new T.Vector2(px / W * 2 - 1, 1 - py / H * 2), cam); const q = ray.ray.intersectPlane(ground, new T.Vector3()); return q && q.distanceTo(cam.position) < 9e4 ? [q.x, q.z] : null }
  const [bx0, by0, bx1, by1] = cityBox, clamp = q => { q.k = Math.min(2.6, Math.max(whole * .8, q.k)); q.tilt = Math.min(1.2, Math.max(0, q.tilt)); q.x = Math.min(bx1, Math.max(bx0, q.x)); q.y = Math.min(by1, Math.max(by0, q.y)); return q }
  // 점들이 여백 안에 꼭 맞게 들어오는 시점을 찾는다. 원근이 있어 몇 번 고쳐 가며 맞춘다
  function aim(P, pad, q, max = 1.3) {
    const e = { ...s, ...q }, [a, b, c, d] = boxOf(P), [t, r, m, l] = pad; e.x = (a + c) / 2; e.y = (b + d) / 2; e.k = Math.min(max, Math.min(W, H) / Math.max(300, c - a, d - b))
    for (let i = 0; i < 9; i++) {
      look(e); const [x0, y0, x1, y1] = boxOf(P.map(p => pos(...p))), f = Math.min((W - l - r) / Math.max(1, x1 - x0), (H - t - m) / Math.max(1, y1 - y0)), u = onGround((x0 + x1) / 2, (y0 + y1) / 2), w = onGround((l + W - r) / 2, (t + H - m) / 2)
      if (u && w) { e.x += u[0] - w[0]; e.y += u[1] - w[1] } e.k = Math.min(max, Math.max(.01, e.k * Math.min(3, Math.max(.33, f))))
    }
    look(); return e
  }

  // 화면에 올릴 것: 업체 간판, 동네 이름표, 역과 길잡이 건물 이름 ------------------
  let view = { pins: [], lands: [], frame: null, lit: '', ring: null, me: null, at: '' }, signs = [], used = [], big = false, key = ''
  const font = getComputedStyle(document.body).fontFamily, byId = new Map(shops.map(p => [p.id, p])), near = () => !!view.frame || s.k > whole * 2.3
  const stations = base.stations.filter(a => rub([...city], a[1], a[2]) < 60 || land(a[1], a[2])), ui = () => { const o = box.getBoundingClientRect(); return [...box.parentNode.querySelectorAll('[data-ui24]')].filter(e => e.offsetWidth && !e.hidden).map(e => { const r = e.getBoundingClientRect(); return [r.left - o.left - 4, r.top - o.top - 4, r.right - o.left + 4, r.bottom - o.top + 4] }).filter(r => r[3] > 0 && r[1] < H) }
  let bars = []
  function makeSigns() {
    holder.textContent = ''; signs = []; tight = 0; cap = 99; skip = false
    for (const p of view.pins) {
      const q = byId.get(p.id); if (!q) continue
      const b = document.createElement('button'); b.className = 'pin24 sign24 c' + q.c; b.dataset.pin = p.id; b.setAttribute('aria-label', (p.no ? p.no + '번 ' : '') + p.id + ' ' + p.kind)
      const n = document.createElement('b'), t = document.createElement('span'); if (p.no) n.textContent = p.no; else { const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), d = document.createElementNS('http://www.w3.org/2000/svg', 'path'); v.setAttribute('viewBox', '0 0 24 24'); v.setAttribute('aria-hidden', 'true'); d.setAttribute('d', q.i); v.append(d); n.append(v) } t.textContent = p.id; b.append(n, t); holder.append(b); signs.push({ el: b, x: q.x, y: q.y, h: roof[p.id] || 0, c: q.c, id: p.id, up: 0, full: 1 })
    }
    for (const d of view.lands) {
      const at = lands.find(q => q.name === d.name)?.mid; if (!at) continue
      const b = document.createElement('button'); b.className = 'land24'; b.dataset.land = d.name; b.setAttribute('aria-label', d.name + ' ' + d.n + '곳'); const n = document.createElement('b'); n.textContent = d.n; b.append(d.name, n); holder.append(b); signs.push({ el: b, land: d.name, x: at[0], y: at[1], h: 0, up: 0, full: 1 })
    }
    measure()
  }
  const measure = () => { for (const a of signs) { a.el.classList.remove('mini24'); a.el.hidden = false } for (const a of signs) a.w = a.el.offsetWidth || 96; for (const a of signs) { a.el.classList.toggle('mini24', !a.full); a.el.hidden = !a.show } }
  const mark = () => { for (const a of signs) if (a.id) a.el.setAttribute('aria-pressed', String(a.id === view.at)) }
  // 간판 자리 후보: 기둥이 짧고 덜 비켜난 것부터. 이름이 안 들어가면 번호만 남기고 둘레로 넓혀 찾는다
  // d 는 옆으로 비켜난 정도(이름이 있으면 간판 반쪽이 1, 번호만 있으면 화면 칸), u 는 기둥 높이. 0 보다 작으면 자리 아래에 매단다
  const rank = (us, ds, cost) => us.flatMap(u => ds.map(d => [d, u, (u < 0 ? 26 - u : u) + Math.abs(d) * cost])).sort((p, q) => p[2] - q[2])
  const WIDE = rank([16, 34, 51, 69, 86, 104, 121, -46], [0, 1, -1, .5, -.5], 1), TOWN = rank([12, 28, 44, 60, 76, 92, 108, 124, 140, -38, -54], [0, .5, -.5, 1, -1, 1.6, -1.6, 2.2, -2.2, 3, -3], 15), MINI = rank([10, 43, 76, 109, 142, 175, -40, -73], [0, 34, -34, 68, -68, 102, -102], .45)
  const beside = (a, b, w) => [[a + 10, b - 9, a + 14 + w, b + 9], [a - 14 - w, b - 9, a - 10, b + 9], [a - w / 2 - 2, b + 9, a + w / 2 + 2, b + 26], [a - w / 2 - 2, b - 26, a + w / 2 + 2, b - 9]]
  let live = false, rails = [], cap = 99, tight = 0, skip = false   // cap: 이름까지 넣을 간판 수. 자리가 모자라면 줄이고, 그때 크기(tight)보다 20% 넘게 확대하면 되돌린다. skip: 줄여도 모자라면 자리 없는 간판만 쉬게 한다
  function place() {
    used = bars.map(r => [...r]); live = false; const close = near(), poles = [], names = () => n < cap; let lack = 0, n = 0; if (s.k > tight * 1.2) { cap = 99; skip = false }
    const hit = b => used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])
    rails = []; if (close) for (const [t, x, y] of stations) {
      const [a, b] = pos(x, y); if (a < 8 || b < 8 || a > W - 8 || b > H - 8 || hit([a - 6, b - 8, a + 6, b + 8])) continue
      const e = { t, a, b }; rails.push(e); used.push([a - 9, b - 9, a + 9, b + 9])
      if (view.ring && Math.hypot(x - view.ring.x, y - view.ring.y) < 60) { g.font = '700 12.5px ' + font; const w = g.measureText(t).width; e.box = beside(a, b, w).find(q => q[0] > 3 && q[2] < W - 3 && !hit(q)); if (e.box) used.push(e.box) }
    }
    for (const a of signs) { [a.gx, a.gy] = pos(a.x, a.y); [a.rx, a.ry] = a.h ? pos(a.x, a.y, a.h * grown) : [a.gx, a.gy]; a.top = !!a.id && a.id === view.at }
    // 고른 업체, 그다음은 앞(화면 아래)에 있는 것부터 자리를 잡는다. 그래야 뒤쪽 기둥이 앞 간판을 가로지르지 않는다
    for (const a of [...signs].sort((p, q) => q.top - p.top || !!q.hard - !!p.hard || q.ry - p.ry)) {   // hard: 지난번에 자리가 없던 동네 이름표는 먼저 고르게 한다
      const { gx, gy, rx, ry, top } = a
      if ((a.land ? close : !close) || gx < -6 || gx > W + 6 || gy < 10 || gy > H + 24) { if (a.show) { a.show = false; a.el.hidden = true } continue }
      const at = (full, d, up) => { const w = full ? a.w : SIGN, x = Math.min(W - w - 4, Math.max(4, rx - w / 2 + (full ? d * (w / 2 - 15) : d))); return [full, d, up, x, ry - up - SIGN, w] }
      const free = q => q[4] >= 4 && q[4] + SIGN <= H - 3 && !hit([q[3] - 2, q[4] - 2, q[3] + q[5] + 2, q[4] + SIGN + 2])
      let got = a.show && a.to && at(...a.to); if (!got || !free(got) || top && !got[0] || got[0] && !names() && !top && !a.land || !got[0] && a.wait-- < 1) { got = null; a.wait = 12 }   // 지난번 자리가 비어 있으면 그대로 두어 움직이는 동안 튀지 않게 한다
      for (const full of a.land || top ? [1] : names() ? [1, 0] : [0]) { if (got) break; for (const [d, up] of a.land ? TOWN : full ? WIDE : MINI) { const q = at(full, d, up); if (free(q)) { got = q; break } } }
      if (!got && skip && !top && !a.land) { if (a.show) { a.show = false; a.el.hidden = true } continue }
      if (!got) { lack++; if (a.land && !a.hard) a.hard = live = true; got = at(a.land || top ? 1 : 0, 0, 12); got[4] = Math.max(4, got[4]) }
      const [full, d, up, x, , w] = got; a.to = [full, d, up]; if (full && !top) n++
      if (!a.show) { a.show = true; a.el.hidden = false; a.up = still.matches ? up : Math.max(0, up - 14); a.px = x - rx }
      if (a.full !== full) { a.full = full; a.el.classList.toggle('mini24', !full); a.px = x - rx }
      const go = still.matches ? 1 : .22; a.up += (up - a.up) * go; a.px += (x - rx - a.px) * go; if (Math.abs(up - a.up) + Math.abs(x - rx - a.px) > .6) live = true; else { a.up = up; a.px = x - rx }
      const y = Math.max(4, ry - a.up - SIGN), left = rx + a.px; a.el.style.transform = 'translate(' + left.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'
      used.push([x - 2, ry - up - SIGN - 2, x + w + 2, ry - up + 2]); poles.push([a, rx, ry, Math.min(left + w - 13, Math.max(left + 13, rx)), y + SIGN / 2 > ry ? y + 2 : y + SIGN - 2])
    }
    if (lack && close && n) { if (!view.frame && n < 8) skip = true; else cap = Math.floor(n * .6); tight = s.k; live = true }
    return poles.reverse()
  }
  let streets = []
  function overlay(poles) {
    const d = sharp(), night = dark > .5, halo = night ? '#0f1730' : '#ffffff', ink = night ? '#dfe6fb' : '#33473f'
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = g.lineCap = 'round'
    for (const [a, x, y, tx, ty] of poles) {
      const c = a.land ? (night ? '#f0d698' : '#17483f') : (night ? BEAM : POLE)[a.c], w = a.land ? 2.2 : 3; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.lineWidth = w + 2; g.strokeStyle = night ? '#0f1730cc' : '#ffffffd9'; g.stroke(); g.lineWidth = w; g.strokeStyle = c; g.stroke()
      g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.6; g.stroke(); used.push([x - 6, y - 6, x + 6, y + 6])
    }
    const free = b => b[0] > 3 && b[1] > 3 && b[2] < W - 3 && b[3] < H - 3 && !used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1])
    const word = (t, x, y, size, color, weight = 700) => { g.font = weight + ' ' + size + 'px ' + font; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 3.6; g.strokeStyle = halo; g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y) }
    if (view.me) { const [x, y] = pos(...view.me); g.beginPath(); g.arc(x, y, 8, 0, 7); g.fillStyle = INK.me; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); used.push([x - 11, y - 11, x + 11, y + 11]) }
    const close = near(), stop = (t, a, b, l) => { used.push(l, [a - 7, b - 8, a + 7, b + 8]); g.beginPath(); g.roundRect(a - 5, b - 5, 10, 10, 3); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = night ? '#6fa6ff' : '#1f56a5'; g.stroke(); word(t, l[0] + 2, (l[1] + l[3]) / 2 + .5, 12.5, night ? '#a9c9ff' : '#163e78', 800) }
    g.font = '700 12.5px ' + font; let n = phone ? 4 : 99
    if (close) for (const { t, a, b, box: l } of rails) { g.font = '700 12.5px ' + font; const q = l || beside(a, b, g.measureText(t).width).find(free); if (q) stop(t, a, b, q) }
    else for (const [t, x, y] of stations) {
      const [a, b] = pos(x, y); g.font = '700 12.5px ' + font; const l = n && a > 8 && b > 8 && a < W - 8 && b < H - 8 && free([a - 6, b - 8, a + 6, b + 8]) && beside(a, b, g.measureText(t).width).find(free); if (l) { n--; stop(t, a, b, l) }
    }
    if (!close) for (const m of parts) {   // 구 이름
      const [a, b] = pos(m.x, m.y); g.font = '800 17px ' + font; const w = g.measureText(m.name).width; const l = [[0, 0], [0, 34], [0, -34], [46, 0], [-46, 0], [46, 34], [-46, 34], [46, -34], [-46, -34], [0, 64], [0, -64]].map(([x, y]) => [a + x - w / 2 - 3, b + y - 11, a + x + w / 2 + 3, b + y + 11]).find(free)
      if (l) { used.push(l); g.globalAlpha = .82; word(m.name, l[0] + 3, (l[1] + l[3]) / 2, 17, night ? '#c6d2f5' : '#2f5a4e', 800); g.globalAlpha = 1 }
    }
    if (close && !view.frame) for (const d of lands) {   // 가까이서 둘러볼 때는 동네 이름을 옅게 깔아 길잡이로 쓴다
      const [a, b] = pos(...d.mid); g.font = '700 13px ' + font; const w = g.measureText(d.name).width, l = [a - w / 2 - 3, b - 9, a + w / 2 + 3, b + 9]; if (free(l)) { used.push(l); word(d.name, l[0] + 3, b, 13, night ? '#b9c6ee' : '#5b6b66', 700) }
    }
    const deep = s.k > .3 ? 3 : s.k > .13 ? 2 : phone ? 0 : 1
    for (const m of marks) {
      if (m.tier > deep) continue; const [a, b] = pos(m.x, m.y, (m.h || 0) * grown); if (a < 8 || b < 20 || a > W - 8 || b > H - 8) continue; g.font = '600 11.5px ' + font; const w = g.measureText(m.name).width, l = [a - w / 2 - 2, b - 18, a + w / 2 + 2, b - 2]; if (!free(l)) continue
      used.push(l); g.beginPath(); g.arc(a, b + 2, 2.6, 0, 7); g.fillStyle = ink; g.fill(); word(m.name, l[0] + 2, b - 9.5, 11.5, ink, 600)
    }
    // 가까이서 볼 때는 큰길 이름을 적는다. 적던 자리를 먼저 골라 움직이는 동안 이리저리 튀지 않게 한다
    streets = []
    if (s.k > .2) for (let i = 0, left = W < 700 ? 3 : 6; i < roads.length && left; i++) {
      const r = roads[i], l = []; r.at.forEach((q, j) => { const [a, b] = pos(...q); if (a > 16 && a < W - 16 && b > 14 && b < H - 12) l.push([a, b, j === r.was ? -1 : Math.hypot(a - W / 2, b - H / 2), j]) }); r.was = -1; if (!l.length) continue
      g.font = '600 11.5px ' + font; const w = g.measureText(r.name).width / 2 + 2, q = l.sort((p, q) => p[2] - q[2]).find(([a, b]) => free([a - w, b - 8, a + w, b + 8]))
      if (q) { r.was = q[3]; left--; const l = [q[0] - w, q[1] - 8, q[0] + w, q[1] + 8]; used.push(l); streets.push({ n: r.name, b: l }); word(r.name, q[0] - w + 2, q[1], 11.5, night ? '#e9cf94' : '#80601a', 600) }
    }
  }

  // 그리기 -----------------------------------------------------------------
  // 느린 기기에서는 움직이는 동안만 단계(low 0~3)를 낮춘다. 멈추면 다시 선명하게 그린다
  let raf = 0, idle = 0, low = phone ? 1 : 0, res = 0, slow = 0, fast = 0, last = 0, ups = 0, cast = null, seen = true, stopped = false
  const acts = new Map(), setRes = r => { if (r !== res) { res = r; R.setPixelRatio(r); R.setSize(W, H, false) } }, paint = () => { if (!raf && seen && !stopped) raf = requestAnimationFrame(frame) }
  function pace(t) {
    const d = t - last; last = t; if (d > 400 || d <= 0) return
    if (d > 40) { fast = 0; if (++slow >= 5 && low < 3) { low++; slow = 0 } } else { slow = Math.max(0, slow - .5); if (d < 20 && ++fast > 240 && low && ups < 2) { low--; ups++; fast = 0 } }
  }
  function shadow() {
    if (cast && Math.hypot(cast.x - s.x, cast.y - s.y) * s.k < W * .12 && Math.abs(Math.log(cast.k / s.k)) < .15) return
    cast = { ...s }; const e = Math.min(6800, Math.max(400, .85 * Math.max(W, H) / s.k)), c = sun.shadow.camera
    sun.position.set(s.x - e, e * 1.7 + 300, s.y + e * .75); sun.target.position.set(s.x, 0, s.y); c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = e * 5 + 1500; c.updateProjectionMatrix(); R.shadowMap.needsUpdate = true
  }
  const M = new T.Matrix4(), tint = col()
  function detail() {
    lanes.visible = s.k > .09; lines.visible = s.k < .4
    for (const m of town) if (m.userData.small) m.visible = s.k > [.03, .035, .09, .16][low]
    const n = Math.min(1, Math.max(.35, s.k / .2)) * (low > 1 ? .5 : 1); for (const w of woods) w.count = Math.ceil(w.userData.n * n); U.uPlain.value = low > 2 ? 1 : 0
    const wide = Math.max(8, 6 / s.k), l = view.pins.map(p => byId.get(p.id)).filter(Boolean).slice(0, 60); beam.count = spot.count = grown < .4 ? 0 : l.length
    l.forEach((p, i) => { const w = p.id === view.at ? 1.6 : 1, h = ((roof[p.id] || 0) + (near() ? 30 : 46) / s.k * w) * grown; tint.set(BEAM[p.c]); beam.setMatrixAt(i, M.makeScale(wide * w * .7, h, wide * w * .7).setPosition(p.x, 0, p.y)); beam.setColorAt(i, tint); spot.setMatrixAt(i, M.makeScale(wide * 2.6 * w, 1, wide * 2.6 * w).setPosition(p.x, 0, p.y)); spot.setColorAt(i, tint) })
    for (const m of [beam, spot]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true }
  }
  let az0 = null, near0 = null
  function draw() {
    look(); detail(); const p = place(); R.render(scene, cam); overlay(p)
    if (az0 !== s.az) on.turn?.(az0 = s.az); if (near0 !== near()) { near0 = near(); on.near?.() }
  }
  function frame(t) {
    raf = 0; if (!W) return; pace(t); for (const [k, f] of [...acts]) if (f(t) === false && acts.get(k) === f) acts.delete(k)
    setRes([sharp(), Math.min(1.5, sharp()), 1, .8][low]); draw(); clearTimeout(idle)
    if (acts.size || live) paint(); else idle = setTimeout(() => { if (!W || stopped) return; const l = low; low = Math.min(low, 1); shadow(); setRes(sharp()); draw(); low = l }, 140)
  }
  // 이름 붙인 움직임. 같은 이름은 새것이 앞의 것을 대신한다. ms 동안 0 에서 1 로 간다
  const run = (name, ms, f, end) => { if (still.matches || !ms) { acts.delete(name); f(1); end?.(); return paint() } let t0 = 0; acts.set(name, t => { t0 ||= t; const p = Math.min(1, (t - t0) / ms); f(p); if (p === 1) { acts.delete(name); end?.(); return false } }); last = 0; paint() }
  const halt = () => { acts.delete('fly'); acts.delete('spin') }
  function go(to, ms = 1100) {
    halt(); const o = { ...s }, e = clamp({ ...s, ...to }); e.az = o.az + Math.atan2(Math.sin(e.az - o.az), Math.cos(e.az - o.az))
    const dip = Math.min(1, Math.hypot(e.x - o.x, e.y - o.y) * o.k / W) * .32
    run('fly', ms, p => { const q = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; for (const n of ['x', 'y', 'az', 'tilt']) s[n] = o[n] + (e[n] - o[n]) * q; s.k = o.k * (e.k / o.k) ** q * (1 - dip * Math.sin(Math.PI * p)) }, shadow)
  }
  const spin = (ms = 9000) => { if (still.matches || low > 2) return; let t0 = 0, was = 0; acts.set('spin', t => { t0 ||= was = t; const d = Math.min(50, t - was), p = (t - t0) / ms; was = t; s.az += d * .00011 * Math.min(1, p * 6, (1 - p) * 6); if (p >= 1) { shadow(); return false } }); last = 0; paint() }

  // 지금 볼 곳 ----------------------------------------------------------------
  const pads = () => { const c = bars.filter(r => r[1] > H * .45).reduce((m, r) => r[2] - r[0] > W * .6 ? Math.max(m, H - r[1]) : m, 0), wide = W > 700; return [wide ? 96 : 104, wide ? 90 : 34, c ? c + 16 : wide ? 40 : 30, wide ? 60 : 30] }
  function target() {
    bars = ui(); const p = byId.get(view.at), pad = view.pad || pads()   // with, pad: 위치 그림을 찍을 때만 쓴다. 가까운 역까지 한 화면에 담는다
    if (p) { const h = roof[p.id] || 10, r = W > 700 ? 190 : 130; return aim([...(view.with || []).map(q => [...q, 0]), [p.x - r, p.y - r * .6, 0], [p.x + r, p.y - r * .6, 0], [p.x - r, p.y + r * .6, 0], [p.x + r, p.y + r * .6, 0], [p.x, p.y, h]], pad, { tilt: 1.02 }, 1.5) }
    if (view.frame) { const P = view.frame.map(q => [q[0], q[1], 0]), [a, b, c, d] = boxOf(P), x = (a + c) / 2, y = (b + d) / 2, r = 330; return aim([...P, ...view.pins.filter(q => q.no).map(q => byId.get(q.id)).filter(Boolean).map(q => [q.x, q.y, roof[q.id] || 0]), [x - r, y, 0], [x + r, y, 0]], pad, { tilt: TILT }, 1) }
    return null
  }
  const home = q => aim([...city.map(p => [...p, 0]), ...city.filter((_, i) => i % 3 === 0).map(p => [...p, -DEEP])], W > 700 ? [54, 24, 26, 24] : W > H ? [32, 62, 10, 62] : [66, 6, 10, 6], { az: AZ, tilt: W > 700 ? TILT : .8, ...q })
  // 처음 화면: 가게가 가장 많이 모인 곳을 가까이서 본다. 열자마자 서 있는 건물과 간판이 보이게
  function front() {
    const l = view.pins.map(p => byId.get(p.id)).filter(Boolean); if (!l.length) return home()
    // 업체 순서는 매일 바뀌므로 수가 같으면 더 촘촘한 쪽을 골라 늘 같은 곳이 나오게 한다. 작은 화면은 이름이 들어갈 만큼만 담고, 흩어져 있으면 넓혀 본다
    const n = Math.min(16, Math.max(7, Math.round(W * H / 16000))), group = (p, r) => { const g = l.map(q => [Math.hypot(q.x - p.x, q.y - p.y), q]).filter(e => e[0] < r).sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1)).slice(0, n); return { l: g.map(e => e[1]), far: g.reduce((m, e) => m + e[0], 0), id: p.id } }
    let r = W > 700 ? 1500 : 1150, best; do { best = l.map(p => group(p, r)).sort((a, b) => b.l.length - a.l.length || a.far - b.far || (a.id < b.id ? -1 : 1))[0].l; r *= 1.3 } while (best.length < Math.min(4, l.length / 2) && r < 5000)
    const [a, b, c, d] = boxOf(best.map(q => [q.x, q.y])), x = (a + c) / 2, y = (b + d) / 2
    const t = aim([...best.map(q => [q.x, q.y, roof[q.id] || 0]), [x - 500, y, 0], [x + 500, y, 0]], W > 700 ? [84, 84, 34, 34] : [Math.min(76, H * .2), 26, 24, 26], { az: AZ, tilt: TILT }, .8); t.k = Math.max(t.k, whole * 2.6); return t
  }
  let face = front, from = null, set = null   // face: 고른 것이 없을 때 볼 곳, from: 업체를 고르기 전에 보던 곳, set: 마지막으로 맞춰 둔 시점
  const kept = () => !!set && ['x', 'y', 'k', 'az', 'tilt'].every(n => Math.abs(s[n] - set[n]) < 1e-6 * (1 + Math.abs(s[n])))   // 손으로 옮기지 않았는지
  function setLit(name) {
    const i = lands.findIndex(d => d.name === name), d = lands[i], from = U.uDim.value, to = d ? .8 : 0
    if (d) {
      const P = [], K = [], I = [], top = 150; U.uSel.value = i
      for (const m of [spotOn, hedge, fence]) m.geometry.dispose()
      spotOn.geometry = area(d.rings); hedge.geometry = ribbon(d.rings.map(r => [...r, r[0]]), 20)
      for (const r of d.rings) r.forEach(([x, y], j) => { const [a, b] = r[(j + 1) % r.length], n = P.length / 3; P.push(x, 0, y, a, 0, b, x, top, y, a, top, b); K.push(1, 1, 1, .75, 1, 1, 1, .75, 1, 1, 1, 0, 1, 1, 1, 0); I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2) })
      fence.geometry = geo(P, I); fence.geometry.setAttribute('color', new T.Float32BufferAttribute(K, 4))
    }
    for (const m of [spotOn, hedge, fence]) m.visible = !!d
    run('lit', 600, p => { const q = from + (to - from) * p; U.uDim.value = q; veil.material.opacity = q * .8; fence.material.opacity = q * (.5 + .3 * dark) }, () => { if (!d) U.uSel.value = -1 })
  }
  let litNow = '', glad = ''
  function choose(id) {   // 고른 업체의 건물만 금색으로
    if (id === glad) return
    for (const n of [glad, id]) { const r = part[n]; if (r) for (let i = r[0]; i < r[0] + r[1]; i++) tags.setX(i, n === id ? 14 : r[2]) }
    glad = id; tags.needsUpdate = true
  }
  const settle = (ms, to) => { const t = set = clamp(to || target() || face()); go(t, ms); if (view.at && !still.matches) { const f = acts.get('fly'); if (f) acts.set('fly', t2 => { const r = f(t2); if (r === false && view.at) spin(); return r }) } }
  // 업체나 조건이 바뀌면 부른다. 볼 곳이 그대로면 시점은 건드리지 않는다
  function show(next, ms = 1200) {
    const old = view, was = JSON.stringify([view.frame, view.at]), k = JSON.stringify([next.pins, next.lands]), fresh = k !== key; view = next
    if (fresh) { key = k; makeSigns() }
    mark(); choose(view.at); if (view.lit !== litNow) setLit(litNow = view.lit)
    disc.visible = rim.visible = !!view.ring; if (view.ring) for (const m of [disc, rim]) { m.position.set(view.ring.x, 0, view.ring.y); m.scale.set(view.ring.r, 1, view.ring.r) }
    bars = ui()
    if (JSON.stringify([view.frame, view.at]) !== was) {
      // 둘러보다가 업체를 고르면 보던 자리를 적어 두고, 놓으면 그 자리로 돌아간다
      if (view.frame) from = null; else if (view.at && !old.at) from = old.frame ? null : { ...s }
      const b = !view.frame && !view.at && from; if (b) from = null; settle(ms, b)
    } else if (fresh && grown && !view.frame && !view.at && near()) {   // 조건을 바꾸면 그 가게들이 모인 곳으로 간다. 손으로 옮겨 둔 자리면 보이는 가게가 하나도 없을 때만
      look(); if (face === front && (acts.has('fly') || kept()) || !view.pins.some(p => { const q = byId.get(p.id), [x, y] = q ? pos(q.x, q.y) : [-1, -1]; return x > 0 && y > 0 && x < W && y < H })) settle(ms, front())
    }
    paint()
  }

  // 손으로 움직이기: 멀리서는 끌면 돌아가고, 가까이서는 끌면 옮겨진다 --------------------
  function zoomAt(f, px = W / 2, py = H / 2, ms = 0) {
    if (ms) { const o = { ...s }, e = clamp({ ...s, k: s.k * f }); return go({ k: e.k, x: o.x, y: o.y }, ms) }
    halt(); look(); const p = onGround(px, py); s.k *= f; clamp(s); look(); const q = onGround(px, py); if (p && q) { s.x += p[0] - q[0]; s.y += p[1] - q[1]; clamp(s) } paint()
  }
  const pt = new Map(), at = e => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }; let moved = 0, grab = null, turn = false, awake = false, told = 0
  const isUi = e => e.target.closest?.('[data-ui24]')
  box.addEventListener('contextmenu', e => { if (!isUi(e)) e.preventDefault() })
  box.addEventListener('pointerdown', e => { if (isUi(e) || stopped) return; if (!pt.size) moved = 0; pt.set(e.pointerId, at(e)); awake = true; halt(); look(); turn = e.button === 2 || e.ctrlKey || e.shiftKey || s.k < whole * 1.7; grab = onGround(...at(e)) })
  box.addEventListener('pointermove', e => {
    const o = pt.get(e.pointerId); if (!o) return; const n = at(e), dx = n[0] - o[0], dy = n[1] - o[1]; pt.set(e.pointerId, n)
    if (pt.size === 1) {
      moved += Math.hypot(dx, dy); if (moved < 7) return; if (!box.hasPointerCapture(e.pointerId)) { try { box.setPointerCapture(e.pointerId) } catch {} on.grab?.() }
      if (turn) { s.az -= dx * .0065; if (e.pointerType === 'mouse' || big) s.tilt -= dy * .004 } else { look(); const q = onGround(...n); if (q && grab && n[1] > H * .1) { s.x += grab[0] - q[0]; s.y += grab[1] - q[1] } }
      clamp(s); return paint()
    }
    if (moved < 99) on.grab?.(); moved = 99; const q = [...pt].find(([i]) => i !== e.pointerId)[1], f = Math.hypot(n[0] - q[0], n[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1])); let r = Math.atan2(n[1] - q[1], n[0] - q[0]) - Math.atan2(o[1] - q[1], o[0] - q[0]); r = Math.atan2(Math.sin(r), Math.cos(r))
    s.az -= r; zoomAt(f, (n[0] + q[0]) / 2, (n[1] + q[1]) / 2)
    look(); const a = onGround((o[0] + q[0]) / 2, (o[1] + q[1]) / 2), b = onGround((n[0] + q[0]) / 2, (n[1] + q[1]) / 2); if (a && b) { s.x += a[0] - b[0]; s.y += a[1] - b[1]; clamp(s) }
  })
  const lift2 = e => { if (!pt.delete(e.pointerId)) return; if (pt.size) { look(); grab = onGround(...[...pt.values()][0]); turn = false } else if (moved > 6) paint() }
  box.addEventListener('pointerup', lift2); box.addEventListener('pointercancel', lift2)
  box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') awake = false })
  box.addEventListener('click', e => { if (moved > 6 && !isUi(e)) { e.stopPropagation(); e.preventDefault() } }, true)   // 끌고 놓은 것은 누른 것이 아니다
  cv.addEventListener('click', e => {
    const [x, y] = at(e); look(); let best = null, d = 26
    if (near()) for (const p of view.pins) { const q = byId.get(p.id); if (q) for (const h of [0, roof[p.id] || 0]) { const [a, b] = pos(q.x, q.y, h), m = Math.hypot(a - x, b - y); if (m < d) { d = m; best = p.id } } }
    if (best) return on.pick(best); const q = onGround(x, y), i = q ? landAt(...q) : -1; on.land(i < 0 ? '' : lands[i].name)
  })
  cv.addEventListener('dblclick', e => zoomAt(1.8, ...at(e)))
  box.addEventListener('wheel', e => {
    if (isUi(e) || stopped) return
    if (!big && !awake && !e.ctrlKey) { if (Date.now() - told > 9000) { told = Date.now(); on.hint?.('지도를 한 번 누르면 휠로 확대할 수 있어요.') } return }
    e.preventDefault(); on.grab?.(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016) * (e.deltaMode ? 24 : 1)), ...at(e))
  }, { passive: false })
  cv.addEventListener('keydown', e => {
    const m = 70 / s.k, d = { ArrowLeft: [-m, 0], ArrowRight: [m, 0], ArrowUp: [0, -m], ArrowDown: [0, m] }[e.key]
    if (d && (e.shiftKey || s.k < whole * 1.7)) { halt(); s.az += Math.sign(d[0]) * .12; s.tilt -= Math.sign(d[1]) * .08; clamp(s); paint() }
    else if (d) { halt(); s.x += d[0] * Math.cos(s.az) - d[1] * Math.sin(s.az); s.y += d[0] * Math.sin(s.az) + d[1] * Math.cos(s.az); clamp(s); paint() }
    else if (e.key === '+' || e.key === '=') zoomAt(1.4); else if (e.key === '-') zoomAt(1 / 1.4); else return
    e.preventDefault()
  })
  let dead = 0; gl.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = setTimeout(() => on.fail?.(), 5000) }); gl.addEventListener('webglcontextrestored', () => { clearTimeout(dead); cast = null; paint() })

  // 크기가 바뀌면 보던 곳을 다시 맞춘다
  const size = () => { W = box.clientWidth; H = box.clientHeight; const small = W < 500 || H < 360; SIGN = small ? 28 : 32; box.classList.toggle('small24', small); tight = 0; cap = 99; skip = false; const d = sharp(); cv.width = W * d; cv.height = H * d; res = 0; if (W) { R.setPixelRatio(d); R.setSize(W, H, false); whole = home().k; bars = ui() } }
  const ro = new ResizeObserver(() => { if (stopped || !box.clientWidth || box.clientWidth === W && box.clientHeight === H) return; const busy = acts.has('fly'), still = kept(), close = near(); size(); measure()
    // 맞춰 둔 시점 그대로면 새 크기에 다시 맞추고, 손으로 옮겨 놓은 시점이면 그 자리를 지킨다
    if (busy) settle(700); else if (still) Object.assign(s, set = clamp(target() || face())); else if (!close) Object.assign(s, clamp(home({ az: s.az, tilt: s.tilt }))); cast = null; paint() })
  const io = new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; paint() })

  gl.style.opacity = 0; box.prepend(gl, cv); size(); if (!W) throw new Error('no size'); grown = still.matches ? 1 : 0
  Object.assign(s, home()); await R.compileAsync?.(scene, cam)
  document.fonts?.ready.then(() => { measure(); paint() })
  return {
    // 움직임 없이 지금 볼 곳을 바로 선명하게 그린다. 위치 그림을 찍을 때 쓴다
    snap() { low = 0; cast = null; shadow(); setRes(sharp()); for (let i = 0; i < 60; i++) { look(); place(); if (!live) break } draw() },
    show, near, spin, zoom: f => zoomAt(f, W / 2, H / 2, 350), turn: (a = Math.PI / 4) => go({ az: s.az + a }, 700), paint,
    get state() { return { ...s, whole, near: near(), low, W, H, signs: signs.filter(a => a.show).map(a => ({ id: a.id, land: a.land, full: !!a.full, w: a.full ? a.w : SIGN })), streets, busy: acts.size > 0 || live || !!raf, calls: R.info.render.calls, triangles: R.info.render.triangles } },
    home(ms = 1100) { face = home; from = null; settle(ms, home()) }, front(ms = 1100) { face = front; from = null; settle(ms) }, pos,
    night(yes, ms = 900) { const a = dark, b = yes ? 1 : 0; run('night', ms, p => { dark = a + (b - a) * p; paintColors() }) },
    // 처음 한 번: 부천 전체에서 도심으로 날아들며 가운데부터 건물이 올라온다
    rise() { ro.observe(box); io.observe(box); gl.style.opacity = ''; if (!view.frame && !view.at) settle(2600); paintColors(); sun.shadow.intensity = 0; shadow(); run('grow', 1500, p => { grown = p; U.uGrow.value = p; sun.shadow.intensity = Math.max(0, p * 2 - 1); paintColors() }) },
    big(yes) { big = yes }, stop(yes) { stopped = yes; key = ''; if (yes) acts.clear(); else if (box.clientWidth) { size(); cast = null; Object.assign(s, set = clamp(target() || face())); paint() } },
  }
}
