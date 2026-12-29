// A black hole, done properly: every pixel is a ray of light, followed as it bends. The ring over the top is the back of the disk, seen round the corner.
// The door draws it live; the hat and the avatar are pictures of the same thing (tools/art/hole.mjs). `bend` does it to whatever is on the screen already.
const FRAG = `precision highp float; uniform vec2 size, mid; uniform float t, far, tip, roll, bright, stars, span, reach; uniform int steps;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p, float w) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mod(i.y, w), b = mod(i.y + 1., w); return mix(mix(hash(vec2(i.x, a)), hash(vec2(i.x + 1., a)), f.x), mix(hash(vec2(i.x, b)), hash(vec2(i.x + 1., b)), f.x), f.y); }
vec4 disk(vec3 p, float r, vec3 v) {
  float a = atan(p.z, p.x) / 6.2831853 + .5, turn = t * .9 / pow(r, 1.5), lanes = 0.;
  lanes += noise(vec2(r * 3.2, (a + turn * .16) * 9.), 9.) * .5; lanes += noise(vec2(r * 9., (a + turn * .16) * 14.), 14.) * .32; lanes += noise(vec2(r * 24., (a + turn * .16) * 20.), 20.) * .18;
  float in_ = smoothstep(2.3, 3.1, r), out_ = 1. - smoothstep(reach * .45, reach, r), heat = pow(3. / r, 1.15);
  float side = dot(normalize(vec3(-p.z, 0., p.x)), v) / sqrt(r) ; float beam = pow(1. / (1. + side * .55), 2.4);
  float d = in_ * out_ * smoothstep(.12, .78, lanes); vec3 c = mix(vec3(1., .33, .07), vec3(1., .72, .38), smoothstep(.2, .62, heat)); c = mix(c, vec3(1., .95, .86), smoothstep(.5, 1.05, heat));
  return vec4(c * (d * (0.35 + 2.1 * heat) * beam * bright), clamp(d * 1.5, 0., .96));
}
vec3 sky(vec3 d) { vec3 c = vec3(0.); for (int k = 0; k < 2; k++) { float n = k == 0 ? 26. : 52.; vec2 q = vec2(atan(d.z, d.x) / 6.2831853 * n * 2., asin(clamp(d.y, -1., 1.)) / 3.1415927 * n), i = floor(q), f = fract(q) - .5; float h = hash(i + float(k) * 7.); if (h > .8) { vec2 o = vec2(hash(i + 3.), hash(i + 9.)) - .5; float s = length((f - o * .7) * vec2(cos(d.y), 1.)); c += mix(vec3(1., .85, .7), vec3(.75, .85, 1.), hash(i + 5.)) * smoothstep(.065, 0., s) * (h - .8) * 5.; } } return c; }
void main() {
  vec2 u = (gl_FragCoord.xy - mid * size) / size.x * span; float cr = cos(roll), sr = sin(roll); u = mat2(cr, -sr, sr, cr) * u;
  vec3 o = vec3(0., sin(tip), cos(tip)) * far, f = -normalize(o), x = vec3(1., 0., 0.), y = cross(x, f) * -1.; y = normalize(y.y < 0. ? -y : y);
  vec3 p = o, v = normalize(f * far + x * u.x + y * u.y), was; vec3 c = vec3(0.); float a = 0.; vec3 hv = cross(p, v); float h2 = dot(hv, hv); bool in_ = false; int seen = 0;
  // Third time round the hole the disk is a line thinner than a pixel. In a hurry it comes out as dots, so it is left out then.
  float skip = max(0., far - 24.); p += v * skip;
  for (int i = 0; i < 400; i++) { if (i >= steps) break;
    float r2 = dot(p, p), r = sqrt(r2); if (r < 1.) { in_ = true; break; } if (r > 26. + reach && dot(p, v) > 0.) break;
    float dt = clamp(r * .085, .035, 1.3); if (abs(p.y) < .6 && r < reach + 1.) dt = min(dt, .05 + abs(p.y) * .5 + r * .02);
    was = p; v += -1.5 * h2 * p / (r2 * r2 * r) * dt; p += v * dt;
    if (was.y * p.y < 0.) { vec3 q = mix(was, p, was.y / (was.y - p.y)); float rr = length(q); if (rr > 2.3 && rr < reach && ++seen < (steps > 200 ? 9 : 3)) { vec4 k = disk(q, rr, normalize(v)); c += (1. - a) * k.rgb; a += (1. - a) * k.a; if (a > .985) break; } }
  }
  if (!in_ && stars > 0.) c += (1. - a) * sky(normalize(v)) * stars;
  c = 1. - exp(-c * 1.5); a = in_ ? 1. : max(a, max(c.r, max(c.g, c.b))); gl_FragColor = stars > 0. ? vec4(c, 1.) : vec4(c, a);
}`;
// Returns draw({ far, tip, roll, bright, stars, span, reach, t }), or nothing where there is no graphics chip to ask. Distances are in sizes of the hole.
export function makeHole(c, steps = 150, keep = false) {
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: keep }); if (!gl) return null;
  const part = (kind, src) => { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; }, p = gl.createProgram();
  part(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'); const f = part(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(f)); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); const at = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['size', 'mid', 't', 'far', 'tip', 'roll', 'bright', 'stars', 'span', 'reach', 'steps'].map(k => [k, gl.getUniformLocation(p, k)]));
  return o => { if (gl.isContextLost()) return; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.size, c.width, c.height); gl.uniform2f(u.mid, 0.5, o.y ?? 0.5); gl.uniform1i(u.steps, steps); for (const k of ['t', 'far', 'tip', 'roll', 'bright', 'stars', 'span', 'reach']) gl.uniform1f(u[k], o[k]); gl.drawArrays(gl.TRIANGLES, 0, 3); };
}

// ---- bending what is on the screen already ----
// Light from b shows up at a, where b = a - E*E/a: the lens equation. Inside E it comes from the other side, so everything goes round to meet itself. It fades out toward `wide`.
const comes = (a, E, wide) => a - E * E / a * (1 - (a / wide) ** 2) ** 2;
let scratch = null, frame = 0, used = 0;
export function bend(g, x, y, E, wide = E * 3) {
  const now = Math.floor(performance.now() / 12); if (now !== frame) { frame = now; used = 0; } if (used >= 4) return;        // a whole crowd in black holes is too many
  const m = g.getTransform(), k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)), cx = m.a * x + m.c * y + m.e, cy = m.b * x + m.d * y + m.f, e = E * k, R = Math.min(400, Math.ceil(wide * k)), W = g.canvas.width, H = g.canvas.height;
  if (!(R > 7) || cx < -R || cy < -R || cx > W + R || cy > H + R) return; used++;
  scratch ||= document.createElement('canvas'); if (Math.min(scratch.width, scratch.height) < R * 2) scratch.width = scratch.height = R * 2; const q = scratch.getContext('2d'); q.clearRect(0, 0, R * 2, R * 2); q.drawImage(g.canvas, cx - R, cy - R, R * 2, R * 2, 0, 0, R * 2, R * 2);
  const n = Math.max(10, Math.min(30, Math.round(R / 5))), from = e * 0.45;
  g.save(); g.setTransform(1, 0, 0, 1, cx, cy); g.globalAlpha = 1; g.shadowBlur = 0;
  for (let i = 0; i < n; i++) {
    const a = from + (R - from) * i / n, b = from + (R - from) * (i + 1) / n, mid = (a + b) / 2, s = mid / comes(mid, e, R); if (!Number.isFinite(s) || Math.abs(s) > 60) continue;
    g.save(); g.beginPath(); g.arc(0, 0, b + 0.6, 0, 7); g.arc(0, 0, Math.max(0, a - 0.2), 0, -7, true); g.clip(); g.globalCompositeOperation = 'copy'; g.scale(s, s); g.drawImage(scratch, 0, 0, R * 2, R * 2, -R, -R, R * 2, R * 2); g.restore();
  }
  g.restore();
}
// The same for the page itself, where there are no pixels to get at: a round window that bends what is behind it. `E` is in shares of its width.
const maps = new Set();
export function lensOn(el, wide, E) {
  const id = `lens-${Math.round(wide)}-${Math.round(E * 100)}`; if (el.dataset.lens === id) return; el.dataset.lens = id;
  if (!maps.has(id)) {
    maps.add(id); const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), far = 0.5;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x + 0.5) / n - 0.5, dy = (y + 0.5) / n - 0.5, a = Math.max(E * 0.45, Math.hypot(dx, dy)), k = a < 0.5 ? Math.max(-0.5, comes(a, E, 0.5) - a) / a : 0, i = (y * n + x) * 4; im.data[i] = 127.5 + dx * k / far * 127.5; im.data[i + 1] = 127.5 + dy * k / far * 127.5; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); let svg = document.getElementById('lenses'); if (!svg) { document.body.insertAdjacentHTML('beforeend', '<svg id="lenses" width="0" height="0" style="position:absolute" aria-hidden="true"></svg>'); svg = document.getElementById('lenses'); }
    svg.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${wide}" height="${wide}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${wide}" height="${wide}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${wide * far * 2}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
  }
  el.style.backdropFilter = `url(#${id})`;
}
