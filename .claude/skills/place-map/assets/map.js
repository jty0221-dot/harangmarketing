// 지도 엔진. 외부 타일 없이 base.json 을 캔버스에 직접 그린다. 이동·확대·핀치·선택을 처리한다.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const still = matchMedia('(prefers-reduced-motion: reduce)');

// 한 파일로 묶은 경우(id="data-이름") 먼저 읽고, 없으면 옆에 있는 json 을 받는다
async function load(name) {
  const el = document.getElementById('data-' + name);
  if (el) return JSON.parse(el.textContent);
  const r = await fetch(name + '.json');
  if (!r.ok) throw new Error(name + '.json ' + r.status);
  return r.json();
}

const ICONS = {
  food: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7',
  cafe: 'M10 2v2M14 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1M6 2v2',
  hair: 'M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0M8.12 8.12 12 12M20 4 8.12 15.88M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M14.8 14.8 20 20',
  beauty: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
  office: 'M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M22 13a18.15 18.15 0 0 1-20 0M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
  gym: 'M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12',
  play: 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z',
  flower: 'M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1M12 10v12M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5ZM12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z',
  school: 'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5',
  wear: 'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z',
  fix: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
};
const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n] || ICONS.office}"/></svg>`;

// 핀, 이름표, 역, 동 이름. 2D(map.js)와 3D(map3d.js)가 같이 쓴다. 눌러 볼 수 있는 자리를 돌려준다
function drawText(g, C, s, x, y, size, color, weight = 600, align = 'center') {
  g.font = `${weight} ${size}px Pretendard Variable, Pretendard, sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 4; g.strokeStyle = C.halo; g.strokeText(s, x, y);
  g.fillStyle = color; g.fillText(s, x, y);
}

function drawOverlay(g, opt, api, base) {
  const { C, W, H, k, pos } = api, text = api.text, hits = [];
  const taken = [];
  const free = (x, y, w, h) => !taken.some(t => x < t[0] + t[2] && t[0] < x + w && y < t[1] + t[3] && t[1] < y + h) && taken.push([x, y, w, h]);
  opt.draw?.(g, api, free);
  const pins = (opt.pins?.() || []).map(p => { const s = pos(p.x, p.y, api.roof?.(p.id)); return { ...p, px: s[0], py: s[1] }; });
  // 겹치는 핀은 숫자 하나로 묶는다. 고른 핀은 묶지 않는다
  const groups = [];
  for (const p of pins) {
    const m = !p.on && groups.find(q => !q[0].on && Math.hypot(q[0].px - p.px, q[0].py - p.py) < 34);
    m ? m.push(p) : groups.push([p]);
  }
  groups.sort((a, b) => !!a[0].on - !!b[0].on || a[0].py - b[0].py);
  const labels = [];
  for (const q of groups) {
    const p = q[0], many = q.length > 1, r = p.on ? 21 : many ? 19 : 16;
    const px = q.reduce((s, a) => s + a.px, 0) / q.length, py = q.reduce((s, a) => s + a.py, 0) / q.length, y = py - r - 6;
    if (px < -60 || px > W + 60 || y < -60 || y > H + 60) continue;
    g.beginPath();
    if (many) g.arc(px, y, r, 0, 7);
    else { g.arc(px, y, r, Math.PI / 2 + .45, Math.PI / 2 - .45); g.lineTo(px, py); g.closePath(); }
    g.lineWidth = 4; g.strokeStyle = '#fff'; g.shadowColor = 'rgba(0,21,54,.35)'; g.shadowBlur = 6; g.shadowOffsetY = 2; g.stroke();
    g.shadowColor = 'transparent'; g.fillStyle = p.on ? C.navy : !many && p.color || C.pri; g.fill();
    if (many) {
      g.fillStyle = '#fff'; g.font = '700 16px Pretendard Variable, Pretendard, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.length, px, y + 1);
    } else {
      const s = r / 21;
      g.save(); g.translate(px - 12 * s, y - 12 * s); g.scale(s, s); g.lineWidth = 2; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff';
      g.stroke(new Path2D(ICONS[p.icon] || ICONS.office)); g.restore();
      labels.push([p, px, py]);
    }
    taken.push([px - r, y - r, 2 * r, 2 * r + 6]);
    hits.push({ x: px, y, r: Math.max(r, 22), q });
  }
  for (const [p, px, py] of labels.reverse()) {
    g.font = '700 14px Pretendard Variable, Pretendard, sans-serif';
    const w = g.measureText(p.name).width + 6;
    if (free(px - w / 2, py + 2, w, 20) || p.on) text(p.name, px, py + 12, 14, C.ink, 700);
  }
  for (const [n, x, y] of base.stations) {
    const [a, b] = pos(x, y);
    if (a < -40 || a > W + 40 || b < -20 || b > H + 20) continue;
    const w = n.length * 13 + 14;
    if (!free(a - 6, b - 9, w, 18)) continue;
    g.beginPath(); g.arc(a, b, 4, 0, 7); g.fillStyle = C.halo; g.fill(); g.lineWidth = 2; g.strokeStyle = C.mute; g.stroke();
    text(n, a + 8, b, 13, C.mute, 600, 'left');
  }
  if (k > .1) for (const [n, x, y] of base.dong) {
    const w = n.length * 13, [a, b] = pos(x, y);
    if (a > 0 && a < W && b > 0 && b < H && free(a - w / 2, b - 9, w, 18)) text(n, a, b, 13, C.mute, 500);
  }
  return hits;
}
function drawScale(g, api) {
  const { C, H, k } = api, m = [100, 200, 500, 1000, 2000].find(v => v * k > 56) || 2000, w = m * k, y = H - 14;
  api.text(m < 1000 ? m + 'm' : m / 1000 + 'km', 16 + w / 2, y - 11, 13, C.ink, 600);
  g.fillStyle = C.ink; g.fillRect(16, y, w, 2); g.fillRect(16, y - 4, 2, 6); g.fillRect(14 + w, y - 4, 2, 6);
}
function readColors(probe, C) {
  for (const n of ['out', 'city', 'edge', 'green', 'water', 'r4', 'r3', 'r2', 'r1', 'r0', 'rail', 'mute', 'ink', 'halo', 'pri', 'navy', 'mid', 'low', 'b0', 'b1', 'b2', ...(document.documentElement.classList.contains('vivid') ? ['farm', 'wall', 'glass', 't0', 't1', 'u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7'] : [])]) {
    probe.style.color = `var(--${n})`;
    C[n] = getComputedStyle(probe).color;
  }
}

// opt.pins()  → [{x, y, id, ...}]  위에 얹을 것   opt.draw(ctx, map)  → 직접 그리기
// opt.onPick(id)  핀을 눌렀을 때   opt.onTap(x, y)  빈 곳을 눌렀을 때 (미터 좌표)
function createMap(box, base, opt) {
  const cv = box.querySelector('canvas'), g = cv.getContext('2d');
  const probe = box.appendChild(Object.assign(document.createElement('i'), { hidden: true }));
  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, k = .07, raf = 0, anim = 0, fitted = null, hits = [];
  const C = {};

  const path = (list, close) => {
    const p = new Path2D();
    for (const a of list) {
      let x = a[0], y = a[1];
      p.moveTo(x, y);
      for (let i = 2; i < a.length; i += 2) p.lineTo(x += a[i], y += a[i + 1]);
      if (close) p.closePath();
    }
    return p;
  };
  const P = { city: path(base.city, 1), green: path(base.green || [], 1), water: path(base.water, 1) };
  for (const n of ['dongline', 'stream', 'rail', 'r0', 'r1', 'r2', 'r3', 'r4']) P[n] = path(base[n]);

  const colors = () => {
    readColors(probe, C);
    paint();
  };
  const sx = x => (x - cx) * k + W / 2, sy = y => (y - cy) * k + H / 2;
  const paint = () => { if (!raf) raf = requestAnimationFrame(render); };

  function render() {
    raf = 0;
    if (!W) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C.out; g.fillRect(0, 0, W, H);
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cx * k), dpr * (H / 2 - cy * k));
    g.lineCap = g.lineJoin = 'round';
    const line = (n, px, c = C[n]) => { g.lineWidth = px / k; g.strokeStyle = c; g.stroke(P[n]); };
    g.fillStyle = C.city; g.fill(P.city, 'evenodd');
    g.fillStyle = C.green; g.fill(P.green, 'evenodd');
    g.fillStyle = C.water; g.fill(P.water, 'evenodd');
    line('stream', Math.max(1, 6 * k), C.water);
    const z = Math.min(1, k / .5);
    if (k > .1) line('r4', Math.max(.6, 5 * k));
    line('r3', .8 + 6 * z); line('r2', 1.2 + 9 * z); line('r1', 1.6 + 12 * z); line('r0', 2.2 + 12 * z);
    g.setLineDash([7 / k, 5 / k]); line('rail', 1.4); g.setLineDash([]);
    if (k > .09) { g.globalAlpha = .55; line('dongline', 1, C.mute); g.globalAlpha = 1; }
    g.lineWidth = 2.5 / k; g.strokeStyle = C.edge; g.stroke(P.city);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    hits = drawOverlay(g, opt, api, base);
    drawScale(g, api);
  }

  const clamp = () => {
    k = Math.min(2.5, Math.max(Math.min(W / 13000, H / 15000), k));
    const [a, b, c, d] = base.box;
    cx = Math.min(c + 600, Math.max(a - 600, cx)); cy = Math.min(d + 600, Math.max(b - 600, cy));
  };
  const set = (x, y, z) => { cx = x; cy = y; k = z; clamp(); paint(); };
  const stop = () => { cancelAnimationFrame(anim); fitted = null; };
  function fly(x, y, z = k, ms = 700) {
    stop();
    if (still.matches) return set(x, y, z);
    const x0 = cx, y0 = cy, k0 = k, t0 = performance.now();
    const dip = Math.min(1, Math.hypot(x - x0, y - y0) * k / W) * .35;
    (function step(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2;
      set(x0 + (x - x0) * e, y0 + (y - y0) * e, k0 * (z / k0) ** e * (1 - dip * Math.sin(Math.PI * p)));
      if (p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  function fit([a, b, c, d], pad = 60, ms = 700) {
    const z = Math.min((W - 2 * pad) / Math.max(200, c - a), (H - 2 * pad) / Math.max(200, d - b), 1);
    ms ? fly((a + c) / 2, (b + d) / 2, z, ms) : (stop(), set((a + c) / 2, (b + d) / 2, z));
    fitted = [[a, b, c, d], pad];
  }
  const zoomAt = (f, px = W / 2, py = H / 2) => {
    stop();
    const x = cx + (px - W / 2) / k, y = cy + (py - H / 2) / k, o = k;
    k *= f; clamp();
    if (k !== o) { cx = x - (px - W / 2) / k; cy = y - (py - H / 2) / k; clamp(); }
    paint();
  };

  const pt = new Map();
  let moved = 0;
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (!pt.size) moved = 0; pt.set(e.pointerId, at(e)); stop(); opt.onGrab?.(); });
  cv.addEventListener('pointermove', e => {
    const o = pt.get(e.pointerId), n = at(e);
    if (!o) { cv.style.cursor = hit(...n) ? 'pointer' : ''; return; }
    if (pt.size === 1) { cx -= (n[0] - o[0]) / k; cy -= (n[1] - o[1]) / k; moved += Math.hypot(n[0] - o[0], n[1] - o[1]); clamp(); }
    else {
      const q = [...pt].find(([i]) => i !== e.pointerId)[1];
      zoomAt(Math.hypot(n[0] - q[0], n[1] - q[1]) / Math.max(1, Math.hypot(o[0] - q[0], o[1] - q[1])), (n[0] + q[0]) / 2, (n[1] + q[1]) / 2);
      moved = 99;
    }
    pt.set(e.pointerId, n); paint();
  });
  const hit = (x, y) => opt.hit?.(x, y, api) ?? hits.findLast(h => Math.hypot(h.x - x, h.y - y) < h.r);
  const up = e => {
    if (!pt.delete(e.pointerId) || pt.size || moved > 6 || e.type !== 'pointerup') return;
    const [x, y] = at(e), h = hit(x, y);
    if (h?.q?.length > 1) {
      const X = h.q.map(p => p.x), Y = h.q.map(p => p.y);
      fit([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], 90);
    } else if (h) opt.onPick?.(h.q ? h.q[0].id : h.id);
    else opt.onTap?.(cx + (x - W / 2) / k, cy + (y - H / 2) / k);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), ...at(e)); }, { passive: false });
  cv.addEventListener('keydown', e => {
    const s = 80 / k, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (d) set(cx + d[0], cy + d[1], k); else if (e.key === '+' || e.key === '=') zoomAt(1.4); else if (e.key === '-') zoomAt(1 / 1.4); else return;
    e.preventDefault();
  });

  const ro = new ResizeObserver(() => {
    W = box.clientWidth; H = box.clientHeight; dpr = Math.min(3, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    if (fitted) fit(...fitted, 0); else clamp();
    paint();
  });
  const mo = new MutationObserver(colors);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colors);
  document.fonts?.ready.then(paint);
  const api = {
    paint, fly, fit, zoomAt, pos: (x, y) => [sx(x), sy(y)], text: (...a) => drawText(g, C, ...a), get k() { return k; }, get W() { return W; }, get H() { return H; }, C,
    // 경위도 → 미터
    xy: (lon, lat) => [(lon - base.lon0) * base.kx, (base.lat0 - lat) * base.ky],
    start(b, pad) { W = box.clientWidth; H = box.clientHeight; fitted = [b, pad]; colors(); ro.observe(box); },
  };
  return api;
}

const dist = m => m < 1000 ? Math.round(m / 10) * 10 + 'm' : +(m / 1000).toFixed(1) + 'km';
async function copyText(btn, s) {
  const was = btn.textContent;
  try { await navigator.clipboard.writeText(s); btn.textContent = '복사했습니다'; }
  catch { btn.textContent = '복사가 막혀 있습니다'; }
  setTimeout(() => { btn.textContent = was; }, 1600);
}
