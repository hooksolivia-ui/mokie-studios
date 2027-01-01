// Behaviour for the services section on the home page.
import { crowdAbove } from './crowd.js';
import { mount } from './mount.js';

// One offering at a time, filling the screen. The light closes on this one and opens on the next, as it does when the site opens.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const stage = el.querySelector('.ak-floor'), canvas = el.querySelector('canvas');
  const parts = [...el.querySelectorAll('.ak-one')], names = parts.map((x) => x.querySelector('h3')), rows = parts.map((x) => x.querySelector('.ak-row')), probe = el.querySelector('.ak-probe');
  const list = el.querySelector('.ak-list'), picks = [...list.children], N = parts.length, round = (n) => ((n % N) + N) % N;
  let on = 0, to = 0, iris = 1, id = 0, last = 0, spot = null;
  el.classList.add('live');
  // Nobody walks behind the name: the crowd is gone by the time it gets there.
  const keep = () => {
    const box = stage.getBoundingClientRect(), lines = [...names[on].children].map((x) => x.getBoundingClientRect());
    spot.keep = innerWidth < 810 ? null : { right: Math.max(...lines.map((x) => x.right)) - box.left + 24, bottom: Math.max(...lines.map((x) => x.bottom)) - box.top + 16 };
  };
  const measure = () => {
    const tall = innerWidth < 810, w = stage.clientWidth;
    // On a phone: the name, its light, the words, then the other names. The light takes whatever the screen has left, so all of it shows at once.
    const name = names[0].offsetHeight, words = Math.max(...rows.map((x) => x.offsetHeight)), full = probe.offsetHeight;
    // The air between the parts: generous, and only tightened on the very smallest screens.
    const air = Math.max(0, Math.min(1, (full - 540) / 110)), over = Math.round(4 + 10 * air), under = Math.round(18 + 18 * air), apart = Math.round(26 + 24 * air);
    const rest = name + over + under + words + apart + list.offsetHeight + 20;
    stage.style.setProperty('--words', over + under + 'px');
    const L = Math.max(120, Math.min(w * 0.86, 460, full - rest));
    stage.style.height = tall ? Math.max(rest + L, full) + 'px' : '';
    stage.style.setProperty('--light', L + 'px');
    const h = stage.clientHeight;
    spot = tall ? { x: w / 2, y: name + over + L / 2, rx: Math.min(w * 0.72, L * 1.3), ry: L * 0.52, k: Math.min(w / 760, L / 640), dim: 0 }
      : { x: w * 0.7, y: h * 0.47, rx: Math.min(w * 0.4, h * 0.92), ry: h * 0.49, k: Math.min((w * 0.62) / 1000, h / 850), dim: 0 };
    keep();
  };
  measure();
  const away = { x: -999, y: -999, rx: 0.01, ry: 0.01, k: 0.01, dim: 0 };
  const crowd = crowdAbove(canvas, { listen, calm, plan: () => ({ spots: parts.map((_, i) => (i === on ? spot : away)), moving: false }) });
  const show = () => {
    parts.forEach((x, i) => x.classList.toggle('on', i === on));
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
    if (!e.detail) picks[round(i + 1)].focus({ preventScroll: true }); // from a keyboard: this button is about to leave, so hand over to its neighbour
  }));
  mark();
  // A click anywhere in the light moves on.
  listen(canvas, 'click', () => choose(to + 1));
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
