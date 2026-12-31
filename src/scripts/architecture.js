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

// E: five arrangements of one crowd. Point at a name, tap it or tab to it, and the crowd rearranges.
export const above = () => mount('[data-above]', (el, { listen, calm }) => {
  const rows = [...el.querySelectorAll('.ae-row')], buttons = rows.map((r) => r.querySelector('button'));
  const canvas = el.querySelector('canvas');
  el.classList.add('live');
  const crowd = crowdAbove(canvas, { listen, calm });
  let at = -1, wait = 0;
  const open = (n) => {
    if (n === at) return;
    at = n;
    rows.forEach((r, i) => { r.classList.toggle('on', i === n); buttons[i].setAttribute('aria-expanded', i === n); });
    crowd.go(n);
  };
  open(0);
  buttons.forEach((b, i) => {
    // A short pause, so crossing the list on the way somewhere else does not set everyone off.
    listen(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse') { clearTimeout(wait); wait = setTimeout(open, 110, i); } });
    listen(b, 'pointerleave', () => clearTimeout(wait));
    listen(b, 'click', () => {
      clearTimeout(wait);
      const y = b.getBoundingClientRect().top, until = performance.now() + 560;
      open(i);
      // On a phone the last answer folds away as the new one opens: keep the tapped name under the finger.
      if (innerWidth < 810) (function hold() {
        window.scrollBy({ top: b.getBoundingClientRect().top - y, behavior: 'instant' });
        if (performance.now() < until) { requestAnimationFrame(hold); return; }
        const spare = b.getBoundingClientRect().top - canvas.getBoundingClientRect().bottom - 12, below = rows[i].getBoundingClientRect().bottom - innerHeight;
        if (at === i && below > 0 && spare > 0) window.scrollBy({ top: Math.min(below, spare), behavior: calm ? 'instant' : 'smooth' }); // and bring the whole answer into view
      })();
    });
    listen(b, 'focus', () => { if (b.matches(':focus-visible')) open(i); });
  });
  let was = null;
  listen(el, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    crowd.point(e.clientX - box.left, e.clientY - box.top, was ? Math.hypot(e.clientX - was.x, e.clientY - was.y) : 0);
    was = { x: e.clientX, y: e.clientY };
  });
  listen(el, 'pointerleave', () => { was = null; crowd.leave(); });
  listen(window, 'scroll', () => crowd.move(40 - el.getBoundingClientRect().top / 90), { passive: true }); // and a few steps as the page scrolls
  return () => { clearTimeout(wait); crowd.stop(); };
});

// F: the building again, with a crowd in every room. The floor you point at (or have scrolled to) has its lights up.
export const crowdedBuilding = () => mount('[data-crowds]', (el, { listen, calm }) => {
  const floors = [...el.querySelectorAll('.ad-storey')];
  let pointed = -1, id = 0;
  const crowds = floors.map((f, i) => {
    const canvas = f.querySelector('canvas'), crowd = crowdAbove(canvas, { listen, calm, wide: true });
    crowd.go(i);
    let was = null;
    listen(f, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      if (pointed !== i) { pointed = i; look(); }
      crowd.point(e.clientX - box.left, e.clientY - box.top, was ? Math.hypot(e.clientX - was.x, e.clientY - was.y) : 0);
      was = { x: e.clientX, y: e.clientY };
    });
    listen(f, 'pointerleave', () => { was = null; crowd.leave(); pointed = -1; look(); });
    return crowd;
  });
  const look = () => {
    id = 0;
    const tops = floors.map((f) => f.getBoundingClientRect()), mid = innerHeight * 0.5;
    const near = tops.reduce((a, b, i) => (Math.abs(b.top + b.height / 2 - mid) < Math.abs(tops[a].top + tops[a].height / 2 - mid) ? i : a), 0);
    const lit = pointed < 0 ? near : pointed;
    floors.forEach((f, i) => f.classList.toggle('here', i === lit));
    crowds[lit].move(40 - tops[lit].top / 80); // only the lit floor stirs; the others wait in the dark
  };
  const ask = () => { id ||= requestAnimationFrame(look); };
  listen(window, 'scroll', ask, { passive: true });
  listen(window, 'resize', ask);
  el.classList.add('live');
  look();
  return () => { cancelAnimationFrame(id); crowds.forEach((c) => c.stop()); };
});
