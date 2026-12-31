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

// C: point, tap or tab to choose a service. Pausing briefly stops it flickering as the pointer crosses the list.
export const directory = () => mount('[data-directory]', (el, { listen }) => {
  const rows = [...el.querySelectorAll('li')], buttons = rows.map((r) => r.querySelector('button'));
  const wide = matchMedia('(min-width: 1000px)');
  let wait = 0;
  const open = (n) => rows.forEach((r, i) => { r.classList.toggle('on', i === n); buttons[i].setAttribute('aria-expanded', i === n); });
  buttons.forEach((b, i) => {
    listen(b, 'pointerenter', (e) => { if (wide.matches && e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(open, 90, i); } });
    listen(b, 'pointerleave', () => clearTimeout(wait));
    listen(b, 'click', () => open(!wide.matches && rows[i].classList.contains('on') ? -1 : i));
    listen(b, 'focus', () => { if (wide.matches && b.matches(':focus-visible')) open(i); });
  });
  return () => clearTimeout(wait);
});

// D: each storey's lights come on as you reach it, and stay on.
export const building = () => mount('[data-building]', (el, { calm }) => {
  if (calm) return;
  el.classList.add('dark');
  const io = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { s.target.classList.add('lit'); io.unobserve(s.target); } }), { rootMargin: '0px 0px -32% 0px' });
  el.querySelectorAll('.ad-storey').forEach((s) => io.observe(s));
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
