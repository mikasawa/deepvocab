import type { PictureSource } from './picture-gl';

/** The camera and the house, in metres. The page draws its side view from the same numbers. */
export const SHIFT = {
  eye: 1.6,
  distance: 29,
  roof: 22.6,
  /** Half the frame height over the focal length: a 24 mm lens on a 36 × 24 mm sensor. */
  halfFrame: 0.5,
  /** Where the roof line sits in the frame, -1…1. */
  roofAt: 0.56,
} as const;

/** uA.x: 0 = the camera is tilted, 1 = the lens is shifted. */
export const SHIFT_LENS: PictureSource = {
  id: 'shift-lens',
  glsl: `
const float EYE=${SHIFT.eye}, DIST=${SHIFT.distance.toFixed(1)}, ROOF=${SHIFT.roof.toFixed(1)};
const vec2 HALF=vec2(8.8,7.7);
const float GROUND=4.7, STOREY=3.45, EAVES=18.5;
const vec3 SUN=normalize(vec3(-.62,.62,.56));
const float YAW=.62;

float rect2(vec2 p,vec2 b) { vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }

// One facade in its own frame: u along the wall, y up, w out of the wall.
vec2 facade(float u,float y,float w,float halfWidth) {
  vec2 s=vec2(w,1.);
  float bay=2.*halfWidth/7.;
  float k=clamp(floor(u/bay+.5),-3.,3.), x=u-k*bay;
  if(y<GROUND) {
    // Shop fronts: arches between piers, with a dark door in the middle.
    float a=max(abs(x)-.80,y-2.7);
    a=min(a,length(vec2(x,y-2.7))-.80);
    s=vec2(max(w,-max(a,-w-.55)),1.);
    s=near(s,max(max(a-.02,w+.42),-w-.8),abs(x)<.05 || abs(y-2.7)<.05 ? 5. : 3.);
    float arch=abs(max(length(vec2(x,max(y-2.7,0.)))-.90,-1.))-.10;
    s=near(s,max(max(arch,abs(w-.03)-.07),.3-y),2.);
    // Grooved base courses.
    s.x+=.035*(1.-smoothstep(.0,.06,abs(fract(y/.62)-.5)*.62))*step(.02,a);
    s=near(s,block(vec3(0,y-.28,w),vec3(1e3,.28,.12),.02),2.);
  } else if(y<EAVES-.2) {
    float f=floor((y-GROUND)/STOREY);
    float v=y-GROUND-f*STOREY-1.72;
    float tall=f<.5 ? 1.28 : (f>2.5 ? .92 : 1.12);
    float hole=rect2(vec2(x,v+(1.28-tall)*.45),vec2(.60,tall));
    s=vec2(max(w,-max(hole,-w-.34)),1.);
    // Sash bars and glass sit back in the opening.
    vec2 q=vec2(x,v+(1.28-tall)*.45);
    float bars=min(abs(abs(q.x)-.0)-.035,abs(q.y-tall*.35)-.035);
    bars=min(bars,-(rect2(q,vec2(.60,tall))+.07));
    s=near(s,max(max(hole,w+.20),max(bars,-w-.34)),5.);
    s=near(s,max(max(hole,w+.27),-w-.6),3.);
    // Surround, sill, and a hood over the first floor windows.
    float band=max(abs(hole-.10)-.09,abs(w-.0)-.07);
    s=near(s,band,2.);
    s=near(s,block(vec3(q.x,q.y+tall+.10,w-.08),vec3(.86,.085,.15),.02),2.);
    if(f<.5) s=near(s,block(vec3(q.x,q.y-tall-.34,w-.12),vec3(.95,.10,.22),.02),2.);
    // First floor balcony with iron railing.
    if(f<.5) {
      s=near(s,block(vec3(x,v+1.60,w-.35),vec3(1.02,.085,.42),.02),2.);
      vec3 r=vec3(mod(x+.07,.14)-.07,v+1.05,w-.70);
      float rail=max(length(r.xz)-.016,abs(r.y)-.46);
      rail=max(rail,abs(x)-.98);
      rail=min(rail,block(vec3(x,v+.58,w-.70),vec3(1.0,.03,.035),.01));
      s=near(s,rail,5.);
    }
  }
  // String courses.
  s=near(s,block(vec3(0,y-GROUND,w-.06),vec3(1e3,.17,.22),.03),2.);
  s=near(s,block(vec3(0,y-GROUND-3.*STOREY,w-.03),vec3(1e3,.10,.15),.03),2.);
  // Corner pilasters.
  float corner=halfWidth-abs(u);
  if(y<EAVES) s=near(s,block(vec3(corner-.42,y-EAVES*.5-1.,w),vec3(.42,EAVES*.5-1.,.10),.02),2.);
  // Cornice with brackets.
  float c=block(vec3(0,y-EAVES-.05,w-.22),vec3(1e3,.20,.62),.03);
  c=min(c,block(vec3(0,y-EAVES+.42,w-.05),vec3(1e3,.16,.28),.03));
  c=min(c,block(vec3(mod(u,.72)-.36,y-EAVES+.22,w-.22),vec3(.11,.16,.42),.02));
  return near(s,c,2.);
}
vec3 house(vec3 p) { p.z+=1.5; p.xz=rot(YAW)*p.xz; return p; }
vec2 field(vec3 p) {
  vec3 q=house(p);
  vec3 a=vec3(abs(q.x),q.y,abs(q.z));
  float bound=block(q-vec3(0,11.5,0),vec3(HALF.x+1.2,12.2,HALF.y+1.2),.1);
  vec2 s=vec2(1e3,0);
  if(bound>1.5) s=vec2(bound,1.);
  else {
    float wx=a.x-HALF.x, wz=a.z-HALF.y;
    float u=wx>wz ? q.z : q.x, half1=wx>wz ? HALF.y : HALF.x, w=max(wx,wz);
    if(q.y<EAVES+.6) s=facade(u,q.y,w,half1);
    // Mansard roof with dormers and chimneys.
    float h=q.y-EAVES-.2;
    float slope=(h>0. ? h*.42 : 0.);
    vec2 e=a.xz-HALF+slope;
    float roof=max(max(e.x,e.y)*.92,max(-h,h-3.2));
    s=near(s,roof,4.);
    float bay=2.*half1/7., k=clamp(floor(u/bay+.5),-2.,2.), x=u-k*bay;
    if(mod(k,2.)==0.) {
      float dorm=block(vec3(x,h-1.18,w+.95),vec3(.72,1.0,.75),.03);
      float cap=max(length(vec2(x,h-1.75))-.90,abs(w+.95)-.84);
      cap=max(cap,-(h-1.9));
      dorm=min(dorm,cap);
      float hole=rect2(vec2(x,h-1.12),vec2(.44,.72));
      dorm=max(dorm,-max(hole,-(w+.34)));
      s=near(s,dorm,2.);
      s=near(s,max(max(hole,w+.42),-w-.6),3.);
    }
    s=near(s,block(q-vec3(-4.6,EAVES+3.6,-1.),vec3(.55,1.15,1.3),.04),2.);
    s=near(s,block(q-vec3(5.0,EAVES+3.6,1.2),vec3(.55,1.15,1.3),.04),2.);
    // Awnings over the street doors.
    if(q.y<GROUND) {
      float bay2=2.*(wx>wz ? HALF.y : HALF.x)/7., k2=clamp(floor(u/bay2+.5),-2.,2.), x2=u-k2*bay2;
      if(mod(k2+3.,2.)==1.) {
        vec2 aw=vec2(w-.62,q.y-3.15+.52*w);
        float cloth=max(max(abs(aw.y)*.88-.02,abs(aw.x)-.62),abs(x2)-1.0);
        s=near(s,cloth,6.);
      }
    }
  }
  // The neighbours: plain houses further down both streets.
  vec3 b=house(p);
  float next=block(b-vec3(-1.,7.,-31.),vec3(9.,7.6,11.),.05);
  next=min(next,block(b-vec3(32.,6.2,-1.),vec3(11.,6.9,8.),.05));
  s=near(s,next,7.);
  // Kerb and two street lamps.
  float kerb=block(q-vec3(0,-.93,0),vec3(HALF.x+3.1,1.07,HALF.y+3.1),.05);
  s=near(s,kerb,8.);
  vec3 l=p-vec3(-9.4,0,9.2);
  float post=length(l.xz)-mix(.105,.06,sat(l.y/4.6));
  post=max(post,l.y-4.7);
  post=min(post,drum(l-vec3(0,.35,0),.19,.35,.05));
  post=min(post,cone(l,vec3(0,5.65,0),vec3(0,5.9,0),.22,.04));
  s=near(s,post,5.);
  s=near(s,cone(l,vec3(0,4.95,0),vec3(0,5.5,0),.13,.21),9.);
  return near(s,p.y,10.);
}
vec3 normalAt(vec3 p,float t) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*max(.004,.0004*t)).x; }
  return normalize(n);
}
vec3 sky(vec3 d) {
  vec3 c=mix(vec3(.62,.72,.80),vec3(.115,.25,.47),pow(sat(d.y*1.15),.62));
  vec2 q=d.xz/(max(d.y,.02)+.16);
  float cloud=smoothstep(.50,.82,fbm2(q*vec2(1.0,2.3)+vec2(3.3,1.2))+.10*noise2(q*9.));
  c=mix(c,vec3(.93,.92,.90),cloud*.62*smoothstep(.03,.25,d.y));
  return c+vec3(.55,.38,.18)*pow(sat(dot(d,SUN)),7.)*.35;
}
float sunShadow(vec3 p,vec3 n) {
  vec3 l=normalize(SUN+.012*vec3(dither(1.)-.5,0,dither(2.)-.5));
  float t=.05, light=1.;
  p+=n*.03;
  for(int i=ZERO;i<46;i++) {
    float h=field(p+l*t).x;
    light=min(light,.5+.5*h/(.008*t+.004));
    if(light<=0. || t>40.) break;
    t+=clamp(h,.04,3.);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
float ao(vec3 p,vec3 n) {
  float o=0., w=1.;
  for(int i=ZERO;i<5;i++) { float r=.06+.30*float(i)*float(i)*.35; o+=w*max(0.,r-field(p+n*r).x)/r; w*=.7; }
  return sat(1.-.40*o);
}
vec4 shot(vec2 uv) {
  float aspect=uRes.x/uRes.y;
  float half1=${SHIFT.halfFrame}*max(1.,1.22/aspect);
  float top=atan((ROOF-EYE)/DIST);
  float pitch=(top-atan(half1*${SHIFT.roofAt}))*(1.-uA.x);
  float shift=tan(top-pitch)/half1-${SHIFT.roofAt};
  vec3 ro=vec3(0,EYE,DIST+3.);
  vec3 f=vec3(0,sin(pitch),-cos(pitch)), u=vec3(0,cos(pitch),sin(pitch));
  vec3 rd=normalize(f+half1*(vec3(1,0,0)*uv.x+u*(uv.y+shift)));
  float t=.5;
  vec2 hit=vec2(0);
  for(int i=ZERO;i<150;i++) {
    vec2 s=field(ro+rd*t);
    if(s.x<.0007*t) { hit=vec2(t,s.y); break; }
    t+=s.x*.92;
    if(t>150.) break;
  }
  if(hit.y==0.) return vec4(film(sky(rd)*1.5),1);
  vec3 p=ro+rd*hit.x, n=normalAt(p,hit.x), v=-rd, q=house(p);
  float id=hit.y, rough=.8;
  vec3 base;
  bool sideWall=abs(q.x)-HALF.x>abs(q.z)-HALF.y;
  vec2 wall=vec2(sideWall ? q.z : q.x,q.y);
  if(id==1.) {
    base=vec3(.66,.44,.285)*(.90+.12*fbm2(wall*.8)+.07*noise2(wall*vec2(9,9)));
    base*=1.-.16*smoothstep(.55,.9,noise2(vec2(wall.x*3.2,wall.y*.35)))*smoothstep(.2,2.5,mod(wall.y-GROUND,STOREY));
    if(q.y<GROUND) base=vec3(.60,.54,.455)*(.90+.14*noise2(wall*2.));
  } else if(id==2.) base=vec3(.71,.655,.565)*(.92+.10*noise2(wall*3.));
  else if(id==3.) base=vec3(.02);
  else if(id==4.) {
    float row=floor(q.y/.26);
    base=vec3(.135,.155,.185)*(.78+.42*hash2(vec2(floor(wall.x/.34+.5*mod(row,2.)),row)));
    base*=.72+.28*smoothstep(0.,.10,fract(q.y/.26));
    rough=.42;
  } else if(id==5.) { base=vec3(.045,.05,.05); rough=.4; }
  else if(id==6.) base=mix(vec3(.50,.10,.065),vec3(.74,.69,.60),step(.5,fract(wall.x*2.3)));
  else if(id==7.) {
    vec3 b=house(p);
    vec2 w2=abs(n.x)*.8>abs(n.z) ? b.zy : b.xy;
    vec2 g=abs(fract(w2/vec2(2.5,3.3)+vec2(.1,.0))-.5)*vec2(2.5,3.3);
    base=mix(vec3(.60,.55,.46),vec3(.07,.09,.11),step(max(g.x-.55,g.y-.95),0.)*step(1.,p.y));
  } else if(id==8.) base=vec3(.40,.385,.36)*(.85+.2*noise2(p.xz*1.3))*(1.-.35*step(.94,max(fract(q.x*.8),fract(q.z*.8))));
  else if(id==9.) return vec4(film(vec3(.95,.93,.86)*1.2),1);
  else {
    vec2 g=p.xz*vec2(3.6,3.6);
    g.x+=.5*mod(floor(g.y),2.);
    vec2 e=abs(fract(g)-.5);
    base=vec3(.225,.215,.205)*(.72+.4*hash2(floor(g)))*(1.-.45*smoothstep(.40,.49,max(e.x,e.y)));
  }
  float o=ao(p,n), sun=sat(dot(n,SUN));
  if(sun>0.) sun*=sunShadow(p,n);
  vec3 bounce=vec3(.36,.29,.21)*sat(.35-.65*n.y)*exp(-p.y*.07);
  vec3 col=base*(vec3(1.,.80,.56)*4.3*sun+(mix(vec3(.17,.20,.25),vec3(.30,.40,.55),.5+.5*n.y)+bounce)*o);
  col+=vec3(1.,.85,.65)*3.*.035*ggx(n,v,SUN,rough)*step(.001,sun);
  if(id==3.) {
    // Glass: a dark room, a curtain or a lamp behind it, and the sky on top.
    float seed=hash2(floor(wall/vec2(2.35,STOREY))+7.);
    vec3 room=mix(vec3(.018,.021,.024),vec3(.34,.31,.26)*(.75+.25*sin(wall.x*42.)),step(.62,seed));
    room=mix(room,vec3(1.5,.86,.36)*.7,step(.90,seed));
    vec3 r=reflect(rd,normalize(n+.012*vec3(hash1(seed)-.5,hash1(seed+3.)-.5,0)));
    col=room+(r.y>0. ? sky(r) : vec3(.12,.11,.10))*schlick(.10,dot(n,v))*1.15;
  }
  float haze=1.-exp(-sq(max(0.,hit.x-24.)/95.));
  col=mix(col,vec3(.66,.72,.78),haze*.8);
  return vec4(film(col*1.12),1);
}
`,
};
