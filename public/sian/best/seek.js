// 스크롤 자리와 연 뒤 지난 시간으로만 움직임을 정한다. 영상 촬영은 __f(스크롤, 초) 로 같은 화면을 부른다.
(() => {
  const q = (s) => [...document.querySelectorAll(s)], c = (v) => Math.min(1, Math.max(0, v)), out = (u) => 1 - (1 - c(u)) ** 4, io = (u) => ((u = c(u)), u * u * (3 - 2 * u));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const L = q(".ln>i"), I = q("[data-in]"), P = q("[data-par]"), H = q("[data-hz]"), G = q("[data-grow]"), R = q("[data-turn]"), F = q("[data-fade]");
  function draw(t) {
    const h = innerHeight, w = innerWidth;
    L.forEach((e, i) => (e.style.transform = `translateY(${(1 - out((t - 0.15 - i * 0.12) / 0.95)) * 112}%)`));
    F.forEach((e) => { const u = out((t - 0.7) / 0.8); e.style.opacity = u; e.style.transform = `translateY(${(1 - u) * 24}px)`; });
    I.forEach((e) => { const r = e.parentElement.getBoundingClientRect(), u = out((h * 0.98 - r.top - (+e.dataset.in || 0) * h) / (h * 0.5)); e.style.opacity = Math.min(1, u * 1.6); e.style.transform = `translateY(${(1 - u) * 90}px)`; });
    P.forEach((e) => { const r = e.parentElement.getBoundingClientRect(), k = +e.dataset.par; e.style.transform = `translateY(${(r.top + r.height / 2 - h / 2) * k}px) scale(${1.02 + Math.abs(k) * 1.1 + 0.05 * (1 - out(t / 2.4))})`; });
    H.forEach((e) => { const r = e.closest("section").getBoundingClientRect(), u = c(-r.top / (r.height - h)); e.style.transform = `translateX(${-u * (e.scrollWidth - w)}px)`; });
    G.forEach((e) => { const r = e.closest("section").getBoundingClientRect(), u = io((-r.top / (r.height - h)) * 1.35), a = 1 - u, m = w < 700; e.style.clipPath = `inset(${a * (m ? 46 : 24)}% ${a * (m ? 6 : 4)}% ${a * (m ? 8 : 9)}% ${a * (m ? 6 : 66)}% round ${a * 8}px)`; e.querySelector("img").style.transform = `scale(${1.25 - 0.23 * u})`; });
    R.forEach((e) => (e.style.transform = `rotate(${-14 + 26 * (scrollY / h) + 14 * out(t / 2)}deg) scale(${0.86 + 0.14 * out(t / 1.2)})`));
  }
  window.__f = (s, t) => { document.documentElement.dataset.film = 1; scrollTo(0, s); draw(t); };
  if (calm) return draw(99), void addEventListener("scroll", () => draw(99), { passive: true });
  const t0 = performance.now(); (function go() { if (!document.documentElement.dataset.film) { draw((performance.now() - t0) / 1000); requestAnimationFrame(go); } })();
})();
