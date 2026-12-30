import type { Studio3DSceneSpec } from './studio-3d-types';

export type Optics3DSceneId =
  | 'subsurface-scattering'
  | 'gerstner-waves'
  | 'fresnel'
  | 'parallax-occlusion-mapping'
  | 'pcss'
  | 'gtao';

const common = /* glsl */ `
float sat(float a) { return clamp(a,0.,1.); }
float hash(vec2 p) {
  vec3 q = fract(p.xyx*vec3(.1031,.103,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise2(vec2 uv) {
  vec2 i = floor(uv), f = fract(uv);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fresnel(float nv,float ior) {
  float r = (ior-1.)/(ior+1.);
  return mix(r*r,1.,pow(1.-sat(nv),5.));
}
`;

const ocean =
  common +
  /* glsl */ `
// Parametric surface P(q) = (q - sum(Q A D sin phase), sum(A cos phase)).
// Normalize kQA across the train to keep the surface single valued.
const vec4 dx = vec4(.32,-.61,.91,-.26);
const vec4 dz = vec4(.947418,.792401,.414608,.965609);
const vec4 k = vec4(1.37,2.38,4.89,8.35);
const vec4 weight = vec4(.39,.255,.17,.115);
const vec2 lastDir = vec2(-.8,.6);
vec4 phase0;
float phase1;
vec2 wave(vec2 q,out float h,out vec3 jac,out vec2 dh) {
  vec4 phase = k*(dx*q.x+dz*q.y)+phase0;
  float small = 13.92*dot(q,lastDir)+phase1;
  // At uDefect = 1 the whole train collapses into its longest wave.
  vec4 train = weight*mix(vec4(1),vec4(.8,0,0,0),uDefect);
  vec4 s = train*sin(phase), c = train*cos(phase);
  float s5 = .07*(1.-uDefect)*sin(small), c5 = .07*(1.-uDefect)*cos(small);
  h = .83*(dot(c,1./k)+c5/13.92);
  dh = -.83*(vec2(dot(dx,s),dot(dz,s))+s5*lastDir);
  jac = vec3(1,0,1)-uParamA*(vec3(dot(dx*dx,c),dot(dx*dz,c),dot(dz*dz,c))
                         + c5*vec3(.64,-.48,.36));
  return -uParamA*(vec2(dot(s/k,dx),dot(s/k,dz))+lastDir*(s5/13.92));
}

vec3 sun;
vec3 sky(vec3 d) {
  float a = length(d-sun), y = max(.0,d.y);
  vec3 c = mix(vec3(1.65,.53,.18),vec3(0.,.122,.202),1.-exp(-10.*y));
  vec2 cloud = d.xz/(y+.04)*vec2(1.9,3.8);
  float mist = .62*noise2(cloud)+.26*noise2(cloud*3.)+.12*noise2(cloud*9.);
  c = mix(c,vec3(1.2,.51,.27),smoothstep(.49,.78,mist)*smoothstep(.0,.13,y)*.67);
  return c + vec3(1.,.39,.095)*(1.6*exp(-5.*a)+5.*exp(-22.*a)
                         + 20.*(1.-smoothstep(.031,.035,a)));
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  sun = normalize(vec3(.245,uParamB,-1.));
  ro.y = max(.54,ro.y);
  if(rd.y>=-ro.y/180.) return sky(rd);
  float t = -ro.y/rd.y;
  if(!afterMode) {
    for(int i=0;i<5;i++) {
      vec3 p = ro+t*rd;
      float err = p.y-.084*sin(3.2*p.z+.73*p.x-uTime*2.);
      t += err/max(-rd.y,.25);
    }
    float phase = dot((ro+t*rd).xz,vec2(.73,3.2))-2.*uTime;
    vec3 n = normalize(vec3(0,1,0)-cos(phase)*vec3(.0613,0,.269));
    vec3 blue = vec3(.034,.175,.365)*(.65+.85*sat(dot(n,sun)));
    return mix(blue+vec3(.17)*pow(sat(dot(reflect(rd,n),sun)),24.),sky(rd),smoothstep(48.,144.,t));
  }
  phase0 = vec4(.35,2.,5.,1.3)-sqrt(9.81*k)*uTime;
  phase1 = 2.5-sqrt(9.81*13.92)*uTime;
  // Trace only between the two amplitude bounds. Carry the inverse
  // horizontal displacement between steps, then converge both coordinates.
  t = (.372-ro.y)/rd.y;
  vec2 offset = vec2(0), dh;
  vec3 j;
  float h, error;
  for(int i=0;i<24;i++) {
    vec3 p = ro+rd*t;
    vec2 shift = wave(p.xz-offset,h,j,dh);
    error = p.y-h;
    float residual = length(offset-shift);
    offset = shift;
    if(abs(error)+residual<.0008*t) break;
    t += error/(.45-rd.y);
  }
  vec3 p = ro+rd*t;
  float area = j.x*j.z-j.y*j.y;
  vec2 slope = mat2(j.z,-j.y,-j.y,j.x)*dh/max(.08,area);
  vec2 uv = p.xz*vec2(13.,23.)-vec2(.73,1.3)*uTime;
  vec2 wind = vec2(noise2(uv),noise2(uv+42.))-.5;
  wind += .53*(vec2(noise2(uv*3.1),noise2(uv*3.1+27.))-.5);
  vec3 n = normalize(vec3(-slope.x,1.,-slope.y)+.148*(1.-uDefect)*wind.xyy*vec3(1,0,1));
  vec3 r = reflect(rd,n);
  float f = fresnel(dot(-rd,n),1.333);
  float crest = smoothstep(.02,.31,h)*smoothstep(.0,.38,1.-area);
  vec3 sea = vec3(.003,.051,.081) + vec3(.0,.31,.234)*crest*(.48+sat(dot(rd,sun)));
  vec3 result = mix(sea,sky(r),f*smoothstep(-.12,.12,r.y));
  float glint = sat(dot(r,sun));
  result += vec3(1.,.56,.19)*(pow(glint,145.)*1.1+pow(glint,1500.)*14.);
  float foam = smoothstep(.43,.64,1.-area)*smoothstep(.46,.79,noise2(uv*1.6)+.33*wind.y);
  return mix(mix(result,vec3(1.4,1.12,.86),foam),sky(rd),smoothstep(24.,110.,t));
}
`;

const solids =
  common +
  /* glsl */ `
vec2 bounds(vec3 ro,vec3 rd,vec3 halfSize) {
  vec3 inv = 1./(rd+vec3(equal(rd,vec3(0)))*1e-7);
  vec3 a = (-halfSize-ro)*inv, b = (halfSize-ro)*inv;
  vec3 lo = min(a,b), hi = max(a,b);
  return vec2(max(max(lo.x,lo.y),lo.z),min(min(hi.x,hi.y),hi.z));
}
float block(vec3 p,vec3 b,float bevel) {
  vec3 q = abs(p)-b+bevel;
  return length(max(q,0.))+min(0.,max(q.x,max(q.y,q.z)))-bevel;
}
float turned(vec2 q,float bevel) {
  q += bevel;
  return length(max(q,0.))+min(max(q.x,q.y),0.)-bevel;
}
float grain(vec3 p) {
  vec2 uv = p.xz+p.y*vec2(.31,1.);
  return .6*noise2(uv*83.)+.4*noise2(uv*195.)-.5;
}
vec2 nearer(vec2 hit,float d,float id) {
  return hit.x<d ? hit : vec2(d,id);
}
float plane(vec3 ro,vec3 rd) {
  return ro.y>0. && rd.y<-.00001 ? min(80.,-ro.y/rd.y) : 80.;
}
`;

// A material id of zero is reserved for the analytic floor or backdrop.
const trace = /* glsl */ `
vec2 intersectProps(vec3 ro,vec3 rd,vec3 center,vec3 size,float limit) {
  vec2 span = bounds(ro-center,rd,size);
  float t = max(.001,span.x);
  float end = min(limit,span.y);
  for(int i=0;i<64;i++) {
    if(t>end) break;
    vec2 sampleD = model(ro+t*rd);
    if(sampleD.x<max(.00045,(i<52 ? .00041 : .0012)*t)) return vec2(t,sampleD.y);
    t += sampleD.x;
  }
  return vec2(limit,0.);
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(.001,-.001);
  return normalize(e.xyy*model(p+e.xyy).x+e.yyx*model(p+e.yyx).x+
                   e.yxy*model(p+e.yxy).x+e.xxx*model(p+e.xxx).x);
}
`;

const alabaster =
  solids +
  /* glsl */ `
const vec3 flame = vec3(.19,1.966,-.28);
float shell(vec3 p) {
  float r = length(p.xz);
  // Fluted shell, a scalloped lip and a stem cut with a circular lathe tool.
  float a = atan(p.z,p.x+.00001)*12.+1.45*p.y;
  float petal = cos(a);
  float flute = (.046*petal-.009*cos(2.*a))*smoothstep(.15,.83,r);
  float y = p.y-1.81;
  float wall = length(vec2(r-flute,y))-1.063;
  float width = .04+.043*smoothstep(.04,.89,-y)+.016*(1.-petal);
  float cup = turned(vec2(abs(wall)-width,y-.088*petal+.084),.032)*.78;
  float neck = .68-length(vec2(r-.875,p.y-.515));
  neck = max(max(neck,r-.46),abs(p.y-.52)-.365);
  float base = turned(vec2(r-.635,abs(p.y-.086)-.086),.038);
  base = min(base,turned(vec2(r-.485,abs(p.y-.187)-.055),.031));
  float bead = length(vec2(r-.235,p.y-.465))-.063;
  return min(min(cup,neck),min(bead,base));
}
vec2 model(vec3 p) {
  vec2 d = vec2(shell(p),1.);
  vec3 q = p-flame;
  float wax = turned(vec2(length(q.xz)-.134,abs(q.y+.664)-.484),.017);
  d = nearer(d,wax,2.);
  d = nearer(d,turned(vec2(length(q.xz)-.012,abs(q.y+.143)-.061),.005),3.);
  q.x -= .033*sin(q.y*13.);
  float fire = length(vec3(q.x,q.y*.37,q.z))-.064+.157*q.y;
  return nearer(d,fire*.76,4.);
}
` +
  trace +
  /* glsl */ `
// Accumulate solid intervals only. Empty space on the inside of the
// vessel contributes no optical depth, even when the light crosses a lip.
float sampleThickness(vec3 p,vec3 l,float end) {
  float t = .001, depth = 0.;
  for(int i=0;i<32;i++) {
    if(t>=end) break;
    float d = shell(p+l*t);
    float stepSize = min(end-t,max(abs(d),.012));
    depth += stepSize*(1.-smoothstep(-.006,.006,d));
    t += stepSize;
  }
  return depth;
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit = intersectProps(ro,rd,vec3(0,1.1,0),vec3(1.24,1.15,1.24),plane(ro,rd));
  vec3 p = ro+rd*hit.x;
  vec3 l = flame-p;
  float dist = length(l);
  l /= max(.001,dist);
  float halo = length(cross(flame-ro,rd));
  vec3 back = vec3(1.,.352,.068)*uParamB;
  vec3 glow = back*(.063*exp(-halo*2.)+.46*exp(-halo*10.));
  if(hit.y==4.) return back*vec3(12.,9.,5.)*sat((2.264-p.y)*5.)+glow;
  if(hit.y==3.) return glow+vec3(.014,.006,.003);
  if(hit.y==2.) return glow+back*(.032+.21*exp((p.y-1.78)*10.));
  if(hit.y==0.) {
    float r = length(p.xz);
    vec3 slate = vec3(.036,.049,.067)*(.64+.37*grain(p)+.21*noise2(8.*p.xz));
    slate *= (.12+.88*smoothstep(.58,.97,r))*exp(-.225*r*r);
    float pool = exp(-1.3*r*r)*smoothstep(.59,.9,r);
    return slate+glow+back*pool*(afterMode?.115:.024);
  }
  vec3 n = normalAt(p);
  vec2 uv = p.xy+p.z*vec2(.39,.73);
  float streak = noise2(uv*4.+noise2(uv*6.)*.63);
  float veins = .5+.5*cos(35.*(p.y+.26*p.x)+streak*6.);
  float ao = .45+.55*smoothstep(.0,.36,p.y);
  vec3 key = normalize(vec3(-.72,.87,.43));
  vec3 chalk = vec3(.46,.45,.398)*(.134+.5*sat(dot(n,key))+.07*n.y);
  vec3 c = chalk*ao*(.9+.14*streak+.052*grain(p));
  float light = sat(dot(n,l));
  c += back*light*.25/(.24+dist*dist)*smoothstep(.74,1.3,p.y);
  if(!afterMode) return c;
  float thickness = sampleThickness(p,l,dist);
  vec3 sigma = vec3(3.2,14.4,32.)*(.66+.53*streak+.24*veins)/uParamA;
  vec3 transmission = exp(-thickness*sigma);
  float wrap = sat((dot(-n,l)+.6)/1.6);
  vec3 scatter = back*transmission*(.22+1.5*wrap)/(.28+.62*dist*dist);
  float glint = pow(sat(dot(reflect(rd,n),key)),64.);
  return c*.75+scatter*ao+back*(.32*glint+.06*pow(1.-sat(dot(-rd,n)),3.));
}
`;

const pool =
  solids +
  /* glsl */ `
const vec3 center = vec3(0,.35,0);
const vec3 radius = vec3(1.38,1.38,.7);
vec2 model(vec3 p) {
  vec3 q = p-center;
  q.yz = mat2(.978,.208,-.208,.978)*q.yz;
  return vec2(length(vec2(length(q.xy)-.862,q.z))-.434,1.);
}
` +
  trace +
  /* glsl */ `
vec3 cyclorama(vec3 d,float blur) {
  float y = d.y+.07*d.x;
  vec3 c = mix(vec3(.016,.03,.046),vec3(.72,.93,1.1),smoothstep(-.18,.24,y));
  c *= .3+.7*smoothstep(-.9,-.35,d.z);
  c += vec3(.145,.215,.32)*exp(-abs(y)*5.);
  // Loft windows, dark mullions, overhead strip and a warm edge card.
  float w = .007+.36*blur;
  vec2 panel = abs(vec2(d.x-.26,y-.185))-vec2(.4,.135);
  float panes = smoothstep(.009,.009+w,abs(fract((d.x-.13)*5.)-.5)*.2);
  float window = 1.-smoothstep(-w,w,max(panel.x,panel.y));
  c += vec3(1.48,1.58,1.78)*window*mix(panes,1.,sat(blur*2.));
  float strip = abs(d.z+.31)-.097;
  c += vec3(6.,5.42,4.4)*(1.-smoothstep(-w,w,max(strip,.53-y)));
  c += vec3(4.,1.61,.57)*(1.-smoothstep(-w,w,abs(d.x+.9)-.052));
  return c;
}
float blurWidth(bool afterMode) {
  // Convert the gloss control to the angular spread of a reflected edge.
  return afterMode ? mix(.015+.105*pow(.12/uParamB,1.6),.82,uDefect*uDefect) : .82;
}
vec3 glass(vec3 p,vec3 rd,bool afterMode) {
  vec3 n = normalAt(p);
  float nv = sat(-dot(rd,n));
  vec3 r = reflect(rd,n);
  float f = afterMode ? mix(fresnel(nv,uParamA),.04,uDefect) : .04;
  vec3 diffuse = vec3(.006,.011,.016)*(.77+.35*n.y+.09*grain(p));
  vec3 env = cyclorama(r,blurWidth(afterMode));
  if(r.y<0.) env = mix(env,.36*cyclorama(vec3(r.x,-r.y,r.z),blurWidth(afterMode)),sat(-r.y*4.));
  return mix(diffuse,env,f)*(.42+.58*smoothstep(-.03,.22,p.y));
}
vec3 riverbed(vec3 p,vec3 d) {
  // Refract to a thin layer of ellipsoids. Intersect in unit-sphere space.
  vec3 origin = p+d*((-.24-p.y)/d.y);
  vec2 cell = floor(origin.xz*4.6+.5);
  float t = .19;
  vec3 n = vec3(0,1,0);
  float shade = .11;
  for(int i=0;i<4;i++) {
    vec2 grid = cell+vec2(i-2*(i/2),i/2)-.5;
    float seed = hash(grid);
    vec2 xy = (grid+.58*(vec2(seed,hash(grid+11.))-.5))/4.6;
    vec3 scale = vec3(.083+.059*seed,.037+.044*seed,.072+.058*hash(grid+9.));
    vec3 q = (origin-vec3(xy.x,-.286,xy.y))/scale, v = d/scale;
    float a = dot(v,v), b = dot(q,v), disc = b*b-a*(dot(q,q)-1.);
    if(disc>0.) {
      float u = (-b-sqrt(disc))/a;
      if(u<t) {
        t = u;
        n = normalize((q+v*t)/scale);
        shade = .22+.78*hash(grid+71.);
      }
    }
  }
  vec3 rock = mix(vec3(.027,.051,.056),vec3(.265,.249,.201),shade*shade);
  rock *= (.26+.86*sat(dot(n,normalize(vec3(.43,.75,-.4)))))*(1.+.32*grain(origin+t*d));
  return rock*vec3(.54,.91,1.)*smoothstep(.0,.32,.19-t+.12);
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit = intersectProps(ro,rd,center,radius,plane(ro,rd));
  vec3 p = ro+rd*hit.x;
  if(hit.y>0.) return glass(p,rd,afterMode);
  if(hit.x>=80.) return cyclorama(rd,.035);
  vec2 uv = p.xz*vec2(4.,18.);
  vec2 ripple = vec2(noise2(uv),noise2(uv+18.))-.5;
  vec3 n = normalize(vec3(.009*ripple.x,1.,.026*ripple.y));
  vec3 r = reflect(rd,n);
  float f = afterMode ? mix(fresnel(-dot(rd,n),uParamA),.04,uDefect) : .04;
  vec3 env = cyclorama(r,blurWidth(afterMode));
  vec2 reflected = intersectProps(p,r,center,radius,12.);
  if(reflected.y>0.) env = glass(p+reflected.x*r,r,afterMode);
  vec3 floorColor = riverbed(p,refract(rd,n,1./uParamA));
  float contact = smoothstep(.0,.35,model(p).x);
  floorColor = mix(vec3(.017,.046,.057),floorColor,smoothstep(.075,.44,-rd.y));
  return mix(floorColor*(.18+.82*contact),env,f);
}
`;

const masonry =
  solids +
  /* glsl */ `
const vec3 size = vec3(1.46,.18,1.08);
// Tangent space uses xz in scene units and depth measured down from
// the slab's top plane. Each course has its own pitch and stagger.
vec3 ashlar(vec2 uv) {
  float course = floor(uv.y/.27);
  float stagger = hash(vec2(course,4.));
  vec2 pitch = vec2(.315+.236*stagger,.27);
  vec2 tile = uv/pitch;
  tile.x += .47*course+.68*stagger;
  float seed = hash(floor(tile));
  vec2 q = abs(fract(tile)-.5)*pitch-.5*pitch;
  float chip = noise2(uv*61.);
  float cut = .012+.012*(noise2(uv*14.)-.5)+.0025*(chip-.5);
  float edge = -turned(q+cut,.032);
  float mask = smoothstep(-.004,.026,edge);
  float top = .048+.62*seed*seed+.026*chip+.064*noise2(uv*11.);
  return vec3(mix(1.,top,mask),mask,seed);
}
float depthAt(vec2 uv) {
  return uParamA*ashlar(uv).x;
}
float parallax(vec3 p,vec3 rd,float limit) {
  // Start at the actual entry, including side-on rays through a mortar gap.
  float start = .36-p.y;
  float stepSize = min(uParamA/max(.001,-rd.y),limit)/24.;
  float lo = 0., hi = 0.;
  for(int i=0;i<24;i++) {
    if(hi>limit || start-hi*rd.y>=depthAt(p.xz+hi*rd.xz)) break;
    lo = hi;
    hi += stepSize;
  }
  if(start-hi*rd.y<depthAt(p.xz+hi*rd.xz)-.00001) return limit+.01;
  for(int i=0;i<5;i++) {
    float mid = (lo+hi)*.5;
    if(start-mid*rd.y<depthAt(p.xz+mid*rd.xz)) lo = mid;
    else hi = mid;
  }
  return hi;
}
float visibility(vec3 p,vec3 l) {
  float depth = .36-p.y;
  float visibility = 1.;
  for(int i=1;i<=16;i++) {
    float t = float(i)*depth/(16.*l.y);
    vec2 uv = p.xz+t*l.xz;
    if(any(greaterThan(abs(uv),size.xz))) break;
    float clearance = depthAt(uv)-(depth-l.y*t);
    visibility = min(visibility,sat(1.+(clearance+.001)/(.055*t+.0001)));
    if(visibility==0.) break;
  }
  return visibility;
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec3 l = normalize(vec3(-sin(uParamB),.32,-cos(uParamB)));
  vec2 span = bounds(ro-vec3(0,.18,0),rd,size);
  float t = max(.001,span.x);
  float floorHit = plane(ro,rd);
  vec3 p = ro+t*rd;
  if(afterMode && t<span.y && p.y>.36-uParamA)
    t += parallax(p,rd,span.y-t);
  if(t>span.y || t>floorHit) {
    p = ro+rd*floorHit;
    vec2 shadow = bounds(p-vec3(0,.152,0),l,vec3(size.x,.152,size.z));
    float vis = smoothstep(-.25,.25,max(0.,shadow.x)-shadow.y);
    float ao = smoothstep(-.02,.52,length(max(abs(p.xz)-size.xz,0.)));
    float streak = noise2(vec2(p.x*4.,p.z*42.)+noise2(p.xz*4.));
    return vec3(.325,.177,.084)*(.22+.78*vis)*(.37+.63*ao)*(.85+.2*streak+.1*grain(p));
  }
  p = ro+t*rd;
  vec3 n = vec3(0,1,0);
  float shade = 1., grit = grain(p);
  vec3 rock = ashlar(p.xz);
  bool face = abs(p.x)<size.x-.0001 && abs(p.z)<size.z-.0001 && p.y>.19;
  if(face) {
    vec2 e = vec2(.0025,0);
    n = normalize(vec3(depthAt(p.xz+e)-depthAt(p.xz-e),.005,
                       depthAt(p.xz+e.yx)-depthAt(p.xz-e.yx)));
    if(afterMode) shade = visibility(p,l);
  } else {
    // Arithmetic on purpose: see the note on faces in studio-3d-types.ts.
    float under = step(p.y,.0001), east = step(size.x-.0001,abs(p.x));
    n = mix((step(0.,p)*2.-1.)*vec3(east,0,1.-east),vec3(0,-1,0),under);
  }
  vec2 uv = p.xz+p.y;
  float flakes = noise2(uv*83.);
  vec3 albedo = mix(vec3(.073,.112,.156),vec3(.35,.326,.298),rock.z);
  albedo *= .715+.32*noise2(uv*18.)+.47*grit+.275*flakes;
  albedo = mix(vec3(.175,.149,.124),albedo,rock.y);
  if(!face) albedo = vec3(.129,.136,.138)*(.98+.42*grit+.2*flakes);
  float cavity = afterMode ? .41+.59*pow(1.-.8*rock.x,1.5) : .93;
  vec3 fill = vec3(.211,.268,.34)*(face ? cavity : .83);
  float sheen = pow(sat(dot(normalize(l-rd),n)),24.);
  return albedo*fill+vec3(1.,.705,.397)*shade*(2.45*albedo*sat(dot(n,l))+.056*sheen);
}
`;

const limestone =
  solids +
  /* glsl */ `
vec3 travertine(vec3 p,vec3 n) {
  vec2 uv = abs(n.y)>.65 ? p.xz : vec2(p.x+p.z,p.y);
  float bands = noise2(uv*vec2(2.,21.)+noise2(uv*5.));
  float pores = noise2(uv*vec2(62.,123.));
  float veins = smoothstep(.61,.97,pores)*smoothstep(.3,.72,bands);
  return vec3(.646,.502,.338)*(.897+.144*bands+.15*grain(p)-.285*veins+.07*noise2(uv*4.));
}
`;

const sundial =
  limestone +
  /* glsl */ `
const vec3 light = vec3(-.886,1.,-.45);
const vec2 blade = vec2(.215,.154);
const float height = 1.77;
vec2 model(vec3 p) {
  float needle = block(p-vec3(0,.5*height,0),vec3(blade.x,.5*height,blade.y),.013);
  needle = max(needle,(p.y-height+.465-1.08*p.x-.232)*.68);
  float ring = turned(abs(vec2(length(p.xz)-.907,p.y-uParamB-.073))-vec2(.132,.073),.012);
  return nearer(vec2(needle,1.),ring,2.);
}
` +
  trace +
  /* glsl */ `
// Analytic light-space depth map. Use y as the depth coordinate so
// the parallel projection of a point on the receiver is simply p.xz.
// Clip each ray against the sloping tip and both cylinders of the annulus.
float blocker(vec2 uv) {
  vec2 a = (-blade-uv)/light.xz, b = (blade-uv)/light.xz;
  float tip = (height-.233+1.08*uv.x)/(1.-1.08*light.x);
  float hi = min(min(a.x,a.y),min(height,tip));
  float depth = hi>max(b.x,b.y) ? max(0.,hi) : 0.;
  float inv = 1./dot(light.xz,light.xz);
  float t = -dot(uv,light.xz)*inv;
  float r2 = dot(uv,uv)-t*t/inv;
  if(r2<1.039*1.039) {
    float outer = sqrt((1.039*1.039-r2)*inv);
    float inner = sqrt(max(0.,(.775*.775-r2)*inv));
    float top = min(uParamB+.146,t+outer);
    if(top<t+inner) top = min(top,t-inner);
    if(top>max(uParamB,t-outer)) depth = max(depth,top);
  }
  return depth;
}
const mat2 sunflower = mat2(-.737369,.67549,-.67549,-.737369);
float pcss(vec2 p,bool afterMode) {
  if(any(greaterThan(abs(p-vec2(.51,.55)),vec2(2.42)))) return 1.;
  float penumbra = .285;
  if(afterMode) {
    float sum = 0., count = 0.;
    vec2 tap = vec2(0,1);
    for(int i=0;i<16;i++) {
      float d = blocker(p+tap*(uParamA*sqrt(float(i)/16.)));
      sum += d;
      if(d>0.) count += 1.;
      tap = sunflower*tap;
    }
    if(count==0. && uDefect<=0.) return 1.;
    // The front face gives a tighter blocker bound at the contact seam.
    float seam = length(max(abs(p)-blade,0.));
    float hardening = count>0. ? uParamA*min(sum/count,.003+1.6*seam) : 0.;
    penumbra = mix(hardening,penumbra,uDefect);
  }
  float angle = 6.283185*hash(gl_FragCoord.xy);
  vec2 tap = vec2(cos(angle),sin(angle));
  float lit = 0.;
  for(int i=0;i<36;i++) {
    vec2 uv = p+tap*(penumbra*sqrt((float(i)+.5)/36.));
    lit += blocker(uv)>0. ? 0. : 1.;
    tap = sunflower*tap;
  }
  return lit/36.;
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit = intersectProps(ro,rd,vec3(0,.91,0),vec3(1.05,.93,1.05),plane(ro,rd));
  if(hit.x>=80.) return vec3(.26,.173,.086);
  vec3 p = ro+rd*hit.x;
  float r = length(p.xz);
  float angle = atan(p.z,p.x+.00001);
  float dial = smoothstep(.964,.995,cos(60.*angle));
  float hour = smoothstep(.99,.998,cos(12.*angle));
  if(hit.y==0.) {
    float shadow = pcss(p.xz,afterMode);
    vec3 base = travertine(p,vec3(0,1,0));
    float ticks = max(dial*step(abs(r-1.425),.048),hour*step(abs(r-1.38),.094));
    ticks = max(ticks,1.-smoothstep(.002,.006,abs(r-1.493)));
    vec3 ambient = vec3(.134,.155,.191);
    vec3 direct = vec3(1.18,.895,.548)*shadow;
    return base*(ambient+direct)*(1.-.72*ticks)*(.59+.41*exp(-.26*r*r));
  }
  vec3 n = normalAt(p), v = -rd, l = normalize(light);
  vec3 refl = reflect(rd,n);
  float brush = noise2(vec2((p.x+p.z)*11.,p.y*526.));
  vec3 metal = vec3(.69,.283,.071)*(.8+.34*brush);
  if(hit.y==2.) {
    float line = 1.-smoothstep(.003,.009,abs(r-.82));
    float mark = max(line,max(hour*step(.85,r),dial*step(.925,r)));
    metal *= (1.-.88*mark*sat(n.y))*(1.-.73*(1.-smoothstep(.003,.008,abs(p.y-uParamB-.073))));
  } else {
    float inlay = 1.-smoothstep(.003,.008,abs(abs(p.x)-.167));
    metal *= 1.-.68*max(inlay,1.-smoothstep(.003,.008,abs(p.y-.07)));
  }
  float window = smoothstep(.71,.91,refl.x)*(.4+.6*smoothstep(-.4,.4,refl.y));
  float stripe = pow(sat(1.-abs(refl.x+.56)),17.);
  float sky = .083+.51*sat(refl.y)+.27*sat(-refl.y);
  float direct = pow(sat(dot(refl,l)),48.);
  vec3 c = metal*(sky+stripe*1.37+window+1.2*sat(dot(n,l))+direct*2.);
  return c+vec3(.54,.437,.24)*pow(1.-sat(dot(n,v)),4.);
}
`;

const alcove =
  limestone +
  /* glsl */ `
const vec3 bowl = vec3(.095,1.08,.193);
const vec3 pearl = vec3(.095,.727,.193);
const vec3 orb = vec3(-1.127,1.5,-.46);
const vec3 small = vec3(1.324,.326,.267);
const vec3 seed = vec3(.875,.168,1.043);
const vec3 pier = vec3(-1.104,.563,-.46);
const vec3 pierSize = vec3(.466,.563,.527);
const vec3 ledge = vec3(.12,.333,.04);
const vec3 ledgeSize = vec3(.765,.082,.804);
const vec3 socle = vec3(.06,.13,.017);
const vec3 socleSize = vec3(.627,.13,.697);
const vec3 back = vec3(1.265,.444,-.777);
const vec3 backSize = vec3(.364,.444,.37);
vec2 model(vec3 p) {
  vec2 hit = vec2(block(p-pier,pierSize,.021),1.);
  hit = nearer(hit,block(p-back,backSize,.016),1.);
  hit = nearer(hit,block(p-socle,socleSize,.014),1.);
  hit = nearer(hit,block(p-ledge,ledgeSize,.012),1.);
  hit = nearer(hit,length(p-pearl)-.272,3.);
  hit = nearer(hit,length(p-orb)-.374,2.);
  hit = nearer(hit,length(p-small)-.326,2.);
  hit = nearer(hit,length(p-seed)-.168,3.);
  vec3 q = p-bowl;
  float pot = turned(vec2(abs(length(q)-.668)-.043,q.y+.083),.026);
  // The radial and vertical profile axes are not orthogonal. Use
  // conservative lower bounds until we are close to the rolled lip.
  if(pot>.025) pot = max(abs(length(q)-.668)-.043,q.y+.083);
  pot = max(pot,.415-p.y);
  return nearer(hit,pot,4.);
}
` +
  trace +
  /* glsl */ `
// Search the horizon in each normal-aligned slice directly in the distance
// field. At radius r the empty sphere of radius d subtends asin(d/r).
// Advance the probe elevation toward the horizon, keeping the highest
// cosine-weighted occlusion seen before the radius falloff.
float field(vec3 p) {
  float d = p.y;
  if(uCamPos.z> -1.226) d = min(d,p.z+1.226);
  if(uCamPos.x<1.88) d = min(d,1.88-p.x);
  // The horizon samples need only distance, so omit the small fillets.
  vec3 b = abs(p-pier)-pierSize;
  d = min(d,max(b.x,max(b.y,b.z)));
  b = abs(p-back)-backSize;
  d = min(d,max(b.x,max(b.y,b.z)));
  b = abs(p-socle)-socleSize;
  d = min(d,max(b.x,max(b.y,b.z)));
  b = abs(p-ledge)-ledgeSize;
  d = min(d,max(b.x,max(b.y,b.z)));
  d = min(d,length(p-orb)-.374);
  d = min(d,length(p-small)-.326);
  d = min(d,length(p-seed)-.168);
  d = min(d,length(p-pearl)-.272);
  vec3 q = p-bowl;
  float pot = turned(vec2(abs(length(q)-.668)-.043,q.y+.083),.026);
  return min(d,max(.415-p.y,pot));
}
float horizon(vec3 p,vec3 n,vec3 tangent) {
  float sine = .57, sin2 = 0.;
  for(int j=0;j<4;j++) {
    float x = .233*float(j)+.196;
    float r = uParamA*x*x;
    float cosine = sqrt(max(0.,1.-sine*sine));
    vec3 q = p+r*(tangent*cosine+n*sine);
    float d = clamp(field(q)/r,-cosine,1.);
    float edge = max(0.,sine*sqrt(max(0.,1.-d*d))-cosine*d);
    sin2 = max(sin2,edge*edge*(1.-x*x*x*x));
    sine = .57+.4*edge;
  }
  return sin2;
}
float gtao(vec3 p,vec3 n) {
  vec3 tangent = normalize(cross(n,abs(n.y)>.9 ? vec3(1,0,0) : vec3(0,1,0)));
  vec3 bitangent = cross(n,tangent);
  vec2 dir = vec2(.92388,.382683);
  float ao = 0.;
  for(int i=0;i<8;i++) {
    ao += horizon(p+.002*n,n,tangent*dir.x+bitangent*dir.y);
    dir = mat2(.707107,.707107,-.707107,.707107)*dir;
  }
  // Integral of cos(theta) sin(theta) between zenith and each horizon.
  return pow(max(.04,1.-ao*.125),uParamB*2.48);
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  float t = plane(ro,rd);
  vec3 n = vec3(0,1,0);
  if(ro.z> -1.226 && rd.z<-.00001) {
    float wall = (-1.226-ro.z)/rd.z;
    if(wall<t) { t = wall; n = vec3(0,0,1); }
  }
  if(ro.x<1.88 && rd.x>.00001) {
    float wall = (1.88-ro.x)/rd.x;
    if(wall<t) { t = wall; n = vec3(-1,0,0); }
  }
  vec2 hit = intersectProps(ro,rd,vec3(0,.96,0),vec3(1.67,.98,1.23),t);
  if(hit.x>=80.) return vec3(.46,.382,.288);
  vec3 p = ro+rd*hit.x;
  if(hit.y!=0.) n = normalAt(p);
  vec3 base = travertine(p,n);
  if(hit.y==2.) base *= vec3(.674,.704,.73);
  if(hit.y==3.) base *= vec3(.77,.394,.21);
  if(hit.y==4.) {
    base = vec3(.335,.504,.488)*(.96+.093*grain(p));
    if(p.y>.958) base = vec3(.56,.317,.123);
  }
  float ao = afterMode ? gtao(p,n) : 1.;
  vec3 l = normalize(vec3(-.68,1.,.34));
  float direct = sat(dot(n,l));
  if(direct>0.) {
    float tLight = .009;
    for(int i=0;i<14;i++) {
      float d = model(p+n*.005+tLight*l).x;
      direct = min(direct,sat(14.*d/tLight));
      tLight += max(.008,d);
      if(tLight>2.6 || direct<=0.) break;
    }
  }
  vec3 ambient = vec3(.53,.535,.55)*(.83+.17*n.y);
  float window = smoothstep(-.13,.14,p.y-.38*p.x+.27*p.z-.36);
  return base*(ambient*ao+vec3(1.,.78,.53)*direct*(.135+.39*window));
}
`;

export const OPTICS_3D_SCENES: Readonly<
  Record<Optics3DSceneId, Omit<Studio3DSceneSpec, 'id'> & { id: Optics3DSceneId }>
> = {
  'subsurface-scattering': {
    id: 'subsurface-scattering',
    beforeLabel: 'Like chalk',
    afterLabel: 'Like wax',
    camera: { yaw: 0, pitch: 0.164, distance: 5.52, target: [0, 1.08, 0], fovDeg: 30 },
    sliders: [
      { id: 'a', label: 'Scatter Depth', min: 0.2, max: 2, step: 0.01, defaultValue: 1.15 },
      { id: 'b', label: 'Backlight', min: 0.4, max: 2.5, step: 0.01, defaultValue: 1.55 },
    ],
    fragmentBody: alabaster,
  },
  'gerstner-waves': {
    id: 'gerstner-waves',
    animated: true,
    beforeLabel: 'One smooth ripple',
    afterLabel: 'Waves that cross',
    camera: { yaw: 0, pitch: 0.132, distance: 5.45, target: [0, 0.16, 0], fovDeg: 49 },
    sliders: [
      { id: 'a', label: 'Steepness', min: 0.15, max: 0.85, step: 0.01, defaultValue: 0.58 },
      { id: 'b', label: 'Sun Elevation', min: 0.08, max: 0.55, step: 0.01, defaultValue: 0.18 },
    ],
    fragmentBody: ocean,
  },
  fresnel: {
    id: 'fresnel',
    beforeLabel: 'Same from every angle',
    afterLabel: 'Mirror at a low angle',
    camera: { yaw: 0.24, pitch: 0.126, distance: 5.55, target: [0, 0.445, 0], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Index (IOR)', min: 1.15, max: 2.4, step: 0.01, defaultValue: 1.5 },
      { id: 'b', label: 'Surface Gloss', min: 0.05, max: 0.55, step: 0.01, defaultValue: 0.12 },
    ],
    fragmentBody: pool,
  },
  'parallax-occlusion-mapping': {
    id: 'parallax-occlusion-mapping',
    beforeLabel: 'Stones painted flat',
    afterLabel: 'Stones stick out',
    camera: { yaw: 0.31, pitch: 0.5, distance: 4.87, target: [-0.09, 0.245, 0.21], fovDeg: 30.5 },
    sliders: [
      {
        id: 'a',
        label: 'Relief Depth',
        min: 0.02,
        max: 0.16,
        step: 0.005,
        defaultValue: 0.1,
        decimals: 3,
      },
      { id: 'b', label: 'Light Angle', min: -1.2, max: 1.2, step: 0.01, defaultValue: 0.55 },
    ],
    fragmentBody: masonry,
  },
  pcss: {
    id: 'pcss',
    beforeLabel: 'Same blur everywhere',
    afterLabel: 'Sharp near, soft far',
    camera: { yaw: 0.18, pitch: 0.315, distance: 4.94, target: [0, 0.67, 0.26], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Sun Radius', min: 0.05, max: 0.45, step: 0.01, defaultValue: 0.22 },
      { id: 'b', label: 'Ring Height', min: 0.15, max: 1.1, step: 0.01, defaultValue: 0.55 },
    ],
    fragmentBody: sundial,
  },
  gtao: {
    id: 'gtao',
    beforeLabel: 'No shade in corners',
    afterLabel: 'Shade in corners',
    camera: { yaw: 0.215, pitch: 0.43, distance: 5.8, target: [0, 0.75, 0.07], fovDeg: 29 },
    sliders: [
      { id: 'a', label: 'AO Radius', min: 0.15, max: 0.95, step: 0.01, defaultValue: 0.55 },
      { id: 'b', label: 'AO Strength', min: 0.3, max: 1.6, step: 0.01, defaultValue: 1.15 },
    ],
    fragmentBody: alcove,
  },
};
