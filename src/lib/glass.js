/**
 * The isotipo as blue light behind fluted glass (WebGL2).
 *
 * The shape is turned once into a distance field on the CPU and uploaded as a small
 * texture, so each pixel only costs a couple of lookups and phones can keep up.
 */

const LAMBDA = [0, 100, 52, 0, 74, 0, 126, 100, 104, 100, 63, 21.15, 22, 100];
const RISE_LOW = [52, 100, 74, 100, 86.5, 75.96, 75.5, 54.81];
const RISE_UP = [104, 0, 126, 0, 102.5, 45.19, 91.5, 24.04];

// Area covered by the distance field, in logo units (the logo is 126 × 100).
const LOW = -60;
const SPAN_X = 246;
const SPAN_Y = 220;
const STEP = 0.8;

/** Signed distance from a point to a polygon (negative inside). */
function polygonDistance(px, py, v) {
  const n = v.length;
  let d = Infinity;
  let sign = 1;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const ex = v[j] - v[i];
    const ey = v[j + 1] - v[i + 1];
    const wx = px - v[i];
    const wy = py - v[i + 1];
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const bx = wx - ex * t;
    const by = wy - ey * t;
    d = Math.min(d, bx * bx + by * by);
    const a = py >= v[i + 1];
    const b = py < v[j + 1];
    const c = ex * wy > ey * wx;
    if ((a && b && c) || (!a && !b && !c)) sign = -sign;
  }
  return sign * Math.sqrt(d);
}

function distanceField() {
  const w = Math.round(SPAN_X / STEP);
  const h = Math.round(SPAN_Y / STEP);
  const data = new Float32Array(w * h * 2);
  let k = 0;
  for (let y = 0; y < h; y++) {
    const py = LOW + (y + 0.5) * STEP;
    for (let x = 0; x < w; x++) {
      const px = LOW + (x + 0.5) * STEP;
      data[k++] = polygonDistance(px, py, LAMBDA);
      data[k++] = Math.min(polygonDistance(px, py, RISE_LOW), polygonDistance(px, py, RISE_UP));
    }
  }
  return { w, h, data };
}

const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes, uCenter, uPointer, uMaskX, uMaskTop, uMaskEnd;
uniform float uTime, uScale, uFlute, uIntro, uSpot;
uniform sampler2D uField;
out vec4 outColor;

const vec3 INK = vec3(.047, .047, .051);
const vec3 BLUE = vec3(.125, .188, .910);
const vec3 BRIGHT = vec3(.388, .451, 1.);
const vec2 LOW = vec2(${LOW}.);
const vec2 SPAN = vec2(${SPAN_X}., ${SPAN_Y}.);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// x: distance to the A. y: distance to the stroke that rises behind it.
vec2 field(vec2 p) {
  vec2 c = clamp(p, LOW + 1., LOW + SPAN - 1.);
  return texture(uField, (c - LOW) / SPAN).rg + length(p - c);
}

vec3 light(vec2 q) {
  vec2 p = (q - uCenter) / uScale + vec2(63., 50.);
  p += vec2(sin(p.y * .03 + uTime * .6), cos(p.x * .03 + uTime * .5)) * 1.4;
  vec2 d = field(p);
  float n = noise(p * .028 + vec2(uTime * .12, -uTime * .08));
  float soft = mix(14., 1.1, uIntro);
  float glowA = exp(-max(d.x, 0.) * .075), glowB = exp(-max(d.y, 0.) * .06);
  float inA = smoothstep(soft, -soft, d.x), inB = smoothstep(soft, -soft, d.y);
  float up = clamp(1. - p.y / 100., 0., 1.);

  vec3 col = INK + BLUE * glowA * (.28 + .5 * n) + BRIGHT * glowB * (.3 + .32 * n);
  vec3 body = mix(BLUE * .55, mix(BLUE, BRIGHT, .35), up * .9 + .25 * n);
  col = mix(col, body, inA * .92);

  // A band of near-white light climbs the stroke.
  float k = fract((1. - p.y / 100.) * .6 - uTime * .16);
  float sweep = smoothstep(0., .5, k) * smoothstep(1., .55, k);
  col = mix(col, mix(BRIGHT, vec3(.86, .88, 1.), .25 + .75 * sweep), inB);
  return col;
}

void main() {
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 uv = fc / uRes;
  float cell = fract(fc.x / uFlute) - .5;

  // The glass clears around the pointer.
  float clear = uSpot * smoothstep(1., .1, distance(fc, uPointer) / (uFlute * 8.));
  float power = mix(2.5, .12, clear) + (1. - uIntro) * 4.;
  float bend = cell * uFlute * power;

  // Red and blue refract slightly apart.
  vec3 near = light(vec2(fc.x + bend, fc.y));
  vec3 far = light(vec2(fc.x + bend * 1.09, fc.y));
  vec3 col = vec3(far.r, mix(near.g, far.g, .5), near.b);

  float lit = clamp(dot(col - INK, vec3(.5, .5, .62)) * 1.7, 0., 1.);
  float shade = (.80 + .20 * smoothstep(-.5, .5, cell)) * (.84 + .16 * smoothstep(.5, .44, abs(cell)));
  col = INK + (col - INK) * mix(1., shade, lit * (1. - clear));
  col += pow(max(0., 1. - abs(cell + .36) * 9.), 2.) * .06 * lit * (1. - clear);

  float mask = smoothstep(uMaskX.x, uMaskX.y, uv.x) * smoothstep(uMaskTop.x, uMaskTop.y, uv.y) * smoothstep(uMaskEnd.y, uMaskEnd.x, uv.y);
  col = mix(INK, col, mask * smoothstep(0., .5, uIntro));
  col += (hash(fc + fract(uTime) * 61.) - .5) * .02;
  outColor = vec4(col, 1.);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/**
 * Draws the glass on `canvas`, with the logo centred behind `anchor`.
 * Returns a function that stops it, or null when the browser can't run it.
 */
export function mountGlass(canvas, anchor, { calm = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const { w, h, data } = distanceField();
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, w, h, 0, gl.RG, gl.FLOAT, data);
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ]) {
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  }

  const at = {};
  for (const name of ['uRes', 'uCenter', 'uPointer', 'uMaskX', 'uMaskTop', 'uMaskEnd', 'uTime', 'uScale', 'uFlute', 'uIntro', 'uSpot']) {
    at[name] = gl.getUniformLocation(program, name);
  }

  let quality = 1;
  let density = 1;
  const measure = () => {
    const box = canvas.getBoundingClientRect();
    const target = anchor.getBoundingClientRect();
    const wide = box.width >= 1024;
    // Sharp enough for frosted glass, and never more than ~1.5 megapixels.
    density = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1.5e6 / Math.max(1, box.width * box.height))) * quality;
    canvas.width = Math.max(1, Math.round(box.width * density));
    canvas.height = Math.max(1, Math.round(box.height * density));
    gl.viewport(0, 0, canvas.width, canvas.height);

    const scale = wide ? Math.min(target.height * 0.0112, box.width * 0.0049) : Math.min(target.height * 0.0078, box.width * 0.0098);
    const cx = target.left + target.width / 2 - box.left + (wide ? target.width * 0.04 : 0);
    const cy = target.top + target.height * (wide ? 0.5 : 0.46) - box.top;
    gl.uniform2f(at.uRes, canvas.width, canvas.height);
    gl.uniform2f(at.uCenter, cx * density, cy * density);
    gl.uniform1f(at.uScale, scale * density);
    gl.uniform1f(at.uFlute, (wide ? Math.max(24, box.width * 0.0172) : 17) * density);
    if (wide) {
      gl.uniform2f(at.uMaskX, 0.16, 0.6);
      gl.uniform2f(at.uMaskTop, -1, -0.5);
      gl.uniform2f(at.uMaskEnd, 0.8, 1);
    } else {
      const top = (target.top - box.top) / box.height;
      gl.uniform2f(at.uMaskX, -1, -0.5);
      gl.uniform2f(at.uMaskTop, top - 0.32, top + 0.1);
      gl.uniform2f(at.uMaskEnd, 0.9, 1);
    }
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, spot: 0, over: false };
  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - box.left;
    pointer.ty = e.clientY - box.top;
    if (!pointer.over) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.over = true;
  };
  const onLeave = () => {
    pointer.over = false;
  };

  let frame = 0;
  let clock = 2;
  let intro = calm ? 1 : 0;
  let last = 0;
  let onScreen = true;
  let lost = false;
  const samples = [];
  // Phones run at ~30 fps: it looks the same through the glass and saves battery.
  const gap = window.matchMedia('(pointer: coarse)').matches ? 30 : 0;

  const paint = () => {
    pointer.x += (pointer.tx - pointer.x) * 0.12;
    pointer.y += (pointer.ty - pointer.y) * 0.12;
    pointer.spot += ((pointer.over ? 1 : 0) - pointer.spot) * 0.08;
    const eased = 1 - (1 - intro) ** 3;
    gl.uniform1f(at.uTime, clock);
    gl.uniform1f(at.uIntro, eased);
    gl.uniform1f(at.uSpot, pointer.spot);
    gl.uniform2f(at.uPointer, pointer.x * density, pointer.y * density);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const dt = now - last;
    if (dt < gap) return;
    last = now;
    const step = Math.min(dt, 60) / 1000;
    clock += step;
    intro = Math.min(1, intro + step / 1.9);
    paint();

    // If the device struggles, lower the resolution; if it still does, leave a still image.
    if (samples.length < 50 && dt < 400) samples.push(dt);
    else if (samples.length === 50) {
      const average = samples.slice(10).reduce((a, b) => a + b, 0) / 40;
      samples.length = 0;
      if (average > gap + 26) {
        if (quality > 0.55) {
          quality *= 0.7;
          measure();
        } else {
          intro = 1;
          paint();
          onScreen = false;
          sync();
        }
      }
    }
  };

  const sync = () => {
    const run = onScreen && !document.hidden && !calm && !lost;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const onLost = (e) => {
    e.preventDefault();
    lost = true;
    canvas.classList.remove('is-on');
    sync();
  };

  measure();
  paint();
  canvas.classList.add('is-on');

  const resize = new ResizeObserver(() => {
    if (lost) return;
    measure();
    paint();
  });
  resize.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  seen.observe(canvas);
  const area = canvas.parentElement;
  area.addEventListener('pointermove', onMove, { passive: true });
  area.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', onLost);
  sync();

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    seen.disconnect();
    area.removeEventListener('pointermove', onMove);
    area.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', sync);
    canvas.removeEventListener('webglcontextlost', onLost);
  };
}
