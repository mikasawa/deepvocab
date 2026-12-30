/** The wet street under the snail. */
import { HEAD, LIGHT, SHADOW, TRAVEL } from './common';

export const GROUND_VS = `${HEAD}
layout(location = 0) in vec2 aPos;
out vec3 vP;
void main() { vP = vec3(aPos.x * 900., 0, aPos.y * 900. - 500.); gl_Position = uVP * vec4(vP, 1); }`;

/** World units to texture repeats, and how deep the stones are cut. */
const SCALE = '.235';
const RELIEF = '.095';

export const GROUND_FS = `${HEAD}${TRAVEL}${LIGHT}${SHADOW}
in vec3 vP;
uniform sampler2D uGround, uNoise, uRefl, uAO;
uniform float uMips;
out vec4 o;
#define SCL ${SCALE}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 P = vP, V = uCam.xyz - P; float dist = length(V); V /= dist;
  float wL = arrive(W_LIGHT, P), wC = arrive(W_CONTACT, P), wS = arrive(W_SSS, P), wF = arrive(W_FRESNEL, P);
  float wK = arrive(W_KELVIN, P), wR = arrive(W_ROUGH, P), wB = arrive(W_RIM, P), wP = arrive(W_POM, P);
  float seed = ign(gl_FragCoord.xy), rnd = hash(gl_FragCoord.xy + uCam.w * vec2(7.31, 3.17));
  vec2 uv = P.xz * SCL, dx = dFdx(uv), dy = dFdy(uv);

  // parallax occlusion: walk the view ray down into the height field, then refine once
  float amp = ${RELIEF} * wP * fall(14., 34., dist), depth = 0.;
  if (amp > .001) {
    vec2 dir = -V.xz / max(V.y, .06) * amp * SCL;
    float h0 = 1., d0 = 0., d1 = 0., h = 1.;
    for (int i = 0; i <= 14; i++) {
      d1 = (float(i) + seed * .5) / 14.5;
      h = textureGrad(uGround, uv + dir * d1, dx, dy).b;
      if (1. - d1 <= h) break;
      h0 = h; d0 = d1;
    }
    float a = (1. - d0) - h0, b = h - (1. - d1);
    depth = mix(d0, d1, sat(a / max(a + b, 1e-4)));
    uv += dir * depth;
    P.xz = uv / SCL;
  }
  vec4 g = textureGrad(uGround, uv, dx, dy);
  float height = g.b;
  vec4 nz = texture(uNoise, P.xz * .021 + vec2(.13, .42));
  float grit = texture(uNoise, P.xz * .9).g;

  // water lies in the low places
  float low = nz.r * .62 + texture(uNoise, P.xz * .061 + .3).r * .38;
  float level = smoothstep(.47, .60, low) * 1.05;
  // one puddle lies where the shell can be seen in it
  vec2 pq = (P.xz - vec2(-1.2, 3.7)) / vec2(2.5, 2.8);
  level = max(level, 1.15 * fall(.45, 1.15, length(pq) + (nz.g - .5) * .9));
  // the snail leaves its own wet line
  float trail = fall(.16, .34, abs(P.z - .1 - .22 * sin(P.x * .5 + .9) * fall(-5., -2.4, P.x))) * fall(-2.7, -1.9, P.x) * smoothstep(-16., -5., P.x);
  level = max(level, trail * .62);
  float water = smoothstep(-.03, .05, level - height);

  vec2 s = (g.rg * 2. - 1.);
  // a street without relief is a photograph of stones on a flat board
  vec3 N = normalize(vec3(s.x * wP * 1.15, 1., s.y * wP * 1.15));
  N = normalize(N + vec3(grit - .5, 0., nz.g - .5) * .16 * wP);
  vec2 still = (nz.ba - .5) * .02;
  if (uDrip.w > 0.) {
    vec2 q = P.xz - uDrip.xy; float r = length(q), x = r * 9. - uDrip.z * 13.;
    still += q / max(r, .05) * sin(x) * exp(-x * x * .05) * uDrip.w * .09;
  }
  N = normalize(mix(N, vec3(still.x, 1., still.y), water));

  // pigment: bluish and yellowish stones, soaked, darker between them, and darker again under water
  vec3 alb = mix(vec3(.94, .99, 1.07), vec3(1.10, 1., .86), g.a) * (.045 + .05 * smoothstep(.1, .5, height) * (.6 + .7 * g.a));
  alb *= (.75 + .5 * grit) * mix(1., .42, water);
  float rough = mix(PLASTIC, mix(.24 + .28 * grit, .035, water), wR);
  const vec3 f0 = vec3(.025);

  vec4 aoT = texture(uAO, P.xz / vec2(9., 6.) + .5);
  float inside = step(abs(P.x), 4.45) * step(abs(P.z), 2.95);
  aoT = mix(vec4(1), aoT, inside);
  float ao = mix(1., pow(aoT.r, 2.4) * mix(.03, 1., aoT.g * aoT.g) * mix(.08, 1., aoT.b), wC);
  // low places see less of the light around them
  float cav = mix(1., mix(.35, 1., smoothstep(0., .5, height)), wP);

  vec3 kl = lampColour(wK);
  // the flat studio from above, with its key; or the open night sky
  vec3 day = 3.4 * (.62 * tint(COOL, wK) + .28 * mix(1., aoT.b, wC) * tint(WARM, wK));
  vec3 night = 2.4 * (skyRad(vec3(0, .6, 0), 1., wK) * .7 + skyRad(vec3(0, .1, -1), 1., wK) * .45);
  vec3 dif = mix(day, night, wL) * ao * mix(1., cav, .7);

  // window light, with the stones throwing their own small shadows
  vec3 LL = uLamp.xyz - P; float ld2 = dot(LL, LL); LL /= sqrt(ld2);
  float vis = windowVis(P);
  if (vis > .003 && amp > .001) {
    vec2 ld = LL.xz / LL.y * amp * SCL; float hh = 1. - depth, occ = 0.;
    for (int i = 0; i < 5; i++) {
      float f = (float(i) + .35 + seed * .6) / 5.; f *= .8;
      float hs = textureGrad(uGround, uv + ld * f * (1. - hh + .25), dx, dy).b;
      occ = max(occ, (hs - hh - f * (1. - hh + .25)) * 5.);
    }
    vis *= 1. - sat(occ) * .85;
  }
  vec3 winE = wL * LAMP_I / PI / (ld2 + .1) * kl * vis;
  dif += winE * sat(dot(N, LL));

  // colour spilling out of the glowing shell
  vec3 sd = uShellC.xyz + vec3(0, -.1, .25) - P; float s2 = dot(sd, sd);
  // the body stands between the shell and the street under it, whatever is said
  vec3 lantern = wL * wS * kl * vec3(.60, .36, .15) * .8 / (s2 + .3) * aoT.r;
  dif += lantern * sat(dot(N, sd) / sqrt(s2));

  float nv = sat(dot(N, V)), a2 = sq(sq(max(rough, .11)));
  vec3 spec = vec3(0);
  {
    vec3 H = normalize(LL + V); float nl = sat(dot(N, LL));
    spec += cap(winE * PI * nl * ggx(sat(dot(N, H)), a2) * smithV(nl, nv + .02, a2) * fres(f0, dot(V, H), wF), 6.);
  }
  if (wB > 0.) {
    vec3 L = normalize(uRim.xyz - P), H = normalize(L + V);
    vec3 ks = wB * rimLight(P, wK) * rimShadow(P, vec3(0, 1, 0), seed, true);
    float nl = sat(dot(N, L));
    dif += ks * nl;
    spec += cap(ks * PI * nl * ggx(sat(dot(N, H)), a2) * smithV(nl, nv + .02, a2) * fres(f0, dot(V, H), wF), 4.);
  }

  // reflection: the mirrored world, looked up where the bent ray would land, widened by roughness
  vec3 R = reflect(-V, N);
  float ir = textureLod(uRefl, gl_FragCoord.xy * uRes.zw, 4.).a; // blurred, so the gap never jumps at an outline
  float gap = min(ir > 0. ? clamp(1. / ir - dist, .02, 400.) : 400., 60.);
  vec3 refl = vec3(0); float tw = 0.;
  float spread = rough * .34, lod = clamp(log2(rough * 41. * uLens.w * sat(gap * .35) + 1.) + .6 * smoothstep(.05, .2, rough), 0., uMips);
  for (int i = 0; i < 5; i++) {
    float f = (float(i) + rnd) / 5. * 2. - 1.;
    vec3 r = normalize(R + vec3(f * .15 * (fract(float(i) * .618 + seed) - .5), f, 0.) * spread);
    r.y = abs(r.y);
    vec4 q = uVP * vec4(P + vec3(r.x, -r.y, r.z) * gap, 1.);
    float w = 1. - .6 * f * f;
    refl += cap(textureLod(uRefl, clamp(q.xy / q.w * .5 + .5, vec2(.004), vec2(.996)), lod).rgb, mix(3.6, 1., smoothstep(12., 70., dist))) * w; tw += w;
  }
  refl /= tw;
  refl *= mix(1., cav, .8 * (1. - water));
  vec3 F = fres(f0, nv, rough, wF);

  vec3 c = dif * alb * (1. - F) + refl * F + spec;
  c = mix(c, hazeCol(wL, wK), hazeAmt(dist, 0., wd(W_FOG)));
  // a mirror image is as far away as the light has travelled, and the lens focuses on it there,
  // as far as the mirror image is what this pixel shows
  o = vec4(min(max(c, vec3(0)), vec3(60)), 1. / (dist + min(gap, 14.) * water * smoothstep(.04, .2, F.g)));
}`;
