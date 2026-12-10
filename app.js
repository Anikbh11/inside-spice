// Inside SPICE: WebGL2 point-splat viewer for one simulation snapshot.
// Gas: additive splats of mass-weighted samples into a float buffer
// (R = mass, G = mass*q, B = HI mass, A = hot mass), then a "look" maps
// surface density and mass-weighted means to colour. Stars: additive sprites
// with BPASS NIRCam colours, bloom, twinkle. The box is periodic: positions are
// wrapped around the camera target in the vertex shader.
'use strict';

let DATA = 'data/smooth_00126/';
const $ = id => document.getElementById(id);

// ------------------------------------------------------------------ colour ramps
const RAMPS = {
  abyss:  [[0, '#010208'], [.25, '#06122e'], [.5, '#103f7a'], [.7, '#2f7cc0'], [.85, '#8cc4ec'], [.95, '#e4f3ff'], [1, '#ffffff']],
  flare:  [[0, '#05010a'], [.25, '#3b0a57'], [.45, '#9c1c7d'], [.62, '#e8455c'], [.78, '#ff9248'], [.9, '#ffd27a'], [1, '#fff8e6']],
  aurora: [[0, '#000507'], [.3, '#032a33'], [.55, '#0a6d73'], [.75, '#1fc4a8'], [.9, '#9ff5d6'], [1, '#ffffff']],
  nebula: [[0, '#2a1250'], [.35, '#7a2f8f'], [.6, '#d9507a'], [.82, '#f9a15a'], [1, '#fff1b8']],
  slate:  [[0, '#04050c'], [.25, '#141833'], [.5, '#2e3563'], [.7, '#5b6599'], [.85, '#a7b0d6'], [.94, '#e6e9f5'], [1, '#fff2a8']],
  lipari: [[0, '#031326'], [.12, '#13385a'], [.25, '#47587a'], [.37, '#6b5f76'], [.5, '#8e616c'], [.62, '#bc6461'],
           [.74, '#e5715e'], [.85, '#f69a6e'], [.93, '#f5c28f'], [1, '#fdf5da']],
  batlow: [[0, '#011959'], [.15, '#0f3d5f'], [.3, '#1e5c5e'], [.45, '#4d7346'], [.6, '#8a842f'], [.72, '#c49035'],
           [.84, '#f0a06b'], [.93, '#fbbfb4'], [1, '#faccfa']],
  berlin: [[0, '#9eb0ff'], [.15, '#5a9bd6'], [.3, '#2d6a8e'], [.44, '#163646'], [.5, '#13100f'], [.56, '#331709'],
           [.7, '#7b2d17'], [.85, '#c06a55'], [1, '#ffadad']],
  magma:  [[0, '#000004'], [.13, '#1c1044'], [.25, '#4f127b'], [.38, '#812581'], [.5, '#b5367a'], [.63, '#e55064'],
           [.75, '#fb8761'], [.88, '#fec287'], [1, '#fcfdbf']],
  lajolla: [[0, '#1a0f0a'], [.2, '#4a1f1a'], [.4, '#8c2a2f'], [.55, '#cc4b3a'], [.7, '#e8834a'], [.85, '#f3b95e'], [1, '#fefbc8']],
  plasma: [[0, '#000000'], [.35, '#3c096c'], [.6, '#9d4edd'], [.8, '#ff5ea8'], [1, '#ffe3f1']],
  batlowK: [[0.0, '#04050a'], [0.1, '#17273b'], [0.2, '#304d5d'], [0.3, '#47605c'], [0.4, '#61704d'], [0.5, '#86833c'], [0.6, '#b7953c'], [0.7, '#e5a160'], [0.8, '#f9ac92'], [0.9, '#fdbbc5'], [1.0, '#faccfa']],
  hawaii: [[0.0, '#8c0273'], [0.1, '#91275b'], [0.2, '#954147'], [0.3, '#985936'], [0.4, '#9c7524'], [0.5, '#9c961c'], [0.6, '#8fb63c'], [0.7, '#77cc72'], [0.8, '#62dca9'], [0.9, '#71ece0'], [1.0, '#b3f2fd']],
  imola: [[0.0, '#1a33b3'], [0.1, '#2344aa'], [0.2, '#2c55a1'], [0.3, '#356598'], [0.4, '#42748b'], [0.5, '#54867f'], [0.6, '#6a9d78'], [0.7, '#84b772'], [0.8, '#9fd26b'], [0.9, '#caec67'], [1.0, '#ffff66']],
  navia: [[0.0, '#031327'], [0.1, '#063058'], [0.2, '#105185'], [0.3, '#236c91'], [0.4, '#327c89'], [0.5, '#418a80'], [0.6, '#549b75'], [0.7, '#71b469'], [0.8, '#a7d278'], [0.9, '#dde7ae'], [1.0, '#fcf4d9']],
  lapaz: [[0.0, '#1a0c64'], [0.1, '#222a79'], [0.2, '#28468b'], [0.3, '#315e99'], [0.4, '#4277a2'], [0.5, '#5c8ca3'], [0.6, '#7c9b9e'], [0.7, '#a1a696'], [0.8, '#cab79d'], [0.9, '#f2d7c6'], [1.0, '#fef2f3']],
  devon: [[0.0, '#2c1a4c'], [0.1, '#293164'], [0.2, '#274a7e'], [0.3, '#2f62a0'], [0.4, '#4c77c4'], [0.5, '#7e8fdd'], [0.6, '#a8a5ec'], [0.7, '#c1bbf2'], [0.8, '#d5d1f6'], [0.9, '#eae8fb'], [1.0, '#ffffff']],
  tokyo: [[0.0, '#1c0e34'], [0.1, '#461e42'], [0.2, '#653a4d'], [0.3, '#6e5151'], [0.4, '#716152'], [0.5, '#747053'], [0.6, '#788555'], [0.7, '#7fa45d'], [0.8, '#95cb78'], [0.9, '#c7f0b2'], [1.0, '#effcdd']],
  bamako: [[0.0, '#003b47'], [0.1, '#0c4240'], [0.2, '#1b4c37'], [0.3, '#2e582b'], [0.4, '#47681c'], [0.5, '#637a0a'], [0.6, '#818800'], [0.7, '#a4940e'], [0.8, '#c6ae39'], [0.9, '#e5cb75'], [1.0, '#ffe5ad']],
  acton: [[0.0, '#260d40'], [0.1, '#3b2b5b'], [0.2, '#4f4775'], [0.3, '#665e8a'], [0.4, '#85648e'], [0.5, '#a86690'], [0.6, '#ca7199'], [0.7, '#d892b4'], [0.8, '#e2b2cf'], [0.9, '#e9d1e7'], [1.0, '#f0eafa']],
  oslo: [[0.0, '#010101'], [0.1, '#0d1925'], [0.2, '#122d48'], [0.3, '#1a446d'], [0.4, '#2c5d96'], [0.5, '#507bbc'], [0.6, '#7494c9'], [0.7, '#93a7c9'], [0.8, '#b2bccc'], [0.9, '#d8dade'], [1.0, '#ffffff']],
  viridis: [[0.0, '#440154'], [0.1, '#482475'], [0.2, '#414487'], [0.3, '#355f8d'], [0.4, '#2a788e'], [0.5, '#21918c'], [0.6, '#22a884'], [0.7, '#44bf70'], [0.8, '#7ad151'], [0.9, '#bddf26'], [1.0, '#fde725']],
  cividis: [[0.0, '#00224e'], [0.1, '#083370'], [0.2, '#35456c'], [0.3, '#4f576c'], [0.4, '#666970'], [0.5, '#7d7c78'], [0.6, '#948e77'], [0.7, '#aea371'], [0.8, '#c8b866'], [0.9, '#e5cf52'], [1.0, '#fee838']],
  inferno: [[0.0, '#000004'], [0.1, '#160b39'], [0.2, '#420a68'], [0.3, '#6a176e'], [0.4, '#932667'], [0.5, '#bc3754'], [0.6, '#dd513a'], [0.7, '#f37819'], [0.8, '#fca50a'], [0.9, '#f6d746'], [1.0, '#fcffa4']],
  ice:    [[0, '#020611'], [.3, '#0a2a4a'], [.6, '#1d77a8'], [.82, '#6fd0f0'], [1, '#e8fbff']],
};
const RAMP_ROW = {}; Object.keys(RAMPS).forEach((k, i) => RAMP_ROW[k] = i);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function rampPixels(stops, n = 256) {
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    let j = 0; while (j < stops.length - 2 && x > stops[j + 1][0]) j++;
    const [x0, c0] = stops[j], [x1, c1] = stops[j + 1];
    const t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    const a = hex(c0), b = hex(c1);
    for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(a[k] + (b[k] - a[k]) * t);
    out[i * 4 + 3] = 255;
  }
  return out;
}
const css = (name, a = 0, b = 1) => 'linear-gradient(90deg,' + RAMPS[name].map(([x, c]) => `${c} ${((x - a) / (b - a) * 100).toFixed(1)}%`).join(',') + ')';

const METAL_PAL = [{ name: 'inferno', ramp: 'inferno', div: 0 }, { name: 'batlow', ramp: 'batlow', div: 0 }, { name: 'batlowK', ramp: 'batlowK', div: 0 }, { name: 'hawaii', ramp: 'hawaii', div: 0 }, { name: 'imola', ramp: 'imola', div: 0 }, { name: 'navia', ramp: 'navia', div: 0 }, { name: 'tokyo', ramp: 'tokyo', div: 0 }, { name: 'bamako', ramp: 'bamako', div: 0 }, { name: 'lapaz', ramp: 'lapaz', div: 0 }, { name: 'devon', ramp: 'devon', div: 0 }, { name: 'oslo', ramp: 'oslo', div: 0 }, { name: 'acton', ramp: 'acton', div: 0 }, { name: 'lajolla', ramp: 'lajolla', div: 0 }, { name: 'viridis', ramp: 'viridis', div: 0 }, { name: 'cividis', ramp: 'cividis', div: 0 }, { name: 'magma', ramp: 'magma', div: 0 },
                   { name: 'berlin (diverging)', ramp: 'berlin', div: 1 }];
const RBANDS = [{ name: 'All three bands' }, { name: 'UV only (1–13.6 eV)', ramp: 'abyss', lab: 'UV' },
                { name: 'H-ionising only (13.6–24.6 eV)', ramp: 'plasma', lab: 'H-ionising' }, { name: 'He⁺-ionising only (>54.4 eV)', ramp: 'flare', lab: 'He<sup>+</sup>-ionising' }];
const VMAX = 200;      // outflow colour saturates at +-VMAX km/s
const LOOKS = [
  { name: 'Cosmic', title: 'Cosmic web', tag: 'gas density · hot gas glowing', q: 0, lay: 'The cosmic web: threads of gas pulled together by gravity. Galaxies light up where threads meet, and gas heated above 100,000 degrees glows orange.', cap: 'Gas density, hot gas (T > 10<sup>5</sup> K) glowing',
    legend: () => [[css('abyss'), 'diffuse', 'dense'], [css('flare'), 'warm', 'hot']] },
  { name: 'Temperature', title: 'Temperature', tag: 'how hot the gas is', q: 0, lay: 'How hot the gas is. Gas falling into galaxies is cool (dark blue); supernovae and shock waves heat it to a million degrees (cream).', cap: 'Mass-weighted temperature, brightness from density',
    legend: () => [[css('lipari'), '8×10<sup>3</sup> K', '10<sup>6</sup> K']] },
  { name: 'Neutral H', title: 'Neutral hydrogen', tag: 'atoms not yet split apart by starlight', q: 0, lay: 'Hydrogen atoms that are still whole. Light from the first galaxies splits them apart, so this glow shrinks as the Universe gets older.', cap: 'Neutral hydrogen column, over the faint gas web',
    legend: () => [[css('aurora'), 'low N<sub>HI</sub>', 'high N<sub>HI</sub>']] },
  { name: 'Metals', title: 'Heavy elements', tag: 'gas enriched by stars and supernovae', q: 2, lay: 'Elements heavier than helium (carbon, oxygen, iron) are made in stars and scattered by supernovae. Bright colours mark gas that has already been enriched.', cap: 'Mass-weighted gas metallicity, brightness from density',
    legend: () => { const p = METAL_PAL[S.mpal]; return [[css(p.ramp), p.div ? '10<sup>−4</sup> Z<sub>⊙</sub>' : '10<sup>−3.5</sup> Z<sub>⊙</sub>',
      p.div ? '10<sup>−2</sup>' : '', 'Z<sub>⊙</sub>']]; } },
  { name: 'Outflows', title: 'Galactic winds', tag: 'gas flowing out (warm) and in (cool)', q: 3, lay: 'Gas being blown out of the big galaxies (red and yellow), mostly by supernovae, and gas falling in along the cosmic web (blue).', cap: `Gas moving faster than 60 km/s relative to the 300 most massive haloes (full colour by ${VMAX} km/s); inflow and outflow drawn separately`,
    legend: () => [[css('flare'), 'outflowing gas', 'more'], [css('ice'), 'inflowing gas', 'more']] },
  { name: 'Density', title: 'Gas density', tag: 'how much gas lies along each line of sight', q: 0, lay: 'Simply how much gas lies along each line of sight.', cap: 'Projected gas density',
    legend: () => [[css('slate'), 'low', 'high']] },
  { name: 'Radiation', title: 'Starlight', tag: 'ultraviolet and ionising light from young stars', q: 0, lay: 'Light from young stars. Ultraviolet (blue) fills space; the more energetic light that strips electrons from hydrogen (magenta) and helium (gold) stays closer to galaxies.', cap: 'Starlight from the radiative transfer, by photon energy',
    legend: () => S.rband === 0
      ? [[css('abyss'), 'UV 1–13.6 eV', ''], [css('plasma'), 'H-ionising 13.6–24.6 eV', ''], [css('flare'), 'He<sup>+</sup>-ionising >54.4 eV', '']]
      : [[css(RBANDS[S.rband].ramp), 'faint', RBANDS[S.rband].lab, 'bright']] },
];

// ------------------------------------------------------------------ small math
const M4 = {
  persp(fovy, asp, n, f) {
    const t = 1 / Math.tan(fovy / 2), r = new Float32Array(16);
    r[0] = t / asp; r[5] = t; r[10] = (f + n) / (n - f); r[11] = -1; r[14] = 2 * f * n / (n - f); return r;
  },
  look(e, c, u) {
    let z = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let l = Math.hypot(...z); z = z.map(v => v / l);
    let x = [u[1] * z[2] - u[2] * z[1], u[2] * z[0] - u[0] * z[2], u[0] * z[1] - u[1] * z[0]]; l = Math.hypot(...x); x = x.map(v => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]);
  },
  mulv(m, v) { const r = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) r[i] += m[k * 4 + i] * v[k]; return r; },
};
const wrap = d => d - Math.round(d);
const outsideClip = (d, c) => (c >= 0.5 ? Math.max(...d.map(Math.abs)) : Math.hypot(...d)) > c;

// ------------------------------------------------------------------ GL setup
const cv = $('gl'), ov = $('ov'), oc = ov.getContext('2d');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
if (!gl) fail('This viewer needs WebGL2.');
if (!gl.getExtension('EXT_color_buffer_float')) fail('This viewer needs float render targets (EXT_color_buffer_float).');
const F32BLEND = !!gl.getExtension('EXT_float_blend');
const MAXPS = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];

function fail(msg) { $('lmsg').textContent = msg; $('lbar').style.background = '#e8455c'; throw new Error(msg); }

function prog(vs, fs) {
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) + '\n' + s); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

const H = `#version 300 es
precision highp float;
uniform mat4 u_view, u_proj;
uniform vec3 u_target;
uniform float u_clip;
// positions are stored on a 1/65536 grid (= the finest AMR cell, where stars are born):
// place each point uniformly inside its grid cell to avoid lattice patterns
vec3 hash3(uint n) { n = (n << 13U) ^ n; n = n * (n * n * 15731U + 789221U) + 1376312589U;
  uvec3 k = n * uvec3(n, n * 16807U, n * 48271U); return vec3(k & uvec3(0x7fffffffU)) / float(0x7fffffff); }
vec3 rel(vec3 a) { vec3 p = (floor(a * 65535.0 + 0.5) + hash3(uint(gl_VertexID))) / 65536.0; return fract(p - u_target + 0.5) - 0.5; }
// focus region: a sphere when zoomed in, the whole (cubic) box otherwise
float rnorm(vec3 d) { return u_clip >= 0.5 ? max(max(abs(d.x), abs(d.y)), abs(d.z)) / u_clip : length(d) / u_clip; }
bool outside(vec3 d) { return rnorm(d) > 1.0; }

// star colour from age: blackbody of an age-dependent colour temperature, white point 5800 K
uniform float u_scol;
vec3 bb(float T) { float t = T / 100.0;
  float r = t <= 66.0 ? 1.0 : clamp(1.292936 * pow(t - 60.0, -0.1332048), 0.0, 1.0);
  float g = t <= 66.0 ? clamp(0.3900816 * log(t) - 0.6318414, 0.0, 1.0) : clamp(1.1298909 * pow(t - 60.0, -0.0755148), 0.0, 1.0);
  float b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : clamp(0.5432068 * log(t - 10.0) - 1.1962541, 0.0, 1.0));
  return vec3(r, g, b); }
vec3 starColor(vec4 c) {
  if (u_scol < 0.5) return c.rgb;                       // NIRCam band-ratio colours (v1)
  float x = mod(floor(c.w * 255.0 + 0.5), 128.0) / 127.0 * 4.5 - 1.0;   // log10 age [Myr]
  float T = x < 1.0 ? mix(30000.0, 14000.0, clamp(x, 0.0, 1.0)) : (x < 2.0 ? mix(14000.0, 8500.0, x - 1.0)
          : (x < 2.5 ? mix(8500.0, 6300.0, (x - 2.0) / 0.5) : mix(6300.0, 4800.0, clamp((x - 2.5) / 0.6, 0.0, 1.0))));
  vec3 k = pow(bb(T) / bb(5800.0), vec3(1.25));
  return k / max(k.r, max(k.g, k.b));
}
`;

const GAS_VS = H + `
layout(location=0) in vec3 a_pos;
layout(location=1) in vec2 a_wh;
layout(location=2) in vec4 a_q;
layout(location=3) in float a_hc;
layout(location=4) in vec4 a_r;
uniform vec4 u_rlo, u_rhi;
uniform int u_rad;
uniform vec2 u_lw, u_lh, u_lhc;
uniform float u_wscale, u_pxscale, u_maxps, u_kern, u_lod, u_hfac, u_sharp, u_zref;
uniform int u_q;
uniform vec2 u_gvr;
uniform float u_gvmax, u_vthr;
out vec4 v_c;
out float v_a;
void main() {
  vec3 d = rel(a_pos);
  vec4 vp = u_view * vec4(d, 1.0);
  float z = -vp.z;
  // smoothing: kNN length in sparse gas, blended towards the (sharper) cell-based length in dense gas
  float lk = mix(u_lh.x, u_lh.y, a_wh.y), lc = mix(u_lhc.x, u_lhc.y, a_hc);
  float a = u_sharp * (1.0 - smoothstep(-3.3, -2.3, lk));
  float h = pow(10.0, mix(lk, min(lc, lk), a)) * u_hfac;
  v_a = a;
  if (outside(d) || z < 0.3 * h) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  float w = pow(10.0, mix(u_lw.x, u_lw.y, a_wh.x)) * u_lod;
  // flux splat: distant gas covers fewer pixels and contributes less light, which keeps a depth cue
  // (surface-density rendering was tried and filled zoomed views with haze from the whole sight line)
  float ps = clamp(2.0 * u_kern * h * u_pxscale / z, 2.0, u_maxps);
  float amp = w * u_wscale / (0.1735 * ps * ps);
  amp *= smoothstep(0.3 * h, 1.5 * h, z);
  // soften the edge of the focus region
  amp *= 1.0 - smoothstep(0.8, 1.0, rnorm(d));
  float q = u_q == 0 ? a_q.x : (u_q == 1 ? a_q.y : (u_q == 2 ? a_q.z : a_q.w));
  float hot = smoothstep(0.615, 0.769, a_q.x);          // log T 5 -> 6
  if (u_rad == 1) {     // photons per H x mass = photon column; relative to each group's maximum
    vec4 n = pow(vec4(10.0), (u_rhi - u_rlo) * (a_r - 1.0));
    v_c = amp * vec4(1.0, n.x, n.y, n.w);
  } else if (u_q == 3) {  // outflows: outflowing (g) and inflowing (b) mass kept apart, so they never cancel
    float v = u_gvr.x + (u_gvr.y - u_gvr.x) * a_q.w;
    float fo = smoothstep(u_vthr, u_gvmax, v), fi = smoothstep(u_vthr, u_gvmax, -v);   // u_vthr: above the ~30 km/s Hubble flow at 2 R_vir
    v_c = amp * vec4(1.0, fo, fi, hot);
  } else v_c = amp * vec4(1.0, q, a_q.y, hot);
  gl_Position = u_proj * vp; gl_PointSize = ps;
}`;
const GAS_FS = `#version 300 es
precision highp float;
in vec4 v_c; in float v_a; out vec4 o;
uniform float u_cell, u_bhw;   // u_cell: weight of the cell-shaped (square) kernel for dense gas; u_bhw: its half-width
void main() {
  vec2 r = gl_PointCoord * 2.0 - 1.0; float r2 = dot(r, r);
  float g = r2 > 1.0 ? 0.0 : exp(-4.5 * r2);
  float w = u_cell * v_a;
  if (w > 0.0) {
    vec2 e = 1.0 - smoothstep(0.8 * u_bhw, u_bhw, abs(r));
    float bx = e.x * e.y * 0.1735 / (0.81 * u_bhw * u_bhw);     // same total light as the Gaussian
    g = mix(g, bx, w);
  }
  if (g <= 0.0) discard;
  o = v_c * g;
}`;

// resolved stars: the brightest young star particles as crisp, twinkling points
const STAR_VS = H + `
layout(location=0) in vec3 a_pos;
layout(location=1) in vec4 a_c;
layout(location=2) in float a_l;
uniform vec2 u_ll;
uniform float u_bref, u_sexp, u_dpr, u_sfall;
out vec3 v_c; out float v_sp;
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main() {
  vec3 d = rel(a_pos);
  vec4 vp = u_view * vec4(d, 1.0);
  if (a_c.w * 255.0 < 127.5 || outside(d) || vp.z > -1e-6) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  float b = pow(10.0, u_ll.x + (u_ll.y - u_ll.x) * a_l - u_bref) * u_sexp;   // median resolved star = u_sexp
  b *= 1.0 - smoothstep(0.8, 1.0, rnorm(d));
  // flux conservation beyond galaxy close-up distances: a receding galaxy keeps its surface
  // brightness instead of piling thousands of fixed-brightness sprites into a saturated blob
  b *= min(1.0, pow(0.03 / max(-vp.z, 1e-6), u_sfall));
  float ps = clamp(2.0 + 2.6 * log(1.0 + 3.0 * b), 2.0, 20.0) * u_dpr;
  v_c = starColor(a_c) * b * (2.0 / ps); v_sp = smoothstep(0.6, 3.0, b);
  gl_Position = u_proj * vp; gl_PointSize = ps;
}`;
const STAR_FS = `#version 300 es
precision highp float;
in vec3 v_c; in float v_sp; out vec4 o;
void main() {
  vec2 r = gl_PointCoord * 2.0 - 1.0; float r2 = dot(r, r);
  float core = exp(-r2 * 14.0) * 2.0 + exp(-sqrt(r2) * 7.0) * 0.3;
  float sp = (exp(-abs(r.x) * 40.0) * exp(-r.y * r.y * 5.0) + exp(-abs(r.y) * 40.0) * exp(-r.x * r.x * 5.0)) * v_sp * 0.8;
  o = vec4(min(v_c * (core + sp) * (1.0 - smoothstep(0.85, 1.0, sqrt(r2))), vec3(64.0)), 1.0);
}`;
// diffuse starlight: the weighted random subsample, splatted flux-conserving like the gas
const DIF_VS = H + `
layout(location=0) in vec3 a_pos;
layout(location=1) in vec4 a_c;
layout(location=2) in float a_l;
layout(location=3) in float a_h;
uniform vec2 u_ll, u_lhs;
uniform float u_bref, u_kern, u_pxscale, u_maxps, u_wscale, u_zref;
out vec4 v_c;
out float v_a;   // shares GAS_FS: always the round kernel
void main() {
  vec3 d = rel(a_pos);
  vec4 vp = u_view * vec4(d, 1.0);
  float z = -vp.z;
  float hs = pow(10.0, mix(u_lhs.x, u_lhs.y, a_h)) * u_kern;
  if (a_c.w * 255.0 > 127.5 || outside(d) || z < hs) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  float L = pow(10.0, u_ll.x + (u_ll.y - u_ll.x) * a_l - u_bref);
  float ps = clamp(2.0 * hs * u_pxscale / z, 2.5, u_maxps);
  float amp = L * u_wscale / (0.1735 * ps * ps);
  amp *= 1.0 - smoothstep(0.8, 1.0, rnorm(d));
  v_c = amp * vec4(starColor(a_c), 1.0); v_a = 0.0;
  gl_Position = u_proj * vp; gl_PointSize = ps;
}`;

// supernovae: each SN-eligible particle explodes as a Poisson process at its SPICE rate
// (or all at once at the burst age); flash length/brightness are visual, rates and sites physical
const SN_VS = H + `
layout(location=0) in vec3 a_pos;
layout(location=1) in vec2 a_ra;
uniform vec2 u_lr;
uniform float u_t, u_bin, u_tau, u_dpr, u_burst, u_bage, u_amax, u_fade;
out float v_b;
uint hu(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float hf(uint x) { return float(hu(x) & 0xffffffU) / 16777216.0; }
void main() {
  vec3 d = rel(a_pos);
  vec4 vp = u_view * vec4(d, 1.0);
  uint id = uint(gl_VertexID);
  float rate = pow(10.0, mix(u_lr.x, u_lr.y, a_ra.x)), b = 0.0;
  if (u_burst > 0.5) {
    float te = u_bage - a_ra.y * u_amax;                     // time until this particle reaches the burst age
    float dt = u_t - te; if (dt >= 0.0) b = exp(-dt / u_tau) * clamp(rate / 16.0, 0.3, 3.0);
  } else {
    float ph = hf(id * 7919U) * u_bin;
    float k = floor((u_t + ph) / u_bin);
    for (int j = 0; j < 3; j++) {
      uint kk = uint(int(k) - j) * 2654435761U + id * 40503U;
      if (hf(kk) < rate * u_bin) {
        float te = (k - float(j) + hf(kk ^ 0x9e3779b9U)) * u_bin - ph, dt = u_t - te;
        if (dt >= 0.0) b += exp(-dt / u_tau);
      }
    }
  }
  b *= u_fade;
  if (b < 0.02 || outside(d) || vp.z > -1e-6) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  v_b = b; gl_Position = u_proj * vp; gl_PointSize = (4.0 + 14.0 * sqrt(b)) * u_dpr;
}`;
const SN_FS = `#version 300 es
precision highp float;
in float v_b; out vec4 o;
void main() {
  vec2 r = gl_PointCoord * 2.0 - 1.0; float r2 = dot(r, r);
  float core = exp(-r2 * 18.0) * 6.0 + exp(-sqrt(r2) * 5.0) * 0.6;
  float sp = exp(-abs(r.x) * 45.0) * exp(-r.y * r.y * 3.0) + exp(-abs(r.y) * 45.0) * exp(-r.x * r.x * 3.0);
  o = vec4(vec3(0.75, 0.85, 1.0) * v_b * (core + 0.7 * sp) * (1.0 - smoothstep(0.85, 1.0, sqrt(r2))), 1.0);
}`;

const FS_VS = `#version 300 es
out vec2 v_uv;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); v_uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const BLUR_FS = `#version 300 es
precision highp float;
in vec2 v_uv; out vec4 o;
uniform sampler2D u_t; uniform vec2 u_dir;
void main() {
  const float w[5] = float[](0.227, 0.194, 0.121, 0.054, 0.016);
  vec3 c = texture(u_t, v_uv).rgb * w[0];
  for (int i = 1; i < 5; i++) { c += (texture(u_t, v_uv + u_dir * float(i)).rgb + texture(u_t, v_uv - u_dir * float(i)).rgb) * w[i]; }
  o = vec4(c, 1.0);
}`;

const DOWN_FS = `#version 300 es
precision highp float;
in vec2 v_uv; out vec4 o; uniform sampler2D u_t;
void main() { o = texture(u_t, v_uv); }`;
// area-average downsample (exact box filter over the source texels) for stable auto-exposure
const AVG_FS = `#version 300 es
precision highp float;
out vec4 o; uniform sampler2D u_t; uniform ivec2 u_n;
void main() {
  ivec2 sz = textureSize(u_t, 0), p = ivec2(gl_FragCoord.xy);
  ivec2 a = p * sz / u_n, b = max((p + 1) * sz / u_n, a + 1);
  vec4 acc = vec4(0.0); int k = 0;
  for (int y = a.y; y < b.y; y++) for (int x = a.x; x < b.x; x++) { acc += texelFetch(u_t, ivec2(x, y), 0); k++; }
  o = acc / float(max(k, 1));
}`;

const COMP_FS = `#version 300 es
precision highp float;
in vec2 v_uv; out vec4 o;
uniform sampler2D u_gas, u_star, u_bloom, u_ramp, u_dif;
uniform int u_look;
uniform vec3 u_wl;            // white levels: mass, hot mass, HI mass
uniform float u_dyn, u_gasOn, u_starOn, u_bloomk, u_nr, u_wls, u_vmax, u_mrow, u_mdiv, u_sh, u_fog, u_ofl, u_ogam;
uniform vec3 u_wlr;
uniform int u_rband;
uniform float u_zenc;
uniform vec2 u_vr;
uniform vec2 u_res;
vec3 R(float row, float x) { return texture(u_ramp, vec2(clamp(x, 0.0, 1.0) * 255.0 / 256.0 + 0.5 / 256.0, (row + 0.5) / u_nr)).rgb; }
// log tone curve with a soft shoulder: above 1 - u_sh, highlights roll off towards white
// instead of clipping, so dense gas keeps its structure and stars stay visible on top of it
float lev(float v, float wl, float dyn) {
  float x = log(max(v, 1e-30) / wl) / log(10.0) / dyn + 1.0, k = 1.0 - u_sh;
  if (u_sh > 0.0 && x > k) x = k + u_sh * (1.0 - exp(-(x - k) / u_sh));
  return clamp(x, 0.0, 1.0);
}
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
vec3 scr(vec3 a, vec3 b) { return 1.0 - (1.0 - a) * (1.0 - b); }
void main() {
  vec4 g = texture(u_gas, v_uv);
  float b = lev(g.r, u_wl.x, u_dyn);
  float m = g.g / max(g.r, 1e-30);
  vec3 col;
  if (u_look == 0) {                      // cosmic
    float h = pow(lev(g.a, max(u_wl.y, 1e-3 * u_wl.x), 3.0), 1.8);
    // diffuse web pushed darker (less blue fog), hot gas (T > 1e5 K) glowing on top
    vec3 fog = R(${RAMP_ROW.abyss}.0, pow(b, 1.4)) * pow(b, u_fog);   // u_fog: how fast the diffuse web fades to black
    col = scr(fog * (1.0 - 0.3 * h), R(${RAMP_ROW.flare}.0, 0.2 + 0.75 * h) * 0.7 * h);
  } else if (u_look == 1) {               // temperature (lipari, 2D)
    float T = 1.0 + 6.5 * m;
    float t = clamp((T - 3.9031) / 2.0969, 0.0, 1.0);   // 8e3 K -> 1e6 K
    float lt = clamp(0.18 + 0.82 * b * (0.6 + 0.4 * t), 0.0, 1.0);
    vec3 cc = R(${RAMP_ROW.lipari}.0, 0.35 * lt + 0.05), ch = R(${RAMP_ROW.lipari}.0, 0.45 + 0.55 * lt);
    col = mix(cc, ch, ss(0.15, 0.6, t)) * pow(b, 0.6);
  } else if (u_look == 2) {               // neutral hydrogen
    float bh = lev(g.b, u_wl.z, u_dyn), gg = lev(g.r, u_wl.x, 3.0);
    col = scr(R(${RAMP_ROW.abyss}.0, 0.55 * gg) * 0.5, R(${RAMP_ROW.aurora}.0, bh) * pow(bh, 0.3));
  } else if (u_look == 3) {               // metals: log Z/Zsun = -5 + 5 m
    float Z = -5.0 + 5.0 * m - u_zenc;   // log Z / Zsun (Zsun = 0.02)
    // 2D map: hue from metallicity (batlow), lightness from density
    if (u_mdiv > 0.5) {      // diverging about 10^-2 Zsun: pristine blue / enriched red; light from density
      float z = clamp((Z + 4.0) / 4.0, 0.0, 1.0);
      vec3 c = R(u_mrow, z), hue = c / max(max(c.r, c.g), max(c.b, 1e-6));
      col = mix(vec3(0.5), hue, clamp(abs(z - 0.5) * 2.4, 0.0, 1.0)) * (0.03 + 0.97 * pow(b, 1.05));
    } else {
      float z = clamp((Z + 3.5) / 3.5, 0.0, 1.0);
      col = R(u_mrow, z) * (0.03 + 0.97 * pow(b, 1.05));
    }
  } else if (u_look == 4) {               // outflows: mass-weighted radial velocity, saturating at u_vmax
    // outflowing and inflowing gas columns, each against its own white level, over a dim web
    float bo = lev(g.g, u_wl.y, u_dyn), bi = lev(g.b, u_wl.z, u_dyn);
    vec3 c = R(${RAMP_ROW.slate}.0, 0.6 * b) * 0.35;
    c = scr(c, R(${RAMP_ROW.ice}.0, 0.3 + 0.7 * bi) * pow(bi, u_ogam) * u_ofl);
    col = scr(c, R(${RAMP_ROW.flare}.0, 0.3 + 0.7 * bo) * pow(bo, u_ogam) * u_ofl);
  } else if (u_look == 6) {               // radiation, each band against its own white level
    float gg = lev(g.r, u_wl.x, 3.0), bf = lev(g.g, u_wlr.x, u_dyn), bh = lev(g.b, u_wlr.y, u_dyn), be = lev(g.a, u_wlr.z, u_dyn);
    vec3 web = R(${RAMP_ROW.abyss}.0, 0.5 * gg) * 0.25;
    if (u_rband == 0) {     // all bands: UV blue, H-ionising magenta, He+-ionising gold, screen-blended
      vec3 c = R(${RAMP_ROW.abyss}.0, 0.5 * gg) * 0.3;
      c = scr(c, R(${RAMP_ROW.abyss}.0, 0.85 * pow(bf, 1.3)) * 0.7);
      c = scr(c, R(${RAMP_ROW.plasma}.0, 0.9 * pow(bh, 1.2)) * pow(bh, 0.6));
      col = scr(c, R(${RAMP_ROW.flare}.0, 0.85 * be) * be * 0.85);
    } else {
      float x = u_rband == 1 ? bf : (u_rband == 2 ? bh : be);
      float row = u_rband == 1 ? ${RAMP_ROW.abyss}.0 : (u_rband == 2 ? ${RAMP_ROW.plasma}.0 : ${RAMP_ROW.flare}.0);
      col = scr(web, R(row, x) * pow(x, 0.7));
    }
  } else {
    col = R(${RAMP_ROW.slate}.0, pow(b, 1.1));
  }
  col *= u_gasOn;
  // diffuse starlight: mean colour, log brightness against its own white level
  vec4 df = texture(u_dif, v_uv);
  float bd = lev(df.a, u_wls, 3.2);
  vec3 dc = df.rgb / max(df.a, 1e-30);
  dc /= max(max(dc.r, dc.g), max(dc.b, 1e-6));
  dc = mix(vec3(dot(dc, vec3(0.3, 0.5, 0.2))), dc, 0.75);
  vec3 dif = mix(dc, vec3(1.0), 0.35 * smoothstep(0.75, 1.0, bd)) * pow(bd, 1.5) * u_starOn;   // cores keep their colour
  vec3 s = texture(u_star, v_uv).rgb + u_bloomk * texture(u_bloom, v_uv).rgb;
  s = (1.0 - exp(-0.7 * s)) * u_starOn;      // softer roll-off: dense star clusters keep colour instead of clipping to white
  col = scr(scr(col, dif), s);
  vec2 q = v_uv - 0.5; q.x *= u_res.x / u_res.y;
  col *= 1.0 - 0.35 * smoothstep(0.35, 1.0, length(q));
  o = vec4(col, 1.0);
}`;

const P = {
  gas: prog(GAS_VS, GAS_FS), star: prog(STAR_VS, STAR_FS), dif: prog(DIF_VS, GAS_FS), sn: prog(SN_VS, SN_FS),
  blur: prog(FS_VS, BLUR_FS), down: prog(FS_VS, DOWN_FS), avg: prog(FS_VS, AVG_FS), comp: prog(FS_VS, COMP_FS),
};

function tex(w, h, ifmt, fmt, type, filt, data = null) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function fbo(t) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }

// ramp texture
const NR = Object.keys(RAMPS).length;
const rampData = new Uint8Array(256 * 4 * NR);
Object.values(RAMPS).forEach((s, i) => rampData.set(rampPixels(s), i * 1024));
const rampTex = tex(256, NR, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, rampData);

let T = {};          // render targets
const EXP_N = 192;   // auto-exposure readback size (area-averaged)
function makeTargets(w, h) {
  for (const k in T) { if (T[k].t) gl.deleteTexture(T[k].t); if (T[k].f) gl.deleteFramebuffer(T[k].f); }
  const gfmt = F32BLEND ? gl.RGBA32F : gl.RGBA16F;
  const mk = (w, h, ifmt, filt) => { const t = tex(w, h, ifmt, gl.RGBA, gl.FLOAT, filt); return { t, f: fbo(t), w, h }; };
  T = {
    gas: mk(w, h, gfmt, gl.NEAREST),
    dif: mk(w, h, gfmt, gl.NEAREST),
    star: mk(w, h, gl.RGBA16F, gl.LINEAR),
    b1: mk(Math.max(1, w >> 2), Math.max(1, h >> 2), gl.RGBA16F, gl.LINEAR),
    b2: mk(Math.max(1, w >> 2), Math.max(1, h >> 2), gl.RGBA16F, gl.LINEAR),
    ex: mk(EXP_N, EXP_N, gl.RGBA32F, gl.NEAREST),
  };
}

// ------------------------------------------------------------------ state
const S = {
  look: 0, gas: true, stars: true, halos: true, labels: true, rot: true,
  target: [0.5, 0.5, 0.5], yaw: 0.6, pitch: 0.35, dist: 1.5,
  expo: -0.15, dyn: 2.6, kern: 0.9, sharp: 0.6, sh: 0.3, sfall: 1.0, rotsp: 1, sexp: -0.3, fog: 1.5, cell: 0, ofl: 1.0, ogam: 1.2, opct: 0.999, vthr: 60, scol: 1, mpal: 0, rband: 0, zfix: true, snsp: 2.5, sne: true, tsn: 0, clip: 0,
  sel: -1, gasDirty: true, moving: 0, fly: null,
  wl: [1, 1e-3, 1e-2, 1, 1, 1, 1], wlT: [1, 1e-3, 1e-2, 1, 1, 1, 1],
};
const ZSUN = 0.02;      // RAMSES/SPICE papers convention (gas data are encoded with 0.0134)
const ZENC = Math.log10(ZSUN / 0.0134);
let BREF = [0, 0];     // median log L of resolved / diffuse star records
const HOME = { target: [0.5, 0.5, 0.5], yaw: 0.6, pitch: 0.35, dist: 1.5 };
const T_PAGE0 = performance.now(), MIN_INTRO = 10000;   // intro screen shown at least this long on first load
let FIRST_LOAD = true;
let LOADF = 0;   // fraction of the data loaded (0..1)
function animBar() {
  const intro = FIRST_LOAD || performance.now() - T_PAGE0 < MIN_INTRO;
  const t = (performance.now() - T_PAGE0) / MIN_INTRO;
  const f = intro ? Math.min(t, Math.max(LOADF, 0.02)) : LOADF;
  $('lbar').style.width = (100 * Math.min(1, f)).toFixed(2) + '%';
  if ($('load').style.display !== 'none') requestAnimationFrame(animBar);
}
const MOVE_BUDGET = 1800000;   // gas samples drawn per frame while the camera moves
let MAN, VAO = {}, NSN = 0, NG = 0, NG0 = 0, NS = 0, W = 1, Hh = 1, DPR = 1, GASBUF = null, REFINE = '';
async function streamTiers(rest, gen) {
  const dir = DATA;
  for (let k = 0; k < rest.length; k++) {
    if (gen !== GEN) return;
    REFINE = `refining ${k + 1}/${rest.length + 1}`;
    try {
      const buf = await fetchPng(dir + rest[k].file, rest[k].bytes, Math.round(rest[k].bytes * 0.85), () => {});
      if (gen !== GEN) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, GASBUF); gl.bufferSubData(gl.ARRAY_BUFFER, NG * MAN.gas.stride, new Uint8Array(buf));
      NG += buf.byteLength / MAN.gas.stride; S.gasDirty = true;
    } catch (e) { console.warn('tier', k + 1, e); break; }
  }
  REFINE = '';
}

// ------------------------------------------------------------------ loading
async function fetchBin(url, expect, onp) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ': ' + r.status);
  const total = +r.headers.get('content-length') || expect;
  if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); onp(1); return b; }
  const rd = r.body.getReader(); let buf = new Uint8Array(total), n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break;
    if (n + value.length > buf.length) { const nb = new Uint8Array(Math.max(buf.length * 2, n + value.length)); nb.set(buf); buf = nb; }
    buf.set(value, n); n += value.length; onp(Math.min(1, n / total)); }
  return buf.buffer.slice(0, n);
}
// records are stored losslessly in RGB PNG pixels (web/pack_png.py): 256-byte test ramp, then data
// radiation layer: photon-weighted samples, same record layout as gas; loaded on first use
async function loadRad(gen) {
  if (!MAN || !MAN.rad || !MAN.rad.png || RADSTATE) return;
  RADSTATE = 'loading'; const dir = DATA;
  try {
    const got = await Promise.all(MAN.rad.png.map(c => fetchPng(dir + c.file, c.bytes, Math.round(c.bytes * 0.85), () => {})));
    if (gen !== GEN) return;
    const o = new Uint8Array(got.reduce((a, b) => a + b.byteLength, 0)); got.reduce((k, b) => { o.set(new Uint8Array(b), k); return k + b.byteLength; }, 0);
    const GS = MAN.rad.stride;
    VAO.rad = gl.createVertexArray(); gl.bindVertexArray(VAO.rad);
    const b = gl.createBuffer(); BUFS.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, o, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, GS, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, GS, 6);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, GS, 10);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.UNSIGNED_SHORT, true, GS, 14);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, GS, 16);
    gl.bindVertexArray(null);
    NRAD = o.byteLength / GS; RADSTATE = 'ok'; S.gasDirty = true; S.first = true;
  } catch (e) { console.warn('radiation layer', e); RADSTATE = 'failed'; }
}
// exposure scale across snapshots: white levels x (reference / this snapshot) per channel,
// reference = smooth-sn at the lowest redshift, so earlier times and other models keep
// their true relative brightness. Channels: mass, hot, HI, stars, UV, H-ion, He+-ion.
function normVec(n) { return n ? [n.mass, n.hot, n.hi, n.stars, ...(n.rad || [0, 0, 0])] : null; }
function zFactors() {
  const ref = INDEX && INDEX.smooth ? normVec(INDEX.smooth[INDEX.smooth.length - 1].norm) : null, cur = normVec(MAN.norm);
  if (!ref || !cur) return [1, 1, 1, 1, 1, 1, 1];
  return ref.map((r, k) => r > 0 ? Math.min(1e6, r / Math.max(cur[k], 1e-6 * r)) : 1);
}
async function fetchPng(url, nbytes, expect, onp) {
  const raw = await fetchBin(url, expect, onp);
  const bmp = await createImageBitmap(new Blob([raw], { type: 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(bmp.width, bmp.height) : Object.assign(document.createElement('canvas'), { width: bmp.width, height: bmp.height });
  const x = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' }); x.drawImage(bmp, 0, 0);
  const px = x.getImageData(0, 0, bmp.width, bmp.height).data, out = new Uint8Array(256 + nbytes);
  for (let i = 0, j = 0; j < out.length; i += 4) { out[j++] = px[i]; if (j < out.length) out[j++] = px[i + 1]; if (j < out.length) out[j++] = px[i + 2]; }
  for (let k = 0; k < 256; k++) if (out[k] !== k) throw new Error('image decoding altered the data (' + url + '); try another browser');
  return out.buffer.slice(256);
}

let INDEX = null, CUR = { model: 'smooth', dir: null };
const MODEL_NAME = { smooth: 'smooth-sn', bursty: 'bursty-sn', HNe: 'hyper-sn' };
let GEN = 0, READY = false, BUFS = [], NIRCAM = null, NRAD = 0, RADSTATE = null, ZF = [1, 1, 1, 1, 1, 1, 1];
// pickers from data/index.json: model -> [{snap, z, dir}] (highest z first)
async function initIndex() {
  INDEX = await (await fetch('data/index.json')).json();
  $('model').innerHTML = Object.keys(MODEL_NAME).filter(m => INDEX[m]).map(m => `<option value="${m}">${MODEL_NAME[m]}</option>`).join('');
  $('model').value = INDEX.smooth ? 'smooth' : Object.keys(INDEX)[0];
  fillZ($('model').value);
}
function fillZ(model) {
  const L = INDEX[model], el = $('zsel');
  el.innerHTML = L.map((e, i) => `<option value="${i}">z = ${e.z.toFixed(2)}  (snap ${e.snap})</option>`).join('');
  // keep the redshift closest to the current one
  const zc = MAN ? MAN.z : 5;
  let best = 0; L.forEach((e, i) => { if (Math.abs(e.z - zc) < Math.abs(L[best].z - zc)) best = i; });
  el.value = best; el.disabled = L.length < 2;
}
async function load(model = 'smooth', dir = null) {
  const gen = ++GEN; READY = false;
  DATA = dir || INDEX[model][+$('zsel').value].dir;
  $('load').style.display = 'flex'; LOADF = 0; $('lmsg').textContent = 'loading ' + MODEL_NAME[model]; animBar();
  const man = await (await fetch(DATA + 'manifest.json')).json();
  if (gen !== GEN) return;
  // first stars + gas tier 0 (shown as soon as they arrive), then the other gas tiers stream in
  const tiers = man.gas.png, nst = man.stars.png.length, first = [tiers[0], ...man.stars.png, ...(man.sn ? man.sn.png : [])];
  const parts = first.map(p => ({ url: DATA + p.file, bytes: p.bytes, expect: Math.round(p.bytes * 0.85) }));
  const tot = parts.reduce((a, p) => a + p.expect, 0), prog_ = parts.map(() => 0);
  const upd = () => { const f = parts.reduce((a, p, i) => a + prog_[i] * p.expect, 0) / tot; LOADF = 0.9 * f;
    $('lmsg').textContent = f < 1 ? `loading ${MODEL_NAME[model]} · ${(f * tot / 1e6).toFixed(0)} / ${(tot / 1e6).toFixed(0)} MB` : 'decoding'; };
  const got = await Promise.all(parts.map((p, i) => fetchPng(p.url, p.bytes, p.expect, f => { prog_[i] = f; upd(); })));
  if (gen !== GEN) return;
  const cat = bs => { const o = new Uint8Array(bs.reduce((a, b) => a + b.byteLength, 0)); bs.reduce((k, b) => { o.set(new Uint8Array(b), k); return k + b.byteLength; }, 0); return o.buffer; };
  const gas0 = got[0], star = cat(got.slice(1, 1 + nst)), sn = man.sn ? cat(got.slice(1 + nst)) : null;
  MAN = man;
  const age = cosmicAge(MAN.z), ageTxt = age >= 1 ? `${age.toFixed(1)} billion` : `${Math.round(age * 100) * 10} million`;
  $('sub').textContent = `${MODEL_NAME[model]} · z = ${MAN.z.toFixed(2)} · ${ageTxt} years after the Big Bang`;
  const mly = MAN.box_cMpc_h / (MAN.H0 / 100) * 3.2616;
  $('intro').textContent = `Step inside a simulated piece of the young Universe, ${ageTxt} years after the Big Bang, where the first galaxies are growing inside a web of gas.`;
  $('cube').textContent = `${Math.round(mly)} million light-years across (${MAN.box_cMpc_h} cMpc/h, at today's scale)`;
  document.title = `Inside SPICE · ${MODEL_NAME[model]} · z = ${MAN.z.toFixed(1)}`;
  // median brightness of the two star populations (resolved: flag bit 7)
  const sv = new DataView(star), lr = [[], []], [l0, l1] = MAN.stars.logL;
  for (let i = 0; i < star.byteLength; i += MAN.stars.stride * 7) lr[sv.getUint8(i + 9) >= 128 ? 0 : 1].push(l0 + (l1 - l0) * sv.getUint16(i + 10, true) / 65535);
  BREF = lr.map(a => { a.sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; });
  $('lmsg').textContent = 'uploading to GPU';
  BUFS.forEach(b => gl.deleteBuffer(b)); BUFS = [];
  Object.values(VAO).forEach(v => gl.deleteVertexArray(v)); VAO = {};
  const GS = MAN.gas.stride;
  VAO.gas = gl.createVertexArray(); gl.bindVertexArray(VAO.gas);
  GASBUF = gl.createBuffer(); BUFS.push(GASBUF); gl.bindBuffer(gl.ARRAY_BUFFER, GASBUF); gl.bufferData(gl.ARRAY_BUFFER, MAN.gas.n * GS, gl.STATIC_DRAW);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(gas0));
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, GS, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, GS, 6);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, GS, 10);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.UNSIGNED_SHORT, true, GS, 14);
  if (GS >= 20) { gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, GS, 16); }
  else { gl.disableVertexAttribArray(4); gl.vertexAttrib4f(4, 0, 0, 0, 0); }
  VAO.star = gl.createVertexArray(); gl.bindVertexArray(VAO.star);
  let b = gl.createBuffer(); BUFS.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, star, gl.STATIC_DRAW);
  const SS = MAN.stars.stride;
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, SS, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, SS, 6);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.UNSIGNED_SHORT, true, SS, 10);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.UNSIGNED_SHORT, true, SS, 12);
  NSN = 0;
  if (sn) {
    VAO.sn = gl.createVertexArray(); gl.bindVertexArray(VAO.sn);
    b = gl.createBuffer(); BUFS.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, sn, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 12, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 12, 6);
    NSN = sn.byteLength / 12;
  }
  document.querySelector('#layers button[data-l=sne]').style.display = sn ? '' : 'none';
  gl.bindVertexArray(null);
  NG = gas0.byteLength / GS; NG0 = NG; NS = star.byteLength / SS; S.tsn = 0;
  NIRCAM = null; NRAD = 0; RADSTATE = null;
  ZF = zFactors();
  if (MAN.panels) fetch(DATA + MAN.panels.file).then(r => r.blob()).then(createImageBitmap).then(bm => { if (gen === GEN) { NIRCAM = bm; if (S.sel >= 0) select(S.sel); } }).catch(() => {});
  select(-1); buildList(); setLook(S.look); resize();
  READY = true; S.first = true; writeHash(); LOADF = 1;
  streamTiers(tiers.slice(1), gen);
  if (S.look === 6) loadRad(gen);
  // first visit: keep the intro (title + facts) up for at least MIN_INTRO ms, even on fast connections
  if (FIRST_LOAD) {          // a click (once the data is ready) skips the rest of the intro
    FIRST_LOAD = false; const w = MIN_INTRO - (performance.now() - T_PAGE0);
    if (w > 0) {             // the bar keeps filling smoothly through the rest of the intro
      $('lmsg').textContent = '';
      await new Promise(r => { const t = setTimeout(r, w); $('load').onclick = () => { clearTimeout(t); r(); }; });
      $('load').onclick = null; }
  }
  $('load').style.display = 'none';
  if (!frame.started) { frame.started = true; requestAnimationFrame(frame); }
}

// ------------------------------------------------------------------ camera
function camera() {
  const cp = Math.cos(S.pitch), e = [S.dist * cp * Math.sin(S.yaw), S.dist * Math.sin(S.pitch), S.dist * cp * Math.cos(S.yaw)];
  const fov = (S.fov || 45) * Math.PI / 180;
  const view = M4.look(e, [0, 0, 0], [0, 1, 0]);
  const proj = M4.persp(fov, W / Hh, Math.max(S.dist * 1e-3, 1e-6), S.dist + 2);
  const pxscale = Hh / (2 * Math.tan(fov / 2));
  const clip = S.clipr ? S.clipr : S.clip > 0 ? Math.min(0.5, 0.5 * Math.pow(10, -3 * (1 - S.clip))) * 1.0001 : Math.min(0.5001, Math.max(0.004, 1.6 * S.dist));   // S.clipr: per tour step
  return { e, view, proj, pxscale, clip, fov };
}
function project(cam, p) {
  const d = [wrap(p[0] - S.target[0]), wrap(p[1] - S.target[1]), wrap(p[2] - S.target[2])];
  const v = M4.mulv(cam.view, [...d, 1]); if (v[2] > -1e-7) return null;
  const c = M4.mulv(cam.proj, v);
  return { x: (c[0] / c[3] * 0.5 + 0.5) * W / DPR, y: (0.5 - c[1] / c[3] * 0.5) * Hh / DPR, z: -v[2], d };
}

// ------------------------------------------------------------------ render
let T0 = performance.now(), lastCam = '';
function frame(now) {
  requestAnimationFrame(frame);
  if (!READY) return;
  const t = (now - T0) / 1000;
  if (S.fly) stepFly(now);
  const dtr = Math.min(0.1, (now - (frame.last || now)) / 1000); frame.last = now;
  const snSpeed = Math.pow(10, S.snsp) * 1e-6;          // Myr of simulated time per real second
  if (S.sne && MAN.sn) { S.tsn += dtr * snSpeed; const loop = MAN.sn.mode === 'burst' ? 3.0 : 1.0; if (S.tsn > loop) S.tsn -= loop; }
  if (S.rot && !drag) { S.yaw += 0.0009 * S.rotsp; S.gasDirty = true; }
  const cam = camera();
  const key = [S.target, S.yaw, S.pitch, S.dist, S.look, S.kern, S.sharp, S.scol, S.clip, W, Hh].join();
  if (key !== lastCam) { S.gasDirty = true; lastCam = key; }
  const moving = drag || S.fly || (now - S.moving < 180);
  const common = (pr) => {
    gl.uniformMatrix4fv(pr.u.u_view, false, cam.view); gl.uniformMatrix4fv(pr.u.u_proj, false, cam.proj);
    gl.uniform3fv(pr.u.u_target, S.target); gl.uniform1f(pr.u.u_clip, cam.clip);
  };
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST);
  // gas pass (cached while nothing changes)
  if (S.gasDirty) {
    // in motion: a fixed budget of samples from everything loaded (the quick first tier alone is too coarse)
    const ndraw = moving ? Math.min(NG, Math.max(NG0, MOVE_BUDGET)) : NG, frac = ndraw / MAN.gas.n;
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.gas.f); gl.viewport(0, 0, W, Hh);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (S.gas) {
      const pr = P.gas; gl.useProgram(pr.p); common(pr);
      gl.uniform2fv(pr.u.u_lw, MAN.gas.logw); gl.uniform2fv(pr.u.u_lh, MAN.gas.logh);
      gl.uniform2fv(pr.u.u_lhc, MAN.gas.logh_cell || MAN.gas.logh); gl.uniform1f(pr.u.u_sharp, MAN.gas.logh_cell ? S.sharp : 0);
      gl.uniform1f(pr.u.u_wscale, W * Hh);     // whole-box mean ~1 per pixel
      gl.uniform1f(pr.u.u_zref, HOME.dist);
      gl.uniform1f(pr.u.u_pxscale, cam.pxscale); gl.uniform1f(pr.u.u_maxps, Math.min(MAXPS, 512));
      gl.uniform1f(pr.u.u_kern, S.kern); gl.uniform1f(pr.u.u_lod, 1 / frac); gl.uniform1f(pr.u.u_hfac, Math.pow(frac, -1 / 3));
      gl.uniform1f(pr.u.u_cell, S.cell); gl.uniform1f(pr.u.u_bhw, Math.min(1, 0.5 / S.kern));
      gl.uniform2fv(pr.u.u_gvr, MAN.gas.vr); gl.uniform1f(pr.u.u_gvmax, VMAX); gl.uniform1f(pr.u.u_vthr, S.vthr);
      const radL = S.look === 6 && NRAD > 0, radOld = S.look === 6 && !MAN.rad && MAN.gas.rad;   // old exports: bands on the gas samples
      gl.uniform1i(pr.u.u_q, LOOKS[S.look].q); gl.uniform1i(pr.u.u_rad, radOld ? 1 : 0);
      if (MAN.gas.rad) { gl.uniform4fv(pr.u.u_rlo, MAN.gas.rad.map(r => r[0])); gl.uniform4fv(pr.u.u_rhi, MAN.gas.rad.map(r => r[1])); }
      if (S.look === 6 && !radOld) gl.colorMask(true, false, false, false);   // gas only gives the faint web (mass)
      gl.bindVertexArray(VAO.gas); gl.drawArrays(gl.POINTS, 0, ndraw);
      if (radL) {                                                  // photon-weighted radiation samples -> g, b, a
        const R = MAN.rad; gl.colorMask(false, true, true, true);
        gl.uniform2fv(pr.u.u_lw, R.logw); gl.uniform2fv(pr.u.u_lh, R.logh); gl.uniform2fv(pr.u.u_lhc, R.logh);
        const nr = moving ? Math.min(NRAD, 1000000) : NRAD;
        gl.uniform1f(pr.u.u_sharp, 0); gl.uniform1f(pr.u.u_lod, NRAD / nr); gl.uniform1f(pr.u.u_hfac, Math.pow(nr / NRAD, -1 / 3)); gl.uniform1i(pr.u.u_rad, 1);
        gl.uniform4fv(pr.u.u_rlo, R.rlo); gl.uniform4fv(pr.u.u_rhi, R.rhi);
        gl.bindVertexArray(VAO.rad); gl.drawArrays(gl.POINTS, 0, nr);
      }
      gl.colorMask(true, true, true, true);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.dif.f); gl.clear(gl.COLOR_BUFFER_BIT);
    if (S.stars) {
      const pr = P.dif; gl.useProgram(pr.p); common(pr);
      gl.uniform2fv(pr.u.u_ll, MAN.stars.logL); gl.uniform1f(pr.u.u_bref, BREF[1]);
      gl.uniform1f(pr.u.u_scol, S.scol); gl.uniform2fv(pr.u.u_lhs, MAN.stars.logh); gl.uniform1f(pr.u.u_kern, S.kern);
      gl.uniform1f(pr.u.u_pxscale, cam.pxscale); gl.uniform1f(pr.u.u_maxps, Math.min(MAXPS, 512));
      gl.uniform1f(pr.u.u_wscale, 1e-3 * W * Hh); gl.uniform1f(pr.u.u_zref, HOME.dist);
      gl.bindVertexArray(VAO.star); gl.drawArrays(gl.POINTS, 0, NS);
    }
    exposure();
    S.gasDirty = moving;   // one more full-quality pass once motion stops
  }
  // stars every frame (twinkle)
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.star.f); gl.viewport(0, 0, W, Hh);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  if (S.stars) {
    const pr = P.star; gl.useProgram(pr.p); common(pr);
    gl.uniform2fv(pr.u.u_ll, MAN.stars.logL); gl.uniform1f(pr.u.u_bref, BREF[0]);
    gl.uniform1f(pr.u.u_sexp, 0.5 * Math.pow(10, S.sexp)); gl.uniform1f(pr.u.u_sfall, S.sfall);
    gl.uniform1f(pr.u.u_scol, S.scol); gl.uniform1f(pr.u.u_dpr, DPR);
    gl.bindVertexArray(VAO.star); gl.drawArrays(gl.POINTS, 0, NS);
    const snFade = 1 - smoothstep(0.15, 0.4, S.dist);      // supernovae fade in as you zoom in from the whole box
    if (S.sne && NSN && snFade > 0) {
      const pr = P.sn; gl.useProgram(pr.p); common(pr); gl.uniform1f(pr.u.u_fade, snFade);
      const tau = 0.12 * snSpeed;                        // flash e-folding: 0.12 s of real time
      gl.uniform2fv(pr.u.u_lr, MAN.sn.lograte); gl.uniform1f(pr.u.u_t, S.tsn); gl.uniform1f(pr.u.u_tau, tau);
      gl.uniform1f(pr.u.u_bin, 4 * tau); gl.uniform1f(pr.u.u_dpr, DPR);
      gl.uniform1f(pr.u.u_burst, MAN.sn.mode === 'burst' ? 1 : 0); gl.uniform1f(pr.u.u_bage, MAN.sn.burst_age || 0);
      gl.uniform1f(pr.u.u_amax, MAN.sn.age_max);
      gl.bindVertexArray(VAO.sn); gl.drawArrays(gl.POINTS, 0, NSN);
    }
    // bloom
    gl.disable(gl.BLEND); gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.b1.f); gl.viewport(0, 0, T.b1.w, T.b1.h);
    gl.useProgram(P.down.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.star.t); gl.uniform1i(P.down.u.u_t, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (let i = 0; i < 2; i++) {
      blur(T.b1, T.b2, [1 / T.b1.w, 0]); blur(T.b2, T.b1, [0, 1 / T.b1.h]);
    }
  }
  // composite
  gl.disable(gl.BLEND); gl.bindVertexArray(null);
  // adapt quickly while the camera distance changes (zoom), slowly otherwise (no flicker when orbiting)
  const zooming = Math.abs(Math.log(S.dist / (S.lastDist || S.dist))) > 1e-3; S.lastDist = S.dist;
  const rate = zooming ? 0.3 : 0.06;
  for (let k = 0; k < 7; k++) S.wl[k] = Math.exp(Math.log(S.wl[k]) + rate * (Math.log(S.wlT[k]) - Math.log(S.wl[k])));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh);
  const pr = P.comp; gl.useProgram(pr.p);
  [[T.gas.t, 'u_gas'], [T.star.t, 'u_star'], [T.b1.t, 'u_bloom'], [rampTex, 'u_ramp'], [T.dif.t, 'u_dif']].forEach(([tx, n], i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(pr.u[n], i); });
  const ex = Math.pow(10, -S.expo);
  gl.uniform3f(pr.u.u_wl, S.wl[0] * ex, S.wl[1] * ex, S.wl[2] * ex);
  gl.uniform1f(pr.u.u_wls, S.wl[3] * Math.pow(10, -S.sexp));
  gl.uniform1f(pr.u.u_vmax, VMAX); gl.uniform3f(pr.u.u_wlr, S.wl[4] * ex, S.wl[5] * ex, S.wl[6] * ex); gl.uniform1i(pr.u.u_rband, S.rband);
  gl.uniform1f(pr.u.u_mrow, RAMP_ROW[METAL_PAL[S.mpal].ramp]); gl.uniform1f(pr.u.u_mdiv, METAL_PAL[S.mpal].div); gl.uniform1f(pr.u.u_zenc, ZENC); gl.uniform2fv(pr.u.u_vr, MAN.gas.vr);
  gl.uniform1i(pr.u.u_look, S.look); gl.uniform1f(pr.u.u_dyn, S.dyn); gl.uniform1f(pr.u.u_sh, S.sh); gl.uniform1f(pr.u.u_fog, S.fog); gl.uniform1f(pr.u.u_ofl, S.ofl); gl.uniform1f(pr.u.u_ogam, S.ogam);
  gl.uniform1f(pr.u.u_gasOn, S.gas ? 1 : 0); gl.uniform1f(pr.u.u_starOn, S.stars ? 1 : 0);
  gl.uniform1f(pr.u.u_bloomk, 0.3); gl.uniform1f(pr.u.u_nr, NR); gl.uniform2f(pr.u.u_res, W, Hh);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  overlay(cam);
}
function blur(src, dst, dir) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.viewport(0, 0, dst.w, dst.h);
  gl.useProgram(P.blur.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.t);
  gl.uniform1i(P.blur.u.u_t, 0); gl.uniform2fv(P.blur.u.u_dir, dir); gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// auto exposure: 99.9th percentile of a coarse copy of the gas buffer (as in viz/looks.py)
const exBuf = new Float32Array(EXP_N * EXP_N * 4);
// dead band: ignore white-level changes below 8% so a slowly orbiting camera does not breathe
function setWL(k, v) { if (S.zfix) v *= ZF[k]; if (S.first || Math.abs(Math.log(v / S.wlT[k])) > 0.08) S.wlT[k] = v; }
function exposure() {
  gl.disable(gl.BLEND); gl.bindVertexArray(null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, T.ex.f); gl.viewport(0, 0, EXP_N, EXP_N);
  gl.useProgram(P.avg.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.avg.u.u_t, 0); gl.uniform2i(P.avg.u.u_n, EXP_N, EXP_N);
  const pct = (c, p) => { const a = []; for (let i = c; i < exBuf.length; i += 4) if (exBuf[i] > 0) a.push(exBuf[i]);
    if (a.length < 20) return 0; a.sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
  if (S.gas) {
    gl.bindTexture(gl.TEXTURE_2D, T.gas.t); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, EXP_N, EXP_N, gl.RGBA, gl.FLOAT, exBuf);
    const r = pct(0, 0.999);
    if (r > 0) setWL(0, r);
    if (S.look === 6) { [1, 2, 3].forEach((c, k) => { const v = pct(c, 0.999); if (v > 0) setWL(4 + k, v); }); }
    else if (S.look === 4) { const zf = S.zfix; S.zfix = false; const o = pct(1, S.opct), i = pct(2, S.opct); if (o > 0) setWL(1, o); if (i > 0) setWL(2, i); S.zfix = zf; }
    else { const h = pct(3, 0.999), hi = pct(2, 0.999); if (h > 0) setWL(1, h); if (hi > 0) setWL(2, hi); }
  }
  if (S.stars) {
    gl.bindTexture(gl.TEXTURE_2D, T.dif.t); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, EXP_N, EXP_N, gl.RGBA, gl.FLOAT, exBuf);
    const s = pct(3, 0.999); if (s > 0) setWL(3, s);
  }
  if (S.first !== false) { S.wl = S.wlT.slice(); S.first = false; }
  gl.enable(gl.BLEND);
}

// ------------------------------------------------------------------ overlay (rings, labels, scale bar)
// age of the Universe in Gyr at redshift z (flat LCDM, SPICE/Planck: Om = 0.3099, H0 from the snapshot)
function cosmicAge(z) {
  const Om = 0.3099, OL = 1 - Om, H0 = MAN.H0 / 977.79;   // H0 in 1/Gyr
  return 2 / (3 * H0 * Math.sqrt(OL)) * Math.asinh(Math.sqrt(OL / Om) * Math.pow(1 + z, -1.5));
}
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function fmtLen(kpc) { return kpc >= 1000 ? (kpc / 1000).toPrecision(2).replace(/\.0$/, '') + ' pMpc' : (kpc >= 1 ? Math.round(kpc) + ' pkpc' : (kpc * 1000).toFixed(0) + ' pc'); }
function overlay(cam) {
  const w = W / DPR, h = Hh / DPR;
  oc.setTransform(DPR, 0, 0, DPR, 0, 0); oc.clearRect(0, 0, w, h);
  const G = MAN.galaxies;
  if (S.halos) {
    const Hs = MAN.halos; oc.lineWidth = 1;
    for (let i = 0; i < Hs.pos.length; i++) {
      const p = project(cam, Hs.pos[i]); if (!p) continue;
      if (outsideClip(p.d, cam.clip)) continue;
      const r = Hs.rvir[i] * cam.pxscale / p.z / DPR; if (r < 2.5) continue;
      oc.strokeStyle = `rgba(160,200,255,${Math.min(0.55, 0.12 + 0.06 * (Hs.mvir[i] - 9))})`;
      oc.beginPath(); oc.arc(p.x, p.y, r, 0, 2 * Math.PI); oc.stroke();
    }
  }
  oc.font = '11px Inter, sans-serif'; oc.textBaseline = 'middle';
  const nl = S.labels && S.dist < 0.4 ? 25 : 0;   // whole-box view stays uncluttered
  for (let i = 0; i < G.pos.length; i++) {
    if (i >= nl && i !== S.sel) continue;
    const p = project(cam, G.pos[i]); if (!p) continue;
    if (outsideClip(p.d, cam.clip)) continue;
    const r = Math.max(7, 3 * G.rms[i] * cam.pxscale / p.z / DPR);
    oc.strokeStyle = i === S.sel ? 'rgba(255,220,150,.9)' : 'rgba(255,255,255,.45)'; oc.lineWidth = 1;
    oc.beginPath(); oc.arc(p.x, p.y, r, 0, 2 * Math.PI); oc.stroke();
    oc.fillStyle = i === S.sel ? 'rgba(255,230,180,.95)' : 'rgba(230,236,248,.75)';
    oc.fillText(`#${i + 1}  ${pow10u(G.mstar[i].toFixed(1))} M⊙`, p.x + r + 5, p.y);
  }
  // scale bar at the target distance, in proper kpc
  const pxPerBox = cam.pxscale / S.dist / DPR, kpcPerBox = MAN.box_pMpc * 1000;
  const want = 0.18 * w / pxPerBox * kpcPerBox, e = Math.pow(10, Math.floor(Math.log10(want)));
  const nice = [1, 2, 5, 10].map(f => f * e).filter(v => v <= want).pop() || e;
  $('sb').style.width = (nice / kpcPerBox * pxPerBox).toFixed(0) + 'px'; $('sl').textContent = fmtLen(nice);
  const ckpc = S.dist * MAN.box_cMpc_h * 1000;
  const snh = S.sne && MAN.sn ? `SN clock +${(S.tsn * 1e3).toFixed(1)} kyr · box SN rate ${(MAN.sn.rate_box / 1e6).toPrecision(2)} per yr · ` : '';
  $('hud').textContent = REFINE ? 'sharpening view · ' + REFINE.replace('refining ', '') : (S.touched ? '' : 'Drag to look around · scroll to zoom · click a galaxy for details');
  if ($('adv').open) $('info').textContent = snh + `centre ${S.target.map(v => (v * MAN.box_cMpc_h).toFixed(2)).join(', ')} cMpc/h · camera distance ${ckpc >= 1000 ? (ckpc / 1000).toFixed(2) + ' cMpc/h' : ckpc.toFixed(0) + ' ckpc/h'}`;
}

// ------------------------------------------------------------------ galaxies
// typeset powers of ten: HTML <sup> for the card and list, Unicode superscripts for canvas labels
const pow10 = x => `10<sup>${x}</sup>`;
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '.': '·', '-': '⁻' };
const pow10u = x => '10' + String(x).replace(/./g, c => SUP[c] || c);
function buildList() {
  const G = MAN.galaxies, el = $('glist'); el.innerHTML = '';
  for (let i = 0; i < Math.min(12, G.pos.length); i++) {
    const d = document.createElement('div'); d.dataset.i = i;
    d.innerHTML = `<span>${i + 1}</span><span>${pow10(G.mstar[i].toFixed(1))} M<sub>⊙</sub></span><span>${G.sfr[i].toFixed(1)} M<sub>⊙</sub>/yr</span>`;
    d.onclick = () => { select(i); flyTo(i); }; el.appendChild(d);
  }
}
function nearestHalo(p) {
  const Hs = MAN.halos; let best = -1, bd = 1e9;
  for (let i = 0; i < Hs.pos.length; i++) {
    const d = Math.hypot(...[0, 1, 2].map(k => wrap(p[k] - Hs.pos[i][k]))) / Hs.rvir[i];
    if (d < 1 && d < bd) { bd = d; best = i; }
  }
  return best;
}
function select(i) {
  S.sel = i; document.querySelectorAll('#glist div').forEach(d => d.classList.toggle('sel', +d.dataset.i === i));
  if (i < 0) { $('card').style.display = 'none'; return; }
  const G = MAN.galaxies, ms = Math.pow(10, G.mstar[i]), h = nearestHalo(G.pos[i]);
  const rkpc = G.rms[i] * MAN.box_pMpc * 1000;
  const rows = [
    ['Stellar mass', `${pow10(G.mstar[i].toFixed(2))} M<sub>⊙</sub>`],
    ['SFR (10 Myr)', `${G.sfr[i].toFixed(3)} M<sub>⊙</sub> yr<sup>−1</sup>`],
    ['sSFR', G.sfr[i] > 0 ? `${(G.sfr[i] / ms * 1e9).toFixed(2)} Gyr<sup>−1</sup>` : '0'],
    ['M<sub>UV</sub> (no dust)', G.muv[i].toFixed(2).replace('-', '−')],
    ['Z<sub>★</sub>', `${(G.Z[i] / ZSUN).toFixed(3)} Z<sub>⊙</sub> (Z<sub>⊙</sub> = ${ZSUN})`],
    ['r<sub>rms</sub> stars', rkpc.toFixed(2) + ' pkpc'],
    ['Host halo', h >= 0 ? `${pow10(MAN.halos.mvir[h].toFixed(2))} M<sub>⊙</sub>` : '—'],
    ['Star particles', G.nstar[i].toLocaleString()],
    ['Centre', G.pos[i].map(v => (v * MAN.box_cMpc_h).toFixed(3)).join(', ') + ' cMpc h<sup>−1</sup>'],
  ];
  $('ct').textContent = `Galaxy #${i + 1}  ·  id ${G.gid[i]}`;
  $('cb').innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  $('card').style.display = 'block';
  $('card').style.top = ($('head').getBoundingClientRect().bottom + 10) + 'px';   // stack under the title box
  drawPanels(i);
}
// mock NIRCam cutout (sprite sheet from export) + star-formation history
function drawPanels(i) {
  const P = MAN.panels, ok = P && i < P.n;
  $('panels').style.display = ok ? 'grid' : 'none';
  $('jwst').style.display = ok && P.mag ? 'block' : 'none';
  if (!ok) return;
  $('nirc').innerHTML = `NIRCam at z = ${MAN.z.toFixed(1)}: F444W red,<br>F277W green, F150W blue`;
  if (P.mag) {
    const m = P.mag[i], sn = P.snr[i], re = P.re_kpc[i], kas = 1 / (P.pix_kpc / P.pix_as);   // arcsec per pkpc
    const fm = v => v === null ? '—' : v.toFixed(1), det = sn[1] >= 5;
    $('jb').innerHTML = [
      ['AB mag F150W · F277W · F444W', m.map(fm).join(' · ')],
      ['S/N F150W · F277W · F444W', sn.map(v => v >= 100 ? Math.round(v) : v.toFixed(1)).join(' · ')],
      ['Detected?', det ? 'yes (S/N ≥ 5 in F277W)' : 'no, too faint'],
      [`Half-light radius 1500 Å · F444W (${Math.round(44150 / (1 + MAN.z) / 100) * 100} Å)`, `${re[0].toFixed(2)} · ${re[1].toFixed(2)} pkpc (${(re[0] * kas).toFixed(2)}″ · ${(re[1] * kas).toFixed(2)}″)`],
      ['UV slope β', P.beta[i] === null ? '—' : P.beta[i].toFixed(2).replace('-', '−')],
    ].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  }
  const cv = $('nir'), x = cv.getContext('2d');
  x.imageSmoothingEnabled = false; x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
  if (NIRCAM) {
    const r = Math.floor(i / P.ncol), c = i % P.ncol;
    x.drawImage(NIRCAM, c * P.npix, r * P.npix, P.npix, P.npix, 0, 0, cv.width, cv.height);
    // 1 arcsec bar
    const px = cv.width / P.npix / P.pix_as;
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(8, cv.height - 10, px * 0.5, 2);
    x.font = '10px Inter, sans-serif'; x.fillText('0.5″', 8, cv.height - 14);
  } else { x.fillStyle = '#8a93a8'; x.font = '11px Inter'; x.fillText('loading…', 10, 20); }
  // SFH: bars, lookback time 0 -> 1.2 Gyr (right = now)
  const h = P.sfh[i], sv = $('sfh'), y = sv.getContext('2d'), W2 = sv.width, H2 = sv.height;
  y.clearRect(0, 0, W2, H2);
  const mx = Math.max(...h, 1e-6), n = h.length, pl = 30, pb = 16, pw = W2 - pl - 4, ph = H2 - pb - 14;
  y.fillStyle = 'rgba(255,255,255,.05)'; y.fillRect(pl, 14, pw, ph);
  for (let k = 0; k < n; k++) {
    const v = h[k] / mx, xx = pl + pw - (k + 1) * pw / n;
    y.fillStyle = k * P.sfh_dt < 40 ? '#9db8ff' : '#e0b070';
    y.fillRect(xx + 0.5, 14 + ph * (1 - v), pw / n - 1, ph * v);
  }
  y.fillStyle = '#8a93a8'; y.font = '10px Inter, sans-serif';
  y.fillText('SFH', 2, 10); y.fillText(mx.toPrecision(2) + ' M⊙ yr⁻¹', pl, 10);
  y.fillText('1.2 Gyr ago', pl, H2 - 3); y.fillText('now', W2 - 22, H2 - 3);
}
function flyTo(i) {
  const G = MAN.galaxies;
  const dist = Math.min(0.03, Math.max(0.0025, 22 * G.rms[i]));
  startFly(G.pos[i], dist);
}
function startFly(target, dist, yaw = S.yaw, pitch = S.pitch) {
  const d = [0, 1, 2].map(k => wrap(target[k] - S.target[k]));
  S.fly = { t0: performance.now(), dur: 1800, from: S.target.slice(), d, l0: Math.log(S.dist), l1: Math.log(dist),
            y0: S.yaw, y1: yaw, p0: S.pitch, p1: pitch };
}
function stepFly(now) {
  const f = S.fly, u = Math.min(1, (now - f.t0) / f.dur), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  // zoom out a little on long hops
  const hop = Math.hypot(...f.d), bump = Math.sin(Math.PI * e) * Math.max(0, Math.log(Math.max(hop, 1e-6) / Math.exp(f.l1)) * 0.5);
  S.target = [0, 1, 2].map(k => ((f.from[k] + f.d[k] * e) % 1 + 1) % 1);
  S.dist = Math.exp(f.l0 + (f.l1 - f.l0) * e + bump);
  S.yaw = f.y0 + (f.y1 - f.y0) * e; S.pitch = f.p0 + (f.p1 - f.p0) * e;
  if (u >= 1) { S.fly = null; S.moving = now; }
}

// ------------------------------------------------------------------ UI
const LOOK_DEF = [{ dyn: 2.6, expo: -0.15 }, { dyn: 3.2, expo: 0 }, { dyn: 4.0, expo: 0.1 },
                  { dyn: 3.6, expo: 0 }, { dyn: 2.6, expo: 0.2 }, { dyn: 3.4, expo: 0 }, { dyn: 2.8, expo: 0 }];
function setLook(m) {
  S.look = m; S.gasDirty = true; S.first = true;
  if (m === 6 && READY) loadRad(GEN);
  if (READY) writeHash();
  for (const k of ['dyn', 'expo']) { const el = $(k); el.value = LOOK_DEF[m][k]; el.oninput(); }
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', +b.dataset.m === m));
  const L = LOOKS[m];
  $('vlt').textContent = L.title; $('vlg').textContent = L.tag;
  let html = `<div class="lay">${L.lay}</div><div class="cap tech">${L.cap}</div>`;
  L.legend().forEach(([g, ...labs], k) => { html += `<div class="bar" style="background:${g};margin-top:${k ? 6 : 0}px"></div><div class="lab">${labs.map(t => `<span>${t}</span>`).join('')}</div>`; });
  if (m === 3) html += `<select id="mpal" class="sel">${METAL_PAL.map((p, i) => `<option value="${i}" ${i === S.mpal ? 'selected' : ''}>${p.name}</option>`).join('')}</select>`;
  $('legend').innerHTML = html;
  if (m === 3) $('mpal').onchange = e => { S.mpal = +e.target.value; S.gasDirty = true; setLook(3); };
  if (m === 6) { $('legend').insertAdjacentHTML('beforeend', `<select id="rband" class="sel">${RBANDS.map((p, i) => `<option value="${i}" ${i === S.rband ? 'selected' : ''}>${p.name}</option>`).join('')}</select>`);
    $('rband').onchange = e => { S.rband = +e.target.value; S.gasDirty = true; setLook(6); }; }
}
document.querySelectorAll('#modes button').forEach(b => b.onclick = () => setLook(+b.dataset.m));
function setLayer(l, v) {
  S[l] = v === undefined ? !S[l] : v; S.gasDirty = true;
  document.querySelectorAll(`button[data-l=${l}]`).forEach(b => b.classList.toggle('on', S[l]));
}
document.querySelectorAll('#layers button').forEach(b => b.onclick = () => setLayer(b.dataset.l));
const sliders = { sharp: v => v.toFixed(2), expo: v => v.toFixed(2), dyn: v => v.toFixed(1), kern: v => v.toFixed(2), sexp: v => v.toFixed(2),
                  snsp: v => { const y = Math.pow(10, v); return y >= 1000 ? +(y / 1000).toPrecision(2) + ' kyr/s' : Math.round(+y.toPrecision(2)) + ' yr/s'; }, clip: v => v === 0 ? 'auto' : fmtLen(MAN ? 2 * Math.min(0.5, 0.5 * Math.pow(10, -3 * (1 - v))) * MAN.box_pMpc * 1000 : 0) };
for (const k in sliders) {
  const el = $(k), out = el.nextElementSibling;
  const f = () => { S[k] = +el.value; out.textContent = sliders[k](S[k]); S.gasDirty = true; };
  el.oninput = f; f();
}
function setRot(v) { S.rot = v; $('rot').classList.toggle('on', v); }
$('rot').onclick = () => setRot(!S.rot);
$('reset').onclick = () => { select(-1); startFly(HOME.target, HOME.dist, HOME.yaw, HOME.pitch); };
const step = k => { const n = MAN.galaxies.pos.length, i = ((S.sel < 0 ? (k > 0 ? -1 : 0) : S.sel) + k + n) % n; select(i); flyTo(i); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
$('cx').onclick = () => select(-1);
$('scol').onclick = () => { S.scol = 1 - S.scol; $('scol').textContent = S.scol ? 'Stars: age colours' : 'Stars: NIRCam colours'; };
$('zfix').onclick = () => { S.zfix = !S.zfix; $('zfix').classList.toggle('on', S.zfix); S.first = true; S.gasDirty = true; };
$('hlp').onclick = () => $('help').style.display = $('help').style.display === 'block' ? 'none' : 'block';

// mouse
let drag = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { S.touched = true; drag = { x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey, moved: 0 };
  cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); S.fly = null; });
cv.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (drag.b === 2 || drag.sh) {
    const cam = camera(), s = S.dist * 2 * Math.tan(cam.fov / 2) / (Hh / DPR), v = cam.view;
    const right = [v[0], v[4], v[8]], up = [v[1], v[5], v[9]];
    S.target = S.target.map((t, k) => (((t - right[k] * dx * s + up[k] * dy * s) % 1) + 1) % 1);
  } else {
    S.yaw -= dx * 0.005; S.pitch = Math.max(-1.55, Math.min(1.55, S.pitch + dy * 0.005));
  }
  S.moving = performance.now();
});
cv.addEventListener('pointerup', e => {
  cv.classList.remove('drag');
  if (drag && drag.moved < 4) pick(e.clientX, e.clientY, false);
  drag = null; S.moving = performance.now();
});
cv.addEventListener('dblclick', e => pick(e.clientX, e.clientY, true));
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0012))); }, { passive: false });
function zoom(f) { S.fly = null; S.dist = Math.min(2.5, Math.max(2e-4, S.dist * f)); S.moving = performance.now(); }
function pick(x, y, fly) {
  const cam = camera(), G = MAN.galaxies; let best = -1, bd = 22;
  for (let i = 0; i < G.pos.length; i++) {
    const p = project(cam, G.pos[i]); if (!p || outsideClip(p.d, cam.clip)) continue;
    const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; }
  }
  if (best >= 0) { select(best); if (fly) flyTo(best); } else if (!fly) select(-1);
}
window.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key;
  if (k >= '1' && k <= '7') setLook(+k - 1);
  else if (k === 'g' || k === 'G') setLayer('gas');
  else if (k === 's' || k === 'S') setLayer('stars');
  else if (k === 'h' || k === 'H') setLayer('halos');
  else if (k === 'l' || k === 'L') setLayer('labels');
  else if (k === 'n' || k === 'N') setLayer('sne');
  else if (k === ' ') { e.preventDefault(); setRot(!S.rot); }
  else if (k === 'r' || k === 'R') $('reset').onclick();
  else if (k === '[') step(-1); else if (k === ']') step(1);
  else if (k === '+' || k === '=') zoom(0.8); else if (k === '-' || k === '_') zoom(1.25);
  else if (k === 'f' || k === 'F') { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }
  else if (k === '?') $('help').style.display = $('help').style.display === 'block' ? 'none' : 'block';
  else if (k === 'Escape') { $('help').style.display = 'none'; showWelcome(false); endTour(); select(-1); }
  else if (TOURI >= 0 && k === 'ArrowRight') $('tnext').onclick();
  else if (TOURI >= 0 && k === 'ArrowLeft') $('tprev').onclick();
});
$('help').onclick = e => { if (!e.target.closest('details, button, a')) $('help').style.display = 'none'; };


// ------------------------------------------------------------------ welcome, tour, links, touch
function showWelcome(v) { $('welcome').style.display = v ? 'block' : 'none'; if (!v) pulseHelp(); }   // shown on every load
// point people at the controls: the help button glows twice when the welcome card or a tour closes
function pulseHelp() { const b = $('hlp'); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }
$('wtour').onclick = () => { showWelcome(false); startTour(); };
$('wexplore').onclick = () => showWelcome(false);
$('htour').onclick = () => { $('help').style.display = 'none'; startTour(); };

// guided sequences: TOUR (the science, for anyone) and DEMO (how to use the page). Each step sets a
// view and camera; DEMO steps also act out the control they explain and highlight the matching UI.
const fmtM = lm => { const e = Math.floor(lm), m = Math.pow(10, lm - e); return `${m.toFixed(0)} × 10<sup>${e}</sup>`; };
const G0 = () => MAN.galaxies.pos[0], R0 = () => Math.min(0.03, Math.max(0.0025, 22 * MAN.galaxies.rms[0]));
const TOUR = [
  { t: 'The cosmic web', look: 0, rot: true, cam: () => [HOME.target, HOME.dist, HOME.yaw, HOME.pitch],
    x: () => `You are looking at the Universe just ${$('sub').textContent.split('· ').pop()}, when it was less than a tenth of its present age. This cube is about ${Math.round(MAN.box_cMpc_h / (MAN.H0 / 100) * 3.2616)} million light-years across. In that short time, gravity has already gathered the gas into a vast web of glowing threads, separated by almost empty voids. Everything that follows happens along these threads.` },
  { t: 'A galaxy is born', look: 0, cam: () => [G0(), 0.12],
    x: () => `Follow a thread and you reach a knot where several of them meet. Gas streams in along each one, cools, and collapses into stars. This is the most massive galaxy in the cube: already about ${fmtM(MAN.galaxies.mstar[0])} times the mass of our Sun in stars, and still feeding.` },
  { t: 'Stars and supernovae', look: 0, sne: true, gas: false, rot: true, rotsp: 8, clipr: 0.2, fov: 60, cam: () => [G0(), Math.max(0.012, R0())],   // compact galaxies: keep the whole galaxy in view
    x: () => 'Hide the gas and the galaxy reveals its stars, each point a cluster of thousands. The bluest are newborn. The most massive of them live only a few million years before exploding as supernovae: the flashes you see. We play them faster than real time, but where and how often they explode comes straight from the simulation.' },
  { t: 'Heating the gas', look: 1, rot: true, cam: () => [G0(), 0.08],
    x: () => 'Every supernova drives a shock wave into its surroundings. Together they heat the gas around the galaxy to about a million degrees, the cream-coloured glow, while cooler gas, in blue, keeps flowing in along the threads.' },
  { t: 'Galactic winds', look: 4, sne: true, rot: true, cam: () => [G0(), 0.05],
    x: () => 'With enough supernovae, the hot gas breaks free. Here it streams out of the galaxy as a wind (warm colours), even as fresh gas falls in (blue). How strong these winds are, and how they hold back the growth of galaxies, is exactly what the three SPICE models put to the test.' },
  { t: 'Spreading the elements', look: 3, rot: true, cam: () => [G0(), 0.15],
    x: () => 'Every atom of carbon, oxygen or iron was forged inside a star. Winds carry these heavy elements out into space: the bright gas has already been enriched, while the dark threads between galaxies are still almost as pristine as they were after the Big Bang.' },
  { t: 'Light from the first stars', look: 6, cam: () => [G0(), 0.4],
    x: () => 'Young, massive stars shine fiercely in ultraviolet light, energetic enough to tear the electrons off hydrogen atoms. As galaxies multiplied, their light did this across the whole cosmos. This era, cosmic reionisation, is one of the main questions SPICE was built to explore.' },
  { t: 'The last neutral hydrogen', look: 2, cam: () => [HOME.target, 0.9, HOME.yaw, HOME.pitch],
    x: () => 'What glows now is hydrogen that is still intact. It survives only in the densest threads and inside galaxies, shielded from the starlight. Travel back in time with the redshift menu at the top left, and much more of the Universe lights up.' },
  { t: 'What JWST sees', look: 0, cam: () => [G0(), 0.12], sel: 0,
    x: () => 'The card on the left shows how the James Webb Space Telescope would see this very galaxy, and whether it could detect it at all. Telescopes catch only the light; simulations like SPICE let us see everything that produces it, and test our ideas against the real sky.' },
  { t: 'Your turn', look: 0, rot: true, cam: () => [HOME.target, HOME.dist, HOME.yaw, HOME.pitch], hl: '#ctrl',
    x: () => 'That is the tour. The whole cube is now yours: switch views on the right, travel through time or compare supernova models at the top left, and click any galaxy to meet it. If you get lost, <b>? Help &amp; controls</b> is at the bottom.' },
];
const DEMO = [
  { t: 'Look around', look: 0, rot: true, rotsp: 10, cam: () => [HOME.target, HOME.dist], hl: '#gl',
    x: () => '<b>Drag</b> with the mouse (one finger on a touch screen) to turn the cube. The ⟳ Orbit button at the bottom turns it slowly by itself.' },
  { t: 'Zoom', look: 0, cam: () => [G0(), 0.15], act: () => setTimeout(() => TSEQ === DEMO && startFly(G0(), 0.6), 2200),
    x: () => '<b>Scroll</b> (or pinch) to zoom in and out. ⌂ Whole box at the bottom brings you back to the full view; <b>right-drag</b> moves sideways.' },
  { t: 'Visit a galaxy', look: 0, cam: () => [G0(), R0()], sel: 0, hl: '#card',
    x: () => '<b>Click</b> a galaxy to see its details, including how JWST would see it; <b>double-click</b> to fly there. ◀ galaxy ▶ at the bottom steps through the biggest ones.' },
  { t: 'Change what you see', look: 0, cam: () => [G0(), 0.12], hl: '#modes',
    act: () => { let k = 0; DEMOT = setInterval(() => { k = (k + 1) % 7; setLook(k); }, 1600); },
    x: () => 'The buttons on the right switch between views: temperature, hydrogen, heavy elements, winds, starlight and more. Each comes with a short explanation and colour key.' },
  { t: 'Travel in time', look: 0, cam: () => [HOME.target, HOME.dist], hl: '#head',
    x: () => 'At the top left, pick a different moment (z = 12 is 370 million years after the Big Bang, z = 5 is 1.2 billion) or one of the three SPICE supernova models.' },
  { t: 'Fine-tune and share', look: 0, cam: () => [HOME.target, HOME.dist], hl: '#ctrl',
    x: () => 'Show / hide gas, stars, haloes, labels and supernovae; "Fine-tune" adjusts brightness and detail. The address bar always holds what you see, so you can send the link to anyone.' },
];
let TSEQ = null, TOURI = -1, DEMOT = null;
function startTour(seq = TOUR) { TSEQ = seq; TOURI = 0; showTour(); }
function clearStep() {
  if (DEMOT) { clearInterval(DEMOT); DEMOT = null; }
  document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl'));
}
function endTour() {
  if (TOURI < 0) return;
  clearStep(); TOURI = -1; TSEQ = null; $('tour').style.display = 'none'; pulseHelp();
  setLayer('gas', true); S.rotsp = 1; S.clipr = 0; S.fov = 45; select(-1); setLook(0); setRot(true);
  startFly(HOME.target, HOME.dist, HOME.yaw, HOME.pitch);     // always end on the whole box
}
function showTour() {
  const st = TSEQ && TSEQ[TOURI]; if (!st || !MAN) return endTour();
  clearStep();
  setLook(st.look); setLayer('sne', !!st.sne); setLayer('gas', st.gas !== false); setRot(!!st.rot); S.rotsp = st.rotsp || 1;
  S.clipr = st.clipr || 0; S.fov = st.fov || 45; S.gasDirty = true;
  const [tg, d, y, p] = st.cam(); startFly(tg, d, y, p);
  select(st.sel === undefined ? -1 : st.sel);
  if (st.hl) document.querySelectorAll(st.hl).forEach(e => e.classList.add('hl'));
  if (st.act) st.act();
  $('tn').innerHTML = TSEQ.map((_, i) => `<i class="${i === TOURI ? 'on' : ''}"></i>`).join('');
  $('tt').textContent = st.t; $('tx').innerHTML = st.x();
  $('tprev').disabled = TOURI === 0; $('tnext').textContent = TOURI === TSEQ.length - 1 ? 'Finish' : 'Next ▶';
  $('tour').style.display = 'block';
}
$('tnext').onclick = () => { if (TOURI >= TSEQ.length - 1) endTour(); else { TOURI++; showTour(); } };
$('tprev').onclick = () => { if (TOURI > 0) { TOURI--; showTour(); } };
$('tclose').onclick = endTour;
$('wdemo').onclick = () => { showWelcome(false); startTour(DEMO); };
$('hdemo').onclick = () => { $('help').style.display = 'none'; startTour(DEMO); };

// shareable links: #<model>-z<z with p for the point>-<view>, e.g. #bursty-z8p0-temperature
const VIEWN = ['cosmic', 'temperature', 'hydrogen', 'metals', 'outflows', 'density', 'radiation'];
function writeHash() {
  if (!MAN) return;
  const h = `${MAN.model}-z${MAN.z.toFixed(1).replace('.', 'p')}-${VIEWN[S.look]}`;
  if (location.hash.slice(1) !== h) try { history.replaceState(null, '', '#' + h); } catch (e) { location.hash = h; }
}
function readHash() {
  const m = /^#([A-Za-z]+)-z(\d+)p(\d)-([a-z]+)$/.exec(location.hash);
  if (!m || !INDEX[m[1]]) return null;
  const z = +(m[2] + '.' + m[3]), L = INDEX[m[1]];
  let best = 0; L.forEach((e, i) => { if (Math.abs(e.z - z) < Math.abs(L[best].z - z)) best = i; });
  return { model: m[1], zi: best, look: Math.max(0, VIEWN.indexOf(m[4])) };
}

// touch: one finger orbits (pointer events above), two fingers pinch-zoom
const touches = new Map();
cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') touches.set(e.pointerId, [e.clientX, e.clientY]); });
cv.addEventListener('pointermove', e => {
  if (!touches.has(e.pointerId)) return;
  const prev = [...touches.values()], d0 = prev.length === 2 ? Math.hypot(prev[0][0] - prev[1][0], prev[0][1] - prev[1][1]) : 0;
  touches.set(e.pointerId, [e.clientX, e.clientY]);
  if (touches.size === 2 && d0 > 0) { const q = [...touches.values()]; zoom(d0 / Math.max(1, Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]))); }
});
['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => touches.delete(e.pointerId)));

// loading facts
const FACTS = ['SPICE follows gas, stars, dark matter and starlight together in one simulation.',
  'Light from this era reaches us today stretched into the infrared, which is why JWST was built to see it.',
  'One supernova releases as much energy as our Sun will in its whole lifetime.',
  'Higher redshift means earlier: z = 12 is about 370 million years after the Big Bang, z = 5 about 1.2 billion.',
  'The simulated cube is about 48 million light-years across today; when this light set out, the Universe was six times smaller.',
  'The smallest gas cells in SPICE are about 90 light-years across.',
  'Each dark-matter particle in SPICE weighs about 640,000 Suns.',
  'Within its first billion years, starlight from the first galaxies stripped the electrons from almost all the hydrogen between them.',
  'The three SPICE models differ only in their supernovae: when they explode, and how much energy they release.',
  'The most distant galaxies JWST has found sent out their light when the Universe was only about 300 million years old.',
  'After the Big Bang there was almost nothing but hydrogen and helium. Every heavier element came later, from stars.',
  'Dark matter outweighs ordinary matter about five to one. Its gravity built the scaffolding of the cosmic web.',
  'A massive star burns through its fuel in a few million years. Our Sun will shine for about ten billion.',
  'The gas threads of the cosmic web stretch for millions of light-years.',
  'At redshift 5, light has been stretched six times on its way to us: ultraviolet light arrives as infrared.',
  'Before reionisation, neutral hydrogen between galaxies absorbed the ultraviolet light of the first galaxies, like a fog.',
  'The first stars began to shine roughly 100 to 200 million years after the Big Bang.',
  'Supernova shock waves race outwards at thousands of kilometres per second.',
  'Young galaxies formed stars much faster, for their size, than the Milky Way does today.',
  'The first stars were made almost purely of hydrogen and helium, and may have been far more massive than stars today.',
  'In bursty-sn and smooth-sn, every supernova releases 2 × 10⁵¹ erg, about what our Sun radiates in 17 billion years.',
  "JWST's mirror is 6.5 metres across, nearly three times wider than Hubble's.",
  'Galaxies grow in two ways: by pulling in gas from the cosmic web, and by merging with each other.',
  'In the young Universe, most of the gas never made it into a galaxy. It stayed in the threads and voids between them.',
  'Gas around galaxies can be heated to millions of degrees, hot enough to glow in X-rays.',
  'Hydrogen absorbs light at exactly 121.6 nanometres, the Lyman-alpha line, a fingerprint astronomers use to trace reionisation.',
  'Carbon in early galaxies can be detected by ALMA through its glow at 158 micrometres, the [C II] line.',
  'The cosmic microwave background, the afterglow of the Big Bang, was released about 380,000 years after it.',
  'Freeing an electron from a hydrogen atom takes light with at least 13.6 electronvolts of energy: ultraviolet light.'];
for (let i = FACTS.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [FACTS[i], FACTS[j]] = [FACTS[j], FACTS[i]]; }
let FACTI = 0;
setInterval(() => {
  if ($('load').style.display === 'none') return;
  const el = $('lfact'); el.style.opacity = 0;
  setTimeout(() => { FACTI = (FACTI + 1) % FACTS.length; el.textContent = FACTS[FACTI]; el.style.opacity = 1; }, 350);
}, 2600);
$('lfact').textContent = FACTS[0];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.round(innerWidth * DPR); Hh = Math.round(innerHeight * DPR);
  cv.width = W; cv.height = Hh; ov.width = W; ov.height = Hh;
  makeTargets(W, Hh); S.gasDirty = true;
}
window.addEventListener('resize', resize);

initIndex().then(() => {
  const h = readHash();
  if (h) { $('model').value = h.model; fillZ(h.model); $('zsel').value = h.zi; S.look = h.look; }
  return load($('model').value);
}).then(() => { showWelcome(true); writeHash(); })
  .catch(e => fail(String(e.message || e)));
$('model').onchange = e => { fillZ(e.target.value); load(e.target.value).catch(err => fail(String(err.message || err))); };
$('zsel').onchange = () => load($('model').value).catch(err => fail(String(err.message || err)));
