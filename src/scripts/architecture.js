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

// J: five pools of light on one dark floor, and the one you are looking at is always in the middle.
// Press another (or swipe on a phone) and the floor moves until it is, while the crowd rearranges.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const stage = el.querySelector('.aj-floor'), canvas = el.querySelector('canvas');
  const parts = [...el.querySelectorAll('.aj-one')], buttons = [...el.querySelectorAll('.aj-lights button')], N = parts.length;
  const names = parts.map((x) => x.querySelector('h3')), infos = parts.map((x) => x.querySelector('.aj-info')), glow = parts.map(() => 0);
  let on = 0, to = 0, turn = 0, over = -1, L = null;
  el.classList.add('live');
  const mix = (a, b, m) => a + (b - a) * m, round = (v) => ((v % N) + N) % N, near = (v) => round(v + N / 2) - N / 2;
  const measure = () => {
    const tall = innerWidth < 810, w = stage.clientWidth, h = (list) => Math.max(...list.map((x) => x.offsetHeight));
    buttons.forEach((b) => { b.style.paddingTop = 0; b.style.width = (tall ? (w - 48) / 2 : w * 0.18) + 'px'; });
    const say = h(names), tell = h(infos), tag = h(buttons), wide = 1.24;
    let r, rows = 0, lit;
    if (tall) { r = Math.min(((w - 48) / 2 - 8) / 2 / wide, 96); lit = Math.min(w * 0.86, 520); rows = 2 * (r * 2 + tag + 26) + 20; stage.style.height = say + lit + tell + rows + 'px'; infos.forEach((x) => { x.style.top = say + lit + 'px'; }); }
    else { stage.style.height = ''; infos.forEach((x) => { x.style.top = ''; }); lit = stage.clientHeight - say - tell; r = 0; }
    const big = tall ? w : Math.min(w * 0.54, lit * 1.42);
    if (!tall) r = Math.min(((w - big * 1.04) / 4 - 16) / wide, lit * 0.27);
    buttons.forEach((b) => { b.style.paddingTop = r * 2 + 8 + 'px'; });
    L = { tall, w, say, lit, tell, tag, r, wide, big, less: buttons[0].offsetWidth, k: tall ? Math.min(w / 1010, lit / 720) : Math.min(big / 960, lit / 700) };
  };
  // The ones that wait: the next and the last, either side of the middle (on a phone, all four, two by two beneath).
  const seat = (n) => {
    if (L.tall) return { x: L.w / 2 + (n % 2 ? 1 : -1) * (L.w - 48) / 4, y: L.say + L.lit + L.tell + 20 + L.r + (n > 1 ? L.r * 2 + L.tag + 26 : 0) };
    const side = (L.w - L.big * 1.04) / 4, y = L.say + L.lit / 2, far = L.r * L.wide * 1.3; // one each side; the other two are out of sight until their turn
    return { x: [L.w - side, L.w + far, -far, side][n], y };
  };
  // Where light i is while the floor is at `turn`.
  const place = (i) => {
    const t = round(i - turn), a = Math.floor(t), m = t - a, big = { x: L.w / 2, y: L.say + L.lit / 2 };
    const one = a === 0 ? big : seat(a - 1), two = a === N - 1 ? big : seat(a), hop = L.tall ? a > 0 && a < N - 1 : a === 2; // the long way round is skipped: it dims out here and up there
    return { x: hop ? (m < 0.5 ? one : two).x : mix(one.x, two.x, m), y: hop ? (m < 0.5 ? one : two).y : mix(one.y, two.y, m), o: Math.max(0, 1 - Math.min(t, N - t)), here: hop ? Math.max(0.02, Math.abs(1 - 2 * m)) : 1 };
  };
  const put = () => parts.map((_, i) => {
    const { x, y, o, here } = place(i), ease = o * o * (3 - 2 * o), lift = here * (1 + glow[i] * 0.09 * (1 - ease));
    buttons[i].style.transform = `translate(${x - L.less / 2}px, ${y - L.r}px)`;
    buttons[i].style.opacity = Math.max(0, 1 - o * 2.5) * here;
    buttons[i].style.visibility = x < 0 || x > L.w ? 'hidden' : '';
    const rx = mix(L.r * L.wide, L.tall ? L.w * 0.6 : L.big * 0.52, ease) * lift, ry = mix(L.r, L.lit * 0.53, ease) * lift;
    return { x, y, rx, ry, k: mix((L.r * L.wide * 2) / 1040, L.k, ease) * lift, dim: 1 - Math.max(ease, glow[i]) };
  });
  const plan = (dt) => {
    let moving = false;
    const ease = (from, end, rate) => { const v = dt >= 1 || Math.abs(end - from) < 0.002 ? end : from + (end - from) * (1 - Math.exp(-dt * rate)); if (v !== end) moving = true; return v; };
    turn = ease(turn, to, 3.4);
    for (let i = 0; i < N; i++) glow[i] = ease(glow[i], i === over ? 1 : 0, 9);
    return { spots: put(), moving };
  };
  measure();
  const crowd = crowdAbove(canvas, { listen, calm, plan });
  const show = () => parts.forEach((x, i) => { x.classList.toggle('on', i === on); buttons[i].classList.toggle('on', i === on); buttons[i].setAttribute('aria-pressed', i === on); });
  const choose = (n) => {
    n = round(n); to += near(n - round(to)); on = n; over = -1;
    show(); crowd.go(n);
    // On a phone, come back up if the name has scrolled out of view.
    const top = stage.getBoundingClientRect().top - 72;
    if (L.tall && top < 0) window.scrollBy({ top, behavior: calm ? 'instant' : 'smooth' });
  };
  show(); crowd.go(0); put();
  buttons.forEach((b, i) => {
    listen(b, 'click', () => { if (i !== on) choose(i); });
    listen(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && i !== on) { over = i; crowd.ask(); } });
    listen(b, 'pointerleave', () => { over = -1; crowd.ask(); });
  });
  let touch = null;
  listen(canvas, 'touchstart', (e) => { touch = e.touches[0]; }, { passive: true });
  listen(canvas, 'touchend', (e) => {
    const end = e.changedTouches[0], x = end.clientX - touch.clientX, y = end.clientY - touch.clientY;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.6) choose(on - Math.sign(x));
  }, { passive: true });
  const again = () => { measure(); put(); crowd.ask(); };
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
  return () => crowd.stop();
});
