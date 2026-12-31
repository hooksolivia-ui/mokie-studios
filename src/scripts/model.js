// Option E: a white scale model drawn in WebGL. Parts: b = block, c = cylinder, p = person.
// b/c: [kind, x, z, width, depth, height, lift, colour, turn]   p: ['p', x, z, turn]
const W = 0, GLOW = 1, DARK = 2, EMBER = 3, GREY = 4;
const COLORS = [[0.93, 0.91, 0.87], [1, 0.42, 0.1], [0.1, 0.09, 0.085], [0.95, 0.3, 0.05], [0.7, 0.67, 0.63]];
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const SETS = [
  { glow: [0.4, 1.2, -0.6], parts: [ // a pop-up shop with a line outside
    ['b', 0.4, -2.1, 5.2, 0.12, 2.7, 0, W], ['b', -2.14, -0.9, 0.12, 2.4, 2.7, 0, W], ['b', 2.94, -0.9, 0.12, 2.4, 2.7, 0, W],
    ['b', 0.4, 0.25, 5.2, 0.14, 0.62, 2.7, EMBER], ['b', 0.4, -2.02, 3.4, 0.05, 1.3, 0.95, GLOW],
    ...each(3, (i) => [['c', -1 + i * 1.4, -0.9, 0.5, 0.5, 0.75 + (i % 2) * 0.3, 0, W], ['b', -1 + i * 1.4, -0.9, 0.24, 0.24, 0.34, 0.75 + (i % 2) * 0.3, EMBER, 0.6]]),
    ['p', -0.3, -0.35, 3], ['p', 1.1, -0.2, 2], ['p', 2.2, -0.7, 4], ...each(8, (i) => [['p', -0.2 - i * 0.62, 1.15 + Math.sin(i * 1.3) * 0.12, 1.5]]), ['p', 2.6, 1.7, 3.6], ['p', 3.1, 2, 3.4], ['p', 4.4, 0.7, 4.4]] },
  { glow: [0, 1.5, 0], parts: [ // one long table, set for twelve
    ['b', 0, 0, 7.6, 1.5, 0.1, 0.82, W], ...each(4, (i) => [['b', -3.4 + (i % 2) * 6.8, i < 2 ? -0.5 : 0.5, 0.12, 0.12, 0.82, 0, W]]),
    ...each(12, (i) => { const x = -3.1 + (i % 6) * 1.24, s = i < 6 ? -1 : 1; return [['b', x, s * 1.15, 0.5, 0.46, 0.5, 0, W], ['b', x, s * 1.38, 0.5, 0.06, 1.15, 0, W], ['c', x, s * 0.45, 0.42, 0.42, 0.03, 0.92, GREY]]; }),
    ...each(9, (i) => [['c', -3.2 + i * 0.8, 0, 0.07, 0.07, 0.3 + (i % 3) * 0.14, 0.92, W], ['c', -3.2 + i * 0.8, 0, 0.07, 0.07, 0.12, 1.24 + (i % 3) * 0.14, GLOW]]),
    ['p', -4.6, 1.9, 2.4], ['p', -4.2, 2.3, 5.2], ['p', 4.6, -1.6, 4]] },
  { glow: [0, 1.7, -1.6], parts: [ // a stage, a reveal, an audience
    ['b', 0, -2.1, 6, 2, 0.45, 0, W], ['b', 0, -2.95, 4.6, 0.1, 2.3, 0.75, GLOW], ['b', -2.9, -2.95, 0.16, 0.16, 3.5, 0, W], ['b', 2.9, -2.95, 0.16, 0.16, 3.5, 0, W], ['b', 0, -2.95, 6, 0.16, 0.16, 3.5, W],
    ['c', 0.9, -1.9, 0.8, 0.8, 0.4, 0.45, W], ['b', 0.9, -1.9, 0.4, 0.4, 0.6, 0.85, EMBER, 0.7], ['P', -0.7, -1.7, 0, 0.45],
    ...each(5, (i) => [['b', -2 + i, -2.75, 0.2, 0.3, 0.24, 3.22, DARK]]),
    ...each(34, (i) => { const r = Math.floor(i / 9), n = i % 9; return [['p', -3.5 + n * 0.86 + (r % 2) * 0.4, 0.1 + r * 0.86, 3.14]]; })] },
  { glow: [0, 1.6, 0], parts: [ // a show floor
    ...each(4, (i) => { const x = i % 2 ? 2.7 : -2.7, z = i < 2 ? -2 : 1.7, s = i < 2 ? 1 : 1; return [['b', x, z - 1, 3.3, 0.1, 1.9, 0, W], ['b', x + (i % 2 ? 1.6 : -1.6), z, 0.1, 2, 1.9, 0, W], ['b', x, z - 0.93, 2.1, 0.04, 0.9, 0.7, i === 1 || i === 2 ? GLOW : EMBER], ['b', x, z + 0.15 * s, 1.5, 0.42, 0.72, 0, W], ['p', x - 0.3, z - 0.4, 0], ['p', x + 0.2, z + 0.8, 3.1], ['p', x + 0.8, z + 0.72, 3.6]]; }),
    ['b', 0, -0.2, 1.5, 1.5, 0.5, 2.9, EMBER, 0.78], ['p', 0, 0.7, 1], ['p', 0.35, -1.4, 3], ['p', -0.4, 2.6, 0], ['p', -0.1, -0.4, 2]] },
  { glow: [0, 1.4, 0], parts: [ // a gift, opened, and the ones going out
    ['b', 0, -1.1, 2.6, 0.1, 1.7, 0, W], ['b', 0, 1.1, 2.6, 0.1, 1.7, 0, W], ['b', -1.25, 0, 0.1, 2.1, 1.7, 0, W], ['b', 1.25, 0, 0.1, 2.1, 1.7, 0, W], ['b', 0, 0, 2.3, 2, 0.1, 1.2, GLOW],
    ['b', 0, 1.17, 0.34, 0.04, 1.7, 0, EMBER], ['b', 1.32, 0, 0.04, 0.34, 1.7, 0, EMBER], ['b', 0.15, -0.1, 2.8, 2.4, 0.36, 2.75, W, 0.16], ['b', 0.15, -0.1, 0.34, 2.42, 0.38, 2.75, EMBER, 0.16],
    ...[[-3.6, -1.6, 1.1], [-3.9, 1.3, 0.8], [-2.6, 2.4, 0.6], [3.5, 1.5, 1.2], [3.9, -1.5, 0.8], [2.6, -2.5, 0.65], [4.6, 0.2, 0.5], [-4.7, 0, 0.55]].flatMap(([x, z, s], i) => [['b', x, z, s, s, s * 0.7, 0, W, i * 0.5], ['b', x, z, s * 0.16, s * 1.02, s * 0.71, 0, EMBER, i * 0.5]]), ['p', 2.2, 2.5, 3.6], ['p', -2.4, -0.4, 1.4]] },
];

function lathe(profile, seg = 20) {
  const out = [];
  const ring = (n, j) => { const [r, y] = profile[n], a = (j / seg) * Math.PI * 2; const p = profile[Math.max(0, n - 1)], q = profile[Math.min(profile.length - 1, n + 1)]; const ny = p[0] - q[0], nr = q[1] - p[1], l = Math.hypot(ny, nr) || 1; return [Math.cos(a) * r, y, Math.sin(a) * r, (Math.cos(a) * nr) / l, ny / l, (Math.sin(a) * nr) / l]; };
  for (let n = 0; n < profile.length - 1; n++) for (let j = 0; j < seg; j++) { const a = ring(n, j), b = ring(n, j + 1), c = ring(n + 1, j), d = ring(n + 1, j + 1); out.push(...a, ...c, ...b, ...b, ...c, ...d); }
  return out;
}
function cube() {
  const out = [];
  for (const [n, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]]])
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) out.push(...[0, 1, 2].map((i) => (n[i] + u[i] * a + v[i] * b) / 2 + (i === 1 ? 0.5 : 0)), ...n);
  return out;
}
const HEAD = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [Math.sin(a) * 0.115, 0.86 - Math.cos(a) * 0.125]; });
const MESH = { b: cube(), c: lathe([[0.5, 0], [0.5, 1], [0.499, 1], [0, 1]], 28), p: [...lathe([[0.1, 0], [0.13, 0.3], [0.2, 0.58], [0.17, 0.68], [0.05, 0.74]]), ...lathe(HEAD)] };

const VS = `attribute vec3 p, n; uniform mat4 vp; uniform vec3 s, t; uniform float a, shade; varying vec3 N, P;
void main(){ float c = cos(a), d = sin(a); vec3 q = p * s; q = vec3(c * q.x + d * q.z, q.y, c * q.z - d * q.x) + t; vec3 m = n / s; N = normalize(vec3(c * m.x + d * m.z, m.y, c * m.z - d * m.x));
  if (shade > .5) { q.xz += vec2(.62, .42) * q.y; q.y = .012; } P = q; gl_Position = vp * vec4(q, 1.); }`;
const FS = `precision highp float; varying vec3 N, P; uniform vec3 color, glow; uniform float shade, lamp, power;
void main(){ if (shade > .5) { if (abs(P.x) > 6. || abs(P.z) > 4.) discard; gl_FragColor = vec4(.05, .015, .0, .42); return; }
  vec3 n = normalize(N); float sun = max(dot(n, normalize(vec3(-.62, 1.15, -.0) + vec3(0., 0., .55))), 0.);
  vec3 to = glow - P; float d = length(to); float warm = max(dot(n, to / d) * .75 + .25, 0.) * power / (1. + d * d * .55);
  vec3 c = color * (vec3(.27, .255, .25) + sun * vec3(.84, .82, .79)) + color * warm * vec3(2.6, .85, .2);
  c = mix(c, color * 1.15 + vec3(.12, .02, .0), lamp * power); gl_FragColor = vec4(pow(min(c, 1.), vec3(.92)), 1.); }`;

export function model(el, { listen, calm, pick }) {
  const canvas = el.querySelector('canvas'), gl = canvas.getContext('webgl', { antialias: true, alpha: true, stencil: true });
  const prog = gl.createProgram();
  for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); gl.attachShader(prog, s); }
  gl.linkProgram(prog); gl.useProgram(prog);
  const at = {}, data = []; for (const k in MESH) { at[k] = [data.length / 6, MESH[k].length / 6]; for (const v of MESH[k]) data.push(v); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  for (const [n, o] of [['p', 0], ['n', 12]]) { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, o); }
  const u = Object.fromEntries(['vp', 's', 't', 'a', 'shade', 'color', 'glow', 'lamp', 'power'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  let now = 0, next = 0, since = calm ? 9 : 0, last = 0, id = 0, seen = false, aim = 0, yaw = 0, started = false;
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.25; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const part = (o, k) => {
    const person = o[0] === 'p' || o[0] === 'P', kind = person ? 'p' : o[0];
    const s = person ? [1, k, 1] : [o[3], o[5] * k, o[4]], t = [o[1], (person ? o[4] || 0 : o[6]) * k, o[2]], col = person ? (o[1] * 7 + o[2] * 3 | 0) % 4 === 0 ? EMBER : GREY : o[7];
    gl.uniform3fv(u.s, s); gl.uniform3fv(u.t, t); gl.uniform1f(u.a, (person ? o[3] : o[8]) || 0); gl.uniform3fv(u.color, COLORS[col]); gl.uniform1f(u.lamp, col === GLOW ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, ...at[kind]);
  };
  const draw = (ms) => {
    id = 0; const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; since += dt;
    if (now !== next && (since > 0.55 || calm)) { now = next; since = calm ? 9 : 0; }
    const leaving = now !== next;
    yaw += (aim - yaw) * (calm ? 1 : Math.min(1, dt * 5));
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2), X = Math.round(w * d), Y = Math.round(h * d);
    if (canvas.width !== X || canvas.height !== Y) { canvas.width = X; canvas.height = Y; } gl.viewport(0, 0, X, Y);
    const small = w < 810, asp = w / h, f = 1 / Math.tan(0.23), dist = Math.max(small ? 33 / Math.min(1, asp * 1.75) * 0.94 : 31, small ? 0 : 47 / asp);
    const cy = Math.cos(yaw), sy = Math.sin(yaw), pitch = 0.56, cp = Math.cos(pitch), sp = Math.sin(pitch), up = small ? 0.12 : -0.03, look = 0.8;
    // view: turn, tilt, step back; projection keeps the model slightly off centre
    const A = f / asp, B = f, zn = 5, zf = 90, C = (zf + zn) / (zn - zf), D = (2 * zf * zn) / (zn - zf);
    const vx = [cy, 0, -sy], vy = [-sy * sp, cp, -cy * sp], vz = [sy * cp, sp, cy * cp];
    const m = []; for (let i = 0; i < 3; i++) m.push(A * vx[i], B * vy[i] - up * vz[i], C * vz[i], -vz[i]);
    const ty = -cp * look, tz = -sp * look - dist; m.push(0, B * ty - up * tz, C * tz + D, -tz);
    gl.uniformMatrix4fv(u.vp, false, new Float32Array(m));
    gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    const set = SETS[now], power = leaving ? 1 - Math.min(1, since / 0.4) : Math.min(1, Math.max(0, since - 0.7) / 0.7);
    gl.uniform3fv(u.glow, set.glow); gl.uniform1f(u.power, power); gl.uniform1f(u.shade, 0);
    part(['b', 0, 0, 12, 8, 0.45, -0.45, W], 1);
    const rise = set.parts.map((o) => { const lag = (Math.hypot(o[1], o[2]) * 0.07) + (o[0] === 'p' ? 0.35 : 0); return leaving ? 1 - Math.min(1, Math.max(0, (since - lag * 0.3) / 0.3)) ** 2 : ease((since - lag) / 0.75); });
    gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.enable(gl.BLEND); gl.uniform1f(u.shade, 1);
    set.parts.forEach((o, i) => rise[i] > 0.01 && part(o, rise[i]));
    gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.uniform1f(u.shade, 0);
    set.parts.forEach((o, i) => rise[i] > 0.01 && part(o, rise[i]));
    if (seen && (leaving || since < 2.2 || Math.abs(aim - yaw) > 0.0005)) go();
  };
  const go = () => { id ||= requestAnimationFrame(draw); };
  let side = 0;
  const swing = () => { const b = el.getBoundingClientRect(); aim = -0.62 + Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))) * 1.05 + side; if (seen) go(); };
  listen(window, 'scroll', swing, { passive: true }); listen(window, 'resize', swing);
  listen(el, 'pointermove', (e) => { if (e.pointerType !== 'touch' && !calm) { side = (e.clientX / innerWidth - 0.5) * -0.35; swing(); } });
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { if (!started) { started = true; if (!calm) since = 0; } swing(); go(); } }, { rootMargin: '-25% 0px' }); io.observe(el);
  swing(); yaw = aim;
  pick((i) => { if (i === next) return; if (now === next) since = 0; next = i; go(); });
  return () => { io.disconnect(); cancelAnimationFrame(id); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}
