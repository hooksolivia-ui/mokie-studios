// Behaviour for the Service Architecture designs under review. Loaded only by the preview pages.
import { crowdAbove } from './above.js';

// Starts `fn` on every page view that has the element, and tidies up when leaving.
function mount(selector, fn) {
  let end = null;
  const start = () => {
    end?.();
    const el = document.querySelector(selector);
    if (!el) { end = null; return; }
    const stop = new AbortController();
    const listen = (t, type, f, o) => t.addEventListener(type, f, { ...o, signal: stop.signal });
    const more = fn(el, { listen, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
    end = () => { stop.abort(); more?.(); end = null; };
  };
  document.addEventListener('astro:page-load', start);
  document.addEventListener('astro:before-swap', () => end?.());
}

// D: each storey's lights come on as you reach it, and stay on.
export const building = () => mount('[data-building]', (el, { listen, calm }) => {
  if (calm) return;
  el.classList.add('dark');
  const io = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { s.target.classList.add('lit'); io.unobserve(s.target); } }), { rootMargin: '0px 0px -32% 0px' });
  el.querySelectorAll('.ad-storey').forEach((s) => io.observe(s));
  // Rest the mouse on a floor and the others turn down around it.
  el.querySelectorAll('.ad-storey').forEach((s) => {
    listen(s, 'pointerenter', (e) => { if (e.pointerType === 'mouse') { el.classList.add('visiting'); s.classList.add('here'); } });
    listen(s, 'pointerleave', () => { el.classList.remove('visiting'); s.classList.remove('here'); });
  });
  return () => io.disconnect();
});

// L: one offering at a time, filling the screen. The light closes on this one and opens on the next, as it does when the site opens.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const stage = el.querySelector('.ak-floor'), canvas = el.querySelector('canvas');
  const parts = [...el.querySelectorAll('.ak-one')], names = parts.map((x) => x.querySelector('h3')), infos = parts.map((x) => x.querySelector('.ak-info'));
  const next = el.querySelector('.ak-next'), list = el.querySelector('.ak-list'), picks = [...list.children], N = parts.length, round = (n) => ((n % N) + N) % N;
  let on = 0, to = 0, iris = 1, id = 0, last = 0, spot = null;
  el.classList.add('live');
  // Nobody walks behind the name, or behind Next: the crowd is gone by the time it gets there.
  const keep = () => {
    const box = stage.getBoundingClientRect(), lines = [...names[on].children].map((x) => x.getBoundingClientRect());
    const n = next.getBoundingClientRect();
    spot.keep = innerWidth < 810 ? null : { next: [n.left - box.left - 56, (n.top + n.bottom) / 2 - box.top], right: Math.max(...lines.map((x) => x.right)) - box.left + 24, bottom: Math.max(...lines.map((x) => x.bottom)) - box.top + 16 };
  };
  const measure = () => {
    const tall = innerWidth < 810, w = stage.clientWidth, L = Math.min(w, 600); // on a phone the light sits above the words
    stage.style.height = tall ? L + Math.max(...infos.map((x) => x.offsetHeight)) + list.offsetHeight + 'px' : '';
    stage.style.setProperty('--light', L + 'px');
    const h = stage.clientHeight;
    spot = tall ? { x: w / 2, y: L / 2, rx: w * 0.72, ry: L * 0.54, k: Math.min(w / 900, L / 700), dim: 0 }
      : { x: w * 0.7, y: h * 0.44, rx: Math.min(w * 0.4, h * 0.92), ry: h * 0.49, k: Math.min((w * 0.62) / 1000, h / 850), dim: 0 };
    keep();
  };
  measure();
  const away = { x: -999, y: -999, rx: 0.01, ry: 0.01, k: 0.01, dim: 0 };
  const crowd = crowdAbove(canvas, { listen, calm, plan: () => ({ spots: parts.map((_, i) => (i === on ? spot : away)), moving: false }) });
  const show = () => {
    parts.forEach((x, i) => x.classList.toggle('on', i === on));
    next.setAttribute('aria-label', 'Next: ' + names[round(on + 1)].textContent);
    keep();
    crowd.go(on);
  };
  const mask = () => {
    const e = iris * iris * (3 - 2 * iris), a = iris < 1 ? `radial-gradient(ellipse ${(spot.rx * 1.3 * e).toFixed(1)}px ${(spot.ry * 1.3 * e).toFixed(1)}px at ${spot.x}px ${spot.y}px, #000 45%, transparent 100%)` : '';
    canvas.style.maskImage = canvas.style.webkitMaskImage = a;
  };
  const frame = (now) => {
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    const shut = to !== on;
    iris = Math.max(0, Math.min(1, iris + (shut ? -dt / 0.38 : dt / 0.75)));
    if (shut && iris === 0) { on = to; show(); }
    mask();
    id = iris < 1 || to !== on ? requestAnimationFrame(frame) : 0;
    if (!id) last = 0;
  };
  const mark = () => picks.forEach((x, i) => { x.classList.toggle('on', i === to); });
  const choose = (n) => {
    to = round(n);
    mark();
    if (calm) { on = to; show(); return; }
    parts[on].classList.toggle('on', to === on); // the words leave as the light closes
    id ||= requestAnimationFrame(frame);
  };
  show();
  picks.forEach((x, i) => listen(x, 'click', (e) => {
    if (i !== to) choose(i);
    if (!e.detail) next.focus({ preventScroll: true }); // from a keyboard: this button is about to leave, so hand over to Next
    // On a phone the list sits under the words, so come back up to the light.
    const top = stage.getBoundingClientRect().top - 72;
    if (innerWidth < 810 && top < 0) window.scrollBy({ top, behavior: calm ? 'instant' : 'smooth' });
  }));
  mark();
  // A click anywhere in the light, or on Next, moves on.
  [canvas, next].forEach((x) => listen(x, 'click', () => choose(to + 1)));
  listen(next, 'keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); choose(to + (e.key === 'ArrowLeft' ? -1 : 1)); } });
  let touch = null;
  listen(canvas, 'touchstart', (e) => { touch = e.touches[0]; }, { passive: true });
  listen(canvas, 'touchend', (e) => {
    const end = e.changedTouches[0], x = end.clientX - touch.clientX, y = end.clientY - touch.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.6) choose(to - Math.sign(x));
  }, { passive: true });
  const again = () => { measure(); mask(); crowd.go(on); };
  listen(window, 'resize', again);
  document.fonts?.ready.then(() => el.isConnected && again());
  let was = null;
  listen(stage, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    crowd.point(e.clientX - box.left, e.clientY - box.top, was ? Math.hypot(e.clientX - was.x, e.clientY - was.y) : 0);
    was = { x: e.clientX, y: e.clientY };
  });
  listen(stage, 'pointerleave', () => { was = null; crowd.leave(); });
  listen(window, 'scroll', () => crowd.move(40 - el.getBoundingClientRect().top / 90), { passive: true }); // and a few steps as the page scrolls
  return () => { cancelAnimationFrame(id); crowd.stop(); };
});
