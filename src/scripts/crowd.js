// Option D: a crowd from above. Each formation gives every person a place, a direction to
// face, and sometimes a path to keep walking. Space is 1000 x 760, centred on 0,0.
const TAU = Math.PI * 2;
const rnd = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const face = (x, y, tx, ty) => Math.atan2(ty - y, tx - x);
const away = (i) => { const a = rnd(i, 9) * TAU; return { x: Math.cos(a) * 900, y: Math.sin(a) * 800, a, gone: true }; };

const FORMS = [
  // A pop-up on a street: a line at the door, people inside, everyone else slowing down to look.
  { light: [120, -40], place(i) {
    if (i < 13) { const x = 45 + rnd(i) * 150, y = -115 + rnd(i, 2) * 150; return { x, y, a: rnd(i, 3) * TAU }; }
    if (i < 43) { const n = i - 13; const row = Math.floor(n / 11), c = n % 11; return { x: -20 - (row % 2 ? 10 - c : c) * 31, y: -40 + row * 36 + Math.sin(c) * 3, a: row % 2 ? 0 : 0.05 }; }
    if (i < 68) { const a = -2.2 + ((i - 43) / 24) * 3.6, r = 175 + rnd(i) * 55; const x = 120 + Math.cos(a) * r, y = -40 + Math.sin(a) * r * 0.95; return { x, y, a: face(x, y, 120, -40) }; }
    const way = i % 2 ? 1 : -1; return { walk: (t) => ({ x: ((rnd(i) * 1300 + t * way * (22 + rnd(i, 4) * 20)) % 1300 + 1300) % 1300 - 650, y: way * 0 + (i % 2 ? 245 : 295) + rnd(i, 2) * 38, a: way > 0 ? 0 : Math.PI }) };
  }, props(c) { c.strokeRect(25, -135, 190, 190); c.clearRect(20, -62, 12, 44); c.strokeRect(85, -72, 70, 34); for (const x of [50, 110, 170]) c.strokeRect(x, -128, 26, 14); line(c, -650, 222, 650, 222); line(c, -650, 352, 650, 352); } },
  // One long table. Most of the crowd leaves: this one is intimate.
  { light: [0, 0], place(i) {
    if (i < 24) { const s = i % 2 ? 1 : -1; return { x: -330 + Math.floor(i / 2) * 60, y: s * 62, a: s > 0 ? -Math.PI / 2 : Math.PI / 2 }; }
    if (i < 26) return { x: i === 24 ? -392 : 392, y: 0, a: i === 24 ? 0 : Math.PI };
    if (i < 29) return { walk: (t) => ({ x: Math.sin(t * 0.16 + i * 2.1) * 360, y: i % 2 ? 128 : -128, a: Math.cos(t * 0.16 + i * 2.1) > 0 ? 0 : Math.PI }) };
    return away(i);
  }, props(c) { c.strokeRect(-365, -38, 730, 76); for (let k = 0; k < 12; k++) for (const s of [-1, 1]) ring(c, -330 + k * 60, s * 24, 8); for (let k = 0; k < 9; k++) glow(c, -300 + k * 75, 0, 5); } },
  // Every eye on one person.
  { light: [0, -235], place(i) {
    if (i === 0) return { x: 0, y: -240, a: Math.PI / 2 };
    let n = i - 1, row = 0; while (n >= 12 + row * 3) { n -= 12 + row * 3; row++; }
    const count = 12 + row * 3, r = 215 + row * 54, spread = 1.02; const u = n / (count - 1) - 0.5; const a = Math.PI / 2 + u * 2 * spread + (Math.abs(u) < 0.045 ? 0.0 : 0) ; const x = Math.cos(a) * r, y = -240 + Math.sin(a) * r; return { x, y, a: face(x, y, 0, -240) };
  }, props(c) { c.strokeRect(-190, -300, 380, 105); line(c, -240, -330, 240, -330); line(c, -240, -322, 240, -322); ring(c, 0, -240, 34); } },
  // A show floor: booths, hosts, conversations, traffic in the aisles.
  { light: [0, 0], place(i) {
    const booth = (n) => [-300 + (n % 3) * 300, n < 3 ? -190 : 190];
    if (i < 66) { const [bx, by] = booth(i % 6); const k = Math.floor(i / 6); if (k < 2) return { x: bx - 35 + k * 70, y: by, a: by < 0 ? Math.PI / 2 : -Math.PI / 2 };
      const x = bx - 85 + rnd(i) * 170, y = by + (by < 0 ? 1 : -1) * (48 + rnd(i, 2) * 70); return { x, y, a: face(x, y, bx, by) }; }
    const way = i % 2 ? 1 : -1; return { walk: (t) => ({ x: ((rnd(i) * 1100 + t * way * (20 + rnd(i, 4) * 18)) % 1100 + 1100) % 1100 - 550, y: way * 16 + (rnd(i, 2) - 0.5) * 22, a: way > 0 ? 0 : Math.PI }) };
  }, props(c) { for (let n = 0; n < 6; n++) { const x = -300 + (n % 3) * 300, s = n < 3 ? -1 : 1; c.beginPath(); c.moveTo(x - 105, s * 135); c.lineTo(x - 105, s * 262); c.lineTo(x + 105, s * 262); c.lineTo(x + 105, s * 135); c.stroke(); c.strokeRect(x - 45, s * 168 - 9, 90, 18); } } },
  // Everyone at home, and something arriving for each of them.
  { light: [0, 0], place(i) { if (i >= 30) return away(i); const [x, y] = home(i); return { x, y, a: face(x, y, 0, 0), gift: true }; },
    props(c) { c.save(); c.globalAlpha *= 0.4; for (let i = 0; i < 30; i++) { const [x, y] = home(i); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * 0.55 - y * 0.12, y * 0.55 + x * 0.12, x * 0.93, y * 0.93); c.stroke(); } c.restore(); c.fillStyle = '#ff5a14'; c.fillRect(-27, -27, 54, 54); c.strokeStyle = '#ffe0c4'; line(c, 0, -27, 0, 27); line(c, -27, 0, 27, 0); } },
];
function home(i) { const ring = i < 10 ? 0 : 1; const a = (ring ? (i - 10) / 20 : i / 10) * TAU + (ring ? 0.1 : 0.3); const r = (ring ? 1 : 0.55) * (1 + (rnd(i) - 0.5) * 0.16); return [Math.cos(a) * 440 * r, Math.sin(a) * 310 * r]; }
function line(c, a, b, d, e) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
function glow(c, x, y, r) { const g = c.createRadialGradient(x, y, 0, x, y, r * 6); g.addColorStop(0, '#fff0d0'); g.addColorStop(0.18, '#ff8a2a'); g.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = g; c.fillRect(x - r * 6, y - r * 6, r * 12, r * 12); }

export function crowd(el, { listen, calm, pick }) {
  const canvas = el.querySelector('canvas'), c = canvas.getContext('2d');
  const N = 112, people = Array.from({ length: N }, (_, i) => ({ ...away(i), vx: 0, vy: 0, pace: 0.75 + rnd(i, 6) * 0.6, lit: 0 }));
  let form = 0, since = 0, id = 0, last = 0, t = 0, seen = false, light = [...FORMS[0].light], fresh = true;
  const frame = (now) => {
    id = 0;
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now; t += dt; since += dt;
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * d)) canvas.width = Math.round(w * d);
    if (canvas.height !== Math.round(h * d)) canvas.height = Math.round(h * d);
    const small = w < 810, k = small ? Math.min(w / 900, (h * 0.42) / 700) : Math.min((w * 0.62) / 1000, (h * 0.86) / 760);
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    c.translate(small ? w / 2 : w * 0.675, small ? h * 0.29 : h * 0.53); c.scale(k, k);
    const F = FORMS[form];
    for (const n of [0, 1]) light[n] += (F.light[n] - light[n]) * (calm ? 1 : Math.min(1, dt * 3));
    const g = c.createRadialGradient(light[0], light[1], 0, light[0], light[1], 560);
    g.addColorStop(0, 'rgba(255,92,16,0.5)'); g.addColorStop(0.4, 'rgba(190,34,0,0.24)'); g.addColorStop(1, 'rgba(120,10,0,0)');
    c.fillStyle = g; c.fillRect(-1600, -1200, 3200, 2400);
    c.save(); c.globalAlpha = calm ? 1 : Math.max(0, Math.min(1, (since - 0.5) / 0.8)); c.strokeStyle = 'rgba(255,226,204,0.75)'; c.lineWidth = 1.3 / Math.max(k, 0.6); F.props(c); c.restore();
    people.forEach((p, i) => {
      let to = F.place(i); if (to.walk) to = to.walk(calm ? 3 : t);
      const dx = to.x - p.x, dy = to.y - p.y, far = Math.hypot(dx, dy);
      if (calm || fresh || (to.gone && p.gone)) { p.x = to.x; p.y = to.y; p.a = to.a; }
      else {
        const top = (300 + far * 0.9) * p.pace, want = Math.min(top, far * 4);
        const start = Math.min(1, Math.max(0, since * 2.4 - rnd(i, 7)));
        p.vx += ((dx / (far || 1)) * want - p.vx) * Math.min(1, dt * 6) * start; p.vy += ((dy / (far || 1)) * want - p.vy) * Math.min(1, dt * 6) * start;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const aim = far > 26 ? Math.atan2(p.vy, p.vx) : to.a + Math.sin(t * 0.7 + i) * 0.13;
        let turn = ((aim - p.a + Math.PI) % TAU + TAU) % TAU - Math.PI; p.a += turn * Math.min(1, dt * 7);
      }
      p.gone = to.gone && far < 40;
      if (p.gone || Math.abs(p.x) > 1500) return;
      const lx = p.x - light[0], ly = p.y - light[1], ld = Math.hypot(lx, ly) || 1, b = Math.max(0.16, 1 - ld / 640), size = small ? 1.6 : 1.42;
      const len = Math.min(70, 18 + ld * 0.12); // each person throws a shadow away from the light
      const sg = c.createLinearGradient(p.x, p.y, p.x + (lx / ld) * len, p.y + (ly / ld) * len); sg.addColorStop(0, 'rgba(0,0,0,0.75)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      c.strokeStyle = sg; c.lineWidth = 15 * size; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + (lx / ld) * len, p.y + (ly / ld) * len); c.stroke();
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(size, size);
      c.fillStyle = `rgb(${90 + 165 * b},${34 + 92 * b * b},${22 + 30 * b * b})`; c.beginPath(); c.ellipse(0, 0, 5.6, 10.5, 0, 0, TAU); c.fill();
      c.fillStyle = `rgb(${120 + 135 * b},${84 + 150 * b},${66 + 144 * b})`; c.beginPath(); c.arc(1.2, 0, 4.7, 0, TAU); c.fill();
      if (to.gift && since > 1.1) { c.fillStyle = '#ff6a1c'; c.fillRect(11, -5, 10, 10); }
      c.restore();
    });
    fresh = false;
    if (seen && !calm) go();
  };
  const go = () => { id ||= requestAnimationFrame(frame); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }); io.observe(el);
  listen(window, 'resize', go);
  pick((i) => { form = i; since = 0; go(); });
  return () => { io.disconnect(); cancelAnimationFrame(id); };
}
