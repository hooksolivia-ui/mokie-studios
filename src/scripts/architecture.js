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

// H: five pools of light on one dark floor. Press one and its light opens while the crowd walks over to it.
// Side by side on a wide screen, one under another on a phone.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const stage = el.querySelector('.ah-floor'), spots = [...el.querySelectorAll('.ah-spot')], buttons = spots.map((s) => s.querySelector('button')), words = spots.map((s) => s.querySelector('.ah-words'));
  const canvas = el.querySelector('canvas'), N = spots.length;
  const flip = 'flip' in el.dataset; // I: the words stand above the lights instead of beneath them
  const open = spots.map((_, i) => (i ? 0 : 1)), glow = spots.map(() => 0);
  let on = 0, over = -1, L = null;
  el.classList.add('live');
  const mix = (a, b, m) => a + (b - a) * m;
  const measure = () => {
    const w = stage.clientWidth, tall = innerWidth < 1000, edge = parseFloat(getComputedStyle(el).getPropertyValue('--edge')) || Math.max(40, w / 2 - 884);
    const W = w - edge * 2, big = tall ? 0 : W * 0.54, less = tall ? 96 : (W - big) / (N - 1);
    words.forEach((x) => { x.style.width = tall ? '' : W + 'px'; });
    const say = Math.max(...words.map((x) => x.offsetHeight));
    if (tall) { const lit = Math.min(w * 0.94, 460); stage.style.height = less * (N - 1) + lit + say + 34 + 'px'; L = { w, tall, edge, less, big: lit + say + 34, lit, k: Math.min(w / 1010, lit / 720) }; }
    else { stage.style.height = ''; const lit = stage.clientHeight - say; L = { w, tall, edge, less, big, lit, k: Math.min(big / 980, lit / 725) }; }
    const { lit } = L; L.off = flip ? say : 0;
    buttons.forEach((b) => { b.style.cssText = tall ? '' : `width:${less}px;height:${lit + 90}px;top:${L.off}px;padding-top:${lit / 2 + less * 0.5 + 14}px`; });
    words.forEach((x) => { x.style.top = flip ? 0 : L.lit + 'px'; });
  };
  const put = () => { // lays the names and words out under their lights
    let run = 0;
    return spots.map((s, i) => {
      const o = open[i], size = mix(L.less, L.big, o), a = run; run += size;
      s.style.transform = L.tall ? `translateY(${a}px)` : `translateX(${L.edge + a}px)`;
      if (!L.tall) words[i].style.left = -a + 'px'; // the words keep to the full width of the page
      const dim = 1 - Math.max(o, glow[i] * 0.75);
      return L.tall
        ? { x: mix(L.edge + 40, L.w / 2, o), y: a + mix(L.less / 2, L.off + L.lit / 2, o), k: mix(0.088, L.k, o), rx: mix(46, L.w * 0.6, o), ry: mix(46, L.lit * 0.52, o), dim, area: [0, a, L.w, size] }
        : { x: L.edge + a + size / 2, y: L.off + L.lit / 2, k: mix(L.less / 1010, L.k, o), rx: mix(L.less * 0.5, L.big * 0.53, o), ry: mix(L.less * 0.5, L.lit * 0.53, o), dim, area: [L.edge + a, L.off, size, L.lit] };
    });
  };
  const plan = (dt) => {
    let moving = false;
    const ease = (from, to, rate) => { const v = dt >= 1 || Math.abs(to - from) < 0.002 ? to : from + (to - from) * (1 - Math.exp(-dt * rate)); if (v !== to) moving = true; return v; };
    for (let i = 0; i < N; i++) { open[i] = ease(open[i], i === on ? 1 : 0, 3.6); glow[i] = ease(glow[i], i === over ? 1 : 0, 9); }
    const before = on * L.less;
    return { spots: put(), moving, at: L.tall ? { x: L.w / 2, y: before + L.off + L.lit / 2, k: L.k } : { x: L.edge + before + L.big / 2, y: L.off + L.lit / 2, k: L.k } };
  };
  measure();
  const crowd = crowdAbove(canvas, { listen, calm, plan });
  const choose = (n) => {
    on = n; over = -1;
    spots.forEach((s, i) => { s.classList.toggle('on', i === n); buttons[i].setAttribute('aria-pressed', i === n); });
    crowd.go(n);
    if (!L.tall) return;
    // On a phone, follow the light if it opens out of view.
    const top = stage.getBoundingClientRect().top + n * L.less, bottom = top + L.big, by = top < 56 ? top - 56 : bottom > innerHeight ? Math.min(bottom - innerHeight, top - 56) : 0;
    if (by) window.scrollBy({ top: by, behavior: calm ? 'instant' : 'smooth' });
  };
  spots.forEach((s, i) => { s.classList.toggle('on', i === 0); });
  crowd.go(0); put();
  buttons.forEach((b, i) => {
    listen(b, 'click', () => { if (i !== on) choose(i); });
    listen(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && i !== on) { over = i; crowd.ask(); } });
    listen(b, 'pointerleave', () => { over = -1; crowd.ask(); });
  });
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
