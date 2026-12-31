// The fluted glass picture behind the Home hero. Change the numbers in SETTINGS to restyle it.
const SETTINGS = {
  ridge: 28, // width of each glass ridge on computers and tablets, in pixels
  ridgePhone: 24, // the same on phones
  bend: 3.4, // how strongly each ridge bends the picture
  bendPhone: 2.8,
  shadow: 0.32, // darkness of the line between ridges, 0 to 1
  shine: 0.24, // brightness of the light along each ridge
  blur: 1.1, // softness of the picture behind the glass
};

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float;
varying vec2 uv; uniform sampler2D tex; uniform vec2 res, img;
uniform float ridges, bend, shadow, shine, blur;
vec2 cover(vec2 p){
  float a = res.x / res.y, b = img.x / img.y;
  vec2 s = a > b ? vec2(1., b / a) : vec2(a / b, 1.);
  return (p - .5) * s + .5;
}
vec3 soft(vec2 p){
  vec3 c = vec3(0.); float t = 0.; vec2 r = blur / img;
  for (int i = -2; i <= 2; i++) for (int j = -3; j <= 3; j++) {
    vec2 o = vec2(float(i), float(j)); float w = exp(-dot(o, o) * .22);
    c += texture2D(tex, clamp(cover(clamp(p, .001, .999)) + o * r, .002, .998)).rgb * w; t += w;
  }
  return c / t;
}
void main(){
  float cell = uv.x * ridges;
  float x = fract(cell) * 2. - 1.; // -1 to 1 across one ridge
  float middle = (floor(cell) + .5) / ridges;
  float lens = x * (.35 + .65 * x * x) * bend * .5 / ridges;
  vec3 c;
  c.r = soft(vec2(middle + lens * 1.05, uv.y)).r;
  c.g = soft(vec2(middle + lens, uv.y)).g;
  c.b = soft(vec2(middle + lens * .95, uv.y)).b;
  float shade = mix(1.06, .74, smoothstep(-.35, 1., x)) * (1. - shadow * smoothstep(.86, 1., abs(x)));
  float d = (x + .62) / .13;
  float light = exp(-d * d);
  gl_FragColor = vec4(c * shade + light * (c * shine + vec3(.045, .03, .025)), 1.);
}`;

// The same fluted glass drawn without the graphics chip, one thin strip at a time. Used when the browser has the chip switched off, or loses it mid-visit.
function plainGlass(old) {
  const canvas = old.cloneNode(); // a canvas that has met the chip can't be drawn on any other way
  canvas.removeAttribute('style');
  old.replaceWith(canvas);
  const g = canvas.getContext('2d'), img = new Image();
  const draw = () => {
    if (!img.naturalWidth || !canvas.clientWidth) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), phone = canvas.clientWidth < 810;
    const W = canvas.width = Math.round(canvas.clientWidth * dpr), H = canvas.height = Math.round(canvas.clientHeight * dpr);
    const iw = img.naturalWidth, ih = img.naturalHeight, a = W / H, b = iw / ih;
    // The picture is small, so it is enlarged in soft steps first; one jump would show its pixels.
    let big = img;
    for (let k = 2; k <= 4; k *= 2) {
      const c = document.createElement('canvas'); c.width = iw * k; c.height = ih * k;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { x.globalAlpha = 1 / ((i + 2) * 5 + j + 3); x.drawImage(big, i * k * 0.55, j * k * 0.8, c.width, c.height); }
      big = c;
    }
    const sw = a > b ? 1 : a / b, sh = a > b ? b / a : 1, bw = big.width, bh = big.height;
    const ridges = Math.max(1, Math.round(canvas.clientWidth / (phone ? SETTINGS.ridgePhone : SETTINGS.ridge))), bend = phone ? SETTINGS.bendPhone : SETTINGS.bend;
    const step = (from, to, v) => { const t = Math.min(1, Math.max(0, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
    for (let px = 0; px < W; px++) {
      const cell = (px + 0.5) / W * ridges, x = (cell % 1) * 2 - 1, middle = (Math.floor(cell) + 0.5) / ridges;
      const at = Math.min(0.999, Math.max(0.001, middle + x * (0.35 + 0.65 * x * x) * bend * 0.5 / ridges));
      const sx = Math.min(bw - 1, Math.max(0, ((at - 0.5) * sw + 0.5) * bw)), sy = (1 - sh) / 2 * bh;
      const d = (x + 0.62) / 0.13, light = Math.exp(-d * d), shade = (1.06 + (0.74 - 1.06) * step(-0.35, 1, x)) * (1 - SETTINGS.shadow * step(0.86, 1, Math.abs(x))) + light * SETTINGS.shine;
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      g.drawImage(big, sx, sy, 1, sh * bh, px, 0, 1, H);
      if (shade < 1) { g.fillStyle = `rgba(0,0,0,${1 - shade})`; g.fillRect(px, 0, 1, H); }
      else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, shade - 1); g.drawImage(big, sx, sy, 1, sh * bh, px, 0, 1, H); g.globalAlpha = 1; }
      if (light > 0.02) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${11 * light | 0},${8 * light | 0},${6 * light | 0},1)`; g.fillRect(px, 0, 1, H); }
    }
  };
  img.onload = draw;
  img.src = canvas.dataset.src;
  const ro = new ResizeObserver(draw);
  ro.observe(canvas);
  return () => ro.disconnect();
}

export function glass(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  const img = new Image();
  img.src = canvas.dataset.src;
  if (!gl) return plainGlass(canvas);
  let plain = null, over = false;
  canvas.addEventListener('webglcontextlost', () => { if (!over && !plain) { ro.disconnect(); plain = plainGlass(canvas); } });
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  let ready = false;
  const draw = () => {
    if (!ready) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u('res'), canvas.width, canvas.height);
    gl.uniform2f(u('img'), img.naturalWidth, img.naturalHeight);
    const phone = canvas.clientWidth < 810;
    gl.uniform1f(u('ridges'), Math.max(1, Math.round(canvas.clientWidth / (phone ? SETTINGS.ridgePhone : SETTINGS.ridge))));
    gl.uniform1f(u('bend'), phone ? SETTINGS.bendPhone : SETTINGS.bend);
    for (const k of ['shadow', 'shine', 'blur']) gl.uniform1f(u(k), SETTINGS[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    ready = true;
    draw();
  };
  const ro = new ResizeObserver(draw);
  ro.observe(canvas);
  return () => {
    over = true;
    plain?.();
    ro.disconnect();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
