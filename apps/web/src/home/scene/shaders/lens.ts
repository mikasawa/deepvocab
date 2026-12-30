/** Between the scene and the screen: air, lens, time, glow and film. */
import { HEAD, LIGHT, TRAVEL } from './common';

/** Fog: ten steps through the lit air around the snail, at half size. */
export const FOG_FS = `${HEAD}${TRAVEL}${LIGHT}
uniform sampler2D uShadow;
uniform sampler2D uScene, uNoise;
in vec2 vUv;
out vec4 o;
float hg(float c, float g) { float g2 = g * g; return (1. - g2) / pow(1. + g2 - 2. * g * c, 1.5) * .25 / PI; }
void main() {
  float w = wd(W_FOG);
  vec2 p = vUv * 2. - 1.;
  vec3 D = uFwd.xyz + uRight.xyz * p.x + uUp.xyz * p.y; D = normalize(D);
  float iz = texelFetch(uScene, ivec2(gl_FragCoord.xy) * 2, 0).a;
  float mid = length(uCam.xyz - vec3(0, .8, 0));
  float t0 = max(mid - 6.5, .5), t1 = min(iz > 0. ? 1. / iz : 1e4, mid + 14.);
  if (t1 <= t0) { o = vec4(0, 0, 0, 1); return; }
  const int N = 10;
  float dt = (t1 - t0) / float(N), T = 1., m = wd(W_LIGHT);
  vec3 sum = vec3(0);
  float j = ign(gl_FragCoord.xy);
  vec3 kl = lampColour(wd(W_KELVIN));
  vec3 base = skyRad(vec3(0, .35, -1), m, wd(W_KELVIN)) * .7;
  for (int i = 0; i < N; i++) {
    vec3 P = uCam.xyz + D * (t0 + (float(i) + j) * dt);
    if (P.y < 0.) break;
    float n = textureLod(uNoise, P.xz * .035 + P.y * vec2(.05, .02), 1.).r;
    float dens = (.03 + .055 * exp(-P.y * 1.1)) * smoothstep(.25, .75, n) * 1.35 * w * smoothstep(0., .6, w * 2.2 - reach(P, vec3(0, 0, -14.)));
    vec3 L = uLamp.xyz - P; float l2 = dot(L, L);
    vec3 s = base + m * windowVis(P) * kl * LAMP_I * .95 / (l2 + .25) * hg(dot(D, L) / sqrt(l2), .35);
    vec3 S = P - uShellC.xyz;
    s += m * wd(W_SSS) * kl * vec3(.62, .30, .09) * .2 / (dot(S, S) + .5);
    if (wd(W_RIM) > 0.) {
      vec4 h = uSM * vec4(P, 1); vec3 q = h.xyz * .5 + .5;
      float sh = any(greaterThan(abs(h.xy), vec2(.99))) ? 1. : step(q.z - .001, textureLod(uShadow, q.xy, 0.).r);
      s += rimLight(P, wd(W_KELVIN)) * wd(W_RIM) * sh * .3 * hg(dot(D, normalize(uRim.xyz - P)), .62);
    }
    float a = exp(-dens * dt);
    sum += T * (1. - a) * s;
    T *= a;
  }
  o = vec4(sum, T);
}`;

/** Brings the fog back to full size without letting it leak over an outline. */
export const FOG_MIX_FS = `${HEAD}
uniform sampler2D uScene, uFog;
out vec4 o;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy), top = textureSize(uFog, 0) - 1;
  vec4 c = texelFetch(uScene, at, 0);
  vec2 h = gl_FragCoord.xy * .5 - .5, f = fract(h);
  ivec2 b = ivec2(floor(h));
  vec4 sum = vec4(0); float tw = 0.;
  for (int i = 0; i < 4; i++) {
    ivec2 k = ivec2(i & 1, i >> 1), q = clamp(b + k, ivec2(0), top);
    float w = (k.x == 1 ? f.x : 1. - f.x) * (k.y == 1 ? f.y : 1. - f.y) + .02;
    w /= 1. + 260. * abs(texelFetch(uScene, q * 2, 0).a - c.a);
    sum += texelFetch(uFog, q, 0) * w; tw += w;
  }
  sum /= tw;
  o = vec4(c.rgb * sum.a + sum.rgb, c.a);
}`;

/** Signed circle of confusion in pixels: positive behind the focus, negative in front. */
const COC = `
float coc(float iz) { float c = uLens.y * (1. - uLens.x * iz); return c < 0. ? min(c + .5, 0.) : c; }`;

export const DOF_HALF_FS = `${HEAD}${COC}
uniform sampler2D uScene;
out vec4 o;
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy) * 2;
  vec3 c = vec3(0); float tw = 0., sharp = 1e3;
  for (int i = 0; i < 4; i++) {
    vec4 s = texelFetch(uScene, at + ivec2(i & 1, i >> 1), 0);
    float w = 1. / (1. + max(s.r, max(s.g, s.b)));
    c += s.rgb * w; tw += w;
    float k = coc(s.a);
    if (abs(k) < abs(sharp)) sharp = k;
  }
  o = vec4(c / tw, sharp);
}`;

/** Aperture: gather over the circle of confusion along a golden-angle spiral. */
export const DOF_FS = `${HEAD}
uniform sampler2D uHalf;
in vec2 vUv;
out vec4 o;
void main() {
  vec4 c0 = textureLod(uHalf, vUv, 0.);
  float own = abs(c0.a);
  // look a little further than this pixel's own blur, for near things that spill over it
  float R = max(own, min(uLens.y * .5, 10.)) + 1.;
  float a = ign(gl_FragCoord.xy) * 6.2831853, tot = 1., near = c0.a < 0. ? 1. : 0.;
  vec3 sum = c0.rgb;
  int n = int(uLens.z);
  for (int i = 0; i < n; i++) {
    float r = sqrt((float(i) + .5) / uLens.z) * R, t = a + float(i) * 2.39996323;
    vec4 s = textureLod(uHalf, vUv + vec2(cos(t), sin(t)) * r * uRes.zw, 0.);
    float size = abs(s.a);
    // what lies behind this pixel cannot spread over it further than the pixel's own blur
    if (s.a > c0.a) size = min(size, own * 1.5);
    float w = smoothstep(r - 1.6, r + .8, size);
    sum += mix(sum / tot, s.rgb, w); tot++;
    near += s.a < -.6 ? w : 0.;
  }
  o = vec4(sum / tot, near / tot);
}`;

export const DOF_MIX_FS = `${HEAD}${COC}
uniform sampler2D uScene, uBlur;
in vec2 vUv;
out vec4 o;
void main() {
  vec4 c = texelFetch(uScene, ivec2(gl_FragCoord.xy), 0);
  vec4 b = textureLod(uBlur, vUv, 0.);
  float own = abs(coc(c.a));
  if (own > 3. || b.a > .02) {
    vec2 e = uRes.zw * 2.;
    b = b * .4 + .15 * (textureLod(uBlur, vUv + e * vec2(1, .4), 0.) + textureLod(uBlur, vUv + e * vec2(-.4, 1), 0.) + textureLod(uBlur, vUv - e * vec2(1, .4), 0.) + textureLod(uBlur, vUv - e * vec2(-.4, 1), 0.));
  }
  o = vec4(mix(c.rgb, b.rgb, max(smoothstep(.6, 2.2, own), smoothstep(.02, .32, b.a))), c.a);
}`;

/**
 * Temporal filter. Each frame carries a different noise pattern; the history is
 * moved to where the surface is now and clamped to what the new frame can explain,
 * so motion stays clean without leaving trails.
 */
export const TEMPORAL_FS = `${HEAD}
uniform sampler2D uNow, uThen, uScene;
uniform vec2 uKeep; // weight of the new frame, and 1 to clamp the history
in vec2 vUv;
out vec4 o;
vec3 squash(vec3 c) { return c / (1. + max(c.r, max(c.g, c.b))); }
vec3 expand(vec3 c) { return c / max(1. - max(c.r, max(c.g, c.b)), 1e-3); }
void main() {
  vec3 now = texelFetch(uNow, ivec2(gl_FragCoord.xy), 0).rgb;
  if (uKeep.x >= 1.) { o = vec4(now, 1); return; }
  if (uKeep.y < .5) { o = vec4(mix(textureLod(uThen, vUv, 0.).rgb, now, uKeep.x), 1); return; }
  float iz = texelFetch(uScene, ivec2(gl_FragCoord.xy), 0).a;
  vec2 p = vUv * 2. - 1.;
  vec3 D = normalize(uFwd.xyz + uRight.xyz * p.x + uUp.xyz * p.y);
  vec4 q = uPrev * vec4(uCam.xyz + D * (iz > 0. ? 1. / iz : 4000.), 1);
  vec2 uv = q.xy / q.w * .5 + .5;
  vec3 m = vec3(0), s = vec3(0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 c = squash(textureLod(uNow, vUv + vec2(x, y) * uRes.zw, 0.).rgb);
    m += c; s += c * c;
  }
  m /= 9.; s = sqrt(max(s / 9. - m * m, 0.)) * 1.3 + .004;
  vec3 then = clamp(squash(textureLod(uThen, uv, 0.).rgb), m - s, m + s);
  float k = any(lessThan(uv, vec2(0))) || any(greaterThan(uv, vec2(1))) ? 1. : uKeep.x;
  o = vec4(expand(mix(then, squash(now), k)), 1);
}`;

/**
 * Bloom: a chain of small blurs whose weights add up to one, so the blurred picture
 * holds exactly the light of the sharp one. No threshold: bright things win by being bright.
 */
export const DOWN_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
in vec2 vUv;
out vec4 o;
vec3 S(vec2 d) { return textureLod(uTex, vUv + d * .5 * fwidth(vUv), 0.).rgb; }
void main() {
  vec3 c = S(vec2(0)) * .125;
  c += (S(vec2(-1, -1)) + S(vec2(1, -1)) + S(vec2(-1, 1)) + S(vec2(1, 1))) * .125;
  c += (S(vec2(-2, 0)) + S(vec2(2, 0)) + S(vec2(0, -2)) + S(vec2(0, 2))) * .0625;
  c += (S(vec2(-2, -2)) + S(vec2(2, -2)) + S(vec2(-2, 2)) + S(vec2(2, 2))) * .03125;
  o = vec4(c, 1);
}`;
export const UP_FS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uTex;
uniform float uMix;
in vec2 vUv;
out vec4 o;
vec3 S(vec2 d) { return textureLod(uTex, vUv + d / vec2(textureSize(uTex, 0)), 0.).rgb; }
void main() {
  vec3 c = S(vec2(0)) * .25;
  c += (S(vec2(1, 0)) + S(vec2(-1, 0)) + S(vec2(0, 1)) + S(vec2(0, -1))) * .125;
  c += (S(vec2(1, 1)) + S(vec2(-1, -1)) + S(vec2(1, -1)) + S(vec2(-1, 1))) * .0625;
  o = vec4(c, uMix);
}`;

/**
 * The film curve. `contrast` steepens it, which alone would pull middle grey down, so
 * `middle` puts an 18 % grey back where a plain screen shows it: the curve bends the
 * light and does not dim it.
 */
export const FILM = { middle: 2.779, contrast: 2 } as const;
/** How much of the light that goes through the glass is scattered into the glow. */
export const BLOOM_SHARE = 0.06;

/** The print: glow, film curve, and the seam between the bare picture and the finished one. */
export const FINAL_FS = `${HEAD}
uniform sampler2D uHdr, uBloom, uBare;
uniform vec4 uOut;   // width, height, window x, window y
uniform float uSplit; // left of this share of the width, the picture without its words
in vec2 vUv;
out vec4 o;
vec3 srgb(vec3 x) { return mix(12.92 * x, 1.055 * pow(max(x, vec3(1e-6)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), x)); }
// AgX (Troy Sobotka), polynomial fit by Benjamin Wrensch, with a firmer print contrast
float curve(float v) {
  v = (clamp(log2(max(v, 1e-10)), -12.47393, 4.026069) + 12.47393) / 16.5;
  float x2 = v * v, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
}
vec3 agx(vec3 c) {
  c *= ${FILM.middle.toFixed(3)};
  const mat3 m = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  const mat3 i = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  vec3 v = m * c;
  v = pow(max(vec3(curve(v.r), curve(v.g), curve(v.b)), vec3(0)), vec3(${FILM.contrast.toFixed(3)}));
  float l = dot(v, vec3(.2126, .7152, .0722));
  v = i * (l + 1.48 * (v - l));
  // AgX lets hot amber drift to pink. Most of the result keeps the hue the lamp really has.
  float top = max(c.r, max(c.g, c.b)), t = pow(max(curve(top), 0.), ${FILM.contrast.toFixed(3)});
  vec3 hue = c / max(top, 1e-5);
  hue = mix(hue, vec3(1), smoothstep(3., 24., top) * .7);
  return clamp(mix(v, srgb(hue * pow(t, 2.2)), .65), 0., 1.);
}
void main() {
  float asp = uOut.x / uOut.y;
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  if (vUv.x < uSplit) { o = vec4(srgb(clamp(textureLod(uBare, vUv, 0.).rgb, 0., 1.)) + n / 255., 1); return; }
  vec3 c = textureLod(uHdr, vUv, 0.).rgb;
  // glass scatters a small share of the light that goes through it. What the glow gains, the source loses.
  if (wd(W_BLOOM) > 0.) c = mix(c, textureLod(uBloom, vUv, 0.).rgb, ${BLOOM_SHARE.toFixed(3)} * wd(W_BLOOM));
  float d = length((vUv - uOut.zw) * vec2(asp, 1.)) / (asp + .3);
  float wt = smoothstep(0., 1., (wd(W_TONE) * 1.45 - d) / .45);
  vec3 raw = srgb(clamp(c, 0., 1.));
  if (wt > 0.) raw = mix(raw, agx(c), wt);
  o = vec4(raw + n / 255., 1);
}`;
