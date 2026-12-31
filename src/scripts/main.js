// Every animation on the site is set up here.
import { animate, inView } from 'motion';
import Lenis from 'lenis';
import { glass } from './glass.js';
import { opening } from './opening.js';
import { setupProcess } from './process.js';
import { setupServices } from './services.js';

// ---------- Settings ----------

const tween = (ease, duration, delay = 0) => ({ type: 'tween', ease, duration, delay });
const spring = (duration, bounce = 0) => ({ type: 'spring', duration, bounce });
const RISE = [0.44, 0, 0.56, 1];
const FAR = [0, 0.56, 0.26, 0.97];
const HERO = [0.68, 0, 0.16, 0.97];

// data-fx="name": fades (and slides from `y`) into place.
// `amount` is how much of the item must be on screen first; `load: true` plays on page load.
const FX = {
  'hero-up': { y: 30, t: tween(HERO, 1, 0.35), load: true },
  rise: { y: 40, amount: 0.5, t: tween(RISE, 0.7) },
  'rise-small': { y: 20, t: tween(RISE, 0.8) },
  'rise-info': { y: 40, t: tween(RISE, 0.8) },
  'rise-far': { y: 160, t: tween(FAR, 1.4) },
  footer: { y: 160, t: tween(FAR, 1.4) },
  banner: { y: 0, t: tween([0.44, 0, 0.34, 0.98], 1.2) },
  divider: { y: 0, t: spring(1.5) },
  button: { y: 0, t: tween([0.8, 0.2, 0, 1], 2) },
};

// data-text="name": the same idea, played letter by letter, word by word or line by line.
const TEXT = {
  title: { by: 'char', y: 30, blur: 10, stagger: 0.05, t: { type: 'spring', stiffness: 200, damping: 45, mass: 1 } },
  words: { by: 'word', y: 10, blur: 10, stagger: 0.02, t: spring(0.2) },
  lines: { by: 'line', y: 10, scale: 0.98, stagger: 0.05, amount: 0.5, t: spring(4) },
  nav: { by: 'word', y: 10, blur: 10, delay: 0.1, stagger: 0.05, load: true, t: spring(0.4) },
  'project-title': { by: 'word', y: 40, delay: 0.25, stagger: 0.1, t: { type: 'spring', stiffness: 200, damping: 50, mass: 5 } },
  'project-intro': { by: 'element', y: 10, delay: 0.25, t: { type: 'spring', stiffness: 137, damping: 43, mass: 5 } },
  'contact-title': { by: 'element', y: 60, blur: 2, amount: 0.5, t: tween([0.83, 0, 0.29, 1.01], 1.45, 0.05) },
};

let pageReady = Promise.resolve(); // resolves when the opening screen lets the page's words in
const HERO_PARALLAX = 0.2; // the hero drifts up at this share of the scroll speed
const SMOOTH_SCROLL_SECONDS = 1.6;

// ---------- Helpers ----------

const calm = matchMedia('(prefers-reduced-motion: reduce)');
let cleanups = [];
let lenis;
const onCleanup = (fn) => cleanups.push(fn);
const listen = (target, type, fn, opts) => {
  target.addEventListener(type, fn, opts);
  onCleanup(() => target.removeEventListener(type, fn, opts));
};

// Runs once when enough of the element is visible. Tall items only need to fill half the screen.
function whenSeen(el, amount = 0, fn) {
  const capped = Math.min(amount, (innerHeight * 0.5) / Math.max(el.offsetHeight, 1));
  let done = false;
  const stop = inView(el, () => {
    if (done) return;
    done = true;
    fn();
  }, { amount: capped });
  onCleanup(stop);
}

const frames = ({ y = 0, blur, scale }) => ({
  opacity: [0, 1],
  y: [y, 0],
  ...(scale ? { scale: [scale, 1] } : {}),
  ...(blur ? { filter: [`blur(${blur}px)`, 'blur(0px)'] } : {}),
});
const clear = (el) => { el.style.transform = el.style.filter = el.style.opacity = ''; };

// ---------- Fades and slides ----------

function setupFx() {
  document.querySelectorAll('[data-fx]').forEach((el) => {
    const fx = FX[el.dataset.fx];
    if (!fx || calm.matches) return el.classList.add('fx-on');
    if (fx.y) el.style.transform = `translateY(${fx.y}px)`;
    const play = () => {
      el.style.opacity = 0;
      el.classList.add('fx-on');
      animate(el, frames(fx), fx.t).then(() => clear(el));
    };
    fx.load ? pageReady.then(play) : whenSeen(el, fx.amount, play);
  });
}

// ---------- Text ----------

const span = (cls, text) => Object.assign(document.createElement('span'), { className: cls, textContent: text });

function split(el, by) {
  const text = el.textContent;
  if (by === 'element') return { parts: [el] };
  const parts = [];
  const nodes = text.split(/(\s+)/).filter(Boolean).map((w) => {
    if (/^\s+$/.test(w)) return document.createTextNode(w);
    if (by !== 'char') {
      const s = span('token-word', w);
      parts.push(s);
      return s;
    }
    const s = span('token-word', '');
    [...w].forEach((c) => {
      const ch = span('token-char', c);
      parts.push(ch);
      s.append(ch);
    });
    return s;
  });
  if (by === 'char') el.setAttribute('aria-label', text);
  el.replaceChildren(...nodes);
  if (by !== 'line') return { parts };
  // Measure where the lines break, then wrap each one.
  const lines = [''];
  let top;
  nodes.forEach((n) => {
    if (n.nodeType === 1) {
      if (top !== undefined && Math.abs(n.offsetTop - top) > 4) lines.push('');
      top = n.offsetTop;
    }
    lines[lines.length - 1] += n.textContent;
  });
  const wrapped = lines.map((l) => span('token-line', l.trimEnd()));
  el.replaceChildren(...wrapped);
  return { parts: wrapped, restore: () => (el.textContent = text) };
}

function playText(el, cfg, delay = cfg.delay ?? 0) {
  const { parts, restore } = split(el, cfg.by);
  parts.forEach((p) => (p.style.opacity = 0));
  el.classList.add('fx-on');
  return Promise.all(
    parts.map((p, i) =>
      animate(p, frames(cfg), { ...cfg.t, delay: (cfg.t.delay ?? 0) + delay + i * (cfg.stagger ?? 0) }).then(() => clear(p)),
    ),
  ).then(() => restore?.());
}

function setupText() {
  document.querySelectorAll('[data-text]').forEach((el) => {
    const cfg = TEXT[el.dataset.text];
    // The empty space at the start of the big opening lines.
    if (el.matches('.indent') && innerWidth >= 810) el.textContent = ' '.repeat(21) + el.textContent.trim();
    if (el.matches('.indent-page')) el.textContent = ' '.repeat(20) + el.textContent.trim();
    if (!cfg || calm.matches) return el.classList.add('fx-on');
    const play = () => playText(el, cfg, el.dataset.delay ? +el.dataset.delay : undefined);
    cfg.load ? play() : whenSeen(el, cfg.amount, play);
  });
}

// ---------- Scroll-linked movement ----------

// A value that follows its target like a weight on a spring.
function follower(value, { stiffness, damping, mass }) {
  let v = 0;
  let ready = false;
  return {
    get value() { return value; },
    jump(to) { value = to; v = 0; ready = true; },
    step(target, dt) {
      if (!ready) this.jump(target);
      for (let left = Math.min(dt, 0.064); left > 0; left -= 0.004) {
        const h = Math.min(left, 0.004);
        v += ((stiffness * (target - value) - damping * v) / mass) * h;
        value += v * h;
      }
      if (Math.abs(v) < 0.001 && Math.abs(target - value) < 0.0005) { value = target; v = 0; }
      return value;
    },
  };
}

const pageTop = (el) => {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
};

function setupScroll() {
  const hero = document.querySelector('.hero');
  const items = [...document.querySelectorAll('[data-scroll]')].map((el) => ({
    el,
    zoom: el.dataset.scroll === 'zoom',
    follow: follower(0, { stiffness: 400, damping: 60, mass: 1 }),
  }));
  if (calm.matches) return () => {};
  return (dt) => {
    const y = scrollY;
    if (hero) hero.style.transform = `translateY(${-y * HERO_PARALLAX}px)`;
    const limit = document.documentElement.scrollHeight - innerHeight;
    items.forEach(({ el, zoom, follow }) => {
      const top = pageTop(el);
      // 0 when its top edge reaches the bottom of the screen, 1 when all of it is on screen.
      const start = Math.max(0, top - innerHeight);
      const end = Math.min(limit, top + el.offsetHeight - innerHeight);
      const p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
      const now = follow.step(p, dt);
      el.style.transform = zoom ? `scale(${1.25 - 0.25 * now})` : `translateY(${200 * (1 - now)}px)`;
    });
  };
}

// ---------- Hover ----------

function setupHover() {
  if (!matchMedia('(hover: hover)').matches) return;
  const hover = (el, over, out) => {
    listen(el, 'pointerenter', over);
    listen(el, 'pointerleave', out);
  };
  const SNAP = spring(0.4, 0.2);
  const desktop = () => innerWidth >= 1200;
  document.querySelectorAll('.work-card').forEach((el) => {
    const img = el.querySelector('.img');
    const phoneCard = () => innerWidth < 810 && document.documentElement.dataset.page === 'home';
    hover(el, () => phoneCard() || animate(img, { scale: 1.1 }, SNAP), () => animate(img, { scale: 1 }, SNAP));
  });
  document.querySelectorAll('.view-all').forEach((el) => {
    const icon = el.querySelector('svg');
    hover(el,
      () => { if (desktop()) { animate(el, { color: 'rgba(255,255,255,0.7)' }, SNAP); animate(icon, { rotate: -45 }, SNAP); } },
      () => { animate(el, { color: 'rgba(255,255,255,1)' }, SNAP); animate(icon, { rotate: 0 }, SNAP); });
  });
  document.querySelectorAll('.line-btn-large, .line-btn-responsive').forEach((el) => {
    const gap = el.querySelector('.line-btn-gap');
    const large = () => el.matches('.line-btn-large') || desktop();
    hover(el, () => large() && animate(gap, { left: '168px' }, spring(1.8)), () => animate(gap, { left: '-92px' }, spring(1.8)));
  });
}

// ---------- Menu (tablet and phone) ----------

function setupMenu() {
  const menu = document.querySelector('.menu');
  const toggle = document.querySelector('.nav-toggle');
  const ease = [0.25, 1, 0.5, 1];
  const set = (open) => {
    if (open === !menu.hidden) return;
    toggle.setAttribute('aria-expanded', open);
    open ? lenis?.stop() : lenis?.start();
    if (open) {
      menu.hidden = false;
      if (!calm.matches) {
        animate(menu, { opacity: [0, 1] }, tween(ease, 0.4));
        const close = menu.querySelector('.menu-close');
        close.textContent = 'Close';
        playText(close, TEXT.nav, 0.2);
        menu.querySelectorAll('.menu-links a').forEach((a) =>
          animate(a, { opacity: [0, 1], y: [20, 0] }, tween(ease, 1, +a.dataset.delay)));
      }
      menu.querySelector('.menu-close').focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
      if (calm.matches) menu.hidden = true;
      else animate(menu, { opacity: 0 }, tween(ease, 0.4)).then(() => (menu.hidden = true));
    }
  };
  listen(toggle, 'click', () => set(true));
  listen(menu.querySelector('.menu-bar'), 'click', () => set(false));
  menu.querySelectorAll('a').forEach((a) => listen(a, 'click', () => set(false)));
  listen(document, 'keydown', (e) => {
    if (menu.hidden) return;
    if (e.key === 'Escape') set(false);
    if (e.key === 'Tab') {
      const all = [...menu.querySelectorAll('a, button')];
      const edge = e.shiftKey ? all[0] : all[all.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? all[all.length - 1] : all[0]).focus();
      }
    }
  });
}

// ---------- Preloader ----------

function setupPreloader() {
  const el = document.querySelector('.preloader');
  pageReady = new Promise((ready) => {
    if (el) onCleanup(opening(el, { calm: calm.matches, ready, words: [...document.querySelectorAll('.hero-headline, .hero-statement, .nav-bar')] }));
    else {
      // Entering on any other page counts as having arrived, so the opening never plays mid-visit.
      try { sessionStorage.setItem('mokie-opening-seen', '1'); } catch (e) {}
      ready();
    }
  });
}

// ---------- Contact form ----------

function setupForm() {
  const form = document.querySelector('.form');
  if (!form) return;
  const button = form.querySelector('.form-submit');
  const label = button.querySelector('span');
  const state = (name, text) => { button.dataset.state = name; label.textContent = text; };
  listen(form, 'submit', async (e) => {
    e.preventDefault();
    if (button.dataset.state === 'loading') return;
    const data = new FormData(form);
    if (!form.dataset.endpoint) {
      const body = [...data].map(([k, v]) => `${k}: ${v}`).join('\n');
      location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('New inquiry')}&body=${encodeURIComponent(body)}`;
      return;
    }
    state('loading', 'SUBMIT');
    try {
      const r = await fetch(form.dataset.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      state('success', 'WE WILL BE IN TOUCH');
    } catch {
      state('error', 'SOMETHING WENT WRONG');
    }
  });
}

// ---------- Start, and restart after every page change ----------

function start() {
  if (!calm.matches) {
    lenis = new Lenis({ duration: SMOOTH_SCROLL_SECONDS, orientation: 'vertical', infinite: false });
    onCleanup(() => { lenis.destroy(); lenis = null; });
  }
  setupPreloader();
  // A light rises from the floor of the hero when the pointer is near the bottom, and follows it.
  const glow = document.querySelector('.hero-glow');
  if (glow) {
    const hero = glow.parentElement;
    listen(hero, 'pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      glow.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      glow.classList.toggle('on', e.clientY - r.top > r.height * 0.72);
    });
    listen(hero, 'pointerleave', () => glow.classList.remove('on'));
  }
  // The hero's words open out with the light on a first visit (see opening.js); otherwise they are simply there.
  pageReady.then(() => document.querySelector('.hero')?.classList.add('hero-ready'));
  setupText();
  setupFx();
  setupHover();
  setupMenu();
  setupForm();
  const canvas = document.querySelector('.hero-glass');
  if (canvas) onCleanup(glass(canvas));

  // Links to a part of the page you are already on glide there.
  listen(document, 'click', (e) => {
    const a = e.target.closest?.('a[href*="#"]');
    if (!a || a.pathname !== location.pathname || e.metaKey || e.ctrlKey) return;
    const target = document.querySelector(a.hash);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    history.replaceState(history.state, '', a.hash);
    if (a.closest('.menu')) document.querySelector('.menu-bar').click(); // close the phone menu first
    lenis ? lenis.start() : null;
    lenis ? lenis.scrollTo(target) : target.scrollIntoView();
  }, true);

  setupServices({ onCleanup, listen, calm: calm.matches });
  setupProcess({ onCleanup, listen, calm: calm.matches });

  const scroll = setupScroll();
  let last = performance.now();
  let id = requestAnimationFrame(function loop(now) {
    const dt = (now - last) / 1000;
    last = now;
    lenis?.raf(now);
    scroll(dt);
    id = requestAnimationFrame(loop);
  });
  onCleanup(() => cancelAnimationFrame(id));
}

document.addEventListener('astro:before-preparation', () => {
  document.documentElement.dataset.leaving = document.documentElement.dataset.page ?? '';
});
document.addEventListener('astro:before-swap', (e) => {
  e.newDocument.documentElement.dataset.leaving = document.documentElement.dataset.leaving ?? '';
  cleanups.forEach((fn) => fn());
  cleanups = [];
});
document.addEventListener('astro:page-load', start);
