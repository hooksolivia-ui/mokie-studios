// The "lined glass" picture behind the Home hero. Change the numbers in SETTINGS to restyle it.
const SETTINGS = {
  flutes: 60, // how many glass lines
  power: 1.8, // how curved each line is
  distortion: 0.012, // how far each line bends the picture
  dispersion: 0.1, // colour split at the edges
  blur: 5, // softness
};

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `precision highp float;
varying vec2 uv; uniform sampler2D tex; uniform vec2 res, img;
uniform float flutes, power, distortion, dispersion, blur;
vec2 cover(vec2 p){
  float a = res.x / res.y, b = img.x / img.y;
  vec2 s = a > b ? vec2(1., b / a) : vec2(a / b, 1.);
  return (p - .5) * s + .5;
}
vec3 soft(vec2 p){
  vec3 c = vec3(0.); float t = 0.; vec2 r = blur / res;
  for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) {
    vec2 o = vec2(float(i), float(j)); float w = exp(-dot(o, o) * .35);
    c += texture2D(tex, cover(clamp(p + o * r * .5, .001, .999))).rgb * w; t += w;
  }
  return c / t;
}
void main(){
  float x = fract(uv.x * flutes) * 2. - 1.;
  float bend = sign(x) * pow(abs(x), power) * distortion;
  vec3 c;
  c.r = soft(uv - vec2(bend * (1. + dispersion), 0.)).r;
  c.g = soft(uv - vec2(bend, 0.)).g;
  c.b = soft(uv - vec2(bend * (1. - dispersion), 0.)).b;
  gl_FragColor = vec4(c, 1.);
}`;

export function glass(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
  const img = new Image();
  img.src = canvas.dataset.src;
  if (!gl) {
    canvas.style.background = `url(${canvas.dataset.src}) center / cover`;
    return () => {};
  }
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
    gl.uniform1f(u('blur'), SETTINGS.blur * dpr);
    for (const k of ['flutes', 'power', 'distortion', 'dispersion']) gl.uniform1f(u(k), SETTINGS[k]);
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
    ro.disconnect();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
