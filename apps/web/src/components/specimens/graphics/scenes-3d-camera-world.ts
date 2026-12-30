import type { Studio3DSceneSpec } from './studio-3d-types';

export type CameraWorld3DSceneId =
  | 'multi-bounce-gi'
  | 'tone-mapping'
  | 'bokeh-depth-of-field'
  | 'kelvin-color-temperature'
  | 'modular-assets';

const common = /* glsl */ `
float sat(float x) { return clamp(x,0.,1.); }
mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
float hash(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p) {
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float grain(vec3 p) {
  vec2 uv=p.xy+vec2(.73,.41)*p.z;
  return noise2(uv*16.)*.3+noise2(uv*97.)*.7-.5;
}
float box(vec3 p,vec3 b,float r) {
  vec3 d=abs(p)-b+r;
  return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;
}
float section(vec2 d,float r) {
  d+=r;
  return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
float drum(vec3 p,float r,float h,float edge) {
  return section(vec2(length(p.xz)-r,abs(p.y)-h),edge);
}
vec2 nearer(vec2 a,float d,float id) { return d<a.x ? vec2(d,id) : a; }
float plane(float h,float slope) { return h>0. && slope<-.0001 ? -h/slope : 80.; }
vec2 bounds(vec3 ro,vec3 rd,vec3 low,vec3 high) {
  vec3 inv=1./(rd+vec3(equal(rd,vec3(0)))*1e-7);
  vec3 a=(low-ro)*inv,b=(high-ro)*inv;
  vec3 lo=min(a,b),hi=max(a,b);
  return vec2(max(lo.x,max(lo.y,lo.z)),min(hi.x,min(hi.y,hi.z)));
}
`;

// Intersect room planes first. March only the interval occupied by the sculpture / kit.
const tracing = /* glsl */ `
vec2 trace(vec3 ro,vec3 rd,vec2 hit) {
  vec2 span=bounds(ro,rd,lowBound,highBound);
  float t=max(.005,span.x),end=min(span.y,hit.x);
  for(int i=0;i<64;i++){
    if(t>end) break;
    vec2 h=model(ro+rd*t);
    if(h.x<max(.00055,t*.00031)) return vec2(t,h.y);
    t+=h.x;
  }
  return hit;
}
vec3 normalAt(vec3 p,float t) {
  vec2 e=vec2(1,-1)*max(.001,t*.0004);
  return normalize(e.xyy*model(p+e.xyy).x+e.yyx*model(p+e.yyx).x+
                   e.yxy*model(p+e.yxy).x+e.xxx*model(p+e.xxx).x);
}
float visibility(vec3 p,vec3 l,float limit,float focus) {
  vec2 span=bounds(p,l,lowBound,highBound);
  float t=max(.012,span.x),v=1.;
  for(int i=0;i<22;i++){
    if(t>min(limit,span.y)) break;
    float d=model(p+l*t).x;
    v=min(v,focus*d/t);
    if(v<.002) return 0.;
    t+=max(.009,d);
  }
  return smoothstep(0.,1.,v);
}
float ao(vec3 p,vec3 n,float radius) {
  float h=.042*radius,occ=0.;
  for(int i=0;i<4;i++){
    vec3 q=p+h*n;
    occ+=sat(1.-min(q.y,model(q).x)/h);
    h*=2.6;
  }
  return max(.08,1.-.255*occ);
}
`;

// A cast with a cut shoulder line, swept locks, recessed eyelids and a turned head.
const plaster = /* glsl */ `
float fuse(float a,float b,float k) {
  float h=max(k-abs(a-b),0.);
  return min(a,b)-.25*h*h/k;
}
float oval(vec3 p,vec3 r) {
  vec3 q=p/r;
  float k=length(q);
  return (k-1.)*min(r.x,min(r.y,r.z));
}
float link(vec3 p,vec3 a,vec3 b,float r) {
  vec3 d=b-a;
  return length(p-a-d*sat(dot(p-a,d)/dot(d,d)))-r;
}
float marble(vec3 p) {
  vec3 q=p;
  q.x=abs(q.x);
  float shoulders=oval(q-vec3(0,.52,-.04),vec3(1.05,.41,.54));
  shoulders=fuse(shoulders,link(q,vec3(.18,1.,-.12),vec3(.82,.61,-.085),.255),.17);
  shoulders=max(shoulders,max(.301-p.y,q.x-.36-.93*(p.y-.31)));
  float neck=link(p,vec3(0,.72,-.17),vec3(0,1.62,-.13),.376);
  neck=fuse(neck,link(q,vec3(.11,.77,.23),vec3(.35,1.69,.035),.076),.092);
  float body=fuse(shoulders,neck,.14);
  vec3 h=p-vec3(0,1.99,0);
  h.xz=turn(pose)*h.xz;
  h.yz=turn(.132)*h.yz;
  h.x=abs(h.x);
  float skull=oval(h-vec3(0,.185,-.04),vec3(.581,.73,.664));
  float jaw=oval(h-vec3(0,-.234,.137),vec3(.472,.47,.466));
  jaw=max(jaw,-h.y-.437-.47*h.z);
  float face=fuse(skull,jaw,.145);
  face=fuse(face,oval(h-vec3(0,-.567,.43),vec3(.246,.161,.216)),.098);
  face=fuse(face,oval(h-vec3(.267,-.126,.367),vec3(.224,.219,.209)),.094);
  if(h.z>.18){
    vec3 eye=h-vec3(.235,.012,.572);
    eye.z+=eye.x*.32;
    face=-fuse(-face,oval(eye,vec3(.173,.103,.071)),.029);
    face=fuse(face,oval(eye+vec3(0,-.125,.025),vec3(.215,.064,.083)),.058);
    eye.y+=.014+.032*pow(min(1.,abs(eye.x)*6.),2.);
    float lid=oval(eye+vec3(0,0,.057),vec3(.159,.077,.089));
    lid=max(lid,-eye.y-.022);
    face=fuse(face,lid,.03);
    face=fuse(face,oval(eye+vec3(0,.058,.068),vec3(.156,.043,.081)),.019);
    float nose=link(h,vec3(0,.117,.553),vec3(0,-.162,.729),.079);
    face=fuse(face,max(nose,-h.y-.216),.042);
    face=fuse(face,oval(h-vec3(.078,-.193,.61),vec3(.076,.056,.089)),.041);
    face=max(face,-oval(h-vec3(.078,-.227,.673),vec3(.033,.023,.032)));
    vec3 mouth=h-vec3(0,-.381,.577);
    mouth.y+=.012*smoothstep(.04,.18,mouth.x)-.009*exp(-500.*mouth.x*mouth.x);
    face=fuse(face,oval(mouth-vec3(.034,.033,0),vec3(.15,.042,.071)),.031);
    face=fuse(face,oval(mouth+vec3(0,.052,0),vec3(.161,.052,.072)),.026);
    face=max(face,-oval(mouth-vec3(0,-.003,.093),vec3(.165,.017,.041)));
  }
  vec3 ear=h-vec3(.536,-.052,-.026);
  face=fuse(face,max(oval(ear,vec3(.094,.166,.119)),
                     -oval(ear-vec3(.072,0,0),vec3(.042,.114,.068))),.042);
  vec3 hair=h-vec3(0,.366,-.133);
  float wave=sin(26.*hair.x+5.*hair.y-4.*hair.z+1.7*sin(hair.z*7.+hair.y*6.));
  float cap=oval(hair,vec3(.685,.72,.731))+.009*wave;
  float band=length(vec2(length(hair.xz)-.581,hair.y-.24*hair.z))-.169;
  band+=.021*sin(26.*hair.x-21.*hair.z+8.*hair.y)+.011*wave;
  float bun=oval(h-vec3(0,.53,-.676),vec3(.44,.398,.388))+.018*wave;
  face=fuse(face,min(fuse(cap,band,.048),bun),.039);
  return fuse(body,face,.067)*.8;
}
vec2 castAt(vec3 p) {
  vec2 hit=vec2(drum(p-vec3(0,.153,0),.66,.154,.027),3.);
  hit=nearer(hit,drum(p-vec3(0,.072,0),.683,.021,.008),4.);
  vec3 bound=abs(p-vec3(0,1.7,-.14))-vec3(1.13,1.42,.97);
  float d=max(bound.x,max(bound.y,bound.z));
  return nearer(hit,d>.26 ? d : marble(p),5.);
}
vec3 brass(vec3 r,vec3 key,vec3 sky) {
  float soft=exp(-19.*abs(r.x+.66))+.5*exp(-9.*abs(r.y-.6));
  float window=smoothstep(.73,.79,r.x)*smoothstep(.05,.12,abs(r.z-.19));
  vec3 env=key*(.06+soft*2.7)+sky*(.14+.24*r.y+window*2.4);
  return vec3(.83,.465,.141)*max(env,vec3(.014));
}
`;

const hotSet =
  common +
  /* glsl */ `
const float pose=.46;
const vec3 lowBound=vec3(-2.39,-.02,-1.34),highBound=vec3(2.42,3.54,1.43);
const vec3 halo=vec3(.11,1.784,-1.16);
const vec3 lamp=vec3(-1.86,1.76,.39);
` +
  plaster +
  /* glsl */ `
vec2 model(vec3 p) {
  vec2 h=castAt(p);
  vec3 q=p-halo;
  h=nearer(h,length(vec2(length(q.xy)-1.644,q.z))-.051,6.);
  q=p-lamp;
  h=nearer(h,drum(q-vec3(0,.72,0),.166,.208,.022),4.);
  h=nearer(h,drum(q-vec3(0,1.35,0),.028,.55,.005),3.);
  vec3 balls=p-vec3(1.403,.308,.666);
  float index=clamp(round(balls.x/.627),-1.,1.);
  balls.x-=index*.627;
  return nearer(h,length(balls)-.308,8.+index);
}
` +
  tracing +
  /* glsl */ `
// Closest approach of the viewing ray and a finite filament segment.
float wire(vec3 o,vec3 d,vec3 a,vec3 b) {
  vec3 v=b-a,w=o-a;
  vec3 proj=v-d*dot(d,v);
  return length(cross(d,w-v*sat(dot(w,proj)/max(.000001,dot(proj,proj)))));
}
vec3 bulb(vec3 ro,vec3 rd,float t,vec3 color) {
  vec3 o=ro-lamp;
  float z=-dot(o,rd);
  float r=length(o+rd*z);
  if(z<0. || z>t+.52) return color;
  vec3 gold=vec3(1.,.42,.09)*uParamB;
  color+=gold*.33*exp(-2.65*r);
  if(r>.59) return color;
  float d=1.;
  for(int i=0;i<6;i++){
    float a=1.047198*float(i);
    vec3 top=vec3(.108*cos(a),.324,.108*sin(a));
    vec3 tip=vec3(.232*cos(a+.524),-.251,.232*sin(a+.524));
    vec3 end=vec3(.108*cos(a+1.0472),.324,.108*sin(a+1.0472));
    d=min(d,min(wire(o,rd,top,tip),wire(o,rd,tip,end)));
  }
  color+=gold*(14.*(1.-smoothstep(.006,.013,d))+2.1*exp(-28.*d));
  if(r<.486){
    vec3 n=normalize(o+(z-sqrt(.486*.486-r*r))*rd);
    vec3 refl=reflect(rd,n);
    float edge=pow(1.-sat(-dot(n,rd)),3.);
    float strip=exp(-29.*abs(refl.x+.74))*smoothstep(.2,.48,refl.y);
    color+=gold*(.041+1.7*edge)+vec3(.68,.84,1.)*strip*2.1;
  }
  return color;
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=nearer(vec2(plane(ro.y,rd.y),1.),plane(ro.z+2.2,rd.z),2.);
  hit=trace(ro,rd,hit);
  vec3 p=ro+rd*hit.x;
  vec3 n=hit.y==1.?vec3(0,1,0):vec3(0,0,1);
  if(hit.y>=3.) n=normalAt(p,hit.x);
  vec3 r=reflect(rd,n);
  vec3 orange=vec3(1.,.174,.035),tungsten=vec3(1.,.492,.132)*uParamB;
  vec3 cyan=vec3(.176,.58,1.);
  vec3 rgb=vec3(.012,.017,.026);
  if(hit.x<60.){
    vec3 l=lamp-p;
    float falloff=4.8/(.24+dot(l,l));
    l=normalize(l);
    vec3 rim=normalize(vec3(1.,.64,.33));
    float occ=ao(p,n,.68);
    vec3 base=vec3(.82,.797,.746);
    if(hit.y<=3.) base=vec3(.023,.028,.044);
    if(hit.y==7.) base=vec3(.982,.038,.007);
    if(hit.y==8.) base=vec3(.014,.63,.54);
    if(hit.y==9.) base=vec3(.07,.084,.775);
    vec3 key=tungsten*falloff*sat(dot(n,l));
    vec3 fill=cyan*1.83*sat(dot(n,rim));
    vec2 delta=p.xy-halo.xy;
    float hdist=length(vec2(length(delta)-1.644,p.z-halo.z));
    vec3 bounce=orange*(.31/(.14+hdist*hdist))*(1.-n.z*.64);
    rgb=base*(1.+.065*grain(p))*occ*(key+fill+bounce+.074);
    rgb+=occ*(tungsten*falloff*pow(sat(dot(r,l)),32.)+cyan*pow(sat(dot(r,rim)),31.))*.39;
    if(hit.y==4.) rgb=brass(r,tungsten,cyan)*occ;
    if(hit.y==6.) rgb=orange*9.*uParamB;
    if(hit.y==1.){
      vec3 q=p-lamp;
      rgb+=tungsten*.53*exp(-2.3*length(q.xz));
      rgb+=orange*.52*exp(-3.*abs(p.z+1.16)-.9*abs(p.x));
    }
  }
  if(abs(rd.z)>.001){
    float t=(halo.z-ro.z)/rd.z;
    float d=abs(length(ro.xy+rd.xy*t-halo.xy)-1.644);
    if(t>0. && t<hit.x+.1) rgb+=uParamB*orange*(1.9*exp(-13.*d)+.4*exp(-3.1*d));
  }
  rgb=bulb(ro,rd,hit.x,rgb)*exp2(uParamA);
  return studioSRGB(mix(acesFilm(rgb),clamp(rgb,0.,1.),afterMode ? uDefect : 1.));
}
`;

// CIE 1931 2° standard observer, 380–780 nm in 10 nm increments.
const observer = [
  [0.001368, 0.000039, 0.00645],
  [0.004243, 0.00012, 0.02005],
  [0.01431, 0.000396, 0.06785],
  [0.04351, 0.00121, 0.2074],
  [0.13438, 0.004, 0.6456],
  [0.2839, 0.0116, 1.3856],
  [0.34828, 0.023, 1.74706],
  [0.3362, 0.038, 1.77211],
  [0.2908, 0.06, 1.6692],
  [0.19536, 0.09098, 1.28764],
  [0.09564, 0.13902, 0.81295],
  [0.03201, 0.20802, 0.46518],
  [0.0049, 0.323, 0.272],
  [0.0093, 0.503, 0.1582],
  [0.06327, 0.71, 0.07825],
  [0.1655, 0.862, 0.04216],
  [0.2904, 0.954, 0.0203],
  [0.43345, 0.99495, 0.00875],
  [0.5945, 0.995, 0.0039],
  [0.7621, 0.952, 0.0021],
  [0.9163, 0.87, 0.00165],
  [1.0263, 0.757, 0.0011],
  [1.0622, 0.631, 0.0008],
  [1.0026, 0.503, 0.00034],
  [0.85445, 0.381, 0.00019],
  [0.6424, 0.265, 0.00005],
  [0.4479, 0.175, 0.00002],
  [0.2835, 0.107, 0],
  [0.1649, 0.061, 0],
  [0.0874, 0.032, 0],
  [0.04677, 0.017, 0],
  [0.0227, 0.00821, 0],
  [0.01136, 0.004102, 0],
  [0.00579, 0.002091, 0],
  [0.002899, 0.001047, 0],
  [0.00144, 0.00052, 0],
  [0.00069, 0.000249, 0],
  [0.000332, 0.00012, 0],
  [0.000166, 0.00006, 0],
  [0.000083, 0.00003, 0],
  [0.000042, 0.000015, 0],
] as const;
function blackBody(k: number) {
  let x = 0,
    y = 0,
    z = 0;
  observer.forEach(([a, b, c], i) => {
    const nm = 380 + 10 * i;
    const power = (560 / nm) ** 5 / Math.expm1(14387769 / (nm * k));
    x += a * power;
    y += b * power;
    z += c * power;
  });
  const rgb = [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
  const peak = Math.max(...rgb);
  return rgb.map((v) => Math.max(0, v / peak));
}

// Integrate CIE 1931 Planck radiance at smooth knots (100% WebGL 1 + WebGL 2 compatible).
const planckVec = (k: number) =>
  `vec3(${blackBody(k)
    .map((v) => v.toFixed(6))
    .join(',')})`;

const windowLight =
  common +
  /* glsl */ `
const float pose=.245;
const vec3 lowBound=vec3(-1.26,-.02,-1.26),highBound=vec3(2.19,3.54,1.1);
const vec3 sphereCenter=vec3(1.51,.97,.15);
vec3 kelvinToRGB(float k) {
  if (k <= 2400.) return mix(${planckVec(1900)}, ${planckVec(2400)}, sat((k - 1900.) / 500.));
  if (k <= 3000.) return mix(${planckVec(2400)}, ${planckVec(3000)}, (k - 2400.) / 600.);
  if (k <= 3800.) return mix(${planckVec(3000)}, ${planckVec(3800)}, (k - 3000.) / 800.);
  if (k <= 4800.) return mix(${planckVec(3800)}, ${planckVec(4800)}, (k - 3800.) / 1000.);
  if (k <= 5500.) return mix(${planckVec(4800)}, ${planckVec(5500)}, (k - 4800.) / 700.);
  if (k <= 6500.) return mix(${planckVec(5500)}, ${planckVec(6500)}, (k - 5500.) / 1000.);
  if (k <= 8000.) return mix(${planckVec(6500)}, ${planckVec(8000)}, (k - 6500.) / 1500.);
  return mix(${planckVec(8000)}, ${planckVec(11000)}, sat((k - 8000.) / 3000.));
}
` +
  plaster +
  /* glsl */ `
vec2 model(vec3 p) {
  vec2 hit=castAt(p);
  vec3 q=p-sphereCenter;
  hit=nearer(hit,length(q)-.544,4.);
  hit=nearer(hit,drum(q+vec3(0,.745,0),.48,.225,.017),3.);
  return nearer(hit,drum(q+vec3(0,.564,0),.487,.021,.005),4.);
}
` +
  tracing +
  /* glsl */ `
vec3 walnut(vec3 p) {
  vec2 uv=vec2(p.x*1.6,(p.y+p.z)*27.);
  uv.y+=2.*noise2(uv*.12)+.21*noise2(uv);
  return vec3(.149,.051,.021)*(.57+.43*noise2(uv)+.09*cos(uv.y*5.)+.12*grain(p));
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec3 white=kelvinToRGB(5500.);
  vec3 key=afterMode?kelvinToRGB(uParamA):white;
  vec3 sky=afterMode?kelvinToRGB(uParamB):white;
  vec2 hit=nearer(vec2(plane(ro.y,rd.y),1.),plane(ro.z+2.63,rd.z),2.);
  hit=trace(ro,rd,hit);
  vec3 p=ro+rd*hit.x;
  if(hit.x>55.) return .23*sky;
  if(hit.y==2.){
    vec2 uv=p.xy;
    float slats=abs(fract((uv.x-1.42)*.77)-.5);
    float opening=min(min(.478-slats,.58-abs(mod(uv.y,2.52)-1.26)*.48),uv.x-1.42);
    float city=1.19+.57*hash(vec2(floor(uv.x*2.7),19));
    vec3 glass=sky*mix(vec3(.94,1.06,1.44),vec3(.12,.28,.59),smoothstep(.2,4.7,uv.y));
    if(uv.y<city){
      glass*=.136;
      vec2 b=uv*vec2(12.,8.);
      if(hash(floor(b))>.8 && length(fract(b)-.5)<.2) glass+=key*.86;
    }
    vec3 wall=vec3(.056,.067,.095)*sky+key*.19*exp(-.52*length(uv-vec2(-2.31,1.81)));
    wall*=.84+.09*grain(p)+.12*sin((uv.x+.4)*13.);
    if(uv.x>1.3) wall=vec3(.025);
    return mix(wall,glass,smoothstep(-.004,.004,opening));
  }
  vec3 n=vec3(0,1,0);
  if(hit.y>=3.) n=normalAt(p,hit.x);
  float oc=ao(p,n,.72);
  vec3 a=normalize(vec3(-1.,.58,1.05));
  vec3 b=normalize(vec3(1.,.56,-.44));
  vec3 r=reflect(rd,n);
  if(hit.y==4.) return brass(r,key,sky)*oc;
  vec3 base=hit.y==5.?vec3(.818,.807,.787)*(1.+grain(p)*.096):walnut(p);
  float left=sat(dot(n,a)),right=sat(dot(n,b));
  vec3 light;
  if(afterMode){
    float vis=left>.01?visibility(p+.007*n,a,2.2,3.8):0.;
    light=key*(1.76*left*vis+.096+.084*sat(-n.y))+sky*(1.17*right+.094*sat(.79+n.x));
    light+=sky*vec3(.09,.28,.7)*(.13+.52*right);
  } else {
    light=white*(.38+.52*left+.34*right+.38*sat(dot(n,-rd)));
  }
  if(hit.y==1.) light+=sky*.49*smoothstep(.15,2.,p.x)+key*exp(-length(p.xz+vec2(2,0)));
  return (base*light+.124*sky*pow(sat(dot(r,b)),13.))*oc;
}
`;

const atrium =
  common +
  /* glsl */ `
const vec3 lowBound=vec3(-2.51,-.03,-3.96),highBound=vec3(4.52,5.63,1.64);
float horseshoe(vec3 p,float rise,float radius,float width,float depth) {
  vec2 q=vec2(p.x,max(0.,p.y-rise));
  return section(vec2(abs(length(q)-radius)-width,abs(p.z)-depth),.075);
}
vec2 model(vec3 p) {
  vec3 q=p-vec3(-.44,0,-.54);
  q.xz=turn(.39)*q.xz;
  float arch=horseshoe(q,2.13,1.137,.342,.413);
  vec3 b=p-vec3(1.13,0,.662);
  b.xz=turn(-.47)*b.xz;
  arch=min(arch,horseshoe(b,.862,.662,.245,.31));
  vec2 h=vec2(arch,6.);
  q=p-vec3(-.48,0,.81);
  h=nearer(h,drum(q-vec3(0,.505,0),.434,.505,.021),6.);
  h=nearer(h,drum(q-vec3(0,.043,0),.45,.043,.012),7.);
  h=nearer(h,length(q-vec3(0,1.424,0))-.413,7.);
  // A full-height blue arcade in front of the recessed back wall.
  vec3 alcove=p-vec3(2.46,2.68,-3.17);
  float opening=length(vec2(alcove.x,max(alcove.y,.0)))-1.04;
  float wall=box(alcove,vec3(2.04,2.9,.37),.016);
  return nearer(h,max(wall,-opening),8.);
}
` +
  tracing +
  /* glsl */ `
float form(vec3 delta,vec3 n,vec3 emitter,float radius2) {
  float d2=max(dot(delta,delta),.001);
  return radius2/(radius2+d2)*sat(dot(n,delta)*inversesqrt(d2))*sat(-dot(emitter,delta)*inversesqrt(d2));
}
const vec3 clay=vec3(.645,.113,.039),chalk=vec3(.78,.697,.572),blue=vec3(.063,.148,.277);
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=vec2(plane(ro.y,rd.y),1.);
  hit=nearer(hit,plane(ro.z+4.84,rd.z),2.);
  hit=nearer(hit,plane(ro.x+4.16,rd.x),3.);
  hit=nearer(hit,plane(4.5-ro.x,-rd.x),4.);
  hit=nearer(hit,plane(5.52-ro.y,-rd.y),5.);
  hit=trace(ro,rd,hit);
  vec3 p=ro+rd*hit.x;
  vec3 n=vec3(0,1,0),base=chalk;
  if(hit.y==2.){ n=vec3(0,0,1); base=p.x<.6?clay:vec3(.3,.48,.65); }
  if(hit.y==3.){ n=vec3(1,0,0);base=clay; }
  if(hit.y==4.){ n=vec3(-1,0,0);base=blue; }
  if(hit.y==5.) n=vec3(0,-1,0);
  if(hit.y>=6.){ n=normalAt(p,hit.x);base=vec3(.88,.873,.851); }
  if(hit.y==7.) base=vec3(.62,.226,.059);
  if(hit.y==8.) base=blue;
  if(hit.x>55.) return vec3(.56,.71,.99);
  if(hit.y==1.){
    vec2 uv=p.xz*vec2(.62,.83);
    vec2 joint=abs(fract(uv+.5)-.5);
    base*=.87+.105*hash(floor(uv+.5))+.06*noise2(p.xz*4.);
    base*=.74+.26*smoothstep(.001,.006,min(joint.x,joint.y));
  }
  if(hit.y==4. || (hit.y==2. && p.x>.6)) base*=.8+.18*cos(p.z*32.+p.x*32.);
  base*=1.+grain(p)*.116;
  vec3 l=normalize(vec3(.48+.48*uParamB,1.,.51-.22*uParamB));
  vec2 roof=p.xz+l.xz*((5.52-p.y)/l.y);
  vec2 aperture=vec2(3.43,3.54)-abs(roof-vec2(.61,.46));
  float slats=abs(mod(roof.x+.21,1.45)-.725)-.081;
  float gap=min(min(aperture.x,aperture.y),min(slats,abs(roof.y-.12)-.114));
  if(hit.y==5. && gap>0.) return vec3(2.7,3.27,4.);
  float sun=smoothstep(-.032,.032,gap)*sat(dot(n,l));
  if(sun>0.) sun*=visibility(p+n*.012,l,8.,39.);
  vec3 light=vec3(3.36,2.1,1.064);
  vec3 direct=base*light*sun;
  if(!afterMode || uParamA<.5) return direct;

  // Finite diffuse patches exchange outgoing radiosity. Each iteration
  // transports only the previous order, weighted by albedo and view factor.
  vec3 up=vec3(0,1,0),east=vec3(1,0,0);
  vec3 floorPatch=vec3(-1.35-1.42*uParamB,0,.42);
  vec3 wallPatch=vec3(-4.16,2.14,-.38);
  float ff=form(floorPatch-p,n,up,6.4);
  float fw=form(wallPatch-p,n,east,8.);
  float fb=form(vec3(4.5,2.,.4)-p,n,-east,9.);
  float fc=form(vec3(.28,5.52,.3)-p,n,-up,14.);
  vec3 floorOut=chalk*light*l.y*.84;
  vec3 wallOut=clay*light*l.x*.92;
  vec3 blueOut=blue*vec3(.24,.38,.61);
  vec3 ceilingOut=vec3(.34,.49,.79);
  vec3 indirect=vec3(0.);
  for(int i=0;i<3;i++){
    if(float(i)>=uParamA) break;
    indirect+=ff*floorOut+fw*wallOut+fb*blueOut+fc*ceilingOut;
    vec3 floorIn=.27*wallOut+.16*blueOut+.36*ceilingOut;
    vec3 wallIn=.36*floorOut+.14*blueOut+.21*ceilingOut;
    vec3 blueIn=.22*floorOut+.15*wallOut+.26*ceilingOut;
    vec3 ceilingIn=.4*floorOut+.21*wallOut+.15*blueOut;
    floorOut=chalk*floorIn;
    wallOut=clay*wallIn;
    blueOut=blue*blueIn;
    ceilingOut=chalk*ceilingIn;
  }
  float occ=ao(p,n,1.54);
  float corner=min(min(4.16+p.x,4.5-p.x),4.84+p.z);
  if(hit.y==1.) occ*=.56+.44*smoothstep(0.,.78,corner);
  float wrap=.134+.048*n.y;
  vec3 fill=vec3(.48,.65,1.)*wrap*(.68+.54*sat(p.y*.28));
  return direct+(1.-uDefect)*base*occ*(indirect+fill);
}
`;

// The kit's local origin is the bottom-left corner of a bay. A bad import
// instead measures from each piece's centre, with two incompatible spans.
const courtyard =
  common +
  /* glsl */ `
bool snapped;
float drift;
const vec3 lowBound=vec3(-7.93,.84,-4.18),highBound=vec3(7.93,5.55,3.04);
vec2 bay(vec3 local,float width,float height) {
  vec3 q=local-vec3(.5*width,0,0);
  float x=abs(q.x)-.5*width;
  float arch=length(vec2(q.x,max(0.,q.y-2.31)))-(.5*width-.712);
  float wall=max(max(x,abs(q.z)-.38),max(q.y-height,-arch));
  float reveal=section(vec2(abs(arch-.143)-.151,abs(q.z)-.486),.024);
  vec2 hit=vec2(wall,2.);
  hit=nearer(hit,reveal,3.);
  vec3 pier=vec3(x,q.y-1.153,q.z);
  float pillar=box(pier,vec3(.481,1.154,.542),.043);
  vec3 cap=vec3(x,abs(pier.y)-1.056,q.z);
  pillar=min(pillar,box(cap,vec3(.603,.145,.635),.029));
  pillar=min(pillar,box(cap+vec3(0,.202,0),vec3(.556,.052,.59),.014));
  hit=nearer(hit,pillar,4.);
  vec3 trim=vec3(q.x,q.y-height,q.z);
  float cornice=box(trim,vec3(.5*width,.122,.588),.023);
  cornice=min(cornice,box(trim+vec3(0,.213,0),vec3(.5*width,.067,.486),.018));
  return nearer(hit,cornice,5.);
}
vec2 model(vec3 p) {
  vec3 q=p-vec3(0,.84,-2.);
  vec2 h=vec2(80.,0.);
  if(abs(q.z)<1.35){
    float center=mix(4.,4.7,drift);
    // Fold the aligned row at the shared pier. In the broken kit only
    // the narrow interval around the gap needs both distance fields.
    float x=abs(q.x);
    if(x<=(snapped?2.:3.8)) h=bay(q+vec3(.5*center,0,0),center,4.52);
    if(x>(snapped?2.:mix(1.3,2.2,drift))){
      float width=mix(4.,3.4,drift);
      vec3 side=vec3(x-mix(2.,3.58,drift),q.y,q.z);
      if(!snapped && q.x<0.) side.xz=turn(.085*drift)*side.xz;
      vec2 outer=bay(side,width,mix(4.52,4.08,drift));
      h=nearer(h,outer.x,outer.y);
    }
    // Recessed double doors with an inset brass archivolt.
    vec3 door=q+vec3(0,0,.276);
    float rad=length(vec2(door.x,max(door.y-2.31,0.)));
    float panel=max(rad-(center*.5-.69),abs(door.z)-.086);
    h=nearer(h,panel,6.);
    h=nearer(h,length(vec2(rad-(center*.5-.86),door.z-.085))-.035,7.);
    h=nearer(h,length(vec3(abs(door.x)-.173,door.y-1.41,door.z-.13))-.094,7.);
  } else h.x=abs(q.z)-(snapped?.64:1.);
  float sideWidth=mix(4.,4.7,drift);
  vec3 wing=vec3(q.z, q.y, abs(p.x)-mix(6.,6.98,drift));
  wing.x+=.35*drift;
  if(abs(wing.z)<1.32){
    vec2 side=bay(wing,sideWidth,mix(4.52,4.08,drift));
    h=nearer(h,side.x,side.y);
  } else h.x=min(h.x,abs(wing.z)-.72);
  return h;
}
vec2 stairs(vec3 ro,vec3 rd,out vec3 n) {
  vec2 hit=vec2(plane(ro.y,rd.y),1.);
  n=vec3(0,1,0);
  for(int i=0;i<3;i++){
    float level=float(i);
    vec3 s=ro-vec3(0,.14+.28*level,0);
    s.x+=(.73-level*.58)*drift;
    vec3 dims=vec3(7.42-.35*level,.14,3.42-.35*level);
    vec2 span=bounds(s,rd,-dims,dims);
    if(span.x>0. && span.x<span.y && span.x<hit.x){
      hit=vec2(span.x,8.);
      vec3 local=s+rd*span.x;
      n=normalize(sign(local)*max(abs(local)-dims+.03,0.));
    }
  }
  return hit;
}
` +
  tracing +
  /* glsl */ `
float joint(float x) { return .69+.31*smoothstep(.002,.016,abs(fract(x+.5)-.5)); }
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  drift=afterMode?uDefect:1.;
  snapped=drift<=0.;
  vec3 n;
  vec2 hit=stairs(ro,rd,n);
  hit=trace(ro,rd,hit);
  if(hit.x>79.9) return mix(vec3(1.,.876,.63),vec3(.243,.59,.9),sat(rd.y*2.+.17));
  vec3 p=ro+rd*hit.x;
  if(hit.y>1. && hit.y<8.) n=normalAt(p,hit.x);
  float id=hit.y;
  vec3 sun=normalize(vec3(-cos(uParamA+.34),1.,sin(uParamA+.34)));
  float occ=1.;
  if(hit.y==8.) occ=.4+.6*smoothstep(0.,.9,max(0.,model(p).x));
  else if(hit.y>1.) occ=ao(p,n,2.4)*(.57+.43*smoothstep(.84,1.51,p.y));
  float nl=sat(dot(n,sun));
  float vis=nl>.001?visibility(p+n*.021,sun,8.,35.):0.;
  float t=mix(6.,6.98,drift);
  bool wing=abs(p.x)>t-.68 && p.z>-1.42;
  vec2 uv=vec2(wing?p.z:p.x,p.y);
  vec2 module=vec2(floor((uv.x+2.)*.25),wing?sign(p.x):0.);
  float variation=hash(module)-.5;
  float grit=grain(p*.72);
  vec3 stone=vec3(.716,.578,.398)*(1.+.184*grit+.076*noise2(uv*5.));
  stone*=1.+uParamB*variation*vec3(.26,.32,.49);
  if(id==1. || id==8.){
    vec2 tile=p.xz*vec2(.5,.71);
    if(id==1.) stone*=vec3(.515,.445,.419)*(.71+.29*smoothstep(0.,2.2,length(max(abs(p.xz)-vec2(7.42,3.42),0.))));
    stone*=joint(tile.x)*joint(tile.y)*(.89+.13*hash(floor(tile)));
    if(id==8. && n.y<.5) stone*=.77;
  }
  if(id==8. && n.y<.3) occ*=.69;
  // Near-coplanar pieces compete at the unsnapped corner and tread. Quantize
  // both projected depths, so the winner changes in bands as the eye moves.
  if(drift>.9 && ((id==4. && abs(abs(p.x)-6.98)<.66 && abs(p.z+2.18)<.84) ||
                  (id==8. && p.y>.56 && p.z>2.25 && p.x<-.8))) {
    float depth=dot(p-ro,normalize(uCamTarget-ro));
    float z=32768./max(.1,depth);
    float dz=32768.*.0064/(depth*depth*max(.3,abs(dot(rd,n))));
    stone*=floor(z)==floor(z+dz)?.29:1.;
  }
  if(id==2.) stone*=joint((p.y-.84)*1.57);
  if(id==3.) {
    float x=uv.x-module.x*4.;
    float y=p.y-3.15;
    stone*=1.13*(y>0.?joint(atan(y,x)*4.456):joint(y*1.72));
  }
  if(id==4.) stone*=.97*joint((p.y-.84)*1.71);
  if(id==5.) stone*=1.16;
  if(id==6.) {
    float flute=sin(p.x*39.);
    stone=vec3(.018,.096,.112)*(.71+.23*flute);
    if(abs(p.x)<.027 || abs(p.y-3.15)<.036) stone*=.1;
  }
  if(id==7.) stone=vec3(.96,.54,.145);
  vec3 ambient=vec3(.209,.331,.526)*(.73+.34*n.y)+vec3(.193,.105,.044)*sat(.82-n.y);
  vec3 rgb=stone*(ambient*occ+vec3(1.51,1.145,.796)*nl*vis);
  if(id==7.) rgb+=vec3(1.,.68,.22)*pow(sat(dot(reflect(rd,n),sun)),15.);
  return mix(rgb,vec3(.94,.784,.57),smoothstep(31.,76.,hit.x));
}
`;

// Thin-lens optics in camera space. Filter the circular highlights and the
// projected edges of each solid independently, without stochastic lens rays.
const night =
  common +
  /* glsl */ `
float aperture;
float focus;
vec3 axis;
float blur(float z) {
  return aperture*abs(1./max(z,.1)-1./focus);
}
float footprint(vec3 p) {
  float z=dot(p-uCamPos,axis);
  return max(.0001,z*(blur(z)+1.55*uFovTan/uResolution.y));
}
vec3 city(vec3 ro,vec3 rd) {
  // Panoramic skyline on concentric cylinders; the lights have finite area.
  vec3 color=mix(vec3(.091,.059,.127),vec3(.004,.012,.038),smoothstep(-.19,.114,rd.y));
  float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz);
  if(a<.03) return color;
  for(int layer=0;layer<3;layer++){
    float index=float(layer),radius=29.-8.*index;
    float t=(sqrt(b*b+a*(radius*radius-dot(ro.xz,ro.xz)))-b)/a;
    vec3 p=ro+t*rd;
    float z=dot(p-ro,axis);
    float coc=blur(z)*z;
    float aa=1.6*z*uFovTan/uResolution.y;
    float w=aa+coc;
    vec2 uv=vec2(atan(p.x,-p.z)*radius,p.y);
    float scale=radius*.139;
    float tower=floor(uv.x/scale);
    float seed=hash(vec2(tower,index+8.));
    float high=radius*(.076-.084*index+.26*seed)-.28;
    float edge=max(uv.y-high,abs(fract(uv.x/scale)-.5)*scale-.461*scale);
    vec3 facade=mix(vec3(.012,.036,.089),vec3(.005,.007,.023),.42*index+.27*seed);
    // Blend the neighbouring roofline over the same circle of confusion.
    float neighbor=tower+sign(fract(uv.x/scale)-.5);
    float adjacent=radius*(.076-.084*index+.26*hash(vec2(neighbor,index+8.)))-.28;
    float adjoining=max(uv.y-adjacent,abs(uv.x-(neighbor+.5)*scale)-.461*scale);
    float coverage=1.-smoothstep(-w,w,min(edge,adjoining));
    vec2 grid=uv/(radius*vec2(.016,.024));
    float lit=step(.73,hash(floor(grid)))*exp(-45.*coc/scale);
    facade+=vec3(.084,.053,.041)*lit*(1.-smoothstep(.112,.18,length(fract(grid)-.5)));
    color=mix(color,facade,coverage);
    float size=radius*.088;
    // Centre a 2x2 gather on the ray. Only wide-open near focus needs 3x3.
    int reach=coc<.2*size?0:(coc<.68*size?1:2);
    vec2 id=floor(uv/size-.5*float(reach));
    for(int j=0;j<=2;j++){
      if(j>reach) break;
      for(int i=0;i<=2;i++){
        if(i>reach) break;
        vec2 cell=id+vec2(i,j);
        float h=hash(cell+index*14.);
        if(h<.39) continue;
        vec2 point=(cell+.278+.444*vec2(hash(cell+7.),hash(cell-13.)))*size;
        float towerTop=hash(vec2(floor(point.x/scale),index+8.));
        if(point.y>radius*(.076-.084*index+.26*towerTop)-.28) continue;
        float d=length(point-uv);
        float source=(.029+.036*hash(cell+23.))*size;
        float disc=sqrt(coc*coc+source*source);
        float edgeWidth=aa+.09*disc;
        vec3 hue=h>.78?vec3(.028,.652,1.):vec3(1.,.307,.054);
        if(h>.948) hue=vec3(1.,.078,.032);
        float power=17.+113.*hash(cell-4.);
        float energy=power*source*source/(disc*disc);
        float ring=1.+.27*smoothstep(.72,1.,d/disc);
        float core=1.-smoothstep(disc-edgeWidth,disc+edgeWidth,d);
        color+=hue*(energy*ring*core+.21*exp(-d*15./size));
      }
    }
  }
  return color;
}
vec3 reflections(vec3 r) {
  float cool=exp(-19.*abs(r.x-.59))+.51*exp(-11.*abs(r.y-.53));
  float warm=exp(-13.*abs(r.x+.66))+.5*exp(-23.*abs(r.y+.29));
  return vec3(.035,.044,.061)+vec3(.076,.711,1.)*cool*2.9+vec3(1.,.512,.19)*warm*3.;
}
vec3 glass(vec2 uv,vec3 rd,float w) {
  // Curvature shifts the reflected softboxes independently of the iris.
  float r=length(uv);
  vec3 n=normalize(vec3(uv*1.17,1.));
  vec3 refl=reflect(rd,n);
  vec2 pupil=uv+.19*rd.xy;
  float angle=atan(pupil.y,pupil.x);
  float blade=cos(mod(angle+.3927,.7854)-.3927);
  float d=length(pupil)*blade;
  float opening=smoothstep(.181-w,.181+w,d);
  float bevel=smoothstep(.396-w,.403+w,length(pupil));
  float grooves=.75+.25*cos(169.*r)*exp(-w*83.);
  vec3 iris=mix(vec3(.018,.138,.145),vec3(.105,.018,.116),smoothstep(.2,.52,r));
  vec3 col=iris*(.037+opening*(.49+.36*(fract((angle+r)*1.27324)-.5)*exp(-32.*w))*(1.-.72*bevel))*grooves;
  col+=vec3(.029,.58,.85)*exp(-19.*abs(r-.482))*.28;
  col+=vec3(.07,.53,.85)*exp(-length(refl.xy-vec2(.48,.37))*8.);
  col+=vec3(.9,.22,.076)*exp(-length(refl.xy+vec2(.28,.64))*6.);
  float spot=length((refl.xy-vec2(.43,.34))*vec2(.55,1.));
  col+=vec3(.54,.861,1.)*1.27*(1.-smoothstep(.06-w,.072+w,spot));
  col+=vec3(1.,.39,.07)*.47*(1.-smoothstep(.015-w,.027+w,abs(r-.36)))*sat(-n.y*2.);
  return col;
}
vec3 finishLens(vec3 p,vec3 n,vec3 rd,float w,float id) {
  float r=length(p.xy);
  float angle=atan(p.y,p.x);
  vec3 refl=reflect(rd,n);
  vec3 bronze=vec3(.86,.43,.134);
  vec3 enamel=vec3(.028,.031,.042);
  vec3 base=id==2.?enamel:bronze;
  float side=1.-abs(n.z);
  if(id==1. || id==3.){
    float tooth=sin(136.*angle)*exp(-w*53.);
    base*=1.-.29*side*(1.+tooth);
    refl.xy+=side*vec2(-n.y,n.x)*.18*tooth;
  }
  vec3 color=base*(reflections(refl)*.64+.053+.31*sat(dot(n,normalize(vec3(-.72,.87,.39)))));
  color=mix(color,base*(.316+.203*n.y),.85*smoothstep(.01,.115,w));
  if(id==2. && n.z<-.5){
    vec3 rim=bronze*(.36+.44*reflections(refl));
    float mount=1.-smoothstep(.049-w,.064+w,abs(r-.577));
    color=mix(color,rim,mount);
    color=mix(glass(p.xy*1.35,vec3(rd.xy,-rd.z),w),color,smoothstep(.37-w,.37+w,r));
  }
  if(id==4. && n.z>.2){
    float scale=exp(-w*35.);
    float major=smoothstep(.945,.993,cos(36.*angle))*smoothstep(.66,.673,r);
    float minor=smoothstep(.85,.96,cos(108.*angle))*smoothstep(.711,.719,r);
    float engraving=max(major,minor)*(1.-smoothstep(.758,.77,r));
    float groove=exp(-146.*abs(r-.632))+exp(-124.*abs(r-.781));
    color=vec3(.019,.023,.032)*(.68+.36*n.y)+.11*reflections(refl);
    color+=scale*bronze*(engraving+.46*groove);
    color+=vec3(1.,.061,.014)*(1.-smoothstep(.026-w,.034+w,length(p.xy-vec2(0,.686))));
    color=mix(glass(p.xy,rd,w),color,smoothstep(.538-w,.538+w,r));
  }
  return color;
}
// Intersect coaxial finite cylinders. For defocus, the distance to the
// projected end cap or tangent controls pixel coverage across the silhouette.
void barrel(vec3 o,vec3 d,float start,float end,float radius,float id,
            inout float nearest,inout vec3 color) {

  float a=max(.000001,dot(d.xy,d.xy));
  float t=clamp(-dot(o.xy,d.xy)/a,0.,30.);
  float k=abs(d.z)<.00001?.00001:d.z;
  vec2 span=(vec2(start,end)-o.z)/k;
  float lo=min(span.x,span.y),hi=max(span.x,span.y);
  if(hi<0.) return;
  float closeT=clamp(t,max(0.,lo),hi);
  vec3 closePoint=o+d*closeT;
  float w=footprint(closePoint+vec3(0,.916,0));
  float edge=length(closePoint.xy)-radius;
  if(edge>w) return;
  vec2 tangent=o.xy+d.xy*t;
  float root=sqrt(max(0.,(radius*radius-dot(tangent,tangent))/a));
  float entry=max(t-root,lo);
  if(entry<0. || (entry>nearest && (edge>=0. || o.z<0.))) return;
  vec3 p=o+entry*d;
  vec3 radial=vec3(normalize(p.xy+vec2(.000001)),0.);
  vec3 face=vec3(0,0,-sign(k));
  float bevel=clamp(.5+(t-root-lo)*.5*min(abs(k),sqrt(a))/.029,0.,1.);
  vec3 n=normalize(mix(face,radial,bevel));
  float coverage=1.-smoothstep(-w,w,edge);
  color=mix(color,finishLens(p,n,d,w,id),coverage);
  if(edge<0.) nearest=min(nearest,entry);
}
vec3 prism(vec3 ro,vec3 rd,vec3 background,float limit) {
  vec3 o=ro-vec3(1.413,0,1.065);
  float lo=.0,hi=limit;
  vec3 n=vec3(0,1,0);
  float spread=footprint(ro+rd*max(.1,-dot(rd,o-vec3(0,.43,0))));
  vec3 projected=o+rd*max(.1,-dot(rd,o-vec3(0,.43,0)));
  if(dot(projected,projected)>2.) return background;
  // Clip against the six sides and six sloping facets of a cut crystal.
  for(int i=0;i<6;i++){
    float angle=1.04719755*float(i)+.216;
    vec3 normal=vec3(cos(angle),0,sin(angle));
    for(int j=0;j<2;j++){
      if(j==1) normal=normalize(normal+vec3(0,.84,0));
      float den=dot(rd,normal);
      float distance=(j==0?.306:.692)-dot(o,normal);
      float t=distance/(abs(den)<.00001?.00001:den);
      if(den<0.) {
        n=mix(n,normal,smoothstep(-3.*spread,3.*spread,t-lo));
        lo=max(t,lo);
      }
      if(den>0.) hi=min(hi,t);
    }
  }
  if(rd.y>.00001){
    hi=min(hi,(.917-o.y)/rd.y);
    lo=max(lo,-o.y/rd.y);
  }
  if(rd.y<-.00001){
    float cap=(.917-o.y)/rd.y;
    n=mix(n,vec3(0,1,0),smoothstep(-2.*spread,2.*spread,cap-lo));
    lo=max(lo,cap);
    hi=min(hi,-o.y/rd.y);
  }
  if(hi<lo-spread*3.) return background;
  n=normalize(n);
  vec3 p=o+rd*lo;
  vec3 r=reflect(rd,n);
  vec3 gold=reflections(r)*vec3(.95,.53,.171);
  vec3 gem=vec3(.019,.158,.182)*(.54+sat(n.y));
  gem+=reflections(refract(rd,n,.667))*.52+reflections(r)*.33;
  float band=1.-smoothstep(.201-spread*1.6,.201+spread*1.6,p.y);
  gem*=.42+.37*sat(n.x+.5);
  gem+=vec3(.04,.75,1.)*.32*exp(-24.*abs(p.y-.462));
  gem+=vec3(.022,.118,.254)*sat(sin(29.*p.y+15.*p.x))*exp(-13.*spread);
  float softness=sat(spread*2.7);
  vec3 body=mix(gem,gold,band);
  body=mix(body,vec3(.142,.299,.35),softness);
  return mix(background,body,smoothstep(-spread*3.,spread*3.,hi-lo));
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  axis=normalize(uCamTarget-ro);
  float target=length(uCamTarget-ro);
  // Focus is swept in diopters, with the default on the front element.
  float invFocus=uParamA<.48?mix(1.72,1.092,uParamA/.48):mix(1.092,.208,(uParamA-.48)/.52);
  focus=target/invFocus;
  aperture=afterMode?.361/uParamB:0.;
  float t=plane(ro.y,rd.y);
  vec3 p=ro+rd*t;
  vec3 o=ro-vec3(0,.916,0);
  float miss=length(cross(o,rd));
  vec3 color;
  if(t<30. && length(p.xz)<3.47) {
    float shade=exp(-2.87*length(p.xz*vec2(1.,.69)));
    color=mix(vec3(.032,.062,.088),vec3(.004,.007,.014),shade);
    color+=vec3(.018,.171,.245)*exp(-1.4*abs(p.x-1.6));
    color+=vec3(.361,.105,.018)*exp(-2.*abs(p.x+1.24));
    color*=1.+grain(p)*.16*exp(-footprint(p)*39.);
    color*=1.-.95*exp(-4.5*length(vec2(p.x,max(0.,abs(p.z)-.48))));
    color*=1.-.9*exp(-7.3*max(0.,length(p.xz-vec2(1.413,1.065))-.275));
  } else {
    // The solid inner barrel hides the skyline even at maximum blur.
    color=miss<.31?vec3(0.):city(ro,rd);
    t=80.;
  }
  if(miss<1.53){
    barrel(o,rd,-.79,.52,.78,2.,t,color);
    barrel(o,rd,-.7,-.321,.85,1.,t,color);
    barrel(o,rd,-.23,-.164,.824,3.,t,color);
    barrel(o,rd,-.08,.354,.916,1.,t,color);
    barrel(o,rd,.423,.563,.867,3.,t,color);
    barrel(o,rd,.56,.598,.791,4.,t,color);
  }
  return prism(ro,rd,color,t);
}
`;

export const CAMERA_WORLD_3D_SCENES: Readonly<
  Record<CameraWorld3DSceneId, Omit<Studio3DSceneSpec, 'id'> & { id: CameraWorld3DSceneId }>
> = {
  'tone-mapping': {
    id: 'tone-mapping',
    beforeLabel: 'Bright parts burn out',
    afterLabel: 'Bright parts keep detail',
    camera: { yaw: -0.075, pitch: 0.115, distance: 7.81, target: [0, 1.52, 0], fovDeg: 29 },
    sliders: [
      {
        id: 'a',
        label: 'Exposure',
        min: -1.5,
        max: 2.5,
        step: 0.1,
        defaultValue: 0.6,
        unit: ' EV',
        decimals: 1,
      },
      { id: 'b', label: 'Lamp Power', min: 0.5, max: 2.5, step: 0.05, defaultValue: 1.45 },
    ],
    handlesToneMapping: true,
    fragmentBody: hotSet,
  },
  'kelvin-color-temperature': {
    id: 'kelvin-color-temperature',
    beforeLabel: 'One white light',
    afterLabel: 'Warm lamp, cold window',
    camera: { yaw: 0.07, pitch: 0.116, distance: 7.39, target: [0, 1.5, 0], fovDeg: 29 },
    sliders: [
      {
        id: 'a',
        label: 'Key Lamp',
        min: 1900,
        max: 9000,
        step: 100,
        defaultValue: 2700,
        unit: ' K',
        decimals: 0,
      },
      {
        id: 'b',
        label: 'Window Sky',
        min: 4000,
        max: 11000,
        step: 100,
        defaultValue: 7800,
        unit: ' K',
        decimals: 0,
      },
    ],
    fragmentBody: windowLight,
  },
  'multi-bounce-gi': {
    id: 'multi-bounce-gi',
    beforeLabel: 'Direct light only',
    afterLabel: 'With bounced light',
    camera: { yaw: 0.173, pitch: 0.151, distance: 7.32, target: [0, 1.68, 0], fovDeg: 37 },
    sliders: [
      { id: 'a', label: 'Bounces', min: 0, max: 3, step: 1, defaultValue: 3, decimals: 0 },
      { id: 'b', label: 'Sun Angle', min: -0.8, max: 0.8, step: 0.01, defaultValue: 0.25 },
    ],
    fragmentBody: atrium,
  },
  'modular-assets': {
    id: 'modular-assets',
    beforeLabel: 'Pieces do not line up',
    afterLabel: 'All on one grid',
    camera: { yaw: -0.43, pitch: 0.42, distance: 24.86, target: [-0.24, 2.16, 0], fovDeg: 27 },
    sliders: [
      { id: 'a', label: 'Sun Direction', min: -1.2, max: 1.2, step: 0.01, defaultValue: 0.45 },
      { id: 'b', label: 'Stone Variation', min: 0, max: 1, step: 0.01, defaultValue: 0.65 },
    ],
    fragmentBody: courtyard,
  },
  'bokeh-depth-of-field': {
    id: 'bokeh-depth-of-field',
    beforeLabel: 'Everything sharp',
    afterLabel: 'Blurred background',
    camera: { yaw: 0.306, pitch: 0.076, distance: 5.86, target: [0, 0.826, 0.185], fovDeg: 27 },
    sliders: [
      { id: 'a', label: 'Focus Depth', min: 0, max: 1, step: 0.01, defaultValue: 0.48 },
      {
        id: 'b',
        label: 'Aperture',
        min: 1.4,
        max: 8,
        step: 0.2,
        defaultValue: 1.8,
        prefix: 'f/',
        decimals: 1,
      },
    ],
    fragmentBody: night,
  },
};
