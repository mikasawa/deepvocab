import { GLSL_HEAD } from './glsl-head';
import type { PictureSource } from './picture-gl';

/** uA.x: distance of the black flag from the head, in head units. */
export const NEGATIVE_FILL: PictureSource = {
  id: 'negative-fill',
  probe: 108,
  glsl: `${GLSL_HEAD}
const vec3 HEAD=vec3(-.35,0,0);
const float TURN=-.20;
vec3 toHead(vec3 p) { p-=HEAD; p.xz=rot(TURN)*p.xz; return p; }

// The room is pale plaster. Radiance that reaches the head from each side of it.
const vec3 LEFT=vec3(.28,.31,.34), RIGHT=vec3(1.40,1.37,1.30), TOP=vec3(.27,.28,.28);
const vec3 DOWN=vec3(.20,.17,.145), BACK=vec3(.38,.40,.40), FRONT=vec3(.12,.122,.12);
const vec3 KEY=vec3(1.,.95,.87)*12.5;
const vec3 KC=vec3(-6.6,2.0,.1), KU=vec3(.2,0,2.3), KV=vec3(0,2.7,0);

const float flagY=.16;
vec3 flagCentre() { return vec3(HEAD.x+uA.x+.30,flagY,1.55); }
const vec3 FU=vec3(.22,0,2.45), FV=vec3(0,1.80,0);
const vec3 FN=normalize(vec3(-2.45,0,.22));

vec2 field(vec3 p) {
  vec2 s=vec2(1e3,0);
  vec3 h=toHead(p);
  float bound=headBound(h);
  if(bound>.35) s=vec2(bound,1);
  else {
    s=vec2(max(headField(h),-(h.y+2.12)),1.);
    s=near(s,hairField(h),1.);
  }
  s=near(s,block(p-HEAD-vec3(0,-2.62,-.2),vec3(1.62,.5,1.05),.03),2.);
  // Flag: velvet in a thin steel frame on a stand.
  vec3 f=p-flagCentre();
  vec3 g=vec3(dot(f,normalize(FU)),f.y,dot(f,FN));
  float cloth=block(g,vec3(length(FU),1.80,.018),.01);
  s=near(s,cloth,3.);
  vec2 e=abs(g.xy)-vec2(length(FU),1.80);
  float frame=max(length(vec2(max(e.x,e.y),g.z))-.032,max(e.x,e.y)-.04);
  s=near(s,frame,4.);
  s=near(s,max(length((g-vec3(.0,0,-.07)).xz)-.035,-g.y-9.),4.);
  return s;
}
vec3 normalAt(vec3 p) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*.0016).x; }
  return normalize(n);
}
float keyShadow(vec3 p,vec3 n) {
  // Points of the window below the horizon are already missing from rectLight.
  vec3 spot=KU*(2.*dither(1.)-1.)+KV*(2.*dither(2.)-1.), to=KC+spot-p;
  if(dot(to,n)<.05) to=KC-spot-p;
  if(dot(to,n)<.05) return 1.;
  float end=length(to);
  vec3 l=to/end;
  float t=.02+.03*dither(3.), light=1.;
  p+=n*.012;
  for(int i=ZERO;i<30;i++) {
    float h=field(p+l*t).x;
    light=min(light,.5+.5*h/(.035*t+.004));
    if(light<=0. || t>7.5) break;
    t+=clamp(h*.9,.03,.7);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
float ao(vec3 p,vec3 n) {
  float o=0., w=1.;
  for(int i=ZERO;i<5;i++) {
    float r=.03+.13*float(i);
    o+=w*max(0.,r-field(p+n*r).x);
    w*=.62;
  }
  return exp(-1.9*o);
}
vec3 room(vec3 n) {
  vec3 w=n*n;
  return w.x*(n.x>0. ? RIGHT : LEFT)+w.y*(n.y>0. ? TOP : DOWN)+w.z*(n.z>0. ? FRONT : BACK);
}
// Room light on a small surface: the six walls weighted by the squared normal,
// minus the part of the bright side that the flag covers.
vec3 fill(vec3 p,vec3 n) {
  float covered=rectLight(p,n,flagCentre(),FU,FV);
  vec3 e=room(n);
  // What the covered part of the room would have sent, seen through the flag.
  float sent=0., weight=1e-5;
  for(int i=ZERO;i<5;i++) {
    vec3 to=flagCentre()+FU*(float(i)-2.)*.4-p;
    float d2=dot(to,to), w=max(0.,dot(to,n))*max(0.,dot(to,-FN))/(d2*d2);
    sent+=w*luma(room(to/sqrt(d2)));
    weight+=w;
  }
  float taken=covered*sent/weight/luma(e);
  // Close to a complete cover the last of the light goes smoothly, not to zero.
  return e*(1.-taken+.5*(sqrt(sq(taken-.93)+.012)+taken-.93))+covered*.012;
}
vec3 trace(vec3 ro,vec3 rd) {
  vec3 col;
  float far=60.;
  vec2 hit=vec2(far,0);
  float t=4.;
  for(int i=ZERO;i<110;i++) {
    vec2 s=field(ro+rd*t);
    if(s.x<.0008*t) { hit=vec2(t,s.y); break; }
    t+=s.x*.88;
    if(t>16.) break;
  }
  vec3 n, base;
  vec3 p;
  if(hit.y==0.) {
    // Back wall.
    float tw=(-5.2-ro.z)/rd.z;
    p=ro+rd*tw; n=vec3(0,0,1);
    base=vec3(.60,.645,.64)*(.965+.05*fbm2(p.xy*1.7)+.02*noise2(p.xy*42.));
    n=normalize(n+.03*vec3(noise2(p.xy*3.1)-.5,noise2(p.xy*3.1+9.)-.5,0));
    float key=rectLight(p,n,KC,KU,KV)*keyShadow(p,n);
    return base*(KEY*key+fill(p,n)*.62);
  }
  p=ro+rd*hit.x;
  n=normalAt(p);
  vec3 v=-rd;
  float rough=.55, spec=.04;
  if(hit.y==1.) {
    // Matte plaster with faint tooling.
    base=vec3(.80,.77,.72)*(.97+.05*noise3(p*9.));
    n=normalize(n+.035*(vec3(noise3(p*38.),noise3(p*38.+7.),noise3(p*38.+15.))-.5));
  } else if(hit.y==2.) {
    float ring=noise2(vec2(p.x*1.1,p.z*9.+p.y*9.)+3.);
    base=mix(vec3(.23,.13,.07),vec3(.36,.215,.115),ring);
    rough=.42;
  } else if(hit.y==3.) { base=vec3(.007); rough=.9; spec=.015; }
  else { base=vec3(.30); rough=.35; spec=.5; }
  float o=ao(p,n);
  float key=rectLight(p,n,KC,KU,KV)*keyShadow(p,n);
  vec3 bounce=base*(1.-o)*.35;
  vec3 e=KEY*key+fill(p,n)*mix(vec3(o),vec3(1),bounce);
  vec3 l=normalize(KC-p);
  col=base*e+spec*KEY*ggx(n,v,l,rough)*.22*step(.0001,key);
  return col;
}
void camera(out vec3 ro,out float fov) {
  float aspect=uRes.x/uRes.y;
  ro=vec3(.25,.1,9.4);
  fov=.250*max(1.,1.36/aspect);
}
vec4 shot(vec2 uv) {
  vec3 ro; float fov;
  camera(ro,fov);
  vec3 c=trace(ro,lens(uv,ro,vec3(.22,-.36,0),fov));
  return uProbe>.5 ? vec4(sqrt(luma(c)*.5)) : vec4(film(c*1.5),1);
}
`,
};
