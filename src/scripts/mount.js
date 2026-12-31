// Starts `fn` on every page view that has the element, and tidies up when leaving.
export function mount(selector, fn) {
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
