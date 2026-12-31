// Movement for the Process section designs. Each one is found by its data-process name.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

export function setupProcess({ onCleanup, listen, calm }) {
  const reveal = [...document.querySelectorAll('[data-process="reveal"]')];
  if (reveal.length) editorial(reveal, { onCleanup, listen, calm });
  const room = document.querySelector('[data-process="room"]');
  if (room) onCleanup(lightRoom(room, { listen, calm }));
  const endings = document.querySelector('[data-process="endings"]');
  if (endings) onCleanup(completeWords(endings, { listen, calm }));
}

// Runs `fn` at most once per frame while scrolling or resizing.
function onScroll(listen, fn) {
  let id = 0;
  const ask = () => { id ||= requestAnimationFrame(() => { id = 0; fn(); }); };
  listen(window, 'scroll', ask, { passive: true });
  listen(window, 'resize', ask);
  ask();
  return { ask, stop: () => cancelAnimationFrame(id) };
}

// ---------- Option A ----------

function editorial(stages, { onCleanup, listen, calm }) {
  if (calm) return stages.forEach((s) => s.classList.add('on'));
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -18% 0px' });
  stages.forEach((s) => io.observe(s));
  // The picture inside "Deliver" drifts as it passes.
  const big = document.querySelector('.pa-3');
  const s = onScroll(listen, () => {
    const r = big.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    big.style.setProperty('--drift', clamp((innerHeight - r.top) / (innerHeight + r.height)).toFixed(3));
  });
  onCleanup(() => { io.disconnect(); s.stop(); });
}

// ---------- Option C ----------

function completeWords(el, { listen, calm }) {
  const rows = [...el.querySelectorAll('.pc-row')];
  const de = el.querySelector('.pc-de');
  const s = onScroll(listen, () => {
    const box = el.getBoundingClientRect();
    // The top bar turns dark while it is over this light section.
    document.documentElement.classList.toggle('nav-on-light', box.top < 36 && box.bottom > 36);
    const at = de.getBoundingClientRect();
    rows.forEach((row) => {
      const off = Math.abs(row.querySelector('.pc-line').getBoundingClientRect().top - at.top) / at.height;
      // An ending on its own only shows once it is close to its "De".
      row.style.setProperty('--word', calm ? +(off < 0.5) : Math.max(1 - smooth(off / 0.7), 0.13 * (1 - smooth((off - 0.8) / 0.5))).toFixed(3));
      row.style.setProperty('--on', calm ? +(off < 0.5) : (1 - smooth(off / 0.7)).toFixed(3));
    });
  });
  return () => { s.stop(); document.documentElement.classList.remove('nav-on-light'); };
}

// ---------- Option B ----------

const VERT = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const FRAG = `precision highp float;
varying vec2 uv; uniform sampler2D tex; uniform vec2 res, img, spot; uniform float ridges, stage;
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
    float light = exp(-dot(v, v) * (res.x > res.y ? 6.5 : 11.));
    col = (g * shade + exp(-d * d) * (g * .3 + .03)) * light;
  }
  if (drawn > 0. && real < 1.) { // Design: the same room as a line drawing
    vec2 q = cover(uv), e = 1.6 / img;
    float l = lum(q - vec2(e.x, 0.)), r = lum(q + vec2(e.x, 0.)), u = lum(q + vec2(0., e.y)), n = lum(q - vec2(0., e.y));
    float line = smoothstep(.055, .2, length(vec2(r - l, u - n)));
    col = mix(col, vec3(.925, .92, .91) * line * .95 + at(q) * .05, drawn);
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
    vec3 photo = at(cover(vec2(mix(uv.x, mid + x * .5 / ridges, c), min(y, 1.)))) * 1.12;
    photo = mix(photo, photo + mix(vec3(.3, .03, .0), vec3(1., .3, .04), y) * .55, c);
    float bar = step(y, 1.) * (1. - smoothstep(1. - gap - .04, 1. - gap + .02, abs(x) * step(.001, gap)));
    col = mix(col, photo * bar, real);
  }
  // Quiet the corner where the words sit.
  float low = smoothstep(res.x > res.y ? .62 : .72, res.x > res.y ? .0 : .2, uv.y) * (1. - c);
  col *= 1. - low * mix(.62, .86, drawn * (1. - real));
  gl_FragColor = vec4(col, 1.);
}`;

function lightRoom(el, { listen, calm }) {
  const canvas = el.querySelector('canvas');
  const stages = [...el.querySelectorAll('.pb-stage')];
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return () => {}; // the words stay as a simple list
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
  const u = Object.fromEntries(['res', 'img', 'spot', 'ridges', 'stage'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  el.classList.add('live');

  let ready = false;
  const draw = () => {
    const box = el.getBoundingClientRect();
    if (box.top > innerHeight || box.bottom < 0) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const along = clamp(-box.top / (box.height - h)) * 4;
    const step = Math.min(3, Math.floor(along));
    const part = along - step;
    // Every stage holds, then hands over to the next.
    const move = step === 3 ? 0 : calm ? 0 : clamp((part - 0.52) / 0.48);
    const stage = step + move;
    stages.forEach((s, i) => s.style.setProperty('--on', (1 - smooth((Math.abs(stage - i) - 0.08) / 0.34)).toFixed(3)));
    if (!ready) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
    gl.uniform2f(u.res, W, H);
    gl.uniform2f(u.img, image.naturalWidth, image.naturalHeight);
    // The light searches as you scroll: right, left, then onto the centre.
    const s = clamp((innerHeight - box.top) / (innerHeight + box.height / 8));
    gl.uniform2f(u.spot, 0.52 + 0.3 * Math.cos(s * 5.2) * (1 - s * 0.7), 0.62 + 0.1 * Math.sin(s * 6));
    gl.uniform1f(u.ridges, Math.max(1, Math.round(w / (w < 810 ? 20 : 28))));
    gl.uniform1f(u.stage, stage);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const s = onScroll(listen, draw);
  const image = new Image();
  image.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    ready = true;
    s.ask();
  };
  // The picture is only fetched when the section is close.
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { image.src = canvas.dataset.src; near.disconnect(); } }, { rootMargin: '150% 0px' });
  near.observe(el);
  return () => { s.stop(); near.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}
