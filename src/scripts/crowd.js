// Option D: an event photographed from straight above, late in the day. For each service
// the same people walk into a new arrangement. Space is about 1000 x 760, centred on 0,0.
const TAU = Math.PI * 2;
const SUN = [0.84, 0.54]; // the way every shadow falls
const rnd = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const jit = (i, k, n) => (rnd(i, k) - 0.5) * 2 * n;
const face = (x, y, tx, ty) => Math.atan2(ty - y, tx - x);
const wrap = (v, n) => ((v % n) + n) % n;
const away = (i) => { const a = -1.3 + rnd(i, 9) * 2.6; return { x: Math.cos(a) * 1000, y: Math.sin(a) * 900, a, gone: true }; };
const RED = '#e8420c', INK = '#1b1918', WHITE = '#fbfaf7', STONE = '#cfc9bf', WOOD = '#b98f63';

// `tilt` turns the whole scene a little, the way a real overhead frame is never square.
const FORMS = [
  // A pop-up on a street: a queue at the door, people inside, passers-by slowing to look.
  { tilt: -0.1, place(i) {
    if (i < 11) { const x = 85 + (i % 4) * 44 + jit(i, 1, 12), y = -92 + Math.floor(i / 4) * 62 + jit(i, 2, 10); return { x, y, a: i % 3 ? face(x, y, 150 + jit(i, 3, 60), -165) : rnd(i, 4) * TAU }; }
    if (i < 33) { const n = i - 11; return { x: 8 - n * 27 - Math.floor(n / 3) * 7 + jit(i, 1, 4), y: -48 + Math.sin(n * 0.42) * 26 + (n % 3 === 1 ? 17 : 0) + jit(i, 2, 5), a: n % 5 === 3 ? 2.4 : jit(i, 5, 0.35) }; }
    if (i < 46) { const n = i - 33, g = Math.floor(n / 3), cx = [-250, 20, 330, -60, 385][g], cy = [105, 120, 60, -235, -150][g], a = n * 2.1 + g; const x = cx + Math.cos(a) * 17, y = cy + Math.sin(a) * 17; return { x, y, a: face(x, y, g % 2 ? cx : 150, g % 2 ? cy : -80) }; }
    if (i < 82) { const way = i % 2 ? 1 : -1; return { walk: (t) => ({ x: wrap(rnd(i) * 1300 + t * way * (26 + rnd(i, 4) * 20), 1300) - 650, y: (i % 2 ? 215 : 285) + rnd(i, 2) * 48, a: way > 0 ? 0 : Math.PI }) }; }
    return away(i);
  }, set(d) {
    d.flat(-700, 190, 1400, 190, '#dcd7ce'); d.flat(-700, 186, 1400, 5, '#c9c3b8');
    for (let n = 0; n < 7; n++) d.flat(-330 + n * 24, 200, 13, 165, '#f1eee8');
    d.flat(48, -172, 224, 224, WHITE); d.flat(28, -78, 22, 62, RED);
    d.box(48, -180, 224, 9, 74, INK); d.box(268, -180, 9, 236, 74, INK); d.box(48, 49, 224, 9, 74, INK); d.box(43, -180, 9, 92, 74, INK); d.box(43, -8, 9, 66, 74, INK);
    for (let n = 0; n < 3; n++) { d.box(78 + n * 66, -158, 34, 22, 26, STONE); d.disc(95 + n * 66, -147, 7, RED, 34); }
    d.box(212, -70, 26, 74, 26, WOOD); for (let n = 0; n < 4; n++) d.disc(225, -58 + n * 17, 4.5, n % 2 ? WHITE : RED, 30);
  } },
  // One long table. Most of the crowd leaves: this one is intimate.
  { tilt: 0.16, zoom: 1.1, place(i) {
    if (i < 22) { const s = i % 2 ? 1 : -1, x = -300 + Math.floor(i / 2) * 60 + jit(i, 1, 4); const talk = Math.floor(i / 4) % 3 === 0 ? 0.55 * (i % 4 < 2 ? 1 : -1) : jit(i, 3, 0.2); return { x, y: s * 60, a: (s > 0 ? -Math.PI / 2 : Math.PI / 2) + talk, sit: true }; }
    if (i < 24) return { x: i === 22 ? -372 : 372, y: 0, a: i === 22 ? 0 : Math.PI, sit: true };
    if (i < 27) { const o = i * 2.2; return { tray: true, walk: (t) => ({ x: Math.sin(t * 0.13 + o) * 330, y: i % 2 ? 128 : -128, a: Math.cos(t * 0.13 + o) > 0 ? 0 : Math.PI }) }; }
    if (i < 32) { const n = i - 27, a = n * 1.26, x = 255 + Math.cos(a) * 24, y = 222 + Math.sin(a) * 24; return { x, y, a: face(x, y, 255, 222) }; }
    return away(i);
  }, set(d) {
    for (let n = 0; n < 11; n++) for (const s of [-1, 1]) d.box(-300 + n * 60 - 13, s * 68 - 12, 26, 24, 14, '#6d5238');
    d.box(-385, -12, 24, 24, 14, '#6d5238'); d.box(361, -12, 24, 24, 14, '#6d5238');
    d.box(-345, -37, 690, 74, 22, WHITE);
    for (let n = 0; n < 11; n++) for (const s of [-1, 1]) { d.disc(-300 + n * 60, s * 23, 10, '#e6e1d8', 23); d.disc(-300 + n * 60, s * 23, 6.5, WHITE, 23); d.disc(-283 + n * 60, s * 14, 3, '#7a1f12', 28); }
    for (let n = 0; n < 46; n++) d.disc(-315 + n * 14 + jit(n, 1, 6), jit(n, 2, 7), 3 + rnd(n, 3) * 4.5, [RED, '#f28a4a', '#54663f', '#8a1f10', '#f6c9a4'][n % 5], 30);
  } },
  // Every eye on one person.
  { tilt: -0.05, place(i) {
    if (i === 0) return { x: -30, y: -232, a: Math.PI / 2 };
    if (i < 4) { const x = [-125, 120, 14][i - 1], y = -142 + jit(i, 2, 5); return { x, y, a: face(x, y, -30, -232) }; }
    let n = i - 4, row = 0; while (n >= 10 + row * 2) { n -= 10 + row * 2; row++; }
    const count = 10 + row * 2, side = n < count / 2 ? -1 : 1, slot = side < 0 ? count / 2 - 1 - n : n - count / 2;
    const x = side * (30 + slot * 37) + jit(i, 1, 7), y = -78 + row * 50 - slot * slot * 1.1 + jit(i, 2, 7); return { x, y, a: face(x, y, -10, -240) + jit(i, 3, 0.12) };
  }, set(d) {
    d.flat(-245, -345, 490, 190, '#dcd7ce');
    d.box(-215, -305, 430, 125, 18, INK); d.box(-190, -318, 380, 8, 118, '#3a3633');
    d.box(-72, -280, 84, 96, 19, RED); d.box(48, -262, 44, 44, 40, WHITE); d.disc(70, -240, 13, RED, 56);
    for (const s of [-1, 1]) { d.box(s * 236 - 13, -290, 26, 34, 80, INK); }
  } },
  // A show floor: stands, hosts, conversations, traffic in the aisle.
  { tilt: 0.07, zoom: 0.9, place(i) {
    const stand = (n) => [-310 + (n % 3) * 310, n < 3 ? -215 : 215];
    if (i < 60) { const n = i % 6, [bx, by] = stand(n), k = Math.floor(i / 6), s = by < 0 ? 1 : -1;
      if (k < 2) return { x: bx - 28 + k * 56, y: by - s * 22, a: s * Math.PI / 2 };
      const g = k % 3, cx = bx - 72 + g * 70 + jit(n + g, 4, 12), cy = by + s * (62 + jit(n * 3 + g, 5, 16)), a = k * 2.3 + n, x = cx + Math.cos(a) * 17, y = cy + Math.sin(a) * 17; return { x, y, a: k < 5 ? face(x, y, bx, by) : face(x, y, cx, cy) }; }
    if (i < 90) { const way = i % 2 ? 1 : -1; return { walk: (t) => ({ x: wrap(rnd(i) * 1300 + t * way * (24 + rnd(i, 4) * 18), 1300) - 650, y: way * 24 + jit(i, 2, 22), a: way > 0 ? 0 : Math.PI }) }; }
    return away(i);
  }, set(d) {
    d.flat(-700, -58, 1400, 116, '#dcd7ce');
    for (let n = 0; n < 6; n++) { const x = -310 + (n % 3) * 310, up = n < 3, y = up ? -215 : 215, s = up ? 1 : -1, c = [WHITE, RED, STONE, INK, WHITE, '#d9b48c'][n];
      d.flat(x - 118, up ? -330 : 118, 236, 212, c); d.box(x - 118, up ? -334 : 324, 236, 9, 84, n === 3 ? STONE : INK); d.box(x + (n % 2 ? -120 : 111), up ? -330 : 190, 9, 140, 84, n === 3 ? STONE : INK);
      d.box(x - 58, y + s * 6 - 10, 116, 22, 26, n === 1 ? WHITE : WOOD); for (let k = 0; k < 3; k++) d.disc(x - 36 + k * 36, y + s * 6, 5, k === 1 ? (n === 1 ? INK : RED) : WHITE, 30);
      d.box(x + 74, y - s * 70 - 12, 26, 26, 40, n === 0 ? RED : '#55634a'); }
  } },
  // Everyone leaves with something in their hands.
  { tilt: 0, zoom: 0.86, place(i) {
    if (i >= 58) return away(i);
    if (i < 6) { const a = (i / 6) * TAU + 0.4; const x = Math.cos(a) * 92, y = Math.sin(a) * 88; return { x, y, a: a + Math.PI }; }
    const a = i * 2.39996, speed = 24 + rnd(i, 4) * 12, start = rnd(i, 2) * 430; return { gift: 1 + (i % 4), walk: (t) => { const r = 118 + wrap(start + t * speed, 430); return { x: Math.cos(a) * r * 1.12, y: Math.sin(a) * r * 0.86, a: Math.atan2(Math.sin(a) * 0.86, Math.cos(a) * 1.12) }; } };
  }, set(d) {
    d.box(-52, -52, 104, 104, 58, RED); d.box(-52, -9, 104, 18, 59, WHITE); d.box(-9, -52, 18, 104, 60, WHITE);
    d.disc(-13, -11, 13, WHITE, 66); d.disc(13, 11, 13, WHITE, 66); d.disc(0, 0, 7, '#e6e1d8', 70);
  } },
];

const CLOTHES = [INK, '#26282d', INK, '#3b3a3c', '#f4f1ea', '#8b8073', '#2b3446', INK, '#c6a57d', '#e9e4da', '#4d4a45', '#5a2c22', '#26282d', '#7d8583'];
const HAIR = ['#17120f', '#2a1b13', '#17120f', '#4a2d1b', '#7a4a28', '#c49a5c', '#8d8a86', '#17120f', '#6b2a14'];
const SKIN = ['#f0c8a6', '#c98f65', '#8a5638', '#5b3724', '#e3b08a'];
const GIFTS = [RED, WHITE, INK, '#f2a36b'];

export function crowd(el, { listen, calm, pick }) {
  const canvas = el.querySelector('canvas'), c = canvas.getContext('2d');
  const sheet = document.createElement('canvas'), s = sheet.getContext('2d'); // all shadows go here first, so they never double up
  const people = Array.from({ length: 100 }, (_, i) => ({ ...away(i), vx: 0, vy: 0, step: rnd(i, 8) * 9, pace: 0.8 + rnd(i, 6) * 0.45, size: 1.3 + rnd(i, 12) * 0.2,
    coat: rnd(i, 13) > 0.91 && i ? RED : !i ? WHITE : CLOTHES[Math.floor(rnd(i, 10) * CLOTHES.length)], hair: HAIR[Math.floor(rnd(i, 11) * HAIR.length)], skin: SKIN[Math.floor(rnd(i, 14) * SKIN.length)], long: rnd(i, 15) > 0.58, bag: rnd(i, 16) > 0.8 }));
  let form = 0, since = 0, id = 0, last = 0, t = 20, seen = false, fresh = true, zoom = 1, mouse = null, view = null;

  // Tools for building a set. Tall things lean away from the centre, as they do through a lens.
  const lift = (x, y, h) => [x * (1 + h / 1500), y * (1 + h / 1500)];
  const tools = (shadow, tilt) => {
    const cs = Math.cos(tilt), sn = Math.sin(tilt), at = (x, y) => [x * cs - y * sn, x * sn + y * cs];
    const quad = (g, pts, color) => { g.fillStyle = color; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); };
    return {
      flat(x, y, w, h, color) { if (!shadow) quad(c, [at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)], color); },
      box(x, y, w, h, H, color) {
        const base = [at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)];
        const top = shadow ? base.map((p) => [p[0] + SUN[0] * H * 0.95, p[1] + SUN[1] * H * 0.95]) : base.map((p) => lift(...p, H));
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(shadow ? s : c, [base[i], base[j], top[j], top[i]], shadow ? '#000' : color); if (!shadow) quad(c, [base[i], base[j], top[j], top[i]], 'rgba(20,14,10,0.32)'); }
        quad(shadow ? s : c, top, shadow ? '#000' : color);
      },
      disc(x, y, r, color, H = 0) { if (shadow) return; const p = lift(...at(x, y), H); c.fillStyle = 'rgba(30,20,12,0.25)'; c.beginPath(); c.arc(p[0] + r * 0.3, p[1] + r * 0.22, r, 0, TAU); c.fill(); c.fillStyle = color; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); },
    };
  };
  const oval = (x, y, rx, ry, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };

  const shade = (p, sit) => { // a whole figure, stretched across the floor by a low sun
    const z = p.size * (sit ? 0.62 : 1), L = 1.12, swing = Math.sin(p.step) * 3.2 * p.go;
    s.save(); s.translate(p.x, p.y); s.rotate(Math.atan2(SUN[1], SUN[0])); s.scale(z * L, z);
    s.lineWidth = 4.4; s.beginPath(); s.moveTo(-1, -3 - swing); s.lineTo(21, -2.4); s.moveTo(-1, 3 + swing); s.lineTo(21, 2.4); s.stroke();
    const side = Math.abs(Math.sin(p.a - 0.57)), wide = 5 + (1 - side) * 0 + 3.4 * Math.abs(Math.cos(p.a - 0.57));
    s.beginPath(); s.moveTo(18, -5); s.lineTo(37, -wide); s.quadraticCurveTo(42, 0, 37, wide); s.lineTo(18, 5); s.fill();
    s.beginPath(); s.ellipse(45, 0, 5, 4.4, 0, 0, TAU); s.fill(); s.restore();
  };
  const body = (p, to) => {
    const [x, y] = [p.x, p.y], z = p.size, sw = Math.sin(p.step) * 5 * p.go;
    c.save(); c.translate(x, y); c.scale(z, z); c.rotate(p.a);
    if (!to.sit) { oval(sw * 1.25 + 1, -3.6, 4.2, 2, '#14110f'); oval(-sw * 1.25 + 1, 3.6, 4.2, 2, '#14110f'); }
    c.restore();
    const [ux, uy] = lift(x, y, 26); c.save(); c.translate(ux, uy); c.scale(z, z); c.rotate(p.a);
    const carry = to.gift || to.tray, reach = to.sit || carry ? 6.5 : 0;
    for (const k of [-1, 1]) { const ax = reach || -sw * k; c.lineCap = 'round'; c.lineWidth = 3.7; c.strokeStyle = p.coat; c.beginPath(); c.moveTo(0, k * 8.4); c.lineTo(ax, k * (reach ? 6 : 9.4)); c.stroke(); oval(ax + (reach ? 2 : sw * -k * 0.25), k * (reach ? 5.2 : 9.6), 1.6, 1.6, p.skin); }
    oval(0, 0, 5.3, 9.6, p.coat); 
    c.rotate(-p.a); c.beginPath(); c.ellipse(1.5, 1, 5.5, 5.5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,0.13)'; c.fill(); c.rotate(p.a);
    if (p.bag && !carry && !to.sit) { c.fillStyle = '#6b4327'; c.fillRect(-4, 9, 7, 4.2); }
    if (to.gift) { c.fillStyle = GIFTS[to.gift - 1]; c.fillRect(7, -5.5, 10.5, 11); c.fillStyle = to.gift === 2 ? RED : WHITE; c.fillRect(11.4, -5.5, 1.7, 11); }
    if (to.tray) { oval(11, 0, 6, 6, '#d6d1c8'); oval(9.5, -2, 1.5, 1.5, RED); oval(12.5, 1.6, 1.5, 1.5, WHITE); }
    c.restore();
    const [hx, hy] = lift(x, y, 40); c.save(); c.translate(hx, hy); c.scale(z, z); c.rotate(p.a + (p.look || 0));
    if (p.long) oval(-2.6, 0, 4.4, 4.2, p.hair);
    oval(1.7, 0, 3.7, 3.4, p.skin); oval(0, 0, 4.2, 4.3, p.hair); oval(-0.9, -1.2, 1.9, 1.7, 'rgba(255,240,220,0.13)');
    c.restore();
  };

  const frame = (ms) => {
    id = 0;
    const dt = Math.min(0.04, (ms - last) / 1000 || 0.016); last = ms; t += dt; since += dt;
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2), X = Math.round(w * d), Y = Math.round(h * d);
    if (canvas.width !== X || canvas.height !== Y) { canvas.width = X; canvas.height = Y; sheet.width = X >> 1; sheet.height = Y >> 1; }
    const F = FORMS[form], small = w < 810;
    zoom += ((F.zoom || 1) - zoom) * (calm || fresh ? 1 : Math.min(1, dt * 1.8));
    const k = (small ? Math.min(w / 800, (h * 0.46) / 640) : Math.min((w * 0.66) / 980, (h * 0.96) / 760)) * zoom;
    const ox = small ? w / 2 : w * 0.69, oy = small ? h * 0.275 : h * 0.53; view = [ox, oy, k];
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.translate(ox, oy); c.scale(k, k);
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, sheet.width, sheet.height); s.setTransform((d / 2) * k, 0, 0, (d / 2) * k, (ox * d) / 2, (oy * d) / 2); s.fillStyle = s.strokeStyle = '#000'; s.lineCap = 'round';
    const there = calm ? 1 : Math.max(0, Math.min(1, (since - 0.35) / 0.7));
    const cs = Math.cos(F.tilt), sn = Math.sin(F.tilt);
    const goals = people.map((p, i) => {
      const o = F.place(i), q = o.walk ? o.walk(calm ? 20 : t) : o, to = { ...o, ...q };
      if (!to.gone) { const { x, y } = to; to.x = x * cs - y * sn; to.y = x * sn + y * cs; to.a += F.tilt; }
      if (mouse && !to.sit && !calm) { const mx = to.x - mouse[0], my = to.y - mouse[1], m = Math.hypot(mx, my); if (m < 74) { to.x += (mx / (m || 1)) * (74 - m) * 0.8; to.y += (my / (m || 1)) * (74 - m) * 0.8; } }
      const dx = to.x - p.x, dy = to.y - p.y, far = Math.hypot(dx, dy);
      if (calm || fresh || (to.gone && p.gone) || (since > 3.2 && far > 330)) { p.x = to.x; p.y = to.y; p.a = to.a; p.vx = p.vy = 0; p.go = o.walk ? 1 : 0; }
      else {
        const start = Math.min(1, Math.max(0, since * 2.2 - rnd(i, 7) * 1.3)), want = Math.min((190 + far * 0.95) * p.pace, far * 4), ease = Math.min(1, dt * 6) * start;
        p.vx += ((dx / (far || 1)) * want - p.vx) * ease; p.vy += ((dy / (far || 1)) * want - p.vy) * ease;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const speed = Math.hypot(p.vx, p.vy); p.go = Math.min(1, speed / 26); p.step += Math.min(speed * 0.16, 13) * dt;
        const aim = far > 24 ? Math.atan2(p.vy, p.vx) : to.a + Math.sin(t * 0.5 + i) * 0.08, turn = wrap(aim - p.a + Math.PI, TAU) - Math.PI;
        p.a += turn * Math.min(1, dt * 7); p.look = o.walk ? 0 : Math.sin(t * 0.35 + i * 1.7) * 0.4;
      }
      p.gone = to.gone && far < 60;
      return to;
    });
    c.globalAlpha = there; s.globalAlpha = there; const paint = tools(false, F.tilt);
    // floor first, then every shadow at once, then the things and people that cast them
    F.set({ ...paint, box() {}, disc() {} }); F.set(tools(true, F.tilt)); s.globalAlpha = 1; c.globalAlpha = 1;
    people.forEach((p, i) => !p.gone && shade(p, goals[i].sit));
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.34; c.imageSmoothingEnabled = true; c.drawImage(sheet, 0, 0, X, Y); c.restore();
    c.globalAlpha = there; F.set({ ...paint, flat() {} }); c.globalAlpha = 1;
    people.forEach((p, i) => !p.gone && body(p, goals[i]));
    fresh = false;
    if (seen && !calm) go();
  };
  const go = () => { id ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }); io.observe(el);
  listen(window, 'resize', go);
  listen(el, 'pointermove', (e) => { if (e.pointerType === 'touch' || !view) return; const b = canvas.getBoundingClientRect(); mouse = [(e.clientX - b.left - view[0]) / view[2], (e.clientY - b.top - view[1]) / view[2]]; });
  listen(el, 'pointerleave', () => { mouse = null; });
  pick((i) => { form = i; since = 0; go(); });
  return () => { io.disconnect(); cancelAnimationFrame(id); };
}
