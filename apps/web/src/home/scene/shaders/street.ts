/** The street: sky, buildings, every light that is on, and the wet ground. */
import { HEAD, LIGHT, TRAVEL } from './common';

const FAR_FRONT = (i: string) => `front(${i}, 1.)`;

/* ───────── sky */
export const SKY_VS = `${HEAD}
uniform float uMir;
out vec3 vD;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.;
  vec3 d = uFwd.xyz + uRight.xyz * p.x + uUp.xyz * p.y;
  vD = vec3(d.x, d.y * uMir, d.z);
  gl_Position = vec4(p, .999999, 1);
}`;
export const SKY_FS = `${HEAD}${TRAVEL}${LIGHT}
in vec3 vD;
out vec4 o;
void main() {
  vec3 d = normalize(vD);
  float m = ${FAR_FRONT('W_LIGHT')}, k = ${FAR_FRONT('W_KELVIN')};
  vec3 c = skyRad(d, m, k);
  c = mix(c, hazeCol(m, k), wd(W_FOG) * exp(-max(d.y, 0.) * 5.) * .8);
  o = vec4(c, 0);
}`;

/* ───────── buildings: instanced boxes, windows drawn by the shader */
export const STREET_VS = `${HEAD}
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNor;
layout(location = 2) in vec4 iC;  // centre, tone
layout(location = 3) in vec3 iH;
uniform float uMir;
out vec3 vP; flat out vec3 vN; flat out float vTone; flat out vec3 vH; out vec3 vL;
void main() {
  vL = aPos * iH; vH = iH;
  vP = iC.xyz + vL; vN = aNor; vTone = iC.w;
  gl_Position = uVP * vec4(vP.x, vP.y * uMir, vP.z, 1);
}`;
export const STREET_FS = `${HEAD}${TRAVEL}${LIGHT}
in vec3 vP; flat in vec3 vN; flat in float vTone; flat in vec3 vH; in vec3 vL;
out vec4 o;
void main() {
  float dist = length(vP - uCam.xyz);
  float m = ${FAR_FRONT('W_LIGHT')}, k = ${FAR_FRONT('W_KELVIN')};
  bool wall = vH.x > 10. || vH.z > 10.;
  // every house has its own paint: brick, ochre or grey-green
  float paint = fract(vTone * 9.7);
  vec3 alb = .5 * vTone * (wall ? paint < .36 ? vec3(1.18, .93, .82) : paint < .7 ? vec3(1.12, 1.02, .82) : vec3(.90, 1.02, .98) : vec3(1));
  float glass = 0., sill = 0.;
  if (wall && vN.y == 0.) {
    float u = abs(vN.x) > .5 ? vH.z - vL.z : vH.x + vL.x;
    vec2 g = vec2(u / 9., (vP.y - 5.) / 11.);
    vec2 f = abs(fract(g) - .5);
    vec2 aa = fwidth(g) + .002;
    glass = fall(-aa.x, aa.x, f.x - .27) * fall(-aa.y, aa.y, f.y - .31) * step(0., g.y);
    sill = fall(-aa.y, aa.y, abs(fract(g.y) - .13) - .03) * fall(-aa.x, aa.x, f.x - .33) * step(0., g.y);
    alb *= mix(1., .55, glass) * (1. + .25 * sill);
  }
  float face = .62 + .3 * vN.z + .1 * vN.x + .35 * max(vN.y, 0.);
  vec3 day = alb * face * 1.1 * tint(COOL, k);
  vec3 night = alb * .16 * skyRad(vec3(0, .35, .4), 1., k) * (1. + .7 * vN.z);
  // street lamps wash the lower floors
  night += alb * .030 * exp(-vP.y / 18.) * tint(uKCity.rgb, k);
  night = mix(night, skyRad(vec3(0, .25, 1), 1., k) * .30, glass * .7);
  vec3 c = mix(day, night, m);
  c = mix(c, hazeCol(m, k), hazeAmt(dist, vP.y, wd(W_FOG)));
  o = vec4(min(max(c, vec3(0)), vec3(60)), 1. / dist);
}`;

/* ───────── every light that is on, as the lens would draw it.
   In focus: its own shape. Out of focus: that shape widened by the aperture, same energy, larger area. */
export const LIGHTS_VS = `${HEAD}${TRAVEL}${LIGHT}
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec3 iP;
layout(location = 2) in vec4 iS; // half width, half height, power, kind
layout(location = 3) in vec3 iCol;
uniform float uMir;
uniform sampler2D uScene;
out vec2 vQ; flat out vec4 vB; flat out vec3 vC; flat out vec2 vI; out vec2 vScr; flat out float vCoc;
vec4 pj(vec3 p) { return uVP * vec4(p.x, p.y * uMir, p.z, 1); }
void main() {
  vec4 c = pj(iP);
  vec3 ax = iS.w == 2. ? vec3(0, 0, iS.x) : vec3(iS.x, 0, 0);
  vec4 r = pj(iP + ax), u = pj(iP + vec3(0, iS.y, 0));
  vec2 half_ = uRes.xy * .5;
  vec2 nd = c.xy / c.w;
  float hw = abs(r.x / r.w - nd.x) * half_.x, hh = abs(u.y / u.w - nd.y) * half_.y;
  float dist = length(iP - uCam.xyz);
  float coc = uMir < 0. ? 2.5 * uLens.w : max(uLens.y * (1. - uLens.x / dist), .55);
  float rad = coc;
  bool lamp = iS.w == 1.;
  float px = uLens.w;
  // the area it covers in focus. The aperture spreads the same light over a larger one.
  float A0 = lamp ? PI * sq(max(hw, .35 * px)) : 4. * max(hw, .3 * px) * max(hh, .3 * px);
  // far out of focus the lit part of a window reads as a point
  float pt = smoothstep(4., 16., coc / px);
  if (lamp) { rad = coc + hw; hw = 0.; hh = 0.; }
  else { hw *= mix(1., .08, pt); hh *= mix(1., .08, pt); }
  float A1 = (2. * hw + 2. * rad) * (2. * hh + 2. * rad) - (4. - PI) * rad * rad;
  float k = front(W_KELVIN, 1.), pw = iS.z;
  if (iP.x == uRim.x && iP.z == uRim.z) pw *= front(W_RIM, .75);
  float L = pw * (lamp ? 1.5 : 2.2);
  vC = mix(vec3(1), iCol, k) * L * min(A0 / A1, 1.) * (1. - hazeAmt(dist, iP.y, wd(W_FOG)) * .75);
  vec2 ext = vec2(hw, hh) + rad + 1.5;
  // a light beside the camera is never in the picture, but its projected size runs off to infinity
  bool gone = c.w < .5 * dist || any(greaterThan(abs(nd) * half_ - ext, half_));
  vI = vec2(1. / dist, 0.);
  if (uMir > 0. && !gone) {
    float ci = textureLod(uScene, clamp(nd * .5 + .5, vec2(.001), vec2(.999)), 0.).a;
    if (ci < .02 && ci > vI.x * 1.06 && abs(nd.x) < 1. && abs(nd.y) < 1.) gone = true;
  }
  vQ = aPos * ext; vB = vec4(hw, hh, rad, coc); vCoc = coc; vScr = nd;
  // hidden by what is clearly nearer, never by the wall it hangs on
  vec4 near = uVP * vec4(mix(vec3(iP.x, iP.y * uMir, iP.z), uCam.xyz, .06), 1);
  gl_Position = gone ? vec4(2, 2, 2, 1) : vec4(nd + aPos * ext / half_, uMir < 0. ? near.z / near.w : 0., 1);
}`;
export const LIGHTS_FS = `${HEAD}
in vec2 vQ; flat in vec4 vB; flat in vec3 vC; flat in vec2 vI; in vec2 vScr; flat in float vCoc;
uniform sampler2D uScene;
uniform float uMir;
out vec4 o;
void main() {
  float d = length(max(abs(vQ) - vB.xy, 0.)), r = vB.z;
  float aa = max(.7, r * .035);
  float v = 1. - smoothstep(r - aa, r + aa, d);
  float big = smoothstep(4., 14., vCoc / uLens.w);
  // spherical aberration moves light to the rim of a disc; near the corners the barrel of the lens cuts discs off
  v *= mix(1., .88 + .32 * smoothstep(.62, .96, d / r), big);
  vec2 q = sign(vQ) * max(abs(vQ) - vB.xy, 0.) / r;
  v *= 1. - smoothstep(1.06, 1.12, length(q + vScr * vec2(.3, .2) * big));
  if (uMir > 0.) {
    float iz = texelFetch(uScene, ivec2(gl_FragCoord.xy), 0).a;
    float hide = step(vI.x * 1.06, iz);
    v *= 1. - hide * mix(1., smoothstep(.006, .03, iz), big);
  }
  o = vec4(vC * v, 0);
}`;
