/** Everything solid near the camera: skin, shell, brass, leaves, stones, and the lit room. */
import { HEAD, LIGHT, SHADOW, SWAY, TRAVEL } from './common';

/** One surface shader, compiled once per material so that each program stays small. */
export type Material = 'SKIN' | 'SHELL' | 'BRASS' | 'LEAF' | 'STONE';

/** uMir = -1 draws the same world upside down below the street: that is the wet reflection. */
export const solidVS = (material: Material) =>
  `${HEAD}${SWAY}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNor;
layout(location = 2) in vec4 aData;
uniform float uMir;
uniform float uStalk;      // 1 = bend a tube along a live curve: that is an eye stalk
uniform vec4 uA, uB, uC;   // root + radius, bend + bulb radius, tip
out vec3 vP; out vec3 vN; out vec4 vD;
#ifdef SKIN
// Profile of a stalk: distance along it and radius there. The bulb swells out of the neck.
vec2 profile(float s, float len) {
  float e = uB.w, x, ball;
  if (s < .55) { x = s / .55 * (len - e * .8); ball = 0.; }
  else { float th = .6435 + (s - .55) / .45 * (PI - .6435); x = len - e * cos(th); ball = e * sin(th); }
  float neck = mix(uA.w, uB.w * .5, smoothstep(0., .8, x / len)) * (1. - smoothstep(len - e * .3, len + e * .4, x));
  ball = max(ball, sqrt(max(e * e - sq(x - len), 0.)));
  float h = max(e * .5 - abs(neck - ball), 0.) / (e * .5);
  neck *= 1. + 1.05 * exp(-x * 7.5);  // the root spreads into the head
  float r = max(neck, ball) + h * h * e * .125 * fall(len, len + e, x);
  return vec2(x, s >= 1. ? 0. : r);
}
void stalk() {
  float s = aPos.x, len = length(uC.xyz - uB.xyz) + length(uB.xyz - uA.xyz);
  vec2 p = profile(s, len), p0 = profile(max(s - .004, 0.), len), p1 = profile(min(s + .004, 1.), len);
  vec2 g = p1 - p0;
  float t = p.x / len, tc = clamp(t, 0., 1.);
  vec3 c = mix(mix(uA.xyz, uB.xyz, tc), mix(uB.xyz, uC.xyz, tc), tc);
  vec3 d = normalize(mix(uB.xyz - uA.xyz, uC.xyz - uB.xyz, tc));
  c += d * (t - tc) * len;
  vec3 x = normalize(cross(d, vec3(0, 0, 1))), y = cross(d, x);
  vec3 q = x * cos(aPos.y) + y * sin(aPos.y);
  vP = c + q * p.y;
  vN = normalize(q * max(g.x, 1e-5) - d * g.y);
  vD = vec4(s, aPos.y, 0, 1);
}
#endif
void main() {
  vP = sway(aPos); vN = aNor; vD = aData;
#ifdef SKIN
  if (uStalk > 0.) stalk();
#endif
  gl_Position = uVP * vec4(vP.x, vP.y * uMir, vP.z, 1);
}`.replace('#version 300 es', `#version 300 es\n#define ${material}`);

export const SHADOW_VS = `${HEAD}${SWAY}
layout(location = 0) in vec3 aPos;
void main() { gl_Position = uSM * vec4(sway(aPos), 1); }`;
export const SHADOW_FS = `#version 300 es
precision mediump float;
void main() {}`;

/**
 * Pigment, relief, roughness and how light sinks in. The pigment is always there,
 * as on a painted toy. A word may only touch what the list in `common.ts` gives it.
 */
const MATERIALS: Readonly<Record<Material, string>> = {
  SHELL: `
  float turn = vD.x, phi = vD.y, lip = smoothstep(4.66, 4.695, turn), inner = vD.w;
  vec2 g = vec2(turn * 5.5, phi * .09);
  float growth = texture(uNoise, g).r, fine = texture(uNoise, g * vec2(5., 1.3)).g;
  float varix = smoothstep(.62, .74, texture(uNoise, vec2(turn * 1.1, .3)).r);
  // spiral bands sit at fixed places on the tube, as they do in a garden snail
  float wob = (growth - .5) * .16, b = 0.;
  b += fall(.1, .17, abs(phi - 1.28 + wob)) * .8;
  b += fall(.16, .25, abs(phi - .62 + wob));
  b += fall(.07, .13, abs(phi - .12 + wob)) * .75;
  b += fall(.17, .27, abs(phi + .52 + wob)) * .9;
  b *= .72 + .5 * smoothstep(.3, .7, fine);
  b *= fall(4.56, 4.68, turn) * smoothstep(.9, 2.4, turn);
  cover = sat(b);
  vec3 horn = mix(vec3(.62, .42, .21), vec3(.78, .62, .40), growth);
  horn = mix(horn, vec3(.38, .22, .10), varix * .45);
  horn = mix(horn, vec3(.86, .76, .60), lip);
  alb = mix(horn, vec3(.13, .062, .03), cover * .92);
  // the seam between one turn and the next stays dark
  float seam = fall(1.45, 1.95, abs(phi));
  ao = mix(.35, 1., seam) * mix(.45, 1., sat(P.y * .85)) * (1. - .6 * sat(inner * 2. - .5));
  rough = mix(PLASTIC, .17 + .3 * fine + .1 * cover, wR);
  vec3 T = normalize(cross(uShellC.xyz - P, N) + 1e-4);
  float r1 = texture(uNoise, g + vec2(.012, 0)).r - texture(uNoise, g - vec2(.012, 0)).r;
  float r2 = texture(uNoise, g * vec2(5., 1.3) + vec2(.02, 0)).g - texture(uNoise, g * vec2(5., 1.3) - vec2(.02, 0)).g;
  N = normalize(N + T * (r1 * 1.5 + r2 * .34) * wP);
  // light sinks into the wall and is absorbed on the way, per channel (Beer-Lambert)
  float path = .44 + .84 * sqrt(lampD2) + .30 * max(4.17 - turn, 0.) + varix * .4 + (1. - growth) * .5 + (.5 - fine) * .95;
  path += .9 * (1. - seam) + .5 * lip;        // two walls overlap along the seam, the lip is thick
  path *= mix(1., 1. / (abs(dot(N, V)) + .28), .55); // the wall is longer seen side-on
  sig = vec3(.42, .68, 1.6) * path + cover * vec3(2.6, 3.4, 4.4);
  // the bulb. The shade of the lamp keeps some of its light off the lower wall
  glow = wL * 2.3 / (lampD2 + .32) * exp(-sig) * (.72 + .28 * smoothstep(-.9, .5, vN.y)) * kl;`,

  SKIN: `
  bool stalk = vD.w > .5;
  vec3 an = abs(N);
  float side = an.z * an.z / (an.z * an.z + an.y * an.y + .02);
  // the tip of a stalk is smooth, its root is still the skin of the head
  float grown = stalk ? smoothstep(.02, .34, vD.x) : 0., eyeW = stalk ? smoothstep(.62, .70, vD.x) : 0.;
#define SIDE(q) vec2(q.x * .58 + q.y * .25, q.y * 1.25 - q.x * .2)
#define TOP(q) vec2(q.x * .58, q.z * 1.25 + .31)
  vec4 s1 = texture(uSkin, SIDE(P)), s2 = texture(uSkin, TOP(P));
  if (wP > 0. && !stalk) {
    // one step down into the height map along the eye's own line, so folds hide what is behind them
    vec3 q = P - V / (abs(dot(N, V)) + .4) * (1. - mix(s2.z, s1.z, side)) * .03 * wP;
    s1 = texture(uSkin, SIDE(q)); s2 = texture(uSkin, TOP(q));
  }
  vec4 s = mix(s2, s1, side);
  float fineAmt = wP * (1. - .8 * grown) * (1. - eyeW), skirt = stalk ? 0. : vD.z;
  vec3 bump = vec3(s.x - .5, 0, 0) + mix(vec3(0, 0, s2.y - .5), vec3(0, s1.y - .5, 0), side);
  // the edge of the sole is pleated
  float pleat = sin(P.x * 46. + 3. * sin(P.x * 5.));
  bump = mix(bump, vec3(cos(P.x * 46. + 3. * sin(P.x * 5.)) * .16, 0, 0), skirt * .8);
  N = normalize(N + bump * 1.5 * fineAmt);
  ao = stalk ? mix(.5, 1., grown) : mix(sat(vD.y), 1., .05) * mix(.22, 1., smoothstep(.0, .3, P.y));
  // folds see less of the light around them
  cav = mix(1., .4 + .6 * smoothstep(.05, .45, s.z), fineAmt * (1. - skirt));
  cav *= mix(1., .8 + .2 * pleat, skirt * fineAmt);
  // darker back, pale foot
  float back = smoothstep(.18, .75, P.y) * smoothstep(-.2, .9, vN.y);
  vec3 skin = mix(vec3(.46, .385, .285), vec3(.25, .20, .16), back);
  skin = mix(skin, vec3(.62, .52, .39), max(skirt, fall(.03, .11, P.y) * .6));
  alb = skin * (.92 + .14 * s.w);
  thick = stalk ? .26 : clamp(vD.x, .08, 1.);
  sig = vec3(1.05, 1.75, 2.6);
  rough = .2 + .22 * (1. - s.z);
  if (stalk) {
    alb = mix(alb, vec3(.32, .25, .19) * (.88 + .22 * s.w), grown);
    // the eye: a dark cup inside a clear bulb, showing through from every side
    wide = mix(.18, .08, eyeW);
    float cup = smoothstep(.60, .78, sat(dot(vN, V))) * eyeW * uEye;
    alb = mix(alb, vec3(.012), cup * .97);
    rough = mix(mix(rough, .42, grown), .05, eyeW);
    thick = mix(thick, 1.4, cup);
  }
  rough = mix(PLASTIC, rough, wR);`,

  BRASS: `
  // brass is brass because of what it reflects: 80 % of the red, a quarter of the blue
  f0 = vec3(.80, .56, .28); alb = f0;
  rough = mix(PLASTIC, .26 + .2 * texture(uNoise, P.xy * 1.7).g, wR);
  // the wall hides nothing from what faces away from it
  ao = mix(.6, 1., sat(dot(vN, uWinN.xyz)));`,

  LEAF: `
  float r = vD.x, t = vD.y, vein = fall(.004, .012, r * abs(sin(t)));
  for (int i = 0; i < 4; i++) {
    float q = t - (i < 2 ? .86 : 1.75) * (i % 2 == 0 ? 1. : -1.);
    vein = max(vein, fall(.003, .010, r * abs(sin(q)) + step(cos(q), 0.)));
  }
  vein = max(vein, .45 * fall(.0, .10, abs(fract(r * 9. - abs(sin(t * 3.4)) * 1.2) - .5)));
  vec2 lq = vec2(sin(t), cos(t)) * r;
  float blotch = texture(uNoise, lq * .55).r;
  vec3 lf = mix(vec3(.46, .12, .02), vec3(.62, .33, .05), smoothstep(.38, .62, blotch));
  lf = mix(lf, vec3(.16, .07, .03), smoothstep(.56, .70, texture(uNoise, lq * .9 + .4).g) + .5 * smoothstep(.85, 1., vD.z));
  alb = lf * (1. - .35 * vein);
  thick = .15 + .28 * vein; sig = vec3(.5, 1.7, 4.2);
  rough = mix(PLASTIC, .42 + .3 * blotch, wR);
  ao = mix(.3, 1., smoothstep(0., .16, P.y));`,

  STONE: `
  float n = texture(uNoise, P.xz * .9 + P.y).g;
  alb = vec3(.35, .34, .325) * (.6 + .9 * n);
  N = normalize(N + (vec3(n, texture(uNoise, P.zy * 1.1).g, texture(uNoise, P.xy * 1.2).g) - .5) * .7 * wP);
  ao = mix(.2, 1., vD.x);
  rough = mix(PLASTIC, .3 + .3 * n, wR);`,
};

export const solidFS = (material: Material) =>
  `${HEAD}${TRAVEL}${LIGHT}${SHADOW}
in vec3 vP; in vec3 vN; in vec4 vD;
uniform float uMir;
uniform sampler2D uSkin, uNoise;
uniform float uEye;
out vec4 o;

void main() {
  if (uMir < 0. && vP.y < 0.) discard;
  vec3 P = vP, eye = vec3(uCam.x, uCam.y * uMir, uCam.z);
  vec3 V = eye - P; float dist = length(V); V /= dist;
  vec3 N = normalize(vN + vec3(0, 1e-5, 0));
#if defined(SHELL) || defined(BRASS) || defined(LEAF)
  if (dot(N, V) < 0.) N = -N;
#endif
#ifdef SHELL
  // the opening cut into the wall for the window
  { vec3 w = P - uWinC.xyz; float a = dot(w, uWinN.xyz);
    if (a > -.3 && length(w - a * uWinN.xyz) < uWinC.w + .012) discard; }
#endif
  float wL = arrive(W_LIGHT, P), wC = arrive(W_CONTACT, P), wS = arrive(W_SSS, P), wF = arrive(W_FRESNEL, P);
  float wK = arrive(W_KELVIN, P), wR = arrive(W_ROUGH, P), wB = arrive(W_RIM, P), wP = arrive(W_POM, P);

  vec3 alb = vec3(.46), f0 = vec3(.045), sig = vec3(0), glow = vec3(0);
  float rough = PLASTIC, thick = 1., ao = 1., cav = 1., cover = 0., wide = .18;
  vec3 dl = P - uLamp.xyz; float lampD2 = dot(dl, dl);
  vec3 kl = lampColour(wK);
  ${MATERIALS[material]}
  ao = mix(1., ao, wC);
  float nv = sat(dot(N, V));

  // the flat studio: a grey card all around and a flash on the camera. Or the open night sky.
  vec3 day = vec3(.44 + .05 * N.y) * tint(COOL, wK), flash = (1. - wL) * tint(WARM, wK);
  vec3 night = 2.1 * (skyRad(normalize(N + vec3(0, .9, 0)), 1., wK) + .35 * skyRad(vec3(0, 1, 0), 1., wK)) * (.62 + .38 * N.y);
  vec3 dif = mix(day, night, wL) * ao * cav + flash * .44 * nv;

  // the lit patch on the street throws light back up at the snail
  vec3 pc = vec3(uWinC.x + uWinN.x * 1.6, 0., uWinC.z + 1.6) - P;
  float pd = dot(pc, pc);
  float bounce = sat(dot(N, pc) / sqrt(pd) * .8 + .2) * sat(pc.y + 1.) / (1. + pd);
  dif += wL * kl * .4 * bounce * ao * cav;
  // the pool of window light itself, for the things standing in it
  vec3 LL = uLamp.xyz - P; float ld2 = dot(LL, LL); LL /= sqrt(ld2);
#ifndef SHELL
  dif += wL * windowVis(P) * LAMP_I / PI / (ld2 + .1) * kl * sat(dot(N, LL));
#endif

  // the flash leaves the hot spot every plastic render has
  vec3 spec = flash * min(1.4 * ggx(sat(dot(N, normalize(V + vec3(-.10, .22, 0)))), sq(sq(max(rough, .2)))) * fres(f0, 1., wF), 2.2);
#ifndef SHELL
  { // the glowing shell is a lantern for the body under it
    vec3 sd = uShellC.xyz + vec3(.05, -.15, .3) - P; float s2 = dot(sd, sd);
    vec3 lantern = wL * wS * kl * vec3(.50, .43, .31) * .34 / (s2 + .2);
    dif += lantern * sat(dot(N, sd) / sqrt(s2) * .7 + .3);
    // the same lantern as a highlight: wet skin, and a catchlight in each eye
    vec3 Ls = sd / sqrt(s2), Hs = normalize(Ls + V); float al = sq(max(rough, .16) + wide);
    spec += cap(lantern * 5. * ggx(sat(dot(N, Hs)), al * al) * sat(dot(N, Ls) + .1) * fres(f0, dot(V, Hs), wF), 1.6);
#ifdef SKIN
    // and some of it runs through the flesh, out of the mouth of the shell
    float run = length((P - vec3(.3, .75, .15)) * vec3(1, 1.05, 1));
    glow += .34 * wL * kl * exp(-run * vec3(2.2, 2.6, 3.4)) * mix(1., .55, thick);
#endif
  }
#endif

  // street lamp from behind
  if (wB > 0.) {
    vec3 L = normalize(uRim.xyz - P), H = normalize(L + V);
    vec3 ks = wB * rimLight(P, wK);
    float sh = rimShadow(P, normalize(vN), ign(gl_FragCoord.xy), false);
#ifdef SKIN
    if (stalk) sh = mix(sh, 1., smoothstep(.06, .24, vD.x));
#endif
    sh *= smoothstep(.005, .07, P.y);
    float nl = sat(dot(N, L)), a2 = sq(sq(max(rough, .12)));
#if defined(SKIN) || defined(LEAF) || defined(SHELL)
    // light that entered on the lit side comes out a little past its edge: spread wider, none added
    dif += ks * mix(nl * sh, sat((dot(N, L) + .15) / 1.15) / 1.15 * mix(sh, 1., .12), wS);
#else
    dif += ks * nl * sh;
#endif
    spec += cap(ks * sh * nl * PI * ggx(sat(dot(N, H)), a2) * smithV(nl, nv + .05, a2) * fres(f0, dot(V, H), wF), 3.5) * smoothstep(0., .12, nv);
#if defined(SKIN) || defined(LEAF)
    // flesh lets the lamp through where it is thin
    float through = pow(sat(dot(-V, normalize(L + N * .35))), 3.) + .22;
    glow += ks * through * exp(-sig * thick * 3.6) * vec3(1., .82, .66) * .5;
#elif defined(SHELL)
    glow += ks * .10 * exp(-sig * .8) * sat(.4 - dot(N, L));
#endif
  }
  // the grey card behind them shines through thin things as well, so the word works on its own too
#ifdef SHELL
  glow += (1. - wL) * .5 * exp(-sig * .6) * tint(COOL, wK);
#else
  glow += (1. - wL) * .34 * exp(-sig * thick * 1.6) * vec3(1., .72, .5) * tint(COOL, wK);
#endif

  vec3 R = reflect(-V, N);
  float open = sat(pow(nv + ao, exp2(-14. * rough - 1.)) - 1. + ao) * cav;
  vec3 env = envRad(R, rough, wL, wK);
  // the lit patch, seen in the wet skin
  env += wL * kl * 1.9 * pow(sat(dot(R, normalize(pc))), mix(24., 5., rough)) / (1. + .4 * pd);
#ifdef BRASS
  // the sleeve holds the bulb on the inside, and is set into a glowing wall
  vec3 lamp = wL * kl * (sat(dot(N, LL)) * .45 / (ld2 + .12) + wS * vec3(1., .8, .5) * .2) * cav;
#else
  const vec3 lamp = vec3(0);
#endif
  vec3 F = fres(f0, nv, rough, wF);
  vec3 c = dif * alb * (1. - F) + spec + (env * open + lamp) * F;
#if defined(SKIN) || defined(LEAF) || defined(SHELL)
#ifdef SKIN
  if (stalk) glow *= mix(.3, 1., smoothstep(0., .3, vD.x));
#endif
  c += glow * wS;
#endif
  c = mix(c, hazeCol(wL, wK), 1. - exp(-dist * .0016 * wd(W_FOG)));
  o = vec4(min(max(c, vec3(0)), vec3(60)), 1. / dist);
}`.replace('#version 300 es', `#version 300 es\n#define ${material}`);

export const PANE_VS = `${HEAD}${SWAY}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNor;
uniform float uMir;
out vec3 vP; out vec3 vN;
void main() {
  vP = sway(aPos); vN = aNor;
  gl_Position = uVP * vec4(vP.x, vP.y * uMir, vP.z, 1);
}`;

/**
 * Looking in through the window: a small room, traced per pixel.
 *
 * No branches and no division by zero in here, on purpose. With them, the first draw of this
 * shader took down Chrome's graphics process on Windows (GeForce RTX 4070 Ti, Direct3D 11),
 * and every window of the browser blinked.
 */
export const PANE_FS = `${HEAD}${TRAVEL}${LIGHT}
in vec3 vP; in vec3 vN;
uniform float uMir;
out vec4 o;
float box2(vec2 p, vec2 b) { p = abs(p) - b; return max(p.x, p.y); }
void main() {
  vec3 eye = vec3(uCam.x, uCam.y * uMir, uCam.z);
  vec3 D = normalize(vP - eye), rel = vP - uWinC.xyz;
  vec3 p = vec3(dot(rel, uWinU.xyz), dot(rel, uWinV.xyz), 0);
  vec3 d = vec3(dot(D, uWinU.xyz), dot(D, uWinV.xyz), dot(D, -uWinN.xyz));
  vec3 ahead = step(0., d), way = ahead * 2. - 1.;
  d = way * max(abs(d), vec3(1e-4));
  float wL = arrive(W_LIGHT, vP), wF = arrive(W_FRESNEL, vP), wK = arrive(W_KELVIN, vP);
  vec3 kl = tint(uKLamp.rgb, wK);
  // room: |x| < .34, -.24 < y < .32, 0 < z < .62
  vec3 hi = vec3(.34, .32, .62), lo = vec3(-.34, -.24, -1.);
  vec3 t3 = (mix(lo, hi, ahead) - p) / d;
  float t = min(t3.x, min(t3.y, t3.z));
  vec3 q = p + d * t;
  // which wall the ray ends on: a side, floor or ceiling, or the back
  float side = step(t3.x, min(t3.y, t3.z)), level = (1. - side) * step(t3.y, t3.z), back = 1. - side - level;
  float ground = level * (1. - ahead.y);
  vec3 n = -way * vec3(side, level, back);
  vec3 bulb = vec3(0., .135, .36);
  // panelling along the lower wall, a rail above it
  float u = mix(q.z, q.x, back);
  float low = fall(-.074, -.068, q.y);
  vec3 alb = mix(vec3(.72, .60, .42), vec3(.33, .20, .11) * (.7 + .3 * smoothstep(.0, .12, abs(fract(u * 11.) - .5))), low);
  alb = mix(alb, vec3(.22, .12, .06), fall(.004, .007, abs(q.y + .066)));
  // a picture on the back wall
  float f = box2(q.xy - vec2(.15, .085), vec2(.05, .042)), canvas = back * step(f, -.009);
  alb = mix(alb, vec3(.12, .07, .04), back * step(f, 0.));
  alb = mix(alb, vec3(.62, .58, .48), canvas);
  alb = mix(alb, vec3(.20, .26, .22), canvas * step(q.y, .075 + .014 * sin(q.x * 60.)));
  alb = mix(alb, vec3(.36, .20, .10) * (.75 + .35 * step(.5, fract(q.x * 14.))), ground);
  vec3 l = bulb - q; float l2 = dot(l, l);
  float E = sat(dot(n, l) / sqrt(l2)) / (l2 + .03);
  // what the lamp lights, how much of its light gets there, and what shines by itself
  float lamp = E * .16 + .34; vec3 shine = vec3(0);
  // an armchair, cut from a plane across the room
  float tc = (.44 - p.z) / d.z; vec2 c = (p + d * tc).xy - vec2(-.10, -.135);
  float ch = min(box2(c - vec2(0, .035), vec2(.058, .075)) - .02, box2(c - vec2(0, -.03), vec2(.092, .045)) - .014);
  float chair = step(ch, 0.) * step(tc, t);
  alb = mix(alb, vec3(.24, .07, .045), chair);
  lamp = mix(lamp, .16 + .5 * fall(-.02, .0, ch) * sat(.5 + c.y * 7.), chair);
  // cord, shade and bulb
  float tb = (bulb.z - p.z) / d.z; vec2 b = (p + d * tb).xy - bulb.xy;
  float cord = step(abs(b.x), .0035) * step(0., b.y);
  alb = mix(alb, vec3(.02), cord); lamp = mix(lamp, 1., cord);
  float r = length(b * vec2(1., .92));
  float shade = step(max(abs(b.x) - .028 - (.062 - b.y) * .62, abs(b.y - .045) - .022), 0.);
  alb = mix(alb, vec3(.95, .62, .28), shade); lamp = mix(lamp, 1.4, shade);
  shine += vec3(1.) * fall(.024, .031, r) * 20. + .009 / (r * r + .004);
  // someone else lives here, and sits on the sill
  vec2 s = p.xy + d.xy / d.z * .035 - vec2(.092, -.2);
  float cat = length((s - vec2(.004, .040)) * vec2(1.05, .74)) - .0455;          // haunches
  cat = min(cat, length((s - vec2(-.004, .085)) * vec2(1.25, .8)) - .029);      // shoulders
  cat = min(cat, length((s - vec2(-.010, .127)) * vec2(.94, 1.08)) - .0285);    // head
  vec2 ear = vec2(abs(s.x + .010) - .0185, s.y - .150);
  cat = min(cat, max(abs(ear.x) * .88 + ear.y * .48 - .0065, -ear.y - .02));
  float swing = uWinN.w, curl = s.x - .066 - .013 * sin(s.y * 34. + swing);
  cat = min(cat, max(abs(curl) - .0072, abs(s.y - .034) - .036));
  float fur = fall(-.0025, .0025, cat);
  alb = mix(alb, vec3(.050, .030, .020) + .22 * smoothstep(-.012, .001, cat) * smoothstep(.0, .1, s.y), fur);
  lamp = mix(lamp, 1., fur); shine *= 1. - fur;
  vec3 lit = (alb * lamp * 2. + shine) * kl * 1.25 * uLife.w + alb * .012;
  // with the lamp out, only its eyes are left
  vec2 iris = vec2(abs(s.x + .010) - .0112, s.y - .128);
  lit += (1. - uLife.w) * vec3(.55, .75, .18) * fall(.0032, .0052, length(iris * vec2(1., 1.25)));
  // by day the bulb is off and the room is as evenly lit as the street
  vec3 flat_ = alb * .9 * tint(COOL, wK);
  // the glass
  vec3 N = normalize(vN), V = -D;
  N = normalize(N + (uWinU.xyz * p.x + uWinV.xyz * p.y) * .5);  // blown, so never quite flat
  vec3 F = fres(vec3(.045), dot(N, V), wF);
  vec3 c0 = mix(flat_, lit, wL);
  c0 = c0 * (1. - F) + envRad(reflect(-V, N), .05, wL, wK) * F;
  o = vec4(c0, 1. / length(vP - eye));
}`;
