import { GLSL_HEAD } from './glsl-head';
import type { PictureSource } from './picture-gl';

/** uA.x: how far the camera has walked around the bust, in radians. */
export const TANGENTS: PictureSource = {
  id: 'tangents',
  probe: 225,
  glsl: `${GLSL_HEAD}
const float TURN=-.50;
const vec3 LAMP=vec3(.03,2.46,-6.2);
const float WALL=-8.;
const vec3 PIC=vec3(-2.90,1.55,-7.93);
const vec2 PICSIZE=vec2(1.62,1.95);
vec3 toHead(vec3 p) { p.xz=rot(TURN)*p.xz; return p; }

float shade(vec3 p) {
  vec3 q=p-LAMP;
  float r=length(q.xz), y=q.y;
  float wall=abs(r-mix(1.32,.92,sat((y+.72)/1.44)))*.96-.012;
  return max(wall,abs(y)-.72);
}
float headOnly(vec3 p) {
  vec3 h=toHead(p);
  float bound=headBound(h);
  if(bound>.35) return bound;
  return min(max(headField(h),-(h.y+2.12)),hairField(h));
}
vec2 field(vec3 p) {
  vec2 s=vec2(headOnly(p),1.);
  s=near(s,block(p-vec3(0,-2.68,-.35),vec3(7.,.55,1.35),.04),2.);
  vec3 q=p-LAMP;
  s=near(s,shade(p),3.);
  s=near(s,max(length(q.xz)-.05,max(q.y-.6,-q.y-9.)),4.);
  s=near(s,length(q-vec3(0,.05,0))-.16,5.);
  vec3 f=p-PIC;
  float frame=block(f,vec3(PICSIZE,.07),.015);
  frame=smax(frame,-block(f-vec3(0,0,.1),vec3(PICSIZE-.13,.1),.005),.05);
  s=near(s,frame,6.);
  return s;
}
vec3 normalAt(vec3 p) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*.0018).x; }
  return normalize(n);
}
const vec3 KC=vec3(-6.8,2.6,3.6), KU=vec3(1.1,0,2.1), KV=vec3(0,2.1,0);
const vec3 KEY=vec3(.92,.96,1.)*9.;
const vec3 WARM=vec3(1.,.60,.27);
float keyShadow(vec3 p,vec3 n) {
  vec3 spot=KU*(2.*dither(1.)-1.)+KV*(2.*dither(2.)-1.), to=KC+spot-p;
  if(dot(to,n)<.05) to=KC-spot-p;
  if(dot(to,n)<.05) return 1.;
  vec3 l=normalize(to);
  float t=.02+.03*dither(3.), light=1.;
  p+=n*.012;
  for(int i=ZERO;i<30;i++) {
    float h=field(p+l*t).x;
    light=min(light,.5+.5*h/(.035*t+.004));
    if(light<=0. || t>9.) break;
    t+=clamp(h*.9,.03,.9);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
// Light of the lamp: straight out of the open top and bottom, soft through the cloth.
vec3 lampLight(vec3 p,vec3 n) {
  vec3 to=LAMP-p;
  float d2=dot(to,to), nl=sat(dot(n,to)/sqrt(d2));
  vec2 q=vec2(length(to.xz),-to.y);
  float up=smoothstep(-.10,.16,q.y/q.x-.72), down=smoothstep(-.08,.12,-q.y/q.x-.52);
  return WARM*nl/d2*(3.+17.*(up+down));
}
float ao(vec3 p,vec3 n) {
  float o=0., w=1.;
  for(int i=ZERO;i<5;i++) { float r=.03+.13*float(i); o+=w*max(0.,r-field(p+n*r).x); w*=.62; }
  return exp(-1.9*o);
}
// A small sea picture for the frame: three flat bands and a sail.
vec3 painting(vec2 q) {
  vec3 c=mix(vec3(.62,.58,.47),vec3(.33,.45,.50),smoothstep(-.1,1.,q.y));
  c=mix(c,vec3(.07,.16,.21),1.-smoothstep(-.19,-.17,q.y+.012*sin(q.x*9.)));
  float sail=max(-(q.x-.12),max(q.x-.12-.34*(1.-(q.y+.13)/.82),-(q.y+.13)));
  c=mix(c,vec3(.83,.78,.68),1.-smoothstep(0.,.012,sail));
  return c*(.92+.16*noise2(q*vec2(14,60)));
}
vec3 trace(vec3 ro,vec3 rd) {
  float t=5., tw=(WALL-ro.z)/rd.z;
  vec2 hit=vec2(0);
  for(int i=ZERO;i<130;i++) {
    vec2 s=field(ro+rd*t);
    if(s.x<.0008*t) { hit=vec2(t,s.y); break; }
    t+=s.x*.9;
    if(t>tw) break;
  }
  vec3 p, n, base, v=-rd;
  float rough=.6, spec=.04, o=1.;
  if(hit.y==0.) {
    p=ro+rd*tw; n=vec3(0,0,1);
    base=vec3(.135,.215,.205)*(.93+.10*fbm2(p.xy*1.3)+.05*noise2(p.xy*31.));
    o=exp(-1.1*max(0.,.5-field(p+n*.5).x));
  } else {
    p=ro+rd*hit.x; n=normalAt(p); o=ao(p,n);
    if(hit.y==1.) {
      base=vec3(.78,.74,.68)*(.97+.05*noise3(p*9.));
      n=normalize(n+.03*(vec3(noise3(p*38.),noise3(p*38.+7.),noise3(p*38.+15.))-.5));
    } else if(hit.y==2.) {
      float ring=noise2(vec2(p.x*.9,p.z*8.+p.y*8.)+3.);
      base=mix(vec3(.10,.045,.022),vec3(.19,.092,.045),ring); rough=.36;
    } else if(hit.y==3.) {
      // Linen shade, lit from inside: brightest level with the bulb.
      vec3 q=p-LAMP;
      float inside=step(0.,-dot(n.xz,q.xz));
      float weave=.93+.07*sin(atan(q.x,q.z)*230.)*sin(q.y*170.);
      float glow=.55+.75*exp(-sq(q.y-.02)*3.2);
      return WARM*mix(vec3(1.35),vec3(1.,1.12,1.3),.6)*glow*weave*(1.25+inside*1.4);
    } else if(hit.y==4.) { base=vec3(.32,.21,.09); rough=.3; spec=.5; }
    else if(hit.y==5.) return vec3(9.,7.2,4.6);
    else {
      vec3 f=p-PIC;
      if(f.z<.03) { base=painting(f.xy/PICSIZE.x); spec=.02; }
      else { base=vec3(.42,.27,.11); rough=.38; spec=.35; }
    }
  }
  float key=rectLight(p,n,KC,KU,KV)*keyShadow(p,n);
  vec3 sky=mix(vec3(.050,.043,.036),vec3(.085,.095,.10),.5+.5*n.y)+vec3(.05,.03,.012)*sat(-n.z+.2);
  vec3 col=base*(KEY*key+sky*o+lampLight(p,n)*mix(.55,1.,o));
  return col+spec*KEY*ggx(n,v,normalize(KC-p),rough)*.2*step(.0001,key);
}
void camera(out vec3 ro,out vec3 at,out float fov) {
  float aspect=uRes.x/uRes.y;
  at=vec3(0,-.02,-.2);
  ro=at+vec3(9.6*sin(uA.x),.12,9.6*cos(uA.x));
  fov=.262*max(1.,1.25/aspect);
}
// Every outline on its own, as if nothing stood in front of it.
vec4 outlines(vec3 ro,vec3 rd) {
  float head=0., lamp=0., t=6.;
  for(int i=ZERO;i<70;i++) { float d=headOnly(ro+rd*t); if(d<.004) { head=1.; break; } t+=d; if(t>13.) break; }
  t=11.;
  for(int i=ZERO;i<70;i++) { float d=shade(ro+rd*t); if(d<.006) { lamp=1.; break; } t+=d; if(t>20.) break; }
  vec3 f=ro+rd*((PIC.z+.07-ro.z)/rd.z)-PIC;
  float frame=float(max(abs(f.x)-PICSIZE.x,abs(f.y)-PICSIZE.y)<0.);
  return vec4(head,lamp,frame,1);
}
vec4 shot(vec2 uv) {
  vec3 ro, at; float fov;
  camera(ro,at,fov);
  vec3 rd=lens(uv,ro,at,fov);
  if(uProbe>.5) return outlines(ro,rd);
  return vec4(film(trace(ro,rd)*1.85),1);
}
`,
};
