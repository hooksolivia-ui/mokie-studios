// Option E: a crowd photographed from straight above in the early evening, under one low warm light. Each person is a few pixels of
// shoulder and hair; the long shadow is what tells you someone is there, walking, waiting, talking.
// Space is about 1000 x 760, centred on 0,0.
const TAU = Math.PI * 2;
const SUN = 0.62; // the direction every shadow falls, in radians
const SX = Math.cos(SUN), SY = Math.sin(SUN);
const COUNT = 118;
const WAY = 175; // how much room the pointer is given
const rnd = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const jit = (i, k, n) => (rnd(i, k) - 0.5) * 2 * n;
const face = (x, y, tx, ty) => Math.atan2(ty - y, tx - x);
const wrap = (v, n) => ((v % n) + n) % n;
const away = (i) => { const a = rnd(i, 9) * TAU; return { x: Math.cos(a) * 1150, y: Math.sin(a) * 900, a, gone: true }; };
// The hero's ember light, near-black figures, and one pale thing in every scene.
const K = { lamp: [[0, '#ff7426'], [0.3, '#ee4a0e'], [0.55, '#b32a05'], [0.78, '#4c0f02'], [0.93, '#120300'], [1, '#000']], shade: '#1c0a05', near: '#120603', far: '#4a1c0d', rim: 'rgba(255, 196, 150, 0.8)', hero: '#ecebe8', heroSoft: '#e2d6cb', dark: '#120604', stage: '#1d0a05', carpet: 'rgba(20, 4, 0, 0.35)', wall: '#1d0904', counter: '#090302', hotCounter: '#2a0d05', gift: '#ecebe8', edge: 'rgba(255, 190, 140, 0.35)', bottle: '#e23c08', bottleLit: '#ff7a3a', rope: '#6b1a06' };

// Walkers are spaced along their lane rather than scattered, so they do not bunch up.
const stroll = (i, y, way, speed = 22) => (t) => ({ x: wrap(i * 0.618034 % 1 * 2400 + t * way * (speed + rnd(i, 4) * 7), 2400) - 1200, y, a: way > 0 ? 0 : Math.PI });

const FORMS = [
  // A pop-up with its roof off: a bright room, a bottle three times anyone's height, and a line around the ropes to get in.
  { tilt: 0.07, place(i) {
    if (i < 13) { // around the bottle, looking up at it, some holding up a phone
      const [x, y] = [[-138, -58], [-112, -30], [-78, -14], [-136, -172], [-92, -194], [-48, -192], [-6, -172], [20, -144], [-150, -112], [-46, 20], [-68, 38], [66, -176], [84, -194]][i];
      return { x: x + jit(i, 1, 4), y: y + jit(i, 2, 4), a: face(x, y, -78, -112) + jit(i, 3, 0.15) };
    }
    if (i < 21) { const n = i - 13, staff = n < 3; return staff ? { x: 196, y: -170 + n * 62, a: Math.PI } : { x: 136 + jit(i, 1, 7), y: -182 + (n - 3) * 39 + jit(i, 2, 5), a: jit(i, 3, 0.4) }; }
    if (i === 21) return { x: 72, y: 116, a: Math.PI / 2 }; // on the door
    if (i === 22) return { x: 118, y: 74, a: -Math.PI / 2 - 0.3 };
    if (i === 23) return { x: 84, y: 42, a: -Math.PI / 2 - 0.5 };
    if (i < 53) { // the line, folded back on itself
      const n = i - 24, step = 34, row = [[104, 168, -290], [-290, 246, 330]]; let d = n * step + jit(i, 1, 5);
      for (const [from, y, to] of row) { const long = Math.abs(to - from), way = Math.sign(to - from); if (d < long) return { x: from + way * d, y: y + jit(i, 2, 4), a: (way > 0 ? Math.PI : 0) + jit(i, 3, 0.5) }; d -= long; }
      return away(i);
    }
    if (i < 78) { const way = i % 2 ? 1 : -1; return { walk: stroll(i, (way > 0 ? -322 : 338) + jit(i, 2, 20), way) }; }
    return away(i);
  }, set(d) {
    d.flat(-186, -240, 406, 340, K.hero);
    d.box(-190, -244, 414, 5, 42, K.heroSoft); d.box(-190, -240, 5, 340, 42, K.heroSoft); d.box(219, -240, 5, 340, 42, K.heroSoft); d.box(-190, 98, 220, 5, 42, K.heroSoft);
    d.box(160, -212, 18, 226, 22, K.hotCounter);
    for (let n = 0; n < 7; n++) d.box(164, -200 + n * 32, 9, 9, 34, K.bottle);
    d.bottle(-78, -112, 34, 172);
    for (const [y, a, b] of [[138, -316, 60], [208, -262, 352]]) { d.box(a, y - 0.8, b - a, 1.6, 7, K.rope); for (let x = a; x <= b + 1; x += (b - a) / 6) d.box(x - 3, y - 3, 6, 6, 9, K.wall); }
  } },
  // One table. Everyone has a place.
  { zoom: 1.12, tilt: -0.13, place(i) {
    if (i < 32) { const s = i % 2 ? 1 : -1; return { x: -345 + Math.floor(i / 2) * 46 + jit(i, 1, 3), y: s * 47, a: -s * Math.PI / 2 + (Math.floor(i / 4) % 3 ? jit(i, 3, 0.25) : (i % 4 < 2 ? 0.6 : -0.6) * -s), sit: true }; }
    if (i < 36) { const n = i - 32; return { walk: (t) => ({ x: Math.sin(t * 0.11 + n * 1.7) * 290, y: n % 2 ? 122 : -122, a: Math.cos(t * 0.11 + n * 1.7) > 0 ? 0 : Math.PI }) }; }
    if (i < 43) { const n = i - 36, g = n < 3 ? 0 : 1, a = n * 2.1, cx = g ? 290 : 150, cy = g ? 205 : -215, x = cx + Math.cos(a) * 19, y = cy + Math.sin(a) * 19; return { x, y, a: face(x, y, cx, cy) }; }
    return away(i);
  }, set(d) {
    d.box(-372, -29, 744, 58, 15, K.dark);
    for (let n = 0; n < 16; n++) for (const s of [-1, 1]) d.ring(-345 + n * 46, s * 18, 7, K.edge, 15);
    for (let n = 0; n < 21; n++) d.candle(-350 + n * 35 + jit(n, 20, 7), jit(n, 21, 5), 24);
  } },
  // The second before the cloth comes off.
  { tilt: 0.05, place(i) {
    if (i === 0) return { x: -96, y: -196, a: 0.1 };
    let n = i - 1, row = 0; while (n >= 9 + row * 2) { n -= 9 + row * 2; row++; }
    const count = 9 + row * 2, r = 178 + row * 46, a = Math.PI / 2 + (n - (count - 1) / 2) * (32 / r) * (1 + 0.0 * row) + Math.sign(n - (count - 1) / 2) * (13 / r);
    const x = Math.cos(a) * r + jit(i, 1, 4), y = -205 + Math.sin(a) * r + jit(i, 2, 4); if (row > 7) return away(i); return { x, y, a: face(x, y, 0, -205) };
  }, set(d) { d.plinth(-205, -290, 410, 150, 9, K.stage); d.box(-42, -250, 84, 84, 74, K.hero); } },
  // A hall in plan: aisles, stands, conversations.
  { zoom: 0.95, tilt: -0.05, place(i) {
    const S = [[-300, -205], [0, -205], [300, -205], [-300, 205], [0, 205], [300, 205]];
    if (i < 60) { const [bx, by] = S[i % 6], k = Math.floor(i / 6), s = by < 0 ? 1 : -1;
      if (k < 1) return { x: bx + 4, y: by - s * 26, a: s * Math.PI / 2 };
      const g = Math.floor((k - 1) / 3), cx = bx + [-62, 58, 4][g] + jit(i % 6 + g * 7, 4, 12), cy = by + s * ([26, 34, 92][g] + jit(i % 6 + g * 5, 5, 10)), a = k * 2.1 + (i % 6), x = cx + Math.cos(a) * 17, y = cy + Math.sin(a) * 17; return { x, y, a: face(x, y, cx, cy) }; }
    if (i < 92) { const way = i % 2 ? 1 : -1; return { walk: stroll(i, way * 22 + jit(i, 2, 18), way, 22) }; }
    return away(i);
  }, set(d) {
    [[-300, -205], [0, -205], [300, -205], [-300, 205], [0, 205], [300, 205]].forEach(([x, y], n) => {
      const s = y < 0 ? 1 : -1, hot = n === 1;
      d.flat(x - 118, y - 92, 236, 184, hot ? K.hero : K.carpet);
      d.box(x - 118, s > 0 ? y - 96 : y + 92, 236, 4, 62, hot ? K.heroSoft : K.wall); d.box(n % 2 ? x - 122 : x + 118, s > 0 ? y - 96 : y - 26, 4, 122, 62, hot ? K.heroSoft : K.wall);
      d.box(x - 42, y - s * 2 - 7, 84, 14, 22, hot ? K.hotCounter : K.counter);
    });
  } },
  // It leaves in everyone's hands.
  { zoom: 0.95, place(i) {
    if (i < 8) { const a = (i / 8) * TAU + 0.2; const x = Math.cos(a) * 66, y = Math.sin(a) * 66; return { x, y, a: a + Math.PI }; }
    if (i > 86) return away(i);
    const a = i * 2.39996, speed = 17 + rnd(i, 4) * 8, start = rnd(i, 2) * 400; return { gift: true, walk: (t) => { const r = 98 + wrap(start + t * speed, 400); return { x: Math.cos(a) * r * 1.0, y: Math.sin(a) * r * 0.9, a: Math.atan2(Math.sin(a) * 0.9, Math.cos(a)) }; } };
  }, set(d) { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) d.box(-32 + c * 22, -32 + r * 22, 20, 20, [16, 34, 16, 34, 52, 34, 16, 34, 16][r * 3 + c], K.hero); } },
];

const COATS = ['#120d0b', '#1d1815', '#120d0b', '#2c2420', '#b9a48d', '#5e5046', '#1c2024', '#120d0b', '#8a7462', '#3a2f28'];
const HAIR = ['#141210', '#231a15', '#141210', '#3a2a20', '#141210', '#8a857d'];

// A figure lying along +x, feet at 0, head at 1. `w` narrows it when turned side-on; `s` is the stride.
function figure(g, L, w, s, skirt) {
  const y = (v) => v * L * w, x = (v) => v * L;
  g.beginPath();
  for (const k of [-1, 1]) { // legs, then shoes
    const foot = k * 0.034 * L * w + s * k * 0.13 * L, knee = k * 0.036 * L * w + s * k * 0.05 * L;
    g.moveTo(x(0), foot - x(0.017)); g.lineTo(x(0.26), knee - x(0.024)); g.lineTo(x(0.5), k * y(0.036) - x(0.04)); g.lineTo(x(0.5), k * y(0.036) + x(0.04)); g.lineTo(x(0.26), knee + x(0.024)); g.lineTo(x(0), foot + x(0.019)); g.closePath();
  }
  const hem = skirt ? 0.3 : 0.46, flare = skirt ? 0.108 : 0.078;
  g.moveTo(x(hem), -y(flare)); // coat or dress, waist, shoulders, neck
  g.bezierCurveTo(x(0.52), -y(0.082), x(0.56), -y(0.06), x(0.63), -y(0.063));
  g.bezierCurveTo(x(0.7), -y(0.072), x(0.76), -y(0.098), x(0.8), -y(0.108));
  g.bezierCurveTo(x(0.83), -y(0.108), x(0.836), -y(0.05), x(0.856), -y(0.028) - x(0.004));
  g.lineTo(x(0.885), -x(0.024)); g.lineTo(x(0.885), x(0.024)); g.lineTo(x(0.856), y(0.028) + x(0.004));
  g.bezierCurveTo(x(0.836), y(0.05), x(0.83), y(0.108), x(0.8), y(0.108));
  g.bezierCurveTo(x(0.76), y(0.098), x(0.7), y(0.072), x(0.63), y(0.063));
  g.bezierCurveTo(x(0.56), y(0.06), x(0.52), y(0.082), x(hem), y(flare)); g.closePath();
  for (const k of [-1, 1]) { // arms
    const swing = -s * k * 0.09 * L, out = k * y(0.1), hand = k * y(0.118) + swing;
    g.moveTo(x(0.81), out - x(0.02)); g.lineTo(x(0.62), k * y(0.118) + swing * 0.35 - x(0.021)); g.lineTo(x(0.445), hand - x(0.012)); g.lineTo(x(0.445), hand + x(0.012)); g.lineTo(x(0.62), k * y(0.118) + swing * 0.35 + x(0.021)); g.lineTo(x(0.81), out + x(0.02)); g.closePath();
  }
  g.moveTo(x(1), 0); g.ellipse(x(0.94), 0, x(0.063), x(0.047), 0, 0, TAU);
  g.fill('nonzero');
}

export function crowdAbove(canvas, { listen, calm, plan }) {
  const own = canvas.getContext('2d'), sheet = document.createElement('canvas'), s = sheet.getContext('2d', { willReadFrequently: false });
  let c = own;
  const troupe = () => Array.from({ length: COUNT }, (_, i) => ({ ...away(i), vx: 0, vy: 0, go: 0, step: rnd(i, 8) * 9, pace: 0.8 + rnd(i, 6) * 0.4, tall: 0.92 + rnd(i, 12) * 0.16, coat: COATS[Math.floor(rnd(i, 10) * COATS.length)], hair: HAIR[Math.floor(rnd(i, 11) * HAIR.length)], skirt: rnd(i, 15) > 0.66 }));
  // Every pool has a crowd of its own. Only the one in the middle moves; the others hold their places.
  const casts = FORMS.map((F) => ({ people: troupe(), goals: null, t: 40 })), rest = document.createElement('canvas');
  let people = casts[0].people, kept = false, form = 0, since = 0, id = 0, last = 0, t = 40, want = 40, base = 40, mouse = null, view = null, seen = false, fresh = true; const pool = document.createElement('canvas');

  // One pool of light with a little texture, painted once and stretched to wherever it is needed.
  const paint = () => {
    const S = pool.width = pool.height = 1100, g = pool.getContext('2d'), n = document.createElement('canvas'); n.width = n.height = 220;
    const k = n.getContext('2d'), px = k.createImageData(220, 220);
    for (let i = 0; i < px.data.length; i += 4) { px.data[i] = px.data[i + 1] = px.data[i + 2] = Math.random() * 255; px.data[i + 3] = 26; }
    k.putImageData(px, 0, 0);
    const lamp = g.createRadialGradient(S * 0.47, S * 0.46, 0, S / 2, S / 2, S / 2); K.lamp.forEach(([a, v]) => lamp.addColorStop(a, v));
    g.fillStyle = lamp; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, S, S);
  };
  paint();
  const lift = (p, h) => [p[0] * (1 + h / 1700), p[1] * (1 + h / 1700)];
  const tools = (tilt, pass) => {
    const cs = Math.cos(tilt), sn = Math.sin(tilt), at = (x, y) => [x * cs - y * sn, x * sn + y * cs];
    const poly = (g, p, color) => { g.fillStyle = color; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
    const rect = (x, y, w, h) => [at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)];
    return {
      flat(x, y, w, h, color, H = 0) { if (pass === (H ? 'top' : 'floor')) poly(c, rect(x, y, w, h).map((p) => lift(p, H)), color); },
      // An oversized bottle, standing up. From above it is a few circles; its shadow says what it is.
      bottle(x, y, r, H) {
        const p = at(x, y);
        if (pass === 'shade') {
          const L = H * 1.5, n = r * 0.36, k = r * 0.46;
          s.save(); s.translate(...p); s.rotate(SUN); s.fillStyle = K.shade; s.beginPath(); s.arc(0, 0, r, 0, TAU); s.fill();
          s.beginPath(); s.moveTo(0, -r); s.lineTo(L * 0.56, -r); s.bezierCurveTo(L * 0.67, -r, L * 0.65, -n, L * 0.75, -n); s.lineTo(L * 0.87, -n); s.lineTo(L * 0.87, -k); s.lineTo(L, -k);
          s.lineTo(L, k); s.lineTo(L * 0.87, k); s.lineTo(L * 0.87, n); s.lineTo(L * 0.75, n); s.bezierCurveTo(L * 0.65, n, L * 0.67, r, L * 0.56, r); s.lineTo(0, r); s.closePath(); s.fill(); s.restore();
        }
        if (pass === 'top') {
          const round = (h, R, fill) => { const [a, b] = lift(p, h); c.fillStyle = fill; c.beginPath(); c.arc(a, b, R, 0, TAU); c.fill(); };
          for (let h = 0; h < H * 0.6; h += 6) round(h, r, '#8f2004');
          const [a, b] = lift(p, H * 0.6), g = c.createRadialGradient(a - r * 0.45, b - r * 0.4, 0, a, b, r); g.addColorStop(0, K.bottleLit); g.addColorStop(0.55, K.bottle); g.addColorStop(1, '#a82805');
          round(H * 0.6, r, g); round(H * 0.72, r * 0.62, 'rgba(90, 16, 0, 0.28)'); round(H * 0.78, r * 0.4, '#8f2004'); round(H * 0.88, r * 0.47, '#5a1202'); round(H, r * 0.46, K.hero);
        }
      },
      ring(x, y, r, color, H) { if (pass === 'top') { const p = lift(at(x, y), H); c.strokeStyle = color; c.lineWidth = 1.3; c.beginPath(); c.arc(...p, r, 0, TAU); c.stroke(); } },
      candle(x, y, H) {
        if (pass !== 'top') return;
        const p = lift(at(x, y), H), a = c.globalAlpha, g = c.createRadialGradient(...p, 0, ...p, 62);
        g.addColorStop(0, 'rgba(255, 168, 84, 0.26)'); g.addColorStop(0.25, 'rgba(255, 138, 58, 0.075)'); g.addColorStop(1, 'rgba(255, 120, 40, 0)');
        c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(p[0] - 62, p[1] - 62, 124, 124); c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#ffe6bd'; c.beginPath(); c.arc(...p, 1.9, 0, TAU); c.fill(); c.globalAlpha = a;
      },
      // A low platform people can stand on: drawn on the floor, so their shadows fall across it.
      plinth(x, y, w, h, H, color) {
        const base = rect(x, y, w, h);
        if (pass === 'floor') poly(c, base, color);
        if (pass === 'shade') { poly(s, base.map((p) => [p[0] + SX * H * 1.5, p[1] + SY * H * 1.5]), K.shade); s.globalCompositeOperation = 'source-over'; poly(s, base, '#fff'); s.globalCompositeOperation = 'darken'; }
      },
      box(x, y, w, h, H, color) {
        const base = rect(x, y, w, h);
        if (pass === 'shade') { const far = base.map((p) => [p[0] + SX * H * 1.5, p[1] + SY * H * 1.5]); base.forEach((p, i) => { const j = (i + 1) % 4; poly(s, [p, base[j], far[j], far[i]], K.shade); }); poly(s, far, K.shade); poly(s, base, K.shade); }
        if (pass === 'top') { const top = base.map((p) => lift(p, H)); base.forEach((p, i) => { const j = (i + 1) % 4; poly(c, [p, base[j], top[j], top[i]], color); poly(c, [p, base[j], top[j], top[i]], 'rgba(18,14,12,0.38)'); }); poly(c, top, color); c.strokeStyle = K.edge; c.lineWidth = 0.8; c.stroke(); }
      },
    };
  };
  const inks = {}, ink = (L) => { const f = s.createLinearGradient(0, 0, L, 0); f.addColorStop(0, K.near); f.addColorStop(1, K.far); return f; };
  const shadow = (p, sit) => {
    const L = (sit ? 34 : 78) * p.tall, turn = p.a - SUN;
    s.save(); s.translate(p.x, p.y); s.rotate(SUN);
    s.fillStyle = inks[L] ||= ink(L);
    if (sit) { s.beginPath(); s.ellipse(L * 0.38, 0, L * 0.5, 7.2, 0, 0, TAU); s.fill(); s.beginPath(); s.ellipse(L * 0.98, 0, 5.4, 4.2, 0, 0, TAU); s.fill(); }
    else figure(s, L, 0.62 + 0.38 * Math.abs(Math.cos(turn)), Math.sin(p.step) * p.go * Math.abs(Math.sin(turn)) + 0.12 * (1 - p.go), p.skirt);
    s.restore();
  };
  const person = (p, to) => {
    const sw = Math.sin(p.step) * 2.7 * p.go, z = p.tall;
    c.save(); c.translate(p.x, p.y); c.scale(z, z); c.rotate(p.a);
    if (!to.sit) { c.fillStyle = '#141210'; c.beginPath(); c.ellipse(sw + 0.8, -2.1, 2.7, 1.3, 0, 0, TAU); c.ellipse(-sw + 0.8, 2.1, 2.7, 1.3, 0, 0, TAU); c.fill(); }
    c.restore(); const [x, y] = lift([p.x, p.y], 22); c.save(); c.translate(x, y); c.scale(z, z);
    c.save(); c.translate(-SX * 1.3, -SY * 1.3); c.rotate(p.a); c.fillStyle = K.rim; c.beginPath(); c.ellipse(0, 0, 3.3, 6.3, 0, 0, TAU); c.fill(); c.restore(); // the light catches one shoulder
    c.rotate(p.a);
    if (to.gift) { c.fillStyle = K.gift; c.fillRect(4.4, -4.2, 8.2, 8.4); }
    c.fillStyle = p.coat; c.beginPath(); c.ellipse(0, 0, 3.3, 6.3, 0, 0, TAU); c.fill();
    c.fillStyle = p.hair; c.beginPath(); c.ellipse(0.4, 0, 2.9, 2.6, 0, 0, TAU); c.fill(); c.restore();
  };

  const frame = (ms) => {
    id = 0;
    const dt = Math.max(0.001, Math.min(0.04, (ms - last) / 1000 || 0.016)); last = ms; since += dt; t += (want - t) * Math.min(1, dt * 3);
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2), X = Math.round(w * d), Y = Math.round(h * d);
    if (!w) return;
    const sized = canvas.width !== X || canvas.height !== Y;
    if (sized) { canvas.width = X; canvas.height = Y; const q = d > 1 ? 0.6 : 0.85; sheet.width = Math.round(X * q); sheet.height = Math.round(Y * q); }
    const { spots, moving } = plan(calm || fresh ? 1 : dt), at = view = spots[form], q = sheet.width / w;
    if (moving || sized) kept = false;
    const F = FORMS[form], tilt = F.tilt || 0, cs = Math.cos(tilt), sn = Math.sin(tilt);
    let still = !moving && Math.abs(want - t) < 0.02 && since > 1.5;
    const goals = people.map((p, i) => {
      const o = F.place(i), to = o.walk ? { ...o, ...o.walk(calm ? 40 : t) } : { ...o };
      if (!to.gone) { const { x, y } = to; to.x = x * cs - y * sn; to.y = x * sn + y * cs; to.a += tilt; }
      if (mouse && !to.gone && !to.sit) { // people make way for the pointer, and close up again behind it
        const mx = to.x - mouse.x, my = to.y - mouse.y, m = Math.hypot(mx, my) || 1;
        if (m < WAY) { const out = WAY * (0.62 + (0.38 * m) / WAY); to.x = mouse.x + (mx / m) * out; to.y = mouse.y + (my / m) * out; }
      }
      const dx = to.x - p.x, dy = to.y - p.y, far = Math.hypot(dx, dy);
      if (calm || fresh || (to.gone && p.gone) || (since > 5 && far > 330)) { p.x = to.x; p.y = to.y; p.a = to.a; p.vx = p.vy = 0; p.go = o.walk ? 1 : 0; }
      else {
        still = still && far < 1.5; const begin = Math.min(1, Math.max(0, since * 2 - rnd(i, 7) * 1.4)), top = Math.min((130 + far * 0.8) * p.pace, far * 3.4 + 7), ease = Math.min(1, dt * 5) * begin;
        p.vx += ((dx / (far || 1)) * top - p.vx) * ease; p.vy += ((dy / (far || 1)) * top - p.vy) * ease; p.x += p.vx * dt; p.y += p.vy * dt;
        const speed = Math.hypot(p.vx, p.vy); p.go = Math.min(1, speed / 15); p.step += Math.min(speed * 0.24, 11) * dt;
        const aim = far > 20 || (o.walk && speed > 3) ? Math.atan2(p.vy, p.vx) : to.a, turn = wrap(aim - p.a + Math.PI, TAU) - Math.PI; p.a += turn * Math.min(1, dt * 6);
      }
      p.gone = to.gone && far < 60;
      return to;
    });
    casts[form].goals = goals;
    // Draws the pools named in `list`, together, on whatever is there already.
    const draw = (list) => {
      const world = (o) => c.setTransform(d * o.k, 0, 0, d * o.k, d * o.x, d * o.y), under = (o) => s.setTransform(q * o.k, 0, 0, q * o.k, q * o.x, q * o.y);
      c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'lighten';
      list.forEach((n) => { const o = spots[n]; c.drawImage(pool, o.x - o.rx, o.y - o.ry, o.rx * 2, o.ry * 2); }); c.globalCompositeOperation = 'source-over';
      s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1; s.fillStyle = '#fff'; s.fillRect(0, 0, sheet.width, sheet.height);
      s.globalCompositeOperation = 'darken'; // overlapping shadows never get darker
      // Nobody shows outside their light.
      const show = list.map((n) => { const o = spots[n], a = casts[n]; return a.people.map((p, i) => (p.gone ? 0 : (a.goals[i].fade ?? 1) * Math.max(0, Math.min(1, (0.96 - Math.hypot((p.x * o.k) / o.rx, (p.y * o.k) / o.ry)) * 6)))); });
      const sets = (pass, use) => list.forEach((n) => { use(spots[n]); FORMS[n].set(tools(FORMS[n].tilt || 0, pass)); });
      const each = (use, g, fn) => { list.forEach((n, m) => { use(spots[n]); casts[n].people.forEach((p, i) => { if (show[m][i]) { g.globalAlpha = show[m][i]; fn(p, casts[n].goals[i]); } }); }); g.globalAlpha = 1; };
      sets('floor', world); sets('shade', under);
      each(under, s, (p, to) => shadow(p, to.sit && p.go < 0.3));
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(sheet, 0, 0, X, Y); c.globalCompositeOperation = 'source-over';
      each(world, c, (p, to) => to.sit && person(p, to));
      sets('top', world);
      each(world, c, (p, to) => !to.sit && person(p, to));
    };
    const blank = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, X, Y); };
    const others = spots.map((_, n) => n).filter((n) => n !== form);
    if (moving) { blank(); draw([...others, form]); }
    else { // while the floor is at rest the waiting pools are a picture, so only the middle one is redrawn
      if (!kept) { rest.width = X; rest.height = Y; c = rest.getContext('2d'); blank(); draw(others); c = own; kept = true; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(rest, 0, 0); draw([form]);
    }
    // The pools that are waiting are turned down to a deeper red.
    c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#c04a38';
    spots.forEach((o) => { if (o.dim > 0.01) { c.globalAlpha = o.dim; c.beginPath(); c.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, TAU); c.fill(); } }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    fresh = false;
    if (seen && !calm && !still) ask(); // nothing moves unless the visitor does
  };
  casts.forEach((a, n) => {
    const F = FORMS[n], tilt = F.tilt || 0, cs = Math.cos(tilt), sn = Math.sin(tilt);
    a.goals = a.people.map((p, i) => {
      const o = F.place(i), to = o.walk ? { ...o, ...o.walk(a.t) } : { ...o };
      if (!to.gone) { const { x, y } = to; to.x = x * cs - y * sn; to.y = x * sn + y * cs; to.a += tilt; }
      Object.assign(p, { x: to.x, y: to.y, a: to.a, go: o.walk ? 1 : 0, gone: to.gone });
      return to;
    });
  });
  const ask = () => { id ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) ask(); }); io.observe(canvas);
  listen(window, 'resize', ask);
  return { ask,
    // Another pool takes the middle: the crowd there comes alive where it stands, and this one holds still.
    go(n) {
      if (n !== form) { casts[form].t = t; form = n; people = casts[n].people; t = casts[n].t; want = t + 1.4; mouse = null; }
      since = 0; kept = false; ask();
    },
    move(v) { want += v - base; base = v; if (!calm) ask(); },
    // Moving the mouse sets everyone walking; holding it still lets them settle.
    point(x, y, travelled) {
      if (calm || !view) return;
      want += Math.max(0, Math.min(travelled / 90, t + 1.6 - want));
      mouse = { x: (x - view.x) / view.k - 26, y: (y - view.y) / view.k - 18 }; ask(); // a little up-sun, so shadows leave the gap clear
    },
    leave() { mouse = null; if (!calm) ask(); }, stop() { io.disconnect(); cancelAnimationFrame(id); } };
}
