import type { PictureSource } from './picture-gl';

/** uA.x: hour of the day, 0 = midday with the sun behind you, 1 = the sun low over the lake. */
export const NOTAN: PictureSource = {
  id: 'notan',
  probe: 200,
  glsl: `
vec3 sunAt() {
  float up=mix(.86,.20,smoothstep(0.,.92,uA.x));
  float round1=mix(2.75,.07,uA.x);
  return normalize(vec3(sin(round1)*cos(up),sin(up),-cos(round1)*cos(up)));
}
vec3 sunColour(vec3 s) { return mix(vec3(1.,.58,.32),vec3(1.,.95,.88),smoothstep(.05,.55,s.y))*3.4; }

float ridge(float x,float seed) {
  float s=0., a=.5, f=1.;
  for(int i=ZERO;i<5;i++) { s+=a*(1.-abs(2.*noise2(vec2(x*f+seed,seed))-1.)); f*=2.03; a*=.48; }
  return s;
}
float crags(vec2 p) {
  p+=.35*vec2(noise2(p*1.3),noise2(p*1.3+5.));
  float s=0., a=.6, w=1.;
  for(int i=ZERO;i<5;i++) {
    float v=1.-abs(2.*noise2(p)-1.);
    v*=v;
    s+=a*v*w;
    w=sat(v*1.6);
    p=mat2(1.62,1.18,-1.18,1.62)*p+3.1;
    a*=.52;
  }
  return s;
}
vec3 air(vec3 d,vec3 s) {
  float low=1.-smoothstep(.05,.55,s.y);
  float toward=sat(dot(d,s));
  vec3 day=mix(vec3(.55,.66,.76),vec3(.115,.23,.43),pow(sat(d.y*1.4),.6));
  vec3 dawn=mix(vec3(.90,.47,.25),vec3(.30,.42,.60),smoothstep(.02,.58,d.y));
  dawn+=vec3(1.,.56,.20)*(.40*pow(toward,5.)+1.3*pow(toward,40.));
  return mix(day,dawn,low);
}
// Sky, the snowy range and the wooded far shore, for the eye and for the water.
vec3 beyond(vec3 d,vec3 s,float blur) {
  vec3 c=air(d,s), light=sunColour(s);
  float low=1.-smoothstep(.05,.55,s.y);
  vec2 q=d.xz/(max(d.y,.01)+.20);
  float cloud=smoothstep(.52,.70,fbm2(q*vec2(1.3,3.1)+vec2(1.7,8.)));
  vec3 cloudColour=mix(vec3(1.15,1.13,1.10),vec3(1.20,.62,.40),low);
  c=mix(c,cloudColour,cloud*smoothstep(.10,.30,d.y)*mix(.95,.45,low));
  c+=light*(smoothstep(.99955-blur,.99975,dot(d,s))*7.+.10*pow(sat(dot(d,s)),250.));
  float x=d.x/-d.z, y=d.y/length(d.xz);
  if(d.z<0.) {
    // Range, as relief on a distant plane.
    float peak=.085+.33*exp(-sq((x+.17)*3.1))+.19*exp(-sq((x-.52)*3.6));
    float top=peak*(.55+.55*ridge(x*3.1,4.))-.02;
    if(y<top) {
      vec2 p=vec2(x*9.,y*15.);
      float e=.05;
      float h0=crags(p), hx=crags(p+vec2(e,0)), hy=crags(p+vec2(0,e));
      vec3 n=normalize(vec3(-(hx-h0)/e*.55,.50-(hy-h0)/e*.40,.80));
      float snow=smoothstep(.36,.56,fbm2(p*vec2(1.6,1.1)+3.)+1.5*(y-.085)+.25*(n.y-.5));
      vec3 rock=mix(vec3(.105,.11,.125),vec3(.86,.88,.92),snow);
      vec3 lit=rock*(light*sat(dot(n,s))+mix(vec3(.26,.32,.42),vec3(.34,.33,.36),low));
      float haze=mix(.13,.80,low)*mix(1.,.80,sat(y/.4));
      c=mix(lit,air(normalize(vec3(d.x,.03,d.z)),s),haze);
    }
    // Wooded shore under it.
    float shore=.020+.026*noise2(vec2(x*2.6,3.))+.013*ridge(x*46.,7.)*(.6+.4*noise2(vec2(x*9.,1.)));
    if(y<shore) {
      vec3 wood=vec3(.030,.044,.034)*(light*.55*sat(.35-.6*s.z*-1.)+vec3(.35,.42,.50));
      wood*=.7+.7*noise2(vec2(x*130.,y*170.));
      c=mix(wood,air(normalize(vec3(d.x,.03,d.z)),s),mix(.14,.52,low));
    }
  }
  return c;
}

float ground(vec2 p) {
  // The near bank climbs to a crest and drops to the water, so a low sun leaves it in shade.
  float bank=.02-.215*(p.y+1.5)-.55*max(0.,-p.y-6.6)*max(0.,-p.y-6.6)+.34*(noise2(p*.42+4.)-.5)+.12*(noise2(p*1.9)-.5);
  float spit=1.25-.034*sq(p.y+25.)-.62*max(0.,3.4-p.x)+.8*(noise2(p*.37+9.)-.5);
  return max(max(bank,spit),-.8);
}
// x, z, height, lean. The first four stand on the near bank, the rest on the spit.
const vec4 PINES[9]=vec4[9](
  vec4(-2.15,-6.1,5.3,.02),vec4(-3.25,-7.0,6.5,-.02),vec4(-1.28,-7.5,3.1,.03),vec4(3.05,-6.6,2.3,-.03),
  vec4(5.4,-24.,5.2,.01),vec4(6.9,-25.2,6.4,-.01),vec4(8.2,-23.6,4.6,.02),vec4(9.8,-25.,6.8,.0),vec4(4.4,-25.4,3.3,.02));
float pine(vec3 p,vec4 at) {
  vec3 q=p-vec3(at.x,ground(at.xy)-.15,at.y);
  float H=at.z;
  q.x-=at.w*q.y*q.y*.3;
  float r=length(q.xz), h=q.y/H;
  float reach=H*.20;
  float bound=max(r-reach*max(.12,1.18-h)-.2,max(-q.y-.2,q.y-H-.1));
  if(bound>.5) return bound;
  float d=max(r-H*.014*max(.15,1.1-h),q.y-H);
  float turn=atan(q.z,q.x);
  // Boughs sit in whorls and droop; each is a flat frond that narrows to its tip.
  float gap=mix(.30,.40,sat(H/6.));
  float hang=q.y+.42*r-.10*r*r/reach;
  float ragged=noise3(vec3(q.xz*8.,q.y*11.))-.5;
  float near1=floor(hang/gap);
  for(int k=ZERO;k<2;k++) {
    float i=near1+float(k), at1=i*gap/H;
    if(at1<.10 || at1>.985) continue;
    float seed=i*7.3+at.x*3.1, sector=2.*PI/7.;
    float a=turn+hash1(seed)*6.283;
    float cell=floor(a/sector+.5), off=(a-cell*sector)*max(r,.05);
    float L=reach*pow(1.03-at1,.80)*(.70+.50*hash1(seed+cell*1.7));
    float along=r/L;
    float half1=(.46*L+.05)*sqrt(max(0.,1.-along))*(.35+.65*smoothstep(0.,.35,along));
    float lift=hang-i*gap+.10*sin(off*9./max(.3,L))*.3;
    vec3 e=vec3(max(r-L,0.),abs(off)-half1,abs(lift)-.055-.05*(1.-along));
    d=min(d,(max(e.x,max(e.y,e.z))-.13*ragged)*.50);
  }
  return d;
}
vec2 field(vec3 p) {
  vec2 s=vec2((p.y-ground(p.xz))*.72,1.);
  // Only the trees on this side of the water, or only the ones on the other.
  int last=p.z>-10.5 ? 4 : 9;
  for(int i=p.z>-10.5 ? 0 : p.z<-19. ? 4 : 9;i<last;i++) s=near(s,pine(p,PINES[i]),2.);
  // Boulders at the water's edge.
  s=near(s,ball(p-vec3(1.35,.10,-8.9),vec3(.75,.42,.55))-.06*noise3(p*4.),3.);
  s=near(s,ball(p-vec3(2.35,.02,-9.7),vec3(.42,.30,.36))-.05*noise3(p*4.),3.);
  return s;
}
vec3 normalAt(vec3 p) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*.006).x; }
  return normalize(n);
}
float shadowAt(vec3 p,vec3 n,vec3 s) {
  vec3 l=normalize(s+.02*(vec3(dither(1.),dither(2.),dither(3.))-.5));
  float t=.06;
  p+=n*.05;
  for(int i=ZERO;i<34;i++) {
    float h=field(p+l*t).x;
    if(h<.012) return 0.;
    t+=clamp(h,.05,1.2);
    if(t>16.) break;
  }
  return 1.;
}
vec2 march(vec3 ro,vec3 rd,float from,float far,int steps) {
  float t=from;
  for(int i=ZERO;i<120;i++) {
    if(i>=steps) break;
    vec3 p=ro+rd*t;
    // Nothing stands between the bank and the spit.
    if(p.z<-10.6 && p.z>-18.9 && rd.z<0.) {
      t+=max(.02,(-18.95-p.z)/rd.z);
      if(t>far) break;
      continue;
    }
    vec2 s=field(p);
    if(s.x<.0011*t+.0006) return vec2(t,s.y);
    t+=s.x;
    if(t>far) break;
  }
  return vec2(far,0);
}
vec3 surface(vec3 p,float id,vec3 rd,vec3 s) {
  float low=1.-smoothstep(.05,.55,s.y);
  vec3 n=normalAt(p), smoothed=n, base;
  if(id==1.) {
    float grass=noise2(p.xz*vec2(9.,5.))*.5+noise2(p.xz*31.)*.5;
    base=mix(vec3(.042,.038,.020),vec3(.092,.082,.040),grass);
    float snow=smoothstep(.44,.52,noise2(p.xz*vec2(1.5,2.2)+2.)*.50+noise2(p.xz*vec2(4.6,6.))*.36+.15*grass+.10*(n.y-.9));
    base=mix(base,vec3(.86,.88,.91),snow*smoothstep(.10,.26,p.y));
    n=normalize(n+.35*(vec3(noise2(p.xz*14.),0,noise2(p.xz*14.+7.))-vec3(.5,0,.5)));
  } else if(id==2.) {
    float tuft=noise3(p*vec3(6.,9.,6.));
    base=mix(vec3(.018,.034,.022),vec3(.045,.075,.040),tuft);
    base=mix(base,vec3(.84,.87,.90),smoothstep(.56,.70,noise3(p*vec3(3.1,4.6,3.1)+4.)+.30*(n.y-.35)));
  } else {
    base=vec3(.13,.13,.135)*(.7+.6*noise3(p*7.));
    base=mix(base,vec3(.86,.88,.91),smoothstep(.55,.75,n.y+.35*(noise3(p*6.)-.5)));
  }
  float sun=sat(dot(n,s));
  if(id==1.) sun*=smoothstep(.06,.30,dot(smoothed,s));
  if(sun>0.) sun*=shadowAt(p,n,s);
  vec3 skyLight=mix(vec3(.30,.38,.50),vec3(.105,.128,.18),low)*(.55+.45*n.y);
  vec3 c=base*(sunColour(s)*sun+skyLight);
  return c;
}
vec3 scene(vec2 uv) {
  float aspect=uRes.x/uRes.y;
  vec3 s=sunAt();
  vec3 ro=vec3(.1,2.75,1.2);
  vec3 rd=lens(uv,ro,vec3(.1,3.05,-12.),.46*max(1.,.80/aspect));
  float water=rd.y<0. ? -ro.y/rd.y : 1e4;
  // The eye's ray, and where it ends on open water, the ray that leaves the water.
  vec3 from=ro, d=rd, up=vec3(0,1,0);
  float start=3., far=min(water,34.);
  int steps=120;
  bool wet=false;
  vec2 hit=vec2(0);
  for(int leg=ZERO;leg<2;leg++) {
    hit=march(from,d,start,far,steps);
    if(hit.y>0. || water>=1e3) break;
    if(leg>0) break;
    wet=true;
    from=ro+rd*water;
    float calm=1./(1.+water*.05);
    vec2 w=from.xz*vec2(.8,2.4);
    vec2 bump=vec2(noise2(w*1.7+3.)-.5,noise2(w*1.7+8.)-.5)+.5*vec2(noise2(w*5.3)-.5,noise2(w*5.3+5.)-.5);
    up=normalize(vec3(bump.x*.10*calm,1.,bump.y*.16*calm));
    d=reflect(rd,up);
    d.y=abs(d.y)+.002;
    start=.15; far=30.; steps=46;
  }
  vec3 c;
  if(hit.y>0.) c=surface(from+d*hit.x,hit.y,d,s);
  else c=beyond(d,s,wet ? .004 : 0.);
  if(wet) {
    c=mix(vec3(.018,.040,.050),c,schlick(.035,dot(up,-rd))*.92+.03);
    c=mix(vec3(.06,.06,.045)*luma(sunColour(s))*.35,c,smoothstep(-.02,.22,-ground(from.xz)));
  }
  return c*mix(1.05,1.0,uA.x);
}
vec4 shot(vec2 uv) {
  vec3 c=film(scene(uv)*1.15);
  return vec4(uProbe>.5 ? vec3(pow(luma(c),1./2.2)) : c,1);
}
`,
};
