// The Studio introduction and page. Everything here is moved by scrolling or by the pointer, and rests when they do.
import { mount } from './mount.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

// Draws while there is somewhere to get to, and only when on screen. `goal` says where that is.
function easing(el, listen, calm, goal, draw) {
  let v = null, id = 0, last = 0, seen = false;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000 || 0.016), to = goal(); last = now; id = 0;
    v = v === null || calm ? to : v + (to - v) * (1 - Math.exp(-dt * 11));
    if (Math.abs(to - v) < 0.0008) v = to;
    draw(v);
    if (v !== to && seen) id = requestAnimationFrame(frame); else last = 0;
  };
  const ask = () => { if (seen) id ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; ask(); }, { rootMargin: '10% 0px' }); io.observe(el);
  listen(window, 'scroll', ask, { passive: true }); listen(window, 'resize', ask);
  return { ask, stop() { io.disconnect(); cancelAnimationFrame(id); } };
}

// ---------- Home: the opening ----------
export const door = () => mount('[data-door]', (el, { listen, calm }) => {
  const canvas = el.querySelector('canvas'), g = canvas.getContext('2d'), title = el.querySelector('.ec-title'), text = el.querySelector('.ec-text'), room = new Image();
  const draw = (q) => {
    const d = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight, X = Math.round(w * d), Y = Math.round(h * d);
    if (canvas.width !== X || canvas.height !== Y) { canvas.width = X; canvas.height = Y; }
    g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const tall = w < 810, base = el.getBoundingClientRect().top, side = Math.max(40, w / 2 - 884);
    const top = tall ? title.getBoundingClientRect().bottom - base + w * 0.12 : 88, floor = tall ? text.getBoundingClientRect().top - base - w * 0.12 : h - 64;
    const H = floor - top, full = tall ? w - 48 : Math.min(w * 0.42, H * 1.02), right = tall ? w - 24 : w - side, cx = right - full * 0.5, wide = 2 + (full - 2) * q;
    // It draws apart from the middle, where the light is. The picture itself never moves.
    const halo = g.createRadialGradient(cx, top + H / 2, 0, cx, top + H / 2, H * 0.62), e = Math.min(1, q * 6 + 0.25) * (1 - smooth((q - 0.35) / 0.5));
    halo.addColorStop(0, `rgba(190, 50, 14, ${0.3 * e})`); halo.addColorStop(0.5, `rgba(90, 14, 0, ${0.12 * e})`); halo.addColorStop(1, 'rgba(50, 5, 0, 0)');
    g.fillStyle = halo; g.fillRect(cx - H, top - H * 0.2, H * 2, H * 1.4);
    g.fillStyle = '#ff9c7c'; g.globalAlpha = 1 - smooth(q * 12); g.fillRect(cx - 1, top, 2, H); g.globalAlpha = 1;
    if (room.naturalWidth) {
      const nw = room.naturalWidth, nh = room.naturalHeight, sw = nh * full / H, sx = clamp(nw * 0.668 - sw / 2, 0, nw - sw), k = sw / full;
      g.globalAlpha = smooth(q * 14); g.drawImage(room, sx + (full - wide) / 2 * k, 0, wide * k, nh, cx - wide / 2, top, wide, H); g.globalAlpha = 1;
    }
  };
  const goal = () => { if (calm) return 1; const r = el.getBoundingClientRect(), tall = innerWidth < 810; return smooth((innerHeight * (tall ? 0.42 : 0.6) - r.top) / (innerHeight * (tall ? 0.6 : 0.55))); };
  const run = easing(el, listen, calm, goal, draw);
  const again = () => el.isConnected && draw(goal());
  room.onload = again; room.src = canvas.dataset.room;
  document.fonts.ready.then(again);
  return run.stop;
});

// ---------- Studio page: a picture the size of a screen that becomes the size of a room ----------
export const grow = () => mount('[data-grow]', (el, { listen, calm }) => {
  const goal = () => { if (calm) return 1; const r = el.getBoundingClientRect(); return smooth((innerHeight * 0.72 - r.top) / (innerHeight * 0.62)); };
  return easing(el, listen, calm, goal, (q) => el.style.setProperty('--in', (1 - q).toFixed(4))).stop;
});
