// The opening screen on Home: the logo on black, and a soft spotlight that looks around,
// nearly misses the logo, slides back to it and then opens up into the page.
// Once per visit (each new tab or window). Coming back to Home while browsing just fades in quickly. Add ?intro to the address to replay it.
const SEEN = 'mokie-opening-seen';

const clamp = (x) => Math.min(1, Math.max(0, x));
const part = (t, start, length) => clamp((t - start) / length);
const soft = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const open = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);

// Where the light is over time: [seconds, position]. Across and down turn at different
// moments, so the light swings in curves and never stops dead.
// Across is in % of the screen; 'off' is just out of view, 'miss' is just left of the logo.
const ACROSS = [[1.2, 'off'], [2.1, 22], [2.95, 77], [3.72, 'miss'], [4.0, 'miss'], [4.42, 50.6], [4.75, 50]];
const DOWN = [[1.2, 74], [2.35, 32], [3.2, 62], [3.86, 45], [4.1, 45.6], [4.5, 50]];
const OPENS = 5.05; // when the light starts to spread over the whole page
const ENDS = 6.4;

// A smooth curve through the points that never swings past them.
function track(points) {
  const n = points.length;
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / (p[0] - points[i][0]));
  const m = points.map((_, i) => {
    if (i === 0 || i === n - 1 || slope[i - 1] * slope[i] <= 0) return 0;
    return (2 * slope[i - 1] * slope[i]) / (slope[i - 1] + slope[i]);
  });
  return (t) => {
    if (t <= points[0][0]) return points[0][1];
    if (t >= points[n - 1][0]) return points[n - 1][1];
    const i = points.findIndex((p) => p[0] > t) - 1;
    const h = points[i + 1][0] - points[i][0];
    const s = (t - points[i][0]) / h;
    return (
      (2 * s ** 3 - 3 * s ** 2 + 1) * points[i][1] + (s ** 3 - 2 * s ** 2 + s) * h * m[i] +
      (-2 * s ** 3 + 3 * s ** 2) * points[i + 1][1] + (s ** 3 - s ** 2) * h * m[i + 1]
    );
  };
}

const store = {
  get seen() { try { return !!sessionStorage.getItem(SEEN); } catch { return false; } },
  save() { try { sessionStorage.setItem(SEEN, '1'); } catch { /* private window */ } },
};

/** Plays the opening. `ready` runs when the words on the page should come in; `words` are the ones that open out with the light. */
export function opening(el, { calm, ready, words = [] }) {
  el.dataset.started = '1';
  if (calm) { el.remove(); ready(); return () => {}; }

  const fade = (ms) => {
    el.style.pointerEvents = 'none';
    el.animate({ opacity: [1, 0] }, { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => el.remove();
  };
  const seen = store.seen;
  store.save(); // from the first moment, so clicking away early never brings it back
  if ((seen || location.hash) && !new URLSearchParams(location.search).has('intro')) {
    el.classList.add('preloader-quick');
    fade(700);
    ready();
    return () => {};
  }

  const dark = el.querySelector('.preloader-dark');
  const logo = el.querySelector('.preloader-logo');
  const down = track(DOWN);
  let across, size, wide;
  // The words start small around the middle of the light and are carried outwards as it spreads, all together.
  const START = 0.35;
  let now = [START, 0];
  const aim = () => words.forEach((w) => {
    w.style.scale = '';
    const r = w.getBoundingClientRect();
    w.style.transformOrigin = `${innerWidth / 2 - r.left}px ${innerHeight / 2 - r.top}px`;
  });
  const carry = (scale, light) => {
    now = [scale, light];
    words.forEach((w) => { w.style.scale = scale.toFixed(4); w.style.opacity = light.toFixed(3); });
  };
  const land = () => words.forEach((w) => { w.style.scale = w.style.opacity = ''; });
  const measure = () => {
    wide = innerWidth;
    aim();
    size = logo.getBoundingClientRect().width;
    const miss = 50 - (0.41 * size * 100) / wide;
    let first = true;
    across = track(ACROSS.map(([t, x]) => {
      if (x === 'off') return [t, (-(375 * size) / 540 / wide) * 100 - 6];
      if (x !== 'miss') return [t, x];
      const at = first ? miss : miss - 0.8;
      first = false;
      return [t, at];
    }));
  };
  measure();

  const draw = (t) => {
    const found = soft(part(t, 4.2, 0.4));
    const spread = open(part(t, OPENS, 1.15));
    const far = Math.max(innerWidth, innerHeight);
    const scale = size / 540;
    const rx = (375 - 5 * found) * scale + spread * far * 1.2;
    const ry = (310 - 35 * found) * Math.max(scale, 0.68) + spread * far * 1.15;
    const stops = [];
    for (let i = 0; i <= 16; i++) {
      const light = Math.min(1, Math.cos((i / 16) * (Math.PI / 2)) ** 2.1 * (1.12 + 0.5 * found + 1.5 * spread));
      stops.push(`rgba(0,0,0,${(1 - light).toFixed(3)}) ${(i * 6.25).toFixed(2)}%`);
    }
    dark.style.background = `radial-gradient(ellipse ${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${across(t).toFixed(3)}% ${down(t).toFixed(3)}%, ${stops.join(',')})`;
    dark.style.opacity = 1 - soft(part(t, OPENS + 0.55, 0.75));
    logo.style.opacity = 1 - soft(part(t, OPENS + 0.05, 0.42));
    carry(START + (1 - START) * spread, soft(part(t, OPENS + 0.22, 0.42)));
  };

  let t = 0, last, id, shown = false;
  const show = () => {
    if (shown) return;
    shown = true;
    store.save();
    el.style.pointerEvents = 'none';
    ready();
  };
  const events = ['pointerdown', 'wheel', 'touchmove', 'keydown'];
  const stop = () => {
    cancelAnimationFrame(id);
    land();
    events.forEach((e) => removeEventListener(e, skip));
    removeEventListener('resize', measure);
  };
  function skip() {
    const [scale, light] = now;
    stop(); show(); fade(450); land();
    words.forEach((w) => w.animate({ scale: [scale, 1], opacity: [light, 1] }, { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }));
  }
  events.forEach((e) => addEventListener(e, skip, { passive: true }));
  addEventListener('resize', measure);

  id = requestAnimationFrame(function frame(now) {
    t += Math.min((now - (last ?? now)) / 1000, 0.25);
    last = now;
    if (innerWidth !== wide) measure();
    draw(t);
    if (t >= OPENS) show();
    if (t >= ENDS) { stop(); el.remove(); return; }
    id = requestAnimationFrame(frame);
  });
  return stop;
}
