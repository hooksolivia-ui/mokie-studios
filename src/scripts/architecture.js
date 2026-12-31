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

// G: one open scene. Choose a name, or press the scene itself for the next one, and the same crowd rearranges.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const panels = [...el.querySelectorAll('.ag-one')], buttons = [...el.querySelectorAll('.ag-names button')];
  const canvas = el.querySelector('canvas'), scene = el.querySelector('.ag-scene');
  el.classList.add('live');
  const crowd = crowdAbove(canvas, { listen, calm });
  let at = -1;
  const open = (n) => {
    if (n === at) return;
    at = n;
    panels.forEach((p, i) => p.classList.toggle('on', i === n));
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    crowd.go(n);
  };
  open(0);
  buttons.forEach((b, i) => listen(b, 'click', () => {
    open(i);
    // On a short phone the scene may have scrolled away above the names: bring it back.
    const { top, height } = scene.getBoundingClientRect();
    if (innerWidth < 810 && top < -height * 0.4) window.scrollBy({ top, behavior: calm ? 'instant' : 'smooth' });
  }));
  listen(scene, 'click', () => open((at + 1) % panels.length));
  let was = null;
  listen(el, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    crowd.point(e.clientX - box.left, e.clientY - box.top, was ? Math.hypot(e.clientX - was.x, e.clientY - was.y) : 0);
    was = { x: e.clientX, y: e.clientY };
  });
  listen(el, 'pointerleave', () => { was = null; crowd.leave(); });
  listen(window, 'scroll', () => crowd.move(40 - el.getBoundingClientRect().top / 90), { passive: true }); // and a few steps as the page scrolls
  return () => crowd.stop();
});
