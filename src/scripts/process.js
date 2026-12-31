// The Process section: one room seen four ways as you scroll.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

export function setupProcess({ onCleanup, listen, calm }) {
  const room = document.querySelector('[data-process="room"]');
  if (room) onCleanup(lightRoom(room, { listen, calm }));
}

// Runs `fn` at most once per frame while scrolling or resizing.
export function onScroll(listen, fn) {
  let id = 0;
  const ask = () => { id ||= requestAnimationFrame(() => { id = 0; fn(); }); };
  listen(window, 'scroll', ask, { passive: true });
  listen(window, 'resize', ask);
  ask();
  return { ask, stop: () => cancelAnimationFrame(id) };
}

const VERT = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
#define DZ .46
#define EYE 1.15
#define DEEP .12
#define GLOW (.5 + 2.2 * exp(-dot(p - eye, p - eye) * 240.))
varying vec2 uv; uniform sampler2D tex, plan; uniform vec2 res, img, spot; uniform float ridges, stage, lamp, travel, flood; uniform vec2 eye;
vec2 cover(vec2 p){
  float a = res.x / res.y, b = img.x / img.y;
  vec2 s = a > b ? vec2(1., b / a) : vec2(a / b, 1.);
  vec2 focus = vec2(a > b ? .5 : .44, a > b ? .62 : .5);
  return clamp((p - .5) * s + mix(s * .5, 1. - s * .5, focus), .002, .998);
}
vec3 at(vec2 q){ return texture2D(tex, q).bgr; } // the blue light becomes the site's red
float lum(vec2 q){ vec3 c = at(q); return sqrt(max(c.r, max(c.g, c.b))); }
vec3 soft(vec2 p, float size){
  vec3 c = vec3(0.); float t = 0.; vec2 q = cover(p);
  for (int i = -2; i <= 2; i++) for (int j = -3; j <= 3; j++) {
    vec2 o = vec2(float(i), float(j)); float w = exp(-dot(o, o) * .2);
    c += at(clamp(q + o * size / img, .002, .998)) * w; t += w;
  }
  return c / t;
}
// The artwork: solid frames set one behind another into the wall, each lit from the edge of the one before.
// Built here in three dimensions, so scrolling can draw you in.
// x = light, y = drawn line, z = inside the square, w = nobody in front.
const mat3 WALL = mat3(0.00185581, 0.00007288, 0.00007288, 0.00008464, 0.00199105, 0.00017756, -0.76896814, -0.52514348, 1.00000000);
float edge(vec2 q){ return max(abs(q.x), abs(q.y)) - .5; }
vec4 tunnel(vec2 q){
  vec3 h = WALL * vec3(q.x * 1600., (1. - q.y) * 1309., 1.);
  vec2 p = h.xy / h.z - .5;
  float px = (cover(vec2(.5, .5 + 1. / res.y)) - cover(vec2(.5))).y * 2.15, open = edge(p);
  float inside = 1. - smoothstep(-px, px, open), light = 0., line = 0., hit = 0.;
  line = 1. - smoothstep(px * .6, px * 1.8, abs(open));
  light = 1.7 * (1. - smoothstep(px, px * 3.5, abs(open))) + .5 * exp(-abs(open) / .014);
  float ph = fract(travel);
  if (inside > 0.) for (int k = 0; k < 15; k++) {
    float n = float(k) - ph, z = max(n, 0.) * DZ;
    float far = 1. - smoothstep(9., 14., n), s = 1. + z / EYE;
    if (n > 0. || k == 0) {
      vec2 f = eye + (p - eye) * s;
      float d = edge(f), w = px * s, was = .5 * DZ / (EYE + z);
      if (k > 0) {
        float near = smoothstep(0., .5, n);
        light += far * near * (1.5 * (1. - smoothstep(w, w * 2.8, abs(d))) + .45 * exp(-abs(d) / .016));
        line = max(line, far * (.95 - n * .05) * (1. - .5 * smoothstep(5., 10., n)) * (1. - smoothstep(w * .5, w * 1.6, abs(d))));
      }
      if (d > 0. && k > 0) { float t = clamp(d / was, 0., 1.); light += far * (.035 + .62 * t * t * t + .10 * t) + (1. - far) * GLOW; hit = 1.; break; }
      vec2 b = eye + (p - eye) * (1. + (z + DEEP) / EYE);
      float e = edge(b);
      line = max(line, far * .42 * (1. - smoothstep(w * .5, w * 1.5, abs(e))) * step(d, 0.));
      if (e > 0.) { float t = clamp(-d / (.5 * DEEP / (EYE + z)), 0., 1.); light += far * mix(.95, .22, t) + (1. - far) * GLOW; hit = 1.; break; }
    }
  }
  if (hit < .5) light += GLOW;
  // Corners running back to the point your eye is drawn to.
  vec2 r = p - eye;
  if (inside > 0.) for (int i = 0; i < 4; i++) {
    vec2 c = vec2(i < 2 ? -.5 : .5, i == 0 || i == 2 ? -.5 : .5) - eye;
    float a = abs(r.x * c.y - r.y * c.x) / length(c);
    line = max(line, .26 * (1. - smoothstep(px * .4, px * 1.4, a)) * step(0., dot(r, c)) * inside);
  }
  return vec4(light, line, max(inside, step(abs(open), px * 3.)), texture2D(plan, q).g);
}
vec3 ember(float i){ return 1. - exp(-i * vec3(2.7, .44, .055)); }
// "flood" is the moment it is switched on: the light leaves the artwork and fills the room.
vec3 piece(vec2 q){
  vec4 t = tunnel(q);
  vec3 h = WALL * vec3(q.x * 1600., (1. - q.y) * 1309., 1.);
  vec2 p = h.xy / h.z - .5;
  float d = length(max(abs(p) - .5, 0.)), wall = flood * (.62 * exp(-d * d * 3.4 - d * 1.1) + .3 * exp(-d * 8.));
  vec3 around = at(q) * (1. + 1.6 * flood * (1. - smoothstep(.30, .36, q.y))) + ember(wall * smoothstep(-.02, .2, q.x)) * smoothstep(.0, .9, t.w);
  return mix(around, ember(t.x * (1. + .3 * flood) + .02 + flood * .2) * t.w, t.z);
}
// Each ridge changes a moment after the one before it, and fills from the floor up.
float turn(float from, float x){ return clamp((stage - from) * 1.7 - x * .7, 0., 1.); }
float fill(float q, float y){ float e = q * 1.24 - .12; return 1. - smoothstep(e - .12, e + .12, y); }
void main(){
  float cell = uv.x * ridges, x = fract(cell) * 2. - 1., mid = (floor(cell) + .5) / ridges;
  float a = turn(0., mid), b = turn(1., mid), c = turn(2., mid);
  a *= a * (3. - 2. * a); b *= b * (3. - 2. * b); c *= c * (3. - 2. * c);
  vec3 col = vec3(0.);
  float drawn = fill(a, uv.y), real = fill(b, uv.y);
  if (drawn < 1.) { // Define: a light looks for something behind the glass
    float lens = x * (.35 + .65 * x * x) * 2.6 / ridges;
    vec3 g = soft(vec2(mid + lens, uv.y), 7.) * 1.5 + vec3(.2, .035, .0);
    float shade = mix(1.08, .62, smoothstep(-.35, 1., x)) * (1. - .4 * smoothstep(.86, 1., abs(x)));
    float d = (x + .62) / .13;
    vec2 v = (uv - spot) * vec2(res.x / res.y, 1.);
    float light = exp(-dot(v, v) * (res.x > res.y ? 6.5 : 11.)) * lamp;
    col = (g * shade + exp(-d * d) * (g * .3 + .03)) * light;
    col.g *= mix(.55, 1., min(1., light)); // dim light goes red, never green
  }
  if (drawn > 0. && real < 1.) { // Design: the same room as a line drawing
    vec2 q = cover(uv);
    vec4 t = tunnel(q);
    col = mix(col, vec3(.925, .92, .91) * max(smoothstep(.1, .62, texture2D(plan, q).r) * .62, t.y * t.w), drawn);
  }
  if (real > 0.) { // Deliver, then Debrief: every ridge settles to the level of light in that part of the room
    float level = 1., gap = 0.;
    if (c > 0.) {
      float sum = 0.;
      for (int i = 0; i < 14; i++) sum += lum(cover(vec2(mid, (float(i) + .5) / 14.)));
      level = mix(1., clamp(pow(sum / 14., 1.7) * 1.02 + .035, .04, .56), c);
      gap = c * .24;
    }
    float y = uv.y / level;
    vec3 photo = piece(cover(vec2(mix(uv.x, mid + x * .5 / ridges, c), min(y, 1.)))) * 1.12;
    photo = mix(photo, ember(.12 + .75 * max(photo.r, photo.g)) * (.35 + .65 * y), c * .62); // calmer, so the heights read first
    photo = mix(photo, photo + mix(vec3(.3, .03, .0), vec3(1., .3, .04), y) * .55, c);
    float bar = step(y, 1.) * (1. - smoothstep(1. - gap - .04, 1. - gap + .02, abs(x) * step(.001, gap)));
    photo *= vec3(1., mix(.25, 1., real * real), real); // warms up from red, like a lamp
    col = mix(col, photo * bar, real);
  }
  // Quiet the corner where the words sit.
  float low = smoothstep(res.x > res.y ? .62 : .72, res.x > res.y ? .0 : .2, uv.y) * (1. - c);
  col *= 1. - low * mix(.62, .86, drawn * (1. - real));
  gl_FragColor = vec4(col, 1.);
}`;

// With a mouse the page moves in steps, so the scene glides after it instead of jumping. A finger already moves smoothly.
function glider(calm, again) {
  const glide = !calm && matchMedia('(pointer: fine)').matches;
  let top = null, last = 0;
  return {
    rest() { top = null; last = 0; },
    follow(to) {
      const now = performance.now(), dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      top = top === null || !glide ? to : top + (to - top) * (1 - Math.exp(-dt * 5.5));
      if (Math.abs(to - top) < 0.5) { top = to; last = 0; } else { last = now; again(); }
      return top;
    },
  };
}

// The same scene recorded frame by frame, for when the browser has the graphics chip switched off or loses it.
// Scrolling plays the recording, so the light searches, the scenes hand over and the bars rise just as they do in the drawn version.
const ENTRY = 28; // frames while the section scrolls in
// After that, which frame belongs to which point of the scroll. The hand-overs move fastest, so they have the most frames.
const MARKS = [[0, 28], [0.52, 38], [1, 62], [1.52, 72], [2, 96], [2.52, 106], [3.02, 154]];
const frameAt = (along) => {
  const k = MARKS.findIndex(([x]) => x >= along);
  if (k < 1) return k ? 154 : ENTRY;
  const [x0, f0] = MARKS[k - 1], [x1, f1] = MARKS[k];
  return f0 + (f1 - f0) * (along - x0) / (x1 - x0);
};
function recordedRoom(el, { listen, calm }) {
  const old = el.querySelector('canvas'), stages = [...el.querySelectorAll('.pb-stage')];
  const canvas = old.cloneNode(); // a canvas that has met the chip can't be drawn on any other way
  canvas.style.objectFit = 'cover';
  old.replaceWith(canvas);
  const g = canvas.getContext('2d'), count = 155;
  el.classList.add('live');
  let near = false, kind = '', frames = [];
  const shown = (i) => frames[i]?.complete && frames[i].naturalWidth > 0;
  // The frames arrive spread out first, then fill in, so there is always something close to show.
  const choose = () => {
    const want = innerWidth < innerHeight * 0.9 ? 'tall' : 'wide';
    if (!near || want === kind) return;
    kind = want;
    const mine = frames = [], order = [];
    for (const gap of [16, 8, 4, 2, 1]) for (let i = 0; i < count; i += gap) if (!order.includes(i)) order.push(i);
    const next = () => {
      if (!order.length || mine !== frames) return;
      const i = order.shift(), x = mine[i] = new Image();
      x.onload = () => { loop.ask(); next(); };
      x.onerror = next;
      x.src = `${canvas.dataset.frames}${want}-${String(i).padStart(3, '0')}.webp`;
    };
    for (let k = 0; k < 6; k++) next();
  };
  const draw = () => {
    const box = el.getBoundingClientRect(), h = canvas.clientHeight;
    if (box.top > innerHeight || box.bottom < 0) return scene.rest();
    const top = scene.follow(box.top), along = clamp(-top / (box.height - h)) * 4, step = Math.min(3, Math.floor(along));
    const stage = step + (step === 3 || calm ? 0 : clamp((along - step - 0.52) / 0.48));
    stages.forEach((s, i) => s.style.setProperty('--on', (1 - smooth((Math.abs(stage - i) - 0.08) / 0.34)).toFixed(3)));
    el.style.setProperty('--edge', clamp(box.top / (h * 0.35)).toFixed(3));
    const at = top > 0 ? ENTRY * clamp(1 - top / innerHeight) : frameAt(calm ? step + (step ? 0.3 : 0) : along);
    // Frames melt into each other, except the bars: they move too far between frames and would look doubled.
    const bars = at > 106;
    let a = bars ? Math.round(at) : Math.floor(at), b = Math.min(count - 1, a + 1), mix = bars ? 0 : at - a;
    if (!shown(a) || !shown(b)) {
      let best = -1;
      for (let i = 0; i < count; i++) if (shown(i) && (best < 0 || Math.abs(i - at) < Math.abs(best - at))) best = i;
      if (best < 0) return;
      a = b = best; mix = 0;
    }
    const x = frames[a];
    if (canvas.width !== x.naturalWidth || canvas.height !== x.naturalHeight) { canvas.width = x.naturalWidth; canvas.height = x.naturalHeight; }
    g.globalAlpha = 1; g.drawImage(x, 0, 0);
    if (mix > 0.01) { g.globalAlpha = mix; g.drawImage(frames[b], 0, 0); }
  };
  const loop = onScroll(listen, draw), scene = glider(calm, () => loop.ask());
  listen(window, 'resize', choose);
  const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; choose(); watch.disconnect(); } }, { rootMargin: '150% 0px' });
  watch.observe(el);
  return () => { loop.stop(); watch.disconnect(); frames = []; };
}

function lightRoom(el, { listen, calm }) {
  const canvas = el.querySelector('canvas');
  const stages = [...el.querySelectorAll('.pb-stage')];
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return recordedRoom(el, { listen, calm });
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return () => {}; }
    gl.attachShader(prog, s);
  }
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['res', 'img', 'spot', 'ridges', 'stage', 'lamp', 'plan', 'travel', 'eye', 'flood'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  el.classList.add('live');

  let ready = false;
  let pictures = null, over = false;
  const draw = () => {
    if (pictures) return;
    const box = el.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return scene.rest();
    const top = scene.follow(box.top);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const along = clamp(-top / (box.height - h)) * 4;
    const step = Math.min(3, Math.floor(along));
    const part = along - step;
    // Every stage holds, then hands over to the next.
    const move = step === 3 ? 0 : calm ? 0 : clamp((part - 0.52) / 0.48);
    const stage = step + move;
    stages.forEach((s, i) => s.style.setProperty('--on', (1 - smooth((Math.abs(stage - i) - 0.08) / 0.34)).toFixed(3)));
    el.style.setProperty('--edge', clamp(box.top / (h * 0.35)).toFixed(3));
    if (!ready) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
    gl.uniform2f(u.res, W, H);
    gl.uniform2f(u.img, image.naturalWidth, image.naturalHeight);
    // The light searches as you scroll: right, left, then onto the centre.
    const s = clamp((innerHeight - top) / (innerHeight + box.height / 8));
    gl.uniform2f(u.spot, 0.52 + 0.3 * Math.cos(s * 5.2) * (1 - s * 0.7), 0.62 + 0.1 * Math.sin(s * 6));
    gl.uniform1f(u.ridges, Math.max(1, Math.round(w / (w < 810 ? 20 : 28))));
    gl.uniform1f(u.stage, stage);
    gl.uniform1f(u.lamp, 0.3 + 0.7 * smooth(1 - top / innerHeight));
    // One slow glide inward, moved only by scrolling: it starts in the drawing and carries on through the real piece.
    const t = clamp((along - 0.7) / 2);
    const inward = calm ? 0 : (t + smooth(t)) / 2;
    gl.uniform2f(u.eye, 0.08 * inward, -0.03 - 0.03 * inward);
    gl.uniform1f(u.travel, 2 * inward);
    gl.uniform1f(u.flood, smooth((stage - 1.62) / 0.5) * (1 - 0.6 * smooth(stage - 2)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = onScroll(listen, draw), scene = glider(calm, () => loop.ask());
  canvas.addEventListener('webglcontextlost', () => { if (!over && !pictures) pictures = recordedRoom(el, { listen, calm }); });
  // Two pictures of the same piece: the drawing (Design) and the real thing (every other stage).
  const load = (picture, slot) => {
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  };
  const image = new Image(), plan = new Image();
  const start = () => {
    if (!image.complete || !plan.complete || !image.naturalWidth || !plan.naturalWidth) return;
    load(image, 0);
    load(plan, 1);
    gl.uniform1i(u.plan, 1);
    ready = true;
    loop.ask();
  };
  image.onload = plan.onload = start;
  // The picture is only fetched when the section is close.
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { image.src = canvas.dataset.src; plan.src = canvas.dataset.plan; near.disconnect(); } }, { rootMargin: '150% 0px' });
  near.observe(el);
  return () => { over = true; pictures?.(); loop.stop(); near.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}
