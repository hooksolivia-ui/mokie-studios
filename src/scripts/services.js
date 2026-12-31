// Movement for the Services designs. Each one is found by its data-services name.
import { clamp, smooth, onScroll } from './process.js';
import { crowd } from './crowd.js';
import { model } from './model.js';

export function setupServices(tools) {
  for (const [name, start] of Object.entries({ light, press, window: shapes, crowd: staged(crowd, '.sd-item'), model: staged(model, '.se-item', '.se-index button'), doors, scenes: staged(scenes, '.sg-item') })) {
    const el = document.querySelector(`[data-services="${name}"]`);
    if (el) tools.onCleanup(start(el, tools));
  }
}

// How far through a tall section we are, in steps. Each step holds, then moves to the next.
function steps(el, count, calm, last = count - 1) {
  const box = el.getBoundingClientRect();
  const along = clamp(-box.top / (box.height - innerHeight)) * count;
  const step = Math.min(count - 1, Math.floor(along));
  const move = calm ? 0 : smooth((along - step - 0.42) / 0.58);
  return Math.min(last, step + move);
}

// A: the light. Follows the pointer, or the scroll position when there is no mouse.
function light(el, { listen, calm }) {
  const items = [...el.querySelectorAll('.sa-item')];
  const names = items.map((i) => i.querySelector('.sa-name'));
  const touch = matchMedia('(hover: none), (max-width: 809.98px)');
  el.classList.add('live');
  let id = 0, held = false, now = null;
  const goal = { x: 0, y: 0 };
  const paint = () => {
    id = 0;
    const box = el.getBoundingClientRect();
    if (!now) now = { x: -box.width * 0.3, y: goal.y };
    const k = calm ? 1 : 0.11;
    now.x += (goal.x - now.x) * k;
    now.y += (goal.y - now.y) * k;
    el.style.setProperty('--gx', (now.x + box.left).toFixed(1) + 'px');
    el.style.setProperty('--y', now.y.toFixed(1) + 'px');
    let best = 0, near = Infinity;
    names.map((n) => n.getBoundingClientRect()).forEach((r, i) => {
      names[i].style.setProperty('--nx', (now.x + box.left - r.left).toFixed(1) + 'px');
      names[i].style.setProperty('--ny', (now.y + box.top - r.top).toFixed(1) + 'px');
      const d = Math.abs(goal.y + box.top - (r.top + r.height / 2));
      if (d < near) { near = d; best = i; }
    });
    items.forEach((it, i) => it.classList.toggle('on', i === best));
    if (Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.5) ask();
  };
  const ask = () => { id ||= requestAnimationFrame(paint); };
  const aim = (n) => {
    const r = names[n].getBoundingClientRect(), box = el.getBoundingClientRect();
    goal.x = r.left - box.left + Math.min(r.width * 0.42, innerWidth * 0.4);
    goal.y = r.top - box.top + r.height / 2;
    ask();
  };
  const s = onScroll(listen, () => {
    const box = el.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    if (!touch.matches && held) return;
    const mid = names.map((n) => { const r = n.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight * 0.42); });
    aim(touch.matches ? mid.indexOf(Math.min(...mid)) : Math.round(clamp((innerHeight * 0.55 - box.top) / box.height) * 4));
  });
  listen(el, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const last = names.at(-1).getBoundingClientRect().bottom;
    if (e.clientY > last) return; // let people read without losing their place
    const box = el.getBoundingClientRect();
    held = true; goal.x = e.clientX - box.left; goal.y = e.clientY - box.top; ask();
  });
  listen(el, 'pointerleave', () => { held = false; });
  names.forEach((n, i) => { listen(n, 'focus', () => n.matches(':focus-visible') && aim(i)); listen(n, 'click', () => touch.matches && aim(i)); });
  return () => { s.stop(); cancelAnimationFrame(id); };
}

// B: the poster. Rows share the screen's height; the current one takes most of it.
function press(el, { listen, calm }) {
  const rows = [...el.querySelectorAll('.sb-row')].map((row) => ({ row, text: row.querySelector('p'), sets: ['.sb-one', '.sb-two'].map((c) => [...row.querySelectorAll(c + ' span')]) }));
  const section = el.closest('section');
  let sizes = null;
  const measure = () => {
    el.classList.add('live');
    const pen = document.createElement('canvas').getContext('2d');
    const style = getComputedStyle(rows[0].sets[0][0]);
    pen.font = `${style.fontWeight} 100px ${style.fontFamily}`;
    const m = pen.measureText('E');
    const cap = m.actualBoundingBoxAscent;
    const top = (100 - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent - cap;
    sizes = { cap, top, width: el.clientWidth, small: innerWidth < 810, w: rows.map((r) => r.sets.map((set) => set.map((s) => s.offsetWidth - 2))), p: rows.map((r) => r.text.offsetHeight) };
  };
  const draw = () => {
    const box = section.getBoundingClientRect();
    document.documentElement.classList.toggle('nav-on-light', box.top < 36 && box.bottom > 36);
    if (!sizes || box.top > innerHeight || box.bottom < 0) return;
    const { cap, top, width, small } = sizes;
    const t = steps(el, 5.6, calm, 5);
    const H = el.firstElementChild.clientHeight, from = small ? 76 : 88, gap = small ? 10 : 14;
    const flat = small ? 46 : Math.max(38, H * 0.062);
    const room = H - from - (small ? 64 : 56) - gap * 4;
    let y = from;
    const end = clamp(t - 4);
    rows.forEach(({ row, text, sets }, i) => {
      const on = Math.max(0, 1 - Math.abs(t - i));
      const h = flat + (room - flat * 5) * (on + end * 0.2 );
      const copy = (sizes.p[i] + 18) * on;
      const lines = sets[+small], each = (h - copy - (lines.length - 1) * 5) / lines.length;
      lines.forEach((s, n) => {
        const sx = width / sizes.w[i][+small][n], sy = each / cap;
        s.style.transform = `translate(${-3 * sx}px, ${n * (each + 5) - top * sy}px) scale(${sx}, ${sy})`;
      });
      row.style.transform = `translateY(${y}px)`;
      text.style.transform = `translateY(${h - copy + 16}px)`;
      text.style.opacity = smooth((on - 0.88) / 0.12);
      y += h + gap;
    });
  };
  const s = onScroll(listen, draw);
  let gone = false;
  const again = () => { if (!gone) { measure(); draw(); } };
  document.fonts.load('700 100px Switzer').then(again, again);
  listen(window, 'resize', again);
  return () => { gone = true; s.stop(); document.documentElement.classList.remove('nav-on-light'); };
}

// C: the window. [left, top, width, height] as parts of the screen.
const WIDE = [[0.3, 0.13, 0.7, 0.58], [0, 0.47, 1, 0.27], [0.62, 0, 0.25, 1], [0, 0.13, 0.6, 0.74], [0.6, 0.3, 0.24, 0.42]];
const TALL = [[0.06, 0.12, 0.94, 0.46], [0, 0.3, 1, 0.17], [0.42, 0, 0.42, 0.62], [0, 0.13, 0.8, 0.42], [0.3, 0.2, 0.44, 0.24]];
function shapes(el, { listen, calm }) {
  el.classList.add('live');
  const frame = el.querySelector('.sc-window');
  const pics = [...el.querySelectorAll('.sc-pic')], items = [...el.querySelectorAll('.sc-item')];
  const s = onScroll(listen, () => {
    const box = el.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    const t = steps(el, 5, calm), a = Math.floor(t), b = Math.min(4, a + 1);
    const set = innerWidth < 810 ? TALL : WIDE;
    const v = set[a].map((n, i) => ((n + (set[b][i] - n) * (t - a)) * 100).toFixed(2) + '%');
    [frame.style.left, frame.style.top, frame.style.width, frame.style.height] = v;
    pics.forEach((p, i) => { p.style.opacity = i ? smooth((t - i + 0.65) / 0.3) : 1; });
    items.forEach((it, i) => it.style.setProperty('--on', (1 - smooth((Math.abs(t - i) - 0.06) / 0.3)).toFixed(3)));
  });
  return () => s.stop();
}

// D and E: a pinned screen with five steps. Scrolling moves through them, names jump to them.
function staged(show, itemSel, jumpSel = itemSel + ' button') {
  return (el, tools) => {
    const probe = document.createElement('canvas').getContext(show === model ? 'webgl' : '2d');
    if (!probe) return () => {};
    const items = [...el.querySelectorAll(itemSel)], jumps = [...el.querySelectorAll(jumpSel)];
    const paper = el.closest('.sd-paper');
    el.classList.add('svc-live');
    let change = () => {}, at = -1;
    const end = show(el, { ...tools, pick: (fn) => { change = fn; } });
    const s = onScroll(tools.listen, () => {
      const box = el.getBoundingClientRect();
      if (paper) { const b = paper.getBoundingClientRect(); document.documentElement.classList.toggle('nav-on-light', b.top < 36 && b.bottom > 36); }
      const n = Math.min(4, Math.floor(clamp(-box.top / (box.height - innerHeight)) * 5));
      if (n === at) return;
      at = n;
      items.forEach((it, i) => it.classList.toggle('on', i === n));
      jumps.forEach((b, i) => { b.classList.toggle('on', i === n); b.toggleAttribute('aria-current', i === n); });
      change(n);
    });
    jumps.forEach((b, i) => tools.listen(b, 'click', () => {
      const box = el.getBoundingClientRect();
      window.scrollTo({ top: scrollY + box.top + ((i + 0.4) / 5) * (box.height - innerHeight), behavior: 'instant' });
    }));
    return () => { s.stop(); end(); document.documentElement.classList.remove('nav-on-light'); };
  };
}

// G: the scenes. Only the picture for the current service is lit.
function scenes(el, { pick }) {
  const list = [...el.querySelectorAll('.sg-scene')];
  pick((i) => list.forEach((s, n) => s.classList.toggle('on', n === i)));
  return () => {};
}

// F: the doors. Point, tap or tab to open one. On a phone they open as they reach the middle.
function doors(el, { listen }) {
  const items = [...el.querySelectorAll('.sf-item')];
  const open = (n) => items.forEach((it, i) => it.classList.toggle('on', i === n));
  let wait = 0;
  items.forEach((it, i) => {
    listen(it, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && innerWidth >= 810) { clearTimeout(wait); wait = setTimeout(open, 110, i); } });
    listen(it, 'pointerleave', () => clearTimeout(wait));
    listen(it, 'click', () => open(i));
    listen(it.querySelector('button'), 'focus', () => open(i));
  });
  let greeted = false;
  const s = onScroll(listen, () => {
    if (innerWidth >= 810) { if (!greeted && el.getBoundingClientRect().top < innerHeight * 0.45) { greeted = true; open(0); } return; }
    items.forEach((it) => { const r = it.firstElementChild.getBoundingClientRect(); it.classList.toggle('on', r.top < innerHeight * 0.55 && r.bottom > 40); });
  });
  return () => { s.stop(); clearTimeout(wait); };
}
