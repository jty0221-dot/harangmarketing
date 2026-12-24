// 3D 엔진. map.js 의 createMap 과 같은 방식으로 쓴다. 건물은 buildings.json 의 외곽선을 높이만큼 세운다.
// openMap 이 three.js 를 받아 3D 로 열고, 안 되는 기기에서는 평면 지도로 연다.
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

async function openMap(box, base, opt) {
  const wait = box.appendChild(Object.assign(document.createElement('div'), { className: 'wait', textContent: '건물을 세우는 중입니다' }));
  try {
    const [T, b] = await Promise.all([import(THREE_URL), load('buildings')]);
    await new Promise(r => setTimeout(r, 30));
    const m = createMap3D(box, base, opt, T, b);
    box.classList.add('is3d');
    const n = Math.round(b.filter(x => x[1] & 1).length / b.length * 100);
    m.unknown = Math.round(b.filter(x => x[1] < 2).length / b.length * 100);
    if (n) box.querySelector('.src').textContent += ` · 건물 높이 ${n}%는 추정`;
    return m;
  } catch (e) {
    console.warn('3D 를 열지 못해 평면 지도로 엽니다.', e);
    return createMap(box, base, opt);
  } finally { wait.remove(); }
}

// opt.vivid 이면 컬러판: 건물마다 용도 색, 창문, 나무, 어두운 화면에서는 불 켜진 야경. <html class="vivid"> 와 같이 쓴다
// 더 쓰는 opt:  marks() → [{x, y, id, color?}] 색을 입힐 건물   cols() → [{x, y, v, c, on}] 값 기둥   ring() → {x, y, r} 바닥의 원
function createMap3D(box, base, opt, T, blds) {
  const cv = box.querySelector('canvas'), g = cv.getContext('2d');
  const gl = document.createElement('canvas'); gl.id = 'gl';
  const R = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' });
  box.insertBefore(gl, cv);
  R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; R.shadowMap.type = T.PCFSoftShadowMap;
  const probe = box.appendChild(Object.assign(document.createElement('i'), { hidden: true }));
  const FOV = 36, TAN = Math.tan(FOV * Math.PI / 360), TILT = .96, AZ = -.32;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 1, 1e5), C = {};
  scene.fog = new T.Fog(0, 1, 2);
  // 느린 기기에서는 움직이는 동안만 단계(low 0~3)를 낮춘다. 멈추면 다시 선명하게 그린다
  const phone = matchMedia('(pointer: coarse)').matches, sharp = () => Math.min(2, devicePixelRatio || 1);
  let low = 0, res = 0, slow = 0, fast = 0, last = 0, ups = 0;
  const setRes = r => { if (r !== res) { res = r; R.setPixelRatio(r); } };
  function pace(t) {   // 이어진 프레임 사이가 벌어지면 한 단계 낮추고, 오래 넉넉하면 한 단계 올린다
    const d = t - last; last = t;
    if (d > 400 || d <= 0) return;
    if (d > 40) { fast = 0; if (++slow >= 5 && low < 3) { low++; slow = 0; } }
    else { slow = Math.max(0, slow - .5); if (d < 20 && ++fast > 240 && low && ups < 2) { low--; ups++; fast = 0; } }
  }
  let W = 0, H = 0, dpr = 1, raf = 0, anim = 0, idle = 0, fitted = null, hits = [], spin = 0;
  const s = { x: 0, y: 0, k: .07, az: 0, tilt: 0 };   // 바라보는 곳(미터), 1m 당 픽셀, 방향, 기울기

  // 바닥 -----------------------------------------------------------------
  const mats = {};
  const flat = (geo, name, order, more) => {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: false, depthWrite: false, ...more }));
    m.renderOrder = order; (mats[name] ||= []).push(m.material); scene.add(m); return m;
  };
  const pts = a => { let x = a[0], y = a[1]; const o = [[x, y]]; for (let i = 2; i < a.length; i += 2) o.push([x += a[i], y += a[i + 1]]); return o; };
  const geo = (p, i) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(i); return q; };
  function area(list) {
    const P = [], I = [];
    let out = null, holes = [];
    const done = () => {
      if (!out) return;
      const at = P.length / 3, all = [out, ...holes].flat();
      for (const v of all) P.push(v.x, 0, v.y);
      for (const t of T.ShapeUtils.triangulateShape(out, holes)) I.push(at + t[0], at + t[1], at + t[2]);
    };
    for (const a of list) {
      const v = pts(a).map(q => new T.Vector2(...q));
      if (v[0].equals(v.at(-1))) v.pop();
      if (T.ShapeUtils.area(v) < 0 && out) holes.push(v); else { done(); out = v; holes = []; }
    }
    done();
    return geo(P, I);
  }
  function ribbon(list, w) {
    const P = [], I = [];
    for (const a of list) {
      const v = pts(a);
      for (let i = 1; i < v.length; i++) {
        const [x0, y0] = v[i - 1], [x1, y1] = v[i], l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l * w / 2, uy = (y1 - y0) / l * w / 2, e = .35, n = P.length / 3;
        P.push(x0 - ux * e - uy, 0, y0 - uy * e + ux, x0 - ux * e + uy, 0, y0 - uy * e - ux, x1 + ux * e - uy, 0, y1 + uy * e + ux, x1 + ux * e + uy, 0, y1 + uy * e - ux);
        I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      }
    }
    return geo(P, I);
  }
  flat(area(base.city), 'city', 1); flat(area(base.green || []), 'green', 2); if (opt.vivid) flat(area(base.farm || []), 'farm', 2);
  flat(area(base.water), 'water', 3); flat(ribbon(base.stream, 8), 'water', 3);
  const lanes = flat(ribbon(base.r4, 5), 'r4', 4);
  flat(ribbon(base.r3, 11), 'r3', 5); flat(ribbon(base.r2, 17), 'r2', 6); flat(ribbon(base.r1, 24), 'r1', 7); flat(ribbon(base.r0, 26), 'r0', 8);
  flat(ribbon(base.rail, 5), 'rail', 9); flat(ribbon(base.city, 16), 'edge', 10);
  const shade = new T.Mesh(new T.PlaneGeometry(4e4, 4e4).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .2, depthTest: false, depthWrite: false }));
  shade.renderOrder = 11; shade.receiveShadow = true; scene.add(shade);
  const disc = flat(new T.CircleGeometry(1, 96).rotateX(-Math.PI / 2), 'pri', 12, { transparent: true, opacity: .16 });
  const rim = flat(new T.RingGeometry(.975, 1, 96).rotateX(-Math.PI / 2), 'pri', 13);

  // 건물 -----------------------------------------------------------------
  // 벽에는 층마다 창문을 그리고, 멀어지면 어른거리지 않게 평균색으로 바꾼다
  const U = { uWall: { value: new T.Color() }, uGlass: { value: new T.Color() }, uNight: { value: 0 }, uGround: { value: new T.Color() }, uPlain: { value: 0 } }, uDim = { value: 0 };
  const skin = colored => {
    const m = new T.MeshLambertMaterial({ vertexColors: colored, flatShading: true });
    if (opt.vivid) m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, { uDim: colored ? uDim : { value: 0 } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform vec3 uWall, uGlass; uniform float uNight, uDim, uPlain; uniform vec3 uGround;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, uGround, uDim);
          vec3 glow = vec3(0.), wn = normalize(cross(dFdx(vW), dFdy(vW)));
          if (abs(wn.y) < .5 && uPlain > .5) { glow = vec3(1., .66, .26) * .15 * uNight; diffuseColor.rgb = mix(mix(diffuseColor.rgb, uWall, .6 - .35 * uNight), uGlass, .13 + .12 * uNight); }
          else if (abs(wn.y) < .5) {
            vec2 c = vec2(dot(vW.xz, normalize(vec2(-wn.z, wn.x))) / 3.8, (vW.y - .5) / 3.1), f = fract(c), w = fwidth(c) + 1e-4;
            vec2 e = smoothstep(vec2(.2, .28) - w, vec2(.2, .28) + w, f) * (1. - smoothstep(vec2(.8, .8) - w, vec2(.8, .8) + w, f));
            float far = smoothstep(.3, .9, max(w.x, w.y)), win = mix(e.x * e.y, .31, far);
            float lit = mix(step(.52, fract(sin(dot(floor(c) + floor(wn.xz * 7.), vec2(12.99, 78.23))) * 43758.5)), .48, far);
            vec3 hue = diffuseColor.rgb;
            diffuseColor.rgb = mix(hue, uWall, .6 - .35 * uNight) * (.86 + .14 * smoothstep(0., 9., vW.y));
            diffuseColor.rgb = mix(diffuseColor.rgb, uGlass, win * (.42 + .4 * uNight));
            glow = mix(vec3(1., .66, .26), hue, .15) * win * lit * uNight * 1.25 * (1. - uDim * .75);
          }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += glow;');
    };
    return m;
  };
  const roofs = {}, tint = {}, owner = new Map();
  const outline = b => { const o = []; let x = b[2], y = b[3]; o.push([x / 2, y / 2]); for (let i = 4; i < b.length; i += 2) o.push([(x += b[i]) / 2, (y += b[i + 1]) / 2]); return o; };
  const inside = (o, x, y) => { let c = false; for (let i = 0, j = o.length - 1; i < o.length; j = i++) if (o[i][1] > y !== o[j][1] > y && x < (o[j][0] - o[i][0]) * (y - o[i][1]) / (o[j][1] - o[i][1]) + o[i][0]) c = !c; return c; };
  const away = (o, x, y) => Math.min(...o.map(([a, b], i) => { const [c, d] = o[(i + 1) % o.length], L = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / L)); return Math.hypot(a + t * (c - a) - x, b + t * (d - b) - y); }));
  for (const p of opt.marks?.() || []) {           // 핀이 놓인 건물. 없으면 25m 안에서 가장 가까운 건물
    let best = -1, d = 25;
    for (let i = 0; i < blds.length; i++) {
      const b = blds[i]; if (Math.abs(b[2] / 2 - p.x) > 250 || Math.abs(b[3] / 2 - p.y) > 250) continue;
      const o = outline(b), e = inside(o, p.x, p.y) ? 0 : away(o, p.x, p.y);
      if (e < d) { d = e; best = i; }
    }
    if (best < 0) continue;
    roofs[p.id] = blds[best][0]; tint[p.id] = p.color;
    owner.set(best, [...(owner.get(best) || []), p.id]);
  }
  const tiles = new Map(), special = [];
  const solid = (list, colored) => {
    const P = [], I = [], L = [], K = [];
    for (const b of list) {
      for (let i = 4; i < b.length + 2; i++) K.push(b[1] >> 1);   // 꼭짓점마다 용도 번호
      const o = outline(b), n = o.length, at = P.length / 3, h = b[0];
      for (const [x, y] of o) { P.push(x, 0, y); L.push(-1); }
      for (const [x, y] of o) { P.push(x, h, y); L.push(h); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(at + i, at + n + i, at + n + j, at + i, at + n + j, at + j); }
      for (const [a, c, d] of T.ShapeUtils.triangulateShape(o.map(q => new T.Vector2(...q)), [])) {
        const up = (o[c][0] - o[a][0]) * (o[d][1] - o[a][1]) - (o[c][1] - o[a][1]) * (o[d][0] - o[a][0]) < 0;
        I.push(at + n + a, at + n + (up ? c : d), at + n + (up ? d : c));
      }
    }
    const q = geo(P, I); q.userData.h = L; q.userData.use = K;
    if (colored) q.setAttribute('color', new T.BufferAttribute(new Float32Array(P.length), 3));
    const m = new T.Mesh(q, skin(colored));
    m.castShadow = m.receiveShadow = true; m.renderOrder = 20; scene.add(m); return m;
  };
  blds.forEach((b, i) => {
    if (owner.has(i)) { const m = solid([b], false); m.userData.ids = owner.get(i); special.push(m); return; }
    // 1km 칸으로 나눠 화면 밖은 그리지 않고, 작은 집은 따로 묶어 멀리서는 뺀다
    let a = 0; const o = outline(b); o.forEach((q, i) => { const n = o[(i + 1) % o.length]; a += q[0] * n[1] - n[0] * q[1]; });
    const key = Math.floor(b[2] / 2000) + ',' + Math.floor(b[3] / 2000) + (Math.abs(a) < 260 && b[0] < 14 ? ',s' : '');
    tiles.has(key) ? tiles.get(key).push(b) : tiles.set(key, [b]);
  });
  const town = [...tiles].map(([key, l]) => { const m = solid(l, true); m.userData.small = key.endsWith('s'); return m; });
  // 나무. 녹지 안에 고르게 흩어 심는 장식이고 실제 나무 자리가 아니다
  const woods = [];
  if (opt.vivid) {
    const spots = [[], []], ring = (base.green || []).map(pts), set = [];
    for (const r of ring) T.ShapeUtils.area(r.map(q => new T.Vector2(...q))) < 0 && set.length ? set.at(-1).push(r) : set.push([r]);
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (const s of set) {
      const X = s[0].map(q => q[0]), Y = s[0].map(q => q[1]), a = Math.abs(T.ShapeUtils.area(s[0].map(q => new T.Vector2(...q)))), gap = a > 2e5 ? 40 : 24;
      for (let x = Math.min(...X); x < Math.max(...X); x += gap) for (let y = Math.min(...Y); y < Math.max(...Y); y += gap) {
        const p = x + rnd() * gap, q = y + rnd() * gap;
        if (inside(s[0], p, q) && !s.slice(1).some(h => inside(h, p, q))) spots[a > 2e5 && rnd() < .5 ? 1 : 0].push([p, q, 5 + rnd() * 4, rnd()]);
      }
    }
    const M = new T.Matrix4(), side = 1500;
    [new T.IcosahedronGeometry(1, 0).translate(0, 1.1, 0), new T.ConeGeometry(.8, 2.9, 6).translate(0, 1.45, 0)].forEach((shape, i) => {
      const plots = new Map(), mat = new T.MeshLambertMaterial({ flatShading: true });
      for (const t of spots[i]) { const key = Math.floor(t[0] / side) + ',' + Math.floor(t[1] / side); plots.has(key) ? plots.get(key).push(t) : plots.set(key, [t]); }
      for (const l of plots.values()) {
        l.sort((a, b) => a[3] * 97 % 1 - b[3] * 97 % 1);   // 앞에서부터 일부만 그려도 고르게 남도록 섞는다
        const w = new T.InstancedMesh(shape, mat, l.length);
        l.forEach(([x, y, r], n) => w.setMatrixAt(n, M.makeScale(r, r, r).setPosition(x, 0, y)));
        w.computeBoundingSphere(); w.userData.mix = l.map(s => s[3]); w.castShadow = true; w.renderOrder = 20; scene.add(w); woods.push(w);
      }
    });
  }
  const cols = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 20).translate(0, .5, 0), new T.MeshLambertMaterial({ depthTest: true }), 400);
  cols.count = 0; cols.frustumCulled = false; cols.renderOrder = 21; scene.add(cols);
  cols.onBeforeRender = r => r.clearDepth();   // 기둥이 건물에 묻히지 않게 앞에 그린다

  // 업체 자리의 빛기둥과 바닥 원. opt.beams() → [{x, y, color, on}]
  const beam = new T.InstancedMesh(new T.CylinderGeometry(.55, 1, 1, 20, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({ transparent: true, opacity: .3, side: T.DoubleSide, depthWrite: false }), 200);
  const spot = new T.InstancedMesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: .38, depthTest: false, depthWrite: false }), 200);
  beam.renderOrder = 30; spot.renderOrder = 14;
  for (const m of [beam, spot]) { m.count = 0; m.frustumCulled = false; scene.add(m); }

  // 빛 --------------------------------------------------------------------
  const sky = new T.HemisphereLight(0xffffff, 0x9fb0c8, 2.1), sun = new T.DirectionalLight(0xffffff, 1.9);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .6;
  scene.add(sky, sun, sun.target);

  function colors() {
    readColors(probe, C);
    const c = n => new T.Color().setStyle(C[n]);
    for (const n in mats) for (const m of mats[n]) m.color.copy(c(n));
    scene.background = c('out'); scene.fog.color.copy(c('out'));
    const a = c('b0'), b = c('b1'), d = c('b2'), t = new T.Color();
    if (opt.vivid) {
      const u = [0, 1, 2, 3, 4, 5, 6, 7].map(i => c('u' + i)), lo = c('t0'), hi = c('t1'), hsl = {}, night = c('city').getHSL(hsl).l < .3;
      U.uWall.value.copy(c('wall')); U.uGlass.value.copy(c('glass')); U.uNight.value = night ? 1 : 0; U.uGround.value.copy(c(night ? 'r4' : 'wall'));
      sky.intensity = night ? .85 : 2.7; sun.intensity = night ? .45 : 2; sun.color.set(night ? 0x9db8ff : 0xfff1d6); shade.material.opacity = night ? .35 : .22;
      for (const m of town) {
        const at = m.geometry.attributes.color, K = m.geometry.userData.use;
        for (let i = 0; i < K.length; i++) at.setXYZ(i, u[K[i]].r, u[K[i]].g, u[K[i]].b);
        at.needsUpdate = true;
      }
      for (const w of woods) { w.userData.mix.forEach((q, i) => w.setColorAt(i, t.copy(lo).lerp(hi, q))); if (w.instanceColor) w.instanceColor.needsUpdate = true; }
      return paint();
    }
    for (const m of town) {
      const at = m.geometry.attributes.color, L = m.geometry.userData.h;
      for (let i = 0; i < L.length; i++) { L[i] < 0 ? t.copy(a) : t.copy(b).lerp(d, Math.min(1, Math.max(0, (L[i] - 15) / 60))); at.setXYZ(i, t.r, t.g, t.b); }
      at.needsUpdate = true;
    }
    paint();
  }

  // 시점 ------------------------------------------------------------------
  const v = new T.Vector3(), ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function look() {
    const d = H / (2 * s.k * TAN), st = Math.sin(s.tilt), ct = Math.cos(s.tilt);
    cam.aspect = W / H; cam.near = Math.max(2, d * .04); cam.far = d * 5 + 12000;
    cam.up.set(Math.sin(s.az), 0, -Math.cos(s.az)).multiplyScalar(ct).add(v.set(0, st + 1e-4, 0));
    cam.position.set(s.x - Math.sin(s.az) * st * d, ct * d, s.y + Math.cos(s.az) * st * d);
    cam.lookAt(s.x, 0, s.y); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    scene.fog.near = d * 1.5 + 500; scene.fog.far = d * 3 + 7000;
  }
  const pos = (x, y, h = 0) => { v.set(x, h, y).project(cam); return v.z > 1 ? [-999, -999] : [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; };
  const onGround = (px, py) => {
    ray.setFromCamera(new T.Vector2(px / W * 2 - 1, 1 - py / H * 2), cam);
    const q = ray.ray.intersectPlane(ground, new T.Vector3());
    return q && q.distanceTo(cam.position) < 6e4 ? [q.x, q.z] : null;
  };
  const unit = () => Math.max(12, 5 / s.k);
  const colH = n => unit() * (1.5 + Math.sqrt(n) / 6);
  let cast = null;
  function shadow() {
    if (cast && Math.hypot(cast.x - s.x, cast.y - s.y) * s.k < W * .12 && Math.abs(Math.log(cast.k / s.k)) < .15) return;   // 거의 그대로면 다시 만들지 않는다
    cast = { ...s };
    const e = Math.min(6500, Math.max(400, .8 * W / s.k)), c = sun.shadow.camera;
    sun.position.set(s.x - e, e * 1.7 + 300, s.y + e * .75); sun.target.position.set(s.x, 0, s.y);
    c.left = c.bottom = -e; c.right = c.top = e; c.near = 1; c.far = e * 5 + 1500; c.updateProjectionMatrix();
    R.shadowMap.needsUpdate = true;
  }
  const paint = () => { if (!raf) raf = requestAnimationFrame(render); };
  const M = new T.Matrix4(), col = new T.Color();
  function detail() {
    lanes.visible = s.k > .09;
    for (const m of town) if (m.userData.small) m.visible = s.k > [.035, .035, .09, .16][low];
    const part = Math.min(1, Math.max(.3, s.k / .22)) * (low > 1 ? .5 : 1);
    for (const w of woods) w.count = Math.ceil(w.userData.mix.length * part);
    U.uPlain.value = low > 2 ? 1 : 0;
  }
  function render(t) {
    raf = 0;
    if (!W) return;
    pace(t); look(); detail();
    setRes([sharp(), Math.min(1.5, sharp()), 1, .8][low]);
    const sel = new Set((opt.pins?.() || []).filter(p => p.on).map(p => p.id));
    for (const m of special) m.material.color.setStyle(m.userData.ids.some(i => sel.has(i)) ? C.navy : tint[m.userData.ids[0]] || C.pri);
    const list = opt.cols?.() || [], u = unit();
    cols.count = Math.min(400, list.length);
    list.slice(0, 400).forEach((p, i) => { const w = p.on ? u * 1.35 : u; cols.setMatrixAt(i, M.makeScale(w, colH(p.v), w).setPosition(p.x, 0, p.y)); cols.setColorAt(i, col.setStyle(p.on ? C.navy : C[p.c])); });
    cols.instanceMatrix.needsUpdate = true; if (cols.instanceColor) cols.instanceColor.needsUpdate = true;
    uDim.value = opt.dim?.() || 0;
    const lit = (opt.beams?.() || []).slice(0, 200), wide = Math.max(9, 7 / s.k);
    beam.count = spot.count = lit.length;
    lit.forEach((p, i) => {
      const w = p.on ? 1.5 : 1, c = col.setStyle(p.color);
      beam.setMatrixAt(i, M.makeScale(wide * w, (roofs[p.id] || 0) + 46 / s.k * w, wide * w).setPosition(p.x, 0, p.y)); beam.setColorAt(i, c);
      spot.setMatrixAt(i, M.makeScale(wide * 3.2 * w, 1, wide * 3.2 * w).setPosition(p.x, 0, p.y)); spot.setColorAt(i, c);
    });
    for (const m of [beam, spot]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    const r = opt.ring?.();
    disc.visible = rim.visible = !!r;
    if (r) for (const m of [disc, rim]) { m.position.set(r.x, 0, r.y); m.scale.set(r.r, 1, r.r); }
    R.render(scene, cam);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    hits = drawOverlay(g, opt, api, base);
    if (s.tilt < .1) drawScale(g, api);
    clearTimeout(idle);
    if (!anim && !spin) idle = setTimeout(() => { const l = low; low = Math.min(low, 1); shadow(); look(); detail(); setRes(sharp()); R.render(scene, cam); low = l; }, 160);
  }

  // 움직이기 ---------------------------------------------------------------
  const clamp = () => {
    const [a, b, c, d] = base.box;
    s.k = Math.min(3, Math.max(Math.min(W / 13000, H / 15000), s.k)); s.tilt = Math.min(1.25, Math.max(0, s.tilt));
    s.x = Math.min(c + 600, Math.max(a - 600, s.x)); s.y = Math.min(d + 600, Math.max(b - 600, s.y));
  };
  const stop = () => { cancelAnimationFrame(anim); anim = 0; cancelAnimationFrame(spin); spin = 0; fitted = null; };
  function go(to, ms) {
    stop();
    if (still.matches || !ms) { Object.assign(s, to); clamp(); return paint(); }
    const o = { ...s }, t0 = performance.now(), e = { ...s, ...to };
    e.az = o.az + Math.atan2(Math.sin(e.az - o.az), Math.cos(e.az - o.az));
    const dip = Math.min(1, Math.hypot(e.x - o.x, e.y - o.y) * o.k / W) * .4;
    (function step(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), q = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      for (const n of ['x', 'y', 'az', 'tilt']) s[n] = o[n] + (e[n] - o[n]) * q;
      s.k = o.k * (e.k / o.k) ** q * (1 - dip * Math.sin(Math.PI * p));
      clamp();
      if (p === 1) shadow();   // 그림자는 도착해서 한 번만
      anim = p < 1 ? requestAnimationFrame(step) : 0; paint();
    })(t0);
  }
  const fly = (x, y, k = s.k, ms = 700, more) => go({ x, y, k, ...more }, ms);
  function fit([a, b, c, d], pad = 60, ms = 700) {
    const w = c - a, h = d - b, ca = Math.abs(Math.cos(s.az)), sa = Math.abs(Math.sin(s.az)), t = fitted === null && !s.tilt ? 0 : s.tilt;
    const k = Math.min((W - 2 * pad) / Math.max(200, w * ca + h * sa), (H - 2 * pad) / Math.max(200, (h * ca + w * sa) * Math.max(.55, Math.cos(t))), 1.2) * (t > .3 ? 1.12 : 1);
    go({ x: (a + c) / 2, y: (b + d) / 2, k }, ms); fitted = [[a, b, c, d], pad];
  }
  function zoomAt(f, px = W / 2, py = H / 2) {
    stop(); look();
    const p = onGround(px, py); s.k *= f; clamp(); look();
    const q = onGround(px, py);
    if (p && q) { s.x += p[0] - q[0]; s.y += p[1] - q[1]; clamp(); }
    paint();
  }
  function orbit(on) {
    cancelAnimationFrame(spin); spin = 0;
    if (!on || still.matches) return paint();
    let t0 = performance.now();
    (function step(t) { s.az += Math.min(50, Math.max(0, t - t0)) * .00013; t0 = t; spin = requestAnimationFrame(step); if (!anim) paint(); })(t0);
  }

  const pt = new Map();
  let moved = 0, grab = null, mode = '', sum = [0, 0], turn = false;
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); if (!pt.size) moved = 0;
    pt.set(e.pointerId, at(e)); stop(); look(); opt.onGrab?.();
    turn = e.button === 2 || e.ctrlKey || e.shiftKey; grab = onGround(...at(e)); mode = ''; sum = [0, 0];
  });
  cv.addEventListener('pointermove', e => {
    const o = pt.get(e.pointerId), n = at(e);
    if (!o) { cv.style.cursor = hit(...n) ? 'pointer' : ''; return; }
    const dx = n[0] - o[0], dy = n[1] - o[1];
    pt.set(e.pointerId, n);
    if (pt.size === 1) {
      moved += Math.hypot(dx, dy);
      if (turn) { s.az += dx * .006; s.tilt -= dy * .005; }
      else { const q = onGround(...n); if (q && grab && n[1] > H * .12) { s.x += grab[0] - q[0]; s.y += grab[1] - q[1]; } }
      clamp(); look(); return paint();
    }
    moved = 99;
    const q = [...pt].find(([i]) => i !== e.pointerId)[1];
    const f = Math.hypot(n[0] - q[0], n[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1]));
    let r = Math.atan2(n[1] - q[1], n[0] - q[0]) - Math.atan2(o[1] - q[1], o[0] - q[0]); r = Math.atan2(Math.sin(r), Math.cos(r));
    if (!mode) { sum[0] += Math.log(f) * 160; sum[1] += dy; if (Math.abs(sum[1]) > 16 && Math.abs(sum[0]) < 12) mode = 'tilt'; else if (Math.abs(sum[0]) > 12 || Math.abs(r) > .05) mode = 'zoom'; return; }
    if (mode === 'tilt') { s.tilt -= dy * .004; clamp(); paint(); }
    else { s.az -= r; zoomAt(f, (n[0] + q[0]) / 2, (n[1] + q[1]) / 2); }
  });
  const hit = (x, y) => opt.hit?.(x, y, api) ?? hits.findLast(h => Math.hypot(h.x - x, h.y - y) < h.r);
  const up = e => {
    if (!pt.delete(e.pointerId)) return;
    if (pt.size) { look(); grab = onGround(...[...pt.values()][0]); return; }
    if (moved > 6 || e.type !== 'pointerup' || turn) return;
    const p = at(e), h = hit(...p);
    if (h?.q?.length > 1) { const X = h.q.map(a => a.x), Y = h.q.map(a => a.y); fit([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], 90); }
    else if (h) opt.onPick?.(h.q ? h.q[0].id : h.id);
    else { const q = onGround(...p); if (q) opt.onTap?.(...q); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); opt.onGrab?.(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...at(e)); }, { passive: false });
  cv.addEventListener('keydown', e => {
    const m = 80 / s.k, d = { ArrowLeft: [-m, 0], ArrowRight: [m, 0], ArrowUp: [0, -m], ArrowDown: [0, m] }[e.key];
    if (d && e.shiftKey) { stop(); s.az += d[0] * s.k * .003; s.tilt -= d[1] * s.k * .0015; clamp(); paint(); }
    else if (d) { stop(); s.x += d[0] * Math.cos(s.az) - d[1] * Math.sin(s.az); s.y += d[0] * Math.sin(s.az) + d[1] * Math.cos(s.az); clamp(); paint(); }
    else if (e.key === '+' || e.key === '=') zoomAt(1.4); else if (e.key === '-') zoomAt(1 / 1.4); else return;
    e.preventDefault();
  });
  gl.addEventListener('webglcontextrestored', () => paint());

  const size = () => {
    W = box.clientWidth; H = box.clientHeight; dpr = sharp();
    cv.width = W * dpr; cv.height = H * dpr; R.setSize(W, H, false);
  };
  const ro = new ResizeObserver(() => { if (box.clientWidth === W && box.clientHeight === H) return; size(); fitted ? fit(...fitted, 0) : clamp(); paint(); });
  const mo = new MutationObserver(colors);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colors);
  document.fonts?.ready.then(paint);
  const api = {
    is3d: true, get low() { return low; }, paint, fly, fit, zoomAt, orbit, pos, colH, C, text: (...a) => drawText(g, C, ...a),
    get k() { return s.k; }, get W() { return W; }, get H() { return H; }, get tilted() { return s.tilt > .1; },
    roof: id => roofs[id] || 0,
    tilt: on => go({ tilt: on ? TILT : 0, az: on ? AZ : 0 }, 700),
    turn: a => go({ az: s.az + a }, 600),
    xy: (lon, lat) => [(lon - base.lon0) * base.kx, (base.lat0 - lat) * base.ky],
    start(b, pad) {
      size(); colors(); s.az = AZ; s.tilt = TILT; fit(b, pad, 0); look(); shadow();
      const f = fitted, e = { ...s };
      if (!still.matches) { Object.assign(s, { tilt: 0, az: 0, k: e.k * .8 }); go(e, 1600); fitted = f; }
      ro.observe(box);
    },
  };
  return api;
}
