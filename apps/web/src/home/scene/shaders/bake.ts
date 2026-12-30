/** Run once at load: the few textures the scene needs are computed on the GPU, not downloaded. */

const H = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
out vec4 o;
uvec2 pcg(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  return v ^ (v >> 16u);
}
vec2 h2(vec2 p) { return vec2(pcg(uvec2(ivec2(p) + 4096))) / 4294967295.; }
float vn(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  #define C(a, b) h2(mod(i + vec2(a, b), per)).x
  return mix(mix(C(0, 0), C(1, 0), f.x), mix(C(0, 1), C(1, 1), f.x), f.y);
}
float fbm(vec2 u, float f, int n) {
  float a = .5, s = 0., t = 0.;
  for (int i = 0; i < n; i++) { s += a * vn(u * f + float(i) * 7.3, f); t += a; a *= .5; f *= 2.; }
  return s / t;
}
// nearest and second nearest cell, and that cell's own random pair
vec4 voro(vec2 p, float per, float jit) {
  vec2 i = floor(p), f = fract(p), id = vec2(0);
  float a = 9., b = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), h = h2(mod(i + g, per));
    vec2 d = g + .5 + (h - .5) * jit - f;
    float q = dot(d, d);
    if (q < a) { b = a; a = q; id = h; } else if (q < b) b = q;
  }
  return vec4(sqrt(a), sqrt(b), id);
}
`;

export const NOISE_FS = `${H}
void main() { o = vec4(fbm(vUv, 4., 6), fbm(vUv + .37, 8., 5), vn(vUv * 64., 64.), vn(vUv * 32. + 9., 32.)); }`;

// Asphalt: big and small stones pressed into bitumen. Height first, slopes in a second pass.
export const GROUND_H_FS = `${H}
// a stone worn flat by wheels: nothing at the border between two cells, round shoulders, a level top
float dome(vec4 c) { float d = 1. - min(1.5 * (c.y - c.x) / (c.y + c.x), 1.); return sqrt(1. - d * d); }
void main() {
  vec2 w = vUv + (vec2(fbm(vUv, 9., 3), fbm(vUv + .5, 9., 3)) - .5) * .02;
  vec4 a = voro(w * 14., 14., .9), b = voro(w * 31. + 3., 31., .9), c = voro(w * 67. + 5., 67., .9);
  float ha = dome(a) * (.52 + .48 * a.z) * step(.24, a.w);
  float hb = dome(b) * (.34 + .34 * b.z), hc = dome(c) * (.18 + .2 * c.z);
  float n = fbm(vUv, 60., 3);
  float h = max(ha, max(hb, hc)) * .9 + n * .1;
  o = vec4(h, ha > max(hb, hc) ? a.z : hb > hc ? b.z : c.z, n, 1);
}`;

export const GROUND_N_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
uniform vec2 uAmp;
in vec2 vUv;
out vec4 o;
float H(vec2 d) { return texture(uTex, vUv + d).r; }
void main() {
  vec2 e = 1. / vec2(textureSize(uTex, 0));
  vec4 c = texture(uTex, vUv);
  vec2 g = vec2(H(vec2(-e.x, 0)) - H(vec2(e.x, 0)), H(vec2(0, -e.y)) - H(vec2(0, e.y))) * uAmp.x;
  g += .5 * vec2(H(vec2(-2. * e.x, 0)) - H(vec2(2. * e.x, 0)), H(vec2(0, -2. * e.y)) - H(vec2(0, 2. * e.y))) * uAmp.x * .5;
  vec3 n = normalize(vec3(g, 1));
  o = vec4(n.xy * .5 + .5, c.r, c.g);
}`;

// Snail skin: long polygonal tubercles in rows, with fine wet creases between them.
export const SKIN_H_FS = `${H}
void main() {
  vec2 w = vUv + (vec2(fbm(vUv, 5., 3), fbm(vUv + .5, 5., 3)) - .5) * .05;
  vec4 a = voro(w * 18., 18., .8);
  vec4 b = voro(w * 52., 52., .9);
  float g = smoothstep(0., .42, a.y - a.x), f = smoothstep(0., .5, b.y - b.x);
  float h = g * (.62 + .2 * a.z) * (1. - .3 * a.x * a.x) + f * .18;
  o = vec4(h, a.z, f, 1);
}`;

// Looking straight down: the highest and lowest point of everything standing on the street.
export const SLAB_VS = `#version 300 es
layout(location = 0) in vec3 aPos;
out float vY;
void main() { vY = aPos.y; gl_Position = vec4(aPos.x / 4.5, aPos.z / 3., 0., 1.); }`;
export const SLAB_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
in float vY;
out vec4 o;
void main() { o = vec4(vY, 4. - vY, 0, 1); }`;

// Ambient visibility of the street, by marching 48 real directions through that slab.
export const GROUND_AO_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
in vec2 vUv;
out vec4 o;
void main() {
  vec2 P = (vUv * 2. - 1.) * vec2(4.5, 3.);
  float wide = 0., tight = 0., key = 0., kw = 0.;
  for (int i = 0; i < 48; i++) {
    float f = (float(i) + .5) / 48., a = float(i) * 2.39996;
    float sn = sqrt(f), cs = sqrt(1. - f);
    vec3 d = vec3(cos(a) * sn, cs, sin(a) * sn);
    float open = 1., near = 1.;
    for (int j = 0; j < 12; j++) {
      float s = .012 + 2.4 * pow((float(j) + .5) / 12., 2.2);
      vec3 q = d * s;
      vec2 uv = (P + q.xz) / vec2(9., 6.) + .5;
      vec2 t = textureLod(uTex, uv, 0.).rg;
      if (t.r > 0. && q.y < t.r && q.y > 4. - t.g - .012) {
        open = 0.;
        near = min(near, smoothstep(.0, .5, s));
        break;
      }
    }
    wide += open; tight += near;
    // a soft key from above and behind, for the plain untouched scene
    float w = pow(max(dot(d, normalize(vec3(.22, .62, -.72))), 0.), 6.);
    key += open * w; kw += w;
  }
  o = vec4(wide / 48., tight / 48., key / kw, 1);
}`;
