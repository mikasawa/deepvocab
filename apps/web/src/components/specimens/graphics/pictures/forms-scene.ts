import type { PictureSource } from './picture-gl';

/** uA.x: medium forms, uA.y: fine detail (0…1), uA.z: turntable angle in radians. */
export const FORMS: PictureSource = {
  id: 'primary-secondary-tertiary-forms',
  glsl: `
// Distance to the nearest border of a hexagonal tiling, and a hash per cell.
vec2 hexes(vec2 p) {
  const vec2 s=vec2(1.,1.7320508);
  vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;
  vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);
  bool first=dot(h.xy,h.xy)<dot(h.zw,h.zw);
  vec2 q=abs(first ? h.xy : h.zw);
  return vec2(.5-max(dot(q,s*.5),q.x),hash2(first ? c.xy : c.zw+9.));
}
const vec3 SHELL=vec3(0,.72,-.06);
const vec3 SR=vec3(1.10,1.00,1.40);

// Nearest two of the shell's plates: five along the spine, four on each flank
// and a row around the rim, all mirrored. x: distance to the border, y: to the centre.
vec2 plates(vec3 p,out float id) {
  vec3 d=normalize((p-SHELL)/SR);
  d.x=abs(d.x);
  vec3 c[6];
  float along=asin(clamp(d.z,-1.,1.));
  float k=clamp(floor(along/.52+.5),-2.,2.), k2=clamp(k+sign(along/.52-k),-2.,2.);
  if(k2==k) k2=k-sign(k);
  c[0]=vec3(0,cos(k*.52),sin(k*.52));
  c[1]=vec3(0,cos(k2*.52),sin(k2*.52));
  float m=clamp(floor(along/.60)+.5,-1.5,1.5), m2=clamp(m+sign(along/.60-m),-1.5,1.5);
  if(m2==m) m2=m-sign(m);
  vec2 lean=vec2(sin(.86),cos(.86));
  c[2]=vec3(lean.x*cos(m*.60),lean.y*cos(m*.60),sin(m*.60));
  c[3]=vec3(lean.x*cos(m2*.60),lean.y*cos(m2*.60),sin(m2*.60));
  float ring=atan(d.x,d.z), step1=PI/11.;
  float r=floor(ring/step1)+.5, r2=r+sign(ring/step1-r);
  c[4]=vec3(sin(r*step1),.0,cos(r*step1));
  c[5]=vec3(sin(r2*step1),.0,cos(r2*step1));
  float best=9., border=9.;
  int at=0;
  for(int i=0;i<6;i++) { float f=distance(d,c[i])*(i>3 ? 1.16 : 1.); if(f<best) { best=f; at=i; } }
  for(int i=0;i<6;i++) {
    if(i==at) continue;
    vec3 e=c[i]-c[at];
    float len=length(e);
    if(len<.01) continue;
    float shift=(i>3)==(at>3) ? .5 : (at>3 ? .43 : .57);
    border=min(border,dot(c[at]+e*shift-d,e/len));
  }
  id=float(at)+k*7.+m*3.+r;
  return vec2(max(border,0.),best);
}

float shell(vec3 p,bool fine) {
  float d=ball(p-SHELL,SR);
  d=smax(d,-(p.y-.60),.10);
  if(!fine || d>.24) return d-(d>.24 ? .13 : 0.);
  float id;
  vec2 c=plates(p,id);
  // Medium: every plate is a low cushion with a raised centre; the rim flares out.
  float cushion=.085*smoothstep(0.,.075,c.x)-.075+.085*(1.-smoothstep(0.,.42,c.y));
  vec3 q=p-SHELL;
  float ringAt=(length(q.xz/SR.xz)-1.03)*1.12;
  float lip=length(vec2(ringAt,(q.y+.03+.05*cos(atan(q.x,q.z)*2.))*1.7))-.085;
  float medium=smin(d-cushion,lip+.035*(1.-smoothstep(0.,.05,c.x)),.10);
  d=mix(d,medium,uA.x);
  // Fine: growth rings and scratches.
  float rings=sin(c.x*165.+noise3(p*7.)*2.2)*smoothstep(.02,.06,c.x)*smoothstep(.03,.12,c.y);
  float grain=noise3(p*46.)-.5;
  return d-uA.y*(.0034*rings+.008*grain+.007*(noise3(p*19.)-.5));
}

float skinDetail(vec3 p,vec2 wrap,float scale) {
  vec2 h=hexes(wrap*scale);
  return .55*smoothstep(0.,.20,h.x)+.35*h.y+.5*(noise3(p*52.)-.5);
}

float leg(vec3 p,vec3 hip,vec3 foot,bool fine) {
  float d=cone(p,hip,foot,.30,.245);
  d=smin(d,drum(p-vec3(foot.x,.10,foot.z),.255,.10,.06),.10);
  if(!fine || d>.2) return d;
  vec3 q=p-foot;
  float around=atan(q.x,q.z);
  // Medium: knee fold, plated front and toes.
  float bulk=.030*sin((p.y-.1)*19.+1.4*sin(around))*smoothstep(.10,.3,p.y)*(1.-smoothstep(.5,.75,p.y));
  vec2 h=hexes(vec2(around*1.45,p.y*5.2)+.3);
  float plate=.050*smoothstep(0.,.16,h.x)-.022;
  float medium=d-bulk-plate*smoothstep(-.2,.7,cos(around));
  for(int i=0;i<4;i++) {
    float a=(float(i)-1.5)*.50;
    vec3 dir=vec3(sin(a),0,cos(a));
    medium=smin(medium,cone(p,vec3(foot.x,.10,foot.z)+dir*.20,vec3(foot.x,.035,foot.z)+dir*.345,.075,.028),.035);
  }
  d=mix(d,medium,uA.x);
  return d-uA.y*.011*skinDetail(p,vec2(around*1.4,p.y*4.6),2.3);
}

float headShape(vec3 p,bool fine) {
  float neck=cone(p,vec3(0,.66,.95),vec3(0,1.02,1.78),.29,.205);
  vec3 h=p-vec3(0,1.13,2.03);
  h.yz=rot(-.10)*h.yz;
  float d=ball(h,vec3(.245,.225,.36));
  d=smin(d,ball(h-vec3(0,-.055,.225),vec3(.165,.135,.175)),.12);
  if(!fine || min(d,neck)>.2) return smin(d,neck,.14);
  vec3 a=vec3(abs(h.x),h.yz);
  // Medium: brow, cheek, beak, mouth line, eye in its socket, folds of the neck.
  float s=d;
  s=smin(s,cone(a,vec3(.13,.135,.20),vec3(.205,.115,-.05),.052,.05),.06);
  s=smin(s,ball(a-vec3(.165,-.075,-.02),vec3(.095,.10,.16)),.07);
  s=smin(s,cone(a,vec3(0,.055,.30),vec3(0,-.075,.405),.075,.045),.05);
  s=smax(s,-ball(a-vec3(.215,.055,.105),vec3(.062,.055,.075)),.045);
  s=min(s,length(a-vec3(.183,.053,.105))-.052);
  s=smax(s,-ball(a-vec3(.040,.015,.392),vec3(.014,.012,.02)),.015);
  float mouth=abs(a.y+.075+.10*a.z-.16*a.z*a.z)-.008;
  s=smax(s,-max(mouth,.03-a.z),.022);
  float t=dot(p-vec3(0,.66,.95),normalize(vec3(0,.36,.83)));
  float round1=atan(p.x,p.y-.66-.43*t);
  float n=neck-.034*sin(t*30.+1.2*cos(round1*2.))*smoothstep(.02,.25,t);
  float medium=smin(s,n,.10);
  float whole=mix(smin(d,neck,.14),medium,uA.x);
  float skin=skinDetail(p,h.z>-.2 ? vec2(h.x,h.z)*3.4 : vec2(round1*.9,t*3.6),2.6);
  float bare=smoothstep(.055,.085,length(a-vec3(.183,.053,.105)));
  return whole-uA.y*.0095*skin*bare;
}

vec2 creature(vec3 p,bool fine) {
  vec2 s=vec2(shell(p,fine),1.);
  vec3 m=vec3(abs(p.x),p.yz);
  float body=ball(p-vec3(0,.60,-.05),vec3(.96,.26,1.25));
  for(int i=ZERO;i<2;i++) {
    bool front=i==0;
    body=smin(body,leg(m,front ? vec3(.62,.62,.84) : vec3(.62,.60,-.86),front ? vec3(.80,.24,1.06) : vec3(.80,.24,-1.02),fine),.10);
  }
  body=smin(body,headShape(p,fine),.10);
  body=smin(body,cone(p,vec3(0,.52,-1.22),vec3(.10,.26,-1.62),.12,.035),.08);
  return near(s,body,2.);
}
vec2 field(vec3 p,bool fine) {
  p.xz=rot(uA.z)*p.xz;
  float bound=block(p-vec3(0,.88,.28),vec3(1.32,.96,2.2),.2);
  if(bound>.25) return vec2(bound,1);
  return creature(p,fine);
}
vec3 normalAt(vec3 p) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*.0016,true).x; }
  return normalize(n);
}
const vec3 KC=vec3(-4.6,5.4,3.0), KU=vec3(.75,0,1.15), KV=vec3(.83,1.05,-.54);
float keyShadow(vec3 p,vec3 n) {
  vec3 spot=KU*(2.*dither(1.)-1.)+KV*(2.*dither(2.)-1.), to=KC+spot-p;
  if(dot(to,n)<.05) to=KC-spot-p;
  if(dot(to,n)<.05) return 1.;
  vec3 l=normalize(to);
  float t=.02+.03*dither(3.), light=1.;
  p+=n*.012;
  for(int i=ZERO;i<34;i++) {
    float h=min(field(p+l*t,t<.6).x,1.);
    light=min(light,.5+.5*h/(.03*t+.004));
    if(light<=0. || t>5.) break;
    t+=clamp(h*.85,.022,.4);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
// How much the clay closes in around a point; the floor asks once, at one height.
float ao(vec3 p,vec3 n,bool clay) {
  float o=0., w=1.;
  for(int i=ZERO;i<6;i++) {
    float r=clay ? .018+.075*float(i) : .16, h=field(p+n*r,clay).x;
    if(!clay) return 1.-.80*exp(-7.*max(0.,min(.25,h)));
    o+=w*max(0.,r-min(h,p.y+n.y*r));
    w*=.74;
  }
  return exp(-3.6*o);
}
vec4 shot(vec2 uv) {
  float aspect=uRes.x/uRes.y;
  vec3 at=vec3(-.12,.86,.1), ro=vec3(-.6,2.15,9.);
  vec3 rd=lens(uv,ro,at,.196*max(1.,1.62/aspect));
  float t=5.5, floorAt=rd.y<0. ? -ro.y/rd.y : 1e3;
  bool hit=false;
  for(int i=ZERO;i<120;i++) {
    float d=field(ro+rd*t,true).x;
    if(d<.0006*t) { hit=true; break; }
    t+=d*.72;
    if(t>min(floorAt,14.)) break;
  }
  vec3 key=vec3(1.,.93,.83)*26., col;
  // A paper sweep: floor that curves up into the background.
  vec3 paper=vec3(.63,.60,.555);
  vec3 p=ro+rd*(hit ? t : min(floorAt,40.)), n=vec3(0,1,0);
  if(hit) n=normalAt(p);
  float shadow=keyShadow(p,n), lit=rectLight(p,n,KC,KU,KV)*shadow, o=ao(p,n,hit);
  if(!hit) {
    float back=smoothstep(1.5,9.,-p.z);
    vec3 ground=paper*(key*lit+vec3(.20,.215,.235)*o);
    vec3 wall=paper*mix(vec3(.90,.89,.86),vec3(.52,.53,.54),smoothstep(-.35,1.25,uv.y+.12*uv.x));
    col=mix(ground,wall,back);
  } else {
    vec3 v=-rd;
    // One clay for everything, so only form can tell the parts apart.
    vec3 clay=vec3(.46,.205,.115)*(.95+.10*noise3(p*4.));
    vec3 sky=mix(vec3(.17,.12,.085),vec3(.24,.26,.29),.5+.5*n.y);
    vec3 back=vec3(.75,.86,1.)*.55*sat(dot(n,normalize(vec3(.75,.35,-.75))));
    col=clay*(key*lit+(sky+back)*mix(vec3(o),vec3(1),clay*(1.-o)*.5));
    vec3 l=normalize(KC-p);
    col+=key*.0085*ggx(n,v,l,.46)*step(.0001,lit)*shadow+.05*schlick(.03,dot(n,v))*o;
  }
  return vec4(film(col*1.35),1);
}
`,
};
