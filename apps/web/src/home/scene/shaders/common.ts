/** Shared GLSL: one uniform block, the light rig, and the way a word travels through space. */

/** Order of the twelve words in the uniform block. `words.ts` lists them in the same order. */
export const WORD_SLOTS = [
  'LIGHT',
  'KELVIN',
  'SSS',
  'CONTACT',
  'FRESNEL',
  'POM',
  'ROUGH',
  'RIM',
  'FOG',
  'BOKEH',
  'BLOOM',
  'TONE',
] as const;

export const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
layout(std140) uniform Frame {
  mat4 uVP;       // this frame, with sub-pixel jitter
  mat4 uPrev;     // the frame before, without it
  mat4 uSM;       // street lamp's view
  vec4 uCam;      // eye xyz, frame seed
  vec4 uRight;    // right * half width of the picture at distance 1
  vec4 uUp;       // up * half height
  vec4 uFwd;      // direction of the picture's centre
  vec4 uRes;      // width, height, 1/width, 1/height
  vec4 uW[3];     // the twelve words, 0..1
  vec4 uLens;     // focus distance, blur at infinity in px, gather taps, size of the picture (1 = 1608 px per unit)
  vec4 uLamp;     // bulb xyz, radius
  vec4 uWinC;     // window centre, radius
  vec4 uWinN;
  vec4 uWinU;
  vec4 uWinV;
  vec4 uRim;      // street lamp xyz
  vec4 uShellC;
  vec4 uKLamp;    // black-body colours at luminance 1
  vec4 uKSky;
  vec4 uKStreet;
  vec4 uKCity;
  vec4 uLife;     // where the head has moved to, how bright the lamp burns
  vec4 uDrip;     // a drop in the puddle: x, z, age, strength
};
#define PI 3.14159265
${WORD_SLOTS.map((name, i) => `#define W_${name} ${i}`).join('\n')}
float wd(int i) { return uW[i >> 2][i & 3]; }
float sat(float x) { return clamp(x, 0., 1.); }
float sq(float x) { return x * x; }
// 1 below lo, 0 above hi. GLSL leaves smoothstep undefined when its edges descend, so nothing here does that.
float fall(float lo, float hi, float x) { return 1. - smoothstep(lo, hi, x); }
// limit a highlight without changing its hue
vec3 cap(vec3 c, float m) { return c * min(1., m / max(max(c.r, max(c.g, c.b)), 1e-4)); }
// interleaved gradient noise, moved along every frame so that the temporal filter can average it
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * uCam.w, vec2(.06711056, .00583715)))); }
`;

/**
 * What each word is allowed to touch. `home-shaders.test.ts` holds the shaders to
 * this list, and `scripts/measure-home-words.mjs` measures it in the running scene.
 *
 *   LIGHT    which lights are on: a flat studio, or the night with a lamp in the shell
 *   KELVIN   the hue of those lights. Every lamp keeps its luminance as its light leaves it.
 *            A coloured body then filters that light, and amber passes more of a 2600 K lamp than
 *            of a white one: with SSS on, what the shell sheds on the street gains 16 %
 *   SSS      light that has travelled through a body, and where it goes next
 *   CONTACT  how much of the light from all around a near thing hides: the sky, the studio and
 *            what the street throws back. Where nothing is near it changes nothing. A lamp, the
 *            shell and the street lamp have shadows of their own, which no word switches
 *   FRESNEL  the share of light a surface reflects: its own F0 and Schlick's curve
 *   POM      the height field: where the eye's ray lands, its slope, what it hides
 *   ROUGH    one number per point: the roughness
 *   RIM      one more light, behind the snail, the same by day and by night
 *   FOG      the air between things and the eye
 *   BOKEH    the diameter of the aperture
 *   BLOOM    a share of every pixel's light, moved to its surroundings
 *   TONE     the curve from light to screen
 *
 * Pigment belongs to none of them. All of this is about a picture at rest, from one place: while
 * words change, the snail moves its eyes and the camera may lean in.
 *
 * A word is a front that starts at the window and runs outwards. Near things change first.
 */
export const TRAVEL = `
float reach(vec3 P, vec3 o) { return 1. - exp(-length(P - o) * .3); }
float front(int i, float d) {
  float p = wd(i);
  if (p >= 1.) return 1.;
  return smoothstep(0., 1., (p * 1.45 - d) / .45);
}
float arrive(int i, vec3 P) { return front(i, reach(P, uWinC.xyz)); }
`;

export const LIGHT = `
// Every colour that goes in here has luminance 1, so a new hue never makes a lamp stronger.
vec3 tint(vec3 k, float w) { return mix(vec3(1), k, w); }
#define COOL vec3(.776, 1.013, 1.530)
#define WARM vec3(1.404, .929, .514)
// Power of the bulb, and of the street lamp behind the snail as it arrives there.
#define LAMP_I 42.
#define RIM_I 1.6
// The one roughness of a plain plastic render.
#define PLASTIC .34

// Radiance of the sky. Before the first word: one flat grey card in every direction.
vec3 skyRad(vec3 d, float m, float k) {
  float y = max(d.y, 0.);
  vec3 card = vec3(.52 + .05 * y) * tint(COOL, k);
  if (m <= 0.) return card;
  vec3 c = mix(vec3(.080), vec3(.022), smoothstep(-.02, .45, y));
  c += .056 * exp(-y * 11.) * (.45 - .55 * d.z);
  c *= tint(uKSky.rgb, k * (.75 + .25 * smoothstep(0., .25, y)));
  // light pollution sits on the horizon and belongs to the street lamps
  c += .022 * exp(-y * 16.) * tint(uKCity.rgb, k);
  return mix(card, c, m);
}

// What a glossy surface sees: sky above, wet street below, and the lit ends of the road.
vec3 envRad(vec3 R, float rough, float m, float k) {
  vec3 s = skyRad(normalize(vec3(R.x, abs(R.y) + rough * .25, R.z)), m, k);
  float lo = fall(-.12 - rough * .4, .12 + rough * .4, R.y);
  s *= mix(1., .42, lo);
  float band = exp(-sq(R.y / (.1 + rough * .5))) * fall(-.8, .3, R.z);
  s += m * band * .16 * tint(uKCity.rgb, k) / (1. + rough * 3.);
  // a street lamp behind the camera: a spark in an eye, a soft sheen on skin, the same light in both
  float wide = .016 + 2. * rough * rough;
  s += m * 1.2 / wide * exp((dot(R, vec3(.08, .52, .850)) - 1.) / wide) * tint(uKCity.rgb, k);
  return s;
}

// Light from the bulb that makes it through the round window and past the cross bar.
// The blur at the window is the bulb's own size, so edges soften with distance.
float coverBar(float x, float w, float s) {
  return clamp((min(x + s, w) - max(x - s, -w)) / (2. * s), 0., 1.);
}
float windowVis(vec3 P) {
  float back = dot(uWinC.xyz - P, uWinN.xyz);
  if (back > -.01) return 0.;
  vec3 d = uLamp.xyz - P;
  float t = back / dot(d, uWinN.xyz);
  vec3 q = P + d * t - uWinC.xyz;
  vec2 uv = vec2(dot(q, uWinU.xyz), dot(q, uWinV.xyz)) / uWinC.w;
  float s = .015 + uLamp.w * t / uWinC.w;
  float r = length(uv);
  if (r > 1. + s) return 0.;
  float v = 1. - smoothstep(1. - s, 1. + s, r);
  return v * (1. - coverBar(uv.x, .078, s)) * (1. - coverBar(uv.y, .078, s));
}
vec3 lampColour(float k) { return tint(uKLamp.rgb, k) * uLife.w; }
// One lamp with a shade: a cone of light around the snail, the same for everything that stands in it.
vec3 rimLight(vec3 P, float k) {
  vec3 to = vec3(.7, .6, .2) - uRim.xyz, a = P - uRim.xyz; float span = length(to); to /= span;
  float along = dot(a, to), off = length(a - to * along) * span / max(along, 1.);
  return tint(uKStreet.rgb, k) * RIM_I * fall(.9, 3.7, off);
}

float ggx(float nh, float a2) { float d = nh * nh * (a2 - 1.) + 1.; return a2 / (PI * d * d); }
float smithV(float nl, float nv, float a2) {
  return .5 / (nl * sqrt(nv * nv * (1. - a2) + a2) + nv * sqrt(nl * nl * (1. - a2) + a2) + 1e-4);
}
// Schlick's curve from the surface's own F0, or the flat 4 % a plain plastic shader uses for everything at every angle.
vec3 fres(vec3 f0, float c, float w) { return mix(vec3(.04), f0 + (1. - f0) * pow(1. - sat(c), 5.), w); }
// For light from all sides: a rough surface shows less of the lift at a low angle.
vec3 fres(vec3 f0, float c, float rough, float w) { return mix(vec3(.04), f0 + (1. - f0) * pow(1. - sat(c), 5.) * (1. - rough * .75), w); }

float hazeAmt(float dist, float y, float w) {
  float base = 1. - exp(-dist * .00055);
  float f = 1. - exp(-dist * .0042 * (.35 + exp(-max(y, 0.) * .02)));
  return mix(base, f, w);
}
vec3 hazeCol(float m, float k) { return skyRad(vec3(0, .03, -1), m, k) * .42; }
`;

/** Percentage-closer soft shadows from the street lamp: find the blockers, size the blur by the gap. */
export const SHADOW = `
uniform sampler2D uShadow;
float rimShadow(vec3 P, vec3 N, float seed, bool soft) {
  vec4 h = uSM * vec4(P + N * .02, 1);
  vec3 s = h.xyz * .5 + .5;
  if (any(lessThan(s.xy, vec2(.002))) || any(greaterThan(s.xy, vec2(.998)))) return 1.;
  float z = s.z - .0012;
  float a = seed * 6.2831853;
  if (!soft) return step(z, textureLod(uShadow, s.xy + vec2(cos(a), sin(a)) * .009 * sqrt(fract(seed * 7.13)), 0.).r);
  float blk = 0., n = 0.;
  mat2 r = mat2(cos(a), sin(a), -sin(a), cos(a));
  for (int i = 0; i < 6; i++) {
    float f = (float(i) + .5) / 6., t = float(i) * 2.39996;
    float d = textureLod(uShadow, s.xy + r * vec2(cos(t), sin(t)) * sqrt(f) * .028, 0.).r;
    if (d < z) { blk += d; n++; }
  }
  if (n < .5) return 1.;
  float pen = clamp((z - blk / n) * .11, .0012, .03), lit = 0.;
  for (int i = 0; i < 8; i++) {
    float f = (float(i) + .5) / 8., t = float(i) * 2.39996 + 1.;
    lit += step(z, textureLod(uShadow, s.xy + r * vec2(cos(t), sin(t)) * sqrt(f) * pen, 0.).r);
  }
  return lit / 8.;
}
`;

/** The head sways; everything in front of the shell follows it, softly. */
export const SWAY = `
vec3 sway(vec3 p) { return p + uLife.xyz * smoothstep(.75, 1.95, p.x) * smoothstep(.12, .75, p.y); }
`;

export const FULLSCREEN_VS = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;
