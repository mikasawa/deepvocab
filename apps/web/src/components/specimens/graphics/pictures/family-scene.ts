import type { PictureSource } from './picture-gl';

/**
 * The table seen from the side: angles from straight up, positive away from the
 * camera, distances from the middle of the blade. The page draws its diagram and
 * traces its rays with the same numbers.
 */
export const FAMILY = {
  cameraAngle: -46,
  cameraDistance: 11,
  lightDistance: 6.4,
  /** Half the depth of the softbox. Its long side runs along the blade. */
  lightHalf: 1.55,
  bladeHalf: 0.68,
  /** The knife lies a little towards the camera, and its face is slightly hollow. */
  bladeOffset: 0.3,
  hollow: 0.05,
} as const;

/** uA.x: angle of the softbox, in degrees. */
export const FAMILY_OF_ANGLES: PictureSource = {
  id: 'family-of-angles',
  glsl: `
const float TURN=.36;
vec3 LC, LU, LV;
void placeLight() {
  float a=radians(uA.x);
  LC=vec3(0,cos(a),-sin(a))*${FAMILY.lightDistance};
  LU=vec3(6.2,0,0);
  LV=vec3(0,sin(a),cos(a))*${FAMILY.lightHalf};
}
vec3 knife(vec3 p) { p-=vec3(-.75,0,${FAMILY.bladeOffset}); p.xz=rot(TURN)*p.xz; return p; }

// Outline of a chef's blade: straight spine, curved belly, drop to the point.
float outline(vec2 p) {
  float x=p.x+3.15;
  float u=sat(x/5.6);
  float edge=.78-.05*u-1.36*pow(u,3.4)*.92;
  float spine=-.64+.24*pow(u,2.6);
  float d=max(p.y-edge,spine-p.y);
  return max(max(d*.80,-x),x-5.45);
}
vec3 bladeSpace(vec3 p) { vec3 q=knife(p); return vec3(-q.x,q.y,q.z); }

vec2 field(vec3 p) {
  vec2 s=vec2(1e3,0);
  vec3 q=bladeSpace(p);
  float bound=block(q-vec3(.7,.2,0),vec3(5.6,.55,1.1),.1);
  if(bound<.5) {
    float flat1=outline(q.xz);
    // Ground thin towards the edge.
    float thick=min(.060,.008+max(0.,-flat1)*.30);
    float d=max(flat1,abs(q.y-.135)-thick)*.9;
    s=near(s,d,2.);
    // Bolster and an eight-sided walnut handle with a brass spacer.
    vec3 h=q-vec3(-4.95,.25,-.18);
    vec2 a=abs(h.yz);
    float oct=max(max(a.x-.235,a.y-.33),(a.x+a.y)*.7071-.335);
    float handle=max(oct-.03*smoothstep(.4,1.9,abs(h.x+.2)),abs(h.x+.0)-1.62)-.02;
    s=near(s,handle,3.);
    s=near(s,max(oct+.012,abs(h.x-1.71)-.085)-.02,4.);
    s=near(s,max(max(abs(h.y)-.10,abs(h.z)-.22),abs(h.x-1.95)-.24)-.02,2.5);
  } else s=vec2(bound,2.);
  // Half a lemon, cut side up, and a whole one behind it.
  vec3 l=p-vec3(2.55,.0,-1.75);
  vec3 m=l-vec3(0,.30,0);
  m.xy=rot(.42)*m.xy;
  m.yz=rot(-.50)*m.yz;
  s=near(s,smax(ball(m,vec3(.86,.82,.80)),m.y-.12,.03),m.y>.085 ? 6. : 5.);
  vec3 w=p-vec3(.95,.72,-2.65);
  w.xz=rot(.5)*w.xz;
  float whole=smin(ball(w,vec3(.94,.73,.73)),ball(w-vec3(.93,0,0),vec3(.20,.15,.15)),.20);
  whole=smin(whole,ball(w+vec3(.95,0,0),vec3(.12,.14,.14)),.16);
  s=near(s,whole,5.);
  return s;
}
vec3 normalAt(vec3 p) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*.0022).x; }
  return normalize(n);
}
float shadowAt(vec3 p,vec3 n) {
  vec3 spot=LU*.55*(2.*dither(1.)-1.)+LV*(2.*dither(2.)-1.), to=LC+spot-p;
  if(dot(to,n)<.05) to=LC-spot-p;
  if(dot(to,n)<.05) return 1.;
  vec3 l=normalize(to);
  float t=.012+.02*dither(3.), light=1.;
  p+=n*.008;
  for(int i=ZERO;i<30;i++) {
    float h=min(field(p+l*t).x,.6);
    light=min(light,.5+.5*h/(.035*t+.004));
    if(light<=0. || t>5.) break;
    t+=clamp(h*.9,.02,.5);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
float ao(vec3 p,vec3 n) {
  float o=0., w=1.;
  for(int i=ZERO;i<4;i++) { float r=.03+.12*float(i); o+=w*max(0.,r-min(field(p+n*r).x,p.y+n.y*r)); w*=.65; }
  return exp(-3.*o);
}
// What a ray that leaves a surface meets: the softbox, or the dark studio.
vec3 studio(vec3 p,vec3 r,float blur) {
  vec3 n=normalize(-LC);
  float k=dot(LC-p,n)/dot(r,n);
  vec3 dark=vec3(.010,.011,.013)+vec3(.030,.033,.040)*pow(sat(r.y),3.);
  if(k<0.) return dark;
  vec3 h=p+r*k-LC;
  vec2 at=vec2(dot(h,LU)/dot(LU,LU),dot(h,LV)/dot(LV,LV));
  vec2 b=blur*k/vec2(length(LU),length(LV))+.02;
  vec2 cover=1.-smoothstep(1.-b,1.+b,abs(at));
  // Brightest in the middle of the cloth, where the flash sits.
  float cloth=mix(.30,1.06,exp(-1.7*dot(at,at)));
  return dark+vec3(1.,.965,.91)*2.5*cloth*cover.x*cover.y;
}
// o: how open the place is, direct: what it gets from the softbox.
vec3 surface(vec3 p,vec3 n,vec3 rd,float id,float o,float direct) {
  vec3 v=-rd, base, lamp=vec3(1.,.965,.91)*2.5;
  vec3 fill=vec3(.030,.033,.038)*(.6+.4*n.y)*o;
  if(id==2. || id==2.5) {
    vec3 q=bladeSpace(p);
    float layer=0.;
    vec3 m=n;
    if(id==2. && n.y>.7) {
      // Hollow grind, a steeper bevel at the edge, brushing and folded layers.
      float edge=-outline(q.xz);
      float bevel=(1.-smoothstep(.105,.115,edge))*step(-.1,q.z);
      float brushed=(noise2(vec2(q.x*2.2,q.z*150.))-.5)*.014+(noise2(vec2(q.x*7.,q.z*420.))-.5)*.010;
      vec2 w=q.xz+.16*vec2(noise2(q.xz*2.1),noise2(q.xz*2.1+6.));
      float fold=q.z*8.2+2.9*fbm2(w*vec2(1.15,2.6))+.55*noise2(w*7.);
      layer=smoothstep(.32,.5,abs(fract(fold)-.5)*2.)*(1.-bevel)*smoothstep(.10,.16,edge)*smoothstep(-.12,.02,q.z);
      float tilt=${FAMILY.hollow}*(q.z-.05)+brushed-.085*bevel;
      m=normalize(vec3(0,1,0)+vec3(sin(TURN),0,cos(TURN))*tilt);
    }
    vec3 r=reflect(rd,m);
    vec3 steel=mix(vec3(.60,.605,.61),vec3(.30,.305,.315),layer);
    float hide=1.;
    // The lemons and the board show in the steel too.
    float k=.03;
    vec3 met=vec3(0);
    for(int i=ZERO;i<26;i++) {
      vec3 h=p+m*.02+r*k;
      vec2 s=field(h);
      if(s.x<.008) { hide=0.; met=s.y>=5. ? vec3(.70,.47,.05)*(rectLight(h,normalAt(h),LC,LU,LV)*lamp+.03) : vec3(.02); break; }
      k+=max(s.x,.02);
      if(k>5.) break;
    }
    vec3 c=hide>.5 ? studio(p,r,mix(.060,.13,layer)) : met;
    return steel*c*mix(.6,1.,o)+vec3(.012)*direct;
  }
  float rough=.5, spec=.04;
  if(id==3.) {
    vec3 q=bladeSpace(p);
    float g=noise2(vec2(q.x*1.5,q.z*15.+q.y*9.)+2.)*.65+noise2(vec2(q.x*5.,q.z*60.))*.35;
    base=mix(vec3(.050,.022,.011),vec3(.165,.078,.036),g); rough=.34;
  } else if(id==4.) return vec3(.86,.60,.25)*(studio(p,reflect(rd,n),.10)+.02)*mix(.5,1.,o);
  else if(id==5.) {
    base=vec3(.80,.545,.030); rough=.36;
    float pit=noise3(p*24.)-.5;
    n=normalize(n+.13*pit*vec3(.6,.2,.7));
    base*=.90+.2*noise3(p*5.);
  } else if(id==6.) {
    // Segments of the cut face.
    vec3 m=p-vec3(2.55,.30,-1.75);
    m.xy=rot(.42)*m.xy;
    m.yz=rot(-.50)*m.yz;
    float r=length(m.xz)/.80, a=atan(m.z,m.x);
    float seg=abs(fract(a/6.2832*9.)-.5)*2.;
    float pulp=(1.-smoothstep(.85,.93,r))*(1.-smoothstep(.86,1.0,seg+.035/max(r,.05)))*smoothstep(.05,.12,r);
    float fibre=.80+.35*noise2(vec2(a*26.,r*5.))+.12*noise2(m.xz*40.);
    base=mix(vec3(.86,.80,.56),vec3(.90,.66,.085)*fibre,pulp);
    base=mix(base,vec3(.80,.545,.03),smoothstep(.965,.985,r));
    n=normalize(n+.10*(noise2(m.xz*30.)-.5)*pulp); rough=.24;
  } else base=vec3(.1);
  vec3 r=reflect(rd,n);
  return base*(lamp*direct+fill)+schlick(spec,dot(n,v))*studio(p,r,rough*1.2)*mix(.7,.35,rough)*o;
}
vec4 shot(vec2 uv) {
  placeLight();
  float aspect=uRes.x/uRes.y, a=radians(${FAMILY.cameraAngle.toFixed(1)});
  vec3 ro=vec3(0,cos(a),-sin(a))*${FAMILY.cameraDistance.toFixed(1)};
  vec3 rd=lens(uv,ro,vec3(.05,0,-.50),.255*max(1.,1.60/aspect));
  float t=7., table=-ro.y/rd.y;
  vec2 hit=vec2(0);
  for(int i=ZERO;i<110;i++) {
    vec2 s=field(ro+rd*t);
    if(s.x<.0006*t) { hit=vec2(t,s.y); break; }
    t+=s.x*.9;
    if(t>table) break;
  }
  // Slate where nothing lies on it: riven surface, faint veins, a satin sheen.
  bool slate=hit.y==0.;
  vec3 c, p=ro+rd*(slate ? table : hit.x), up=vec3(0,1,0), n=up;
  float riven=0.;
  if(slate) {
    riven=fbm2(p.xz*1.1+3.);
    float e=.02, h0=fbm2(p.xz*2.3)+.4*noise2(p.xz*9.);
    n=normalize(vec3(h0-fbm2(p.xz*2.3+vec2(e*2.3,0))-.4*noise2(p.xz*9.+vec2(e*9.,0)),1.5,h0-fbm2(p.xz*2.3+vec2(0,e*2.3))-.4*noise2(p.xz*9.+vec2(0,e*9.))));
  } else up=n=normalAt(p);
  float o=ao(p,up), direct=rectLight(p,n,LC,LU,LV);
  if(direct>0.) direct*=shadowAt(p,up);
  if(!slate) c=surface(p,n,rd,hit.y,o,direct);
  else {
    vec3 base=mix(vec3(.066,.074,.082),vec3(.135,.146,.154),riven)*(.88+.24*noise2(p.xz*34.));
    c=base*(vec3(1.,.965,.91)*2.5*direct+vec3(.030,.033,.038)*o);
    c+=schlick(.03,dot(n,-rd))*studio(p,reflect(rd,n),.60)*.16*o;
  }
  return vec4(film(c*1.5),1);
}
`,
};
