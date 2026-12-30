import { GLSL_HEAD } from './glsl-head';
import type { PictureSource } from './picture-gl';

/** uA.x: angle of the lamp around the head, in radians (0 = beside the camera). */
export const LOST_EDGES: PictureSource = {
  id: 'lost-and-found-edges',
  probe: 200,
  glsl: `${GLSL_HEAD}
const float TURN=-.62;
vec3 toHead(vec3 p) { p.xz=rot(TURN)*p.xz; return p; }
vec2 field(vec3 p) {
  vec3 h=toHead(p);
  float bound=headBound(h);
  if(bound>.35) return vec2(bound,1);
  vec2 s=vec2(headField(h),1);
  return near(s,hairField(h),2.);
}
vec3 normalAt(vec3 p) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*.0015).x; }
  return normalize(n);
}
vec3 lampAt() {
  return vec3(-6.4*sin(uA.x),1.5+1.3*sat(uA.x),6.4*cos(uA.x));
}
void lampFrame(vec3 c,out vec3 u,out vec3 v) {
  vec3 f=normalize(-c);
  u=normalize(cross(f,vec3(0,1,0)))*1.35;
  v=normalize(cross(u,f))*1.35;
}
float shadowAt(vec3 p,vec3 n,vec3 c,vec3 u,vec3 v) {
  vec3 spot=u*(2.*dither(1.)-1.)+v*(2.*dither(2.)-1.), to=c+spot-p;
  if(dot(to,n)<.05) to=c-spot-p;
  if(dot(to,n)<.05) return 1.;
  vec3 l=normalize(to);
  float t=.02+.03*dither(3.), light=1.;
  p+=n*.012;
  for(int i=ZERO;i<30;i++) {
    float h=field(p+l*t).x;
    light=min(light,.5+.5*h/(.035*t+.004));
    if(light<=0. || t>3.6) break;
    t+=clamp(h*.9,.03,.5);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
float ao(vec3 p,vec3 n) {
  float o=0., w=1.;
  for(int i=ZERO;i<5;i++) { float r=.03+.13*float(i); o+=w*max(0.,r-field(p+n*r).x); w*=.62; }
  return exp(-1.9*o);
}
// Dark umber backdrop, a touch lighter where the studio light spills on it.
vec3 backdrop(vec2 uv) {
  float glow=exp(-dot(uv-vec2(.45,-.1),uv-vec2(.45,-.1))*.8);
  return vec3(.0225,.0170,.0125)*(.46+.42*glow)*(.96+.08*fbm2(uv*2.6));
}
// Whether the last hit lies where the bust already melts into the frame.
float faded=0.;
vec4 trace(vec2 uv) {
  float aspect=uRes.x/uRes.y;
  vec3 ro=vec3(0,.05,9.6);
  vec3 rd=lens(uv,ro,vec3(-.02,-.14,0),.206*max(1.,.80/aspect));
  float t=7.2;
  vec2 hit=vec2(0);
  for(int i=ZERO;i<100;i++) {
    vec2 s=field(ro+rd*t);
    if(s.x<.0008*t) { hit=vec2(t,s.y); break; }
    t+=s.x*.88;
    if(t>13.) break;
  }
  if(hit.y==0.) return vec4(backdrop(uv),0);
  vec3 p=ro+rd*hit.x, n=normalAt(p), v=-rd;
  n=normalize(n+.03*(vec3(noise3(p*38.),noise3(p*38.+7.),noise3(p*38.+15.))-.5));
  vec3 base=vec3(.74,.70,.64)*(.96+.07*noise3(p*8.));
  if(hit.y==2.) base*=.86;
  vec3 c=lampAt(), lu, lv;
  lampFrame(c,lu,lv);
  vec3 lamp=vec3(1.,.87,.70)*17.;
  float key=rectLight(p,n,c,lu,lv)*shadowAt(p,n,c,lu,lv);
  float o=ao(p,n);
  // What little light the dark room returns has the same value as the backdrop.
  vec3 fill=vec3(.0225,.0170,.0125)*(.70+.22*n.y+.16*n.x)*mix(.35,1.,o);
  // The bust melts into the frame at the bottom.
  float fade=smoothstep(-2.1,-1.2,p.y);
  faded=step(p.y,-1.72);
  vec3 col=base*(lamp*key*fade)+fill+lamp*.012*ggx(n,v,normalize(c-p),.5)*key*fade;
  return vec4(col,1);
}
vec4 shot(vec2 uv) {
  vec4 t=trace(uv);
  vec3 c=film(t.rgb*1.7);
  return uProbe>.5 ? vec4(t.a,pow(luma(c),1./2.2),faded,1) : vec4(c,1);
}
`,
};
