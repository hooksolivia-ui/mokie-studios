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

// E: five arrangements of one crowd. Scrolling moves through them; the names below jump to them.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const items = [...el.querySelectorAll('.ae-item')], names = [...el.querySelectorAll('.ae-index button')];
  const section = el.closest('section'), root = document.documentElement;
  el.classList.add('live');
  const crowd = crowdAbove(el.querySelector('canvas'), { listen, calm });
  let at = -1, id = 0;
  const look = () => {
    id = 0;
    const box = el.getBoundingClientRect(), all = section.getBoundingClientRect();
    root.classList.toggle('nav-on-light', all.top < 36 && all.bottom > 36);
    const n = Math.max(0, Math.min(4, Math.floor((-box.top / (box.height - innerHeight)) * 5)));
    crowd.move(40 - box.top / 55); // people walk because you scroll
    if (n === at) return;
    at = n;
    items.forEach((it, i) => it.classList.toggle('on', i === n));
    names.forEach((b, i) => { b.classList.toggle('on', i === n); i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
    crowd.go(n);
  };
  const screen = el.querySelector('.ae-screen');
  let was = null;
  listen(screen, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = screen.getBoundingClientRect();
    crowd.point(e.clientX - box.left, e.clientY - box.top, was ? Math.hypot(e.clientX - was.x, e.clientY - was.y) : 0);
    was = { x: e.clientX, y: e.clientY };
  });
  listen(screen, 'pointerleave', () => { was = null; crowd.leave(); });
  const ask = () => { id ||= requestAnimationFrame(look); };
  listen(window, 'scroll', ask, { passive: true });
  listen(window, 'resize', ask);
  look();
  names.forEach((b, i) => listen(b, 'click', () => {
    const box = el.getBoundingClientRect();
    window.scrollTo({ top: scrollY + box.top + ((i + 0.4) / 5) * (box.height - innerHeight), behavior: 'instant' });
  }));
  return () => { cancelAnimationFrame(id); crowd.stop(); root.classList.remove('nav-on-light'); };
});
