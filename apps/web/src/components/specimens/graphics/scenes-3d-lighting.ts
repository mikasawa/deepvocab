import type { Studio3DSceneSpec } from './studio-3d-types';

// All distances are in scene units. The second component of a field sample
// identifies the closest material. Each program only includes its own geometry,
// with analytic room planes + AABB early-outs so backdrop/wall pixels run 0 SDF steps.
const surfaces = `
const float PI = 3.14159265;
float sat(float v) { return clamp(v,0.,1.); }
mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
float hash(vec2 p) {
  vec3 v = fract(p.xyx * vec3(.1031,.103,.0973));
  v += dot(v,v.yzx + 33.33);
  return fract((v.x+v.y)*v.z);
}
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}
float noise2(vec2 uv) {
  vec2 p = floor(uv), f = fract(uv);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),
             mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float grain(vec3 p) {
  vec2 uv = p.xy+p.z*vec2(.73,.85);
  return noise2(uv*65.)*.5 + noise2(uv*156.)*.5 - .5;
}
vec3 oak(vec3 p) {
  vec2 uv = vec2(p.x*1.6,(p.z+p.y)*31.);
  uv.y += 1.8*noise2(uv*.15) + .28*noise2(uv*.65);
  float rings = abs(fract(uv.y*.43)-.5);
  return vec3(.57,.25,.085)*(.62+.52*noise2(uv)+.32*rings+.15*grain(p));
}
float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p)-b+r;
  return length(max(q,0.)) + min(max(q.x,max(q.y,q.z)),0.)-r;
}
float boxDist(vec3 p, vec3 c, vec3 b) {
  vec3 q = abs(p-c)-b;
  return length(max(q,0.)) + min(max(q.x,max(q.y,q.z)),0.);
}
vec2 hitBox(vec3 ro, vec3 rd, vec3 bMin, vec3 bMax) {
  vec3 inv = 1.0 / (rd + vec3(equal(rd, vec3(0.0))) * 1e-6);
  vec3 t0 = (bMin - ro) * inv;
  vec3 t1 = (bMax - ro) * inv;
  vec3 lo = min(t0, t1);
  vec3 hi = max(t0, t1);
  return vec2(max(max(lo.x, lo.y), lo.z), min(min(hi.x, hi.y), hi.z));
}
float drum(vec3 p, float radius, float h, float r) {
  vec2 d = abs(vec2(length(p.xz),p.y))-vec2(radius,h)+r;
  return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
float rod(vec3 p,vec3 a,vec3 b,float r) {
  vec3 d=b-a;
  return length((p-a)-d*sat(dot(p-a,d)/dot(d,d)))-r;
}
float joinS(float a,float b,float k) {
  float h = max(0.,k-abs(a-b));
  return min(a,b)-.25*h*h/k;
}
vec2 closer(vec2 a, float d, float id) { return a.x < d ? a : vec2(d,id); }
vec2 floorPlane(vec3 p) {
  return vec2(uCamPos.y>0. ? p.y : 80.,1.);
}

vec3 brdf(vec3 albedo, float rough, float metal, vec3 n, vec3 v, vec3 l) {
  vec3 h = normalize(v+l);
  float nl = sat(dot(n,l)), nv = max(.001,dot(n,v)), nh = sat(dot(n,h));
  float a2 = pow(rough,4.);
  float d = nh*nh*(a2-1.)+1.;
  float distribution = a2/(PI*d*d);
  // Height-correlated Smith visibility and Schlick Fresnel.
  float visibility = .5/max(.0001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  vec3 f0 = mix(vec3(.04),albedo,metal);
  vec3 f = f0 + (1.-f0)*pow(1.-sat(dot(v,h)),5.);
  return nl*((1.-f)*(1.-metal)*albedo/PI + f*distribution*visibility);
}
`;

// Tracing helpers for scenes with a bounded prop AABB + analytic room planes.
const boundedTracing = `
vec2 traceBox(vec3 ro, vec3 rd, vec3 bMin, vec3 bMax, float tLimit) {
  vec2 hb = hitBox(ro, rd, bMin, bMax);
  float t = max(0.015, hb.x);
  float tEnd = min(tLimit, hb.y);
  if (t >= tEnd) return vec2(tLimit, 0.0);
  for (int i = 0; i < 68; i++) {
    vec2 sampleD = fieldProps(ro + t * rd);
    if (sampleD.x < max(0.0012, 0.00075 * t)) return vec2(t, sampleD.y);
    t += sampleD.x;
    if (t >= tEnd) break;
  }
  return vec2(tLimit, 0.0);
}
vec3 normalAtProps(vec3 p) {
  vec2 e = vec2(0.0015, -0.0015);
  return normalize(e.xyy * fieldProps(p + e.xyy).x + e.yyx * fieldProps(p + e.yyx).x +
                   e.yxy * fieldProps(p + e.yxy).x + e.xxx * fieldProps(p + e.xxx).x);
}
float occlusion(vec3 p, vec3 n) {
  float d = 0.0;
  float r = 0.035;
  for (int i = 0; i < 4; i++) {
    d += sat(1.0 - field(p + r * n).x / r);
    r *= 2.6;
  }
  return max(0.15, 1.0 - d * 0.27);
}
float shadowBox(vec3 p, vec3 l, float end, float focus, vec3 bMin, vec3 bMax) {
  vec2 hb = hitBox(p, l, bMin - 0.15, bMax + 0.15);
  float t = max(0.015, hb.x);
  float tEnd = min(end, hb.y);
  if (t >= tEnd) return 1.0;
  float light = 1.0;
  for (int i = 0; i < 22; i++) {
    float h = fieldProps(p + t * l).x;
    light = min(light, focus * h / t);
    if (light < 0.001) break;
    t += max(0.01, h);
    if (t >= tEnd) break;
  }
  return sat(light);
}
`;

// Tracing helpers for open architectural interiors (colonnade).
const hallTracing = `
vec2 traceHall(vec3 ro, vec3 rd, float tLimit) {
  float t = 0.015;
  float tEnd = min(tLimit, 36.0);
  for (int i = 0; i < 68; i++) {
    vec2 sampleD = fieldArch(ro + t * rd);
    if (sampleD.x < max(0.0014, 0.00085 * t)) return vec2(t, sampleD.y);
    t += sampleD.x;
    if (t >= tEnd) break;
  }
  return vec2(tLimit, 0.0);
}
vec3 normalAtArch(vec3 p) {
  vec2 e = vec2(0.0015, -0.0015);
  return normalize(e.xyy * fieldArch(p + e.xyy).x + e.yyx * fieldArch(p + e.yyx).x +
                   e.yxy * fieldArch(p + e.yxy).x + e.xxx * fieldArch(p + e.xxx).x);
}
float occlusion(vec3 p, vec3 n) {
  float d = 0.0;
  float r = 0.035;
  for (int i = 0; i < 4; i++) {
    d += sat(1.0 - field(p + r * n).x / r);
    r *= 2.6;
  }
  return max(0.15, 1.0 - d * 0.27);
}
`;

function boundedShader(geometry: string, lighting: string) {
  return surfaces + geometry + boundedTracing + lighting;
}

function hallShader(geometry: string, lighting: string) {
  return surfaces + geometry + hallTracing + lighting;
}

const study = boundedShader(
  `
const vec3 bulb=vec3(.39,1.56,-.17);
const vec3 axis=vec3(-.48,-.8,.36);
const vec3 BMIN=vec3(-2.05,-0.08,-1.12);
const vec3 BMAX=vec3(2.08,2.24,1.42);
const vec3 BCEN=vec3(0.015,1.08,0.15);
const vec3 BEXT=vec3(2.065,1.16,1.27);
vec3 spread(vec3 p) {
  p-=vec3(-.24,.065,.51);
  p.xz=rot(.21)*p.xz;
  p.x=abs(p.x);
  p.y-=.048*sin(p.x*3.54);
  return p;
}
vec2 fieldProps(vec3 p) {
  // Enamel foot, brass parallelogram arm, knuckles and socket.
  vec3 base=p-vec3(1.31,0,-.52);
  vec2 s=vec2(drum(base-vec3(0,.068,0),.43,.068,.035),3.);
  vec3 a=vec3(1.31,.2,-.52), b=vec3(1.76,1.19,-.52), c=bulb-.47*axis;
  float arm=drum(base-vec3(0,.155,0),.135,.065,.014);
  arm=min(arm,rod(p,a,b,.042));
  arm=min(arm,rod(p,b,c,.047));
  arm=min(arm,rod(p,a-vec3(.095,0,0),b-vec3(.095,0,0),.018));
  arm=min(arm,rod(p,b-vec3(0,.102,0),c-vec3(0,.102,0),.018));
  arm=min(arm,rod(p,c,bulb-axis*.2,.112));
  arm=min(arm,min(drum((p-b).xzy,.113,.085,.014),drum((p-c).xzy,.13,.138,.016)));
  s=closer(s,arm,4.);
  s=closer(s,min(drum((p-b).xzy,.056,.097,.012),drum((p-c).xzy,.063,.151,.012)),3.);
  vec3 q=p-bulb;
  float y=dot(q,axis), r=length(q-y*axis);
  float shade=max(abs(r-(.39+.65*y))*.837-.015,abs(y+.12)-.21);
  shade=min(shade,length(vec2(r-.449,y-.09))-.023);
  s=closer(s,shade, r < .39+.65*y ? 5. : 4.);
  s=closer(s,length(q)-.133,6.);
  // Hollow stoneware cup, rolled lip, loop handle and dark coffee.
  vec3 cup=p-vec3(-1.28,.332,-.135);
  float body=max(drum(cup,.339,.332,.048),-drum(cup-vec3(0,.06,0),.302,.35,.025));
  vec3 loop=cup+vec3(.354,0,0);
  body=min(body,length(vec2(length(loop.xy)-.182,loop.z))-.042);
  s=closer(s,body,7.);
  s=closer(s,drum(cup-vec3(0,.255,0),.306,.012,.002),8.);
  vec3 page=spread(p);
  s=closer(s,box(page-vec3(.432,.016,0),vec3(.43,.059,.565),.014),9.);
  s=closer(s,box(page-vec3(.441,-.048,0),vec3(.443,.014,.579),.009),10.);
  return s;
}
vec2 field(vec3 p) {
  vec2 s=floorPlane(p);
  if(uCamPos.z>-1.55) s=closer(s,p.z+1.55,2.);
  if(boxDist(p,BCEN,BEXT)<s.x) {
    vec2 pr=fieldProps(p);
    s=closer(s,pr.x,pr.y);
  }
  return s;
}
`,
  `
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=vec2(42.,0.);
  vec3 n=vec3(0.,1.,0.);
  if(ro.y>0. && rd.y<-0.0001) {
    float tf=-ro.y/rd.y;
    if(tf>0.015 && tf<hit.x) { hit=vec2(tf,1.); n=vec3(0.,1.,0.); }
  }
  if(ro.z>-1.55 && rd.z<-0.0001) {
    float tw=(-1.55-ro.z)/rd.z;
    if(tw>0.015 && tw<hit.x) { hit=vec2(tw,2.); n=vec3(0.,0.,1.); }
  }
  vec2 propHit=traceBox(ro,rd,BMIN,BMAX,hit.x);
  if(propHit.y!=0.) hit=propHit;
  float id=hit.y;
  if(id==0.) return vec3(.05,.07,.095);
  vec3 p=ro+rd*hit.x, v=-rd;
  if(id>2.) n=normalAtProps(p);
  float grit=grain(p);
  vec3 albedo=vec3(.46,.51,.53)*(.93+.15*grit);
  float rough=.78, metal=0.;
  if(id==1.) { albedo=oak(p)*.59; rough=.46; }
  if(id==3.) { albedo=vec3(.024,.043,.039); rough=.29; }
  if(id==4.) { albedo=vec3(.84,.48,.17); rough=.28+.09*grit; metal=.88; }
  if(id==5.) albedo=vec3(.92,.81,.62);
  if(id==7.) { albedo=vec3(.54,.62,.56)*(.97+.08*grit); rough=.24; }
  if(id==8.) { albedo=vec3(.039,.012,.005); rough=.15; }
  if(id==9.) {
    vec3 page=spread(p);
    float row=floor(page.z*25.);
    float ink=smoothstep(.15,.32,abs(fract(page.z*25.)-.5));
    ink*=step(.105,page.x)*step(page.x,.686+.11*hash(vec2(row,7)))*step(abs(page.z),.395);
    ink*=smoothstep(.2,.8,n.y)*smoothstep(.1,.2,noise2(page.xz*vec2(48,22)));
    albedo=vec3(.95,.845,.63)*(.98-.58*ink+.045*sin(page.y*386.));
  }
  if(id==10.) albedo=vec3(.138,.024,.01);

  float ao=occlusion(p,n);
  vec3 window=normalize(vec3(-1.,1.25,1.));
  vec3 ambient=vec3(.67,.8,1.)*albedo*(.6+.26*n.y)*ao;
  vec3 daylight=brdf(albedo,rough,metal,n,v,window);
  vec3 reflection=reflect(rd,n);
  float strip=pow(sat(1.-abs(reflection.x+.68)),13.);
  vec3 gleam=metal*albedo*(.042+1.55*strip+.46*pow(sat(reflection.y),7.));
  vec3 flatFill=id==6. ? vec3(.9) : ambient*.85+daylight*.32+gleam;
  if(!afterMode) return flatFill;

  // Linear sRGB approximation of the blackbody locus from 2200 to 5500 K.
  float t=sat((uParamA-2200.)/3300.);
  vec3 warm=vec3(1.,.207+.62*t,.019+.79*pow(t,1.45));
  if(id==6.) return warm*8.*uParamB;
  vec3 l=bulb-p;
  float dist=length(l);
  l/=dist;
  float cone=smoothstep(.65,.94,dot(-l,axis));
  if(id==5.) cone=1.;
  float vis=cone>0.001 ? shadowBox(p+n*.005,l,dist-.33,10.,BMIN,BMAX) : 0.;
  vec3 direct=brdf(albedo,rough,metal,n,v,l)*vis*cone;
  vec3 fill=ambient*.128+daylight*.17+gleam*.5;
  vec3 bounce=albedo*ao*(.026+.18*sat(-n.y))*sat(1.-dist*.34);
  vec3 pool=(direct+bounce)*warm*uParamB*7.2/(.18+dist*dist);
  float plume=length(cross(bulb-ro,rd));
  float glow=exp(-5.*plume)*smoothstep(-.12,.16,hit.x-dot(bulb-ro,rd));
  // The defect takes the lamp's light off the desk and raises the room fill. The bulb stays lit.
  return mix(fill+pool,flatFill,uDefect)+warm*uParamB*glow*.23;
}
`,
);

// A turned portrait with a continuous neck, jaw, cheekbones and orbital sockets.
// Mirroring in local x keeps the profile asymmetric in the camera's view.
const portrait = `
float egg(vec3 p,vec3 radii) {
  vec3 q=p/radii;
  return length(q)*(length(q)-1.)/max(.0001,length(q/radii));
}
float bust(vec3 p,float turn) {
  vec3 q=p;
  q.x=abs(q.x);
  float chest=egg(q-vec3(0,.22,-.06),vec3(1.18,.45,.53));
  chest=joinS(chest,rod(q,vec3(.16,.71,-.1),vec3(.91,.34,-.065),.276),.18);
  chest=joinS(chest,rod(q,vec3(0,.5,-.12),vec3(0,1.38,-.16),.358),.19);
  chest=max(chest,-p.y);
  vec3 h=p-vec3(0,1.676,0);
  h.xz=rot(turn)*h.xz;
  h.x=abs(h.x);
  float skull=egg(h-vec3(0,.233,-.071),vec3(.593,.715,.657));
  float jaw=egg(h-vec3(0,-.218,.133),vec3(.446,.48,.446));
  jaw=max(jaw,-h.y-.52-.38*h.z);
  float face=joinS(skull,jaw,.14);
  face=joinS(face,egg(h-vec3(0,-.548,.393),vec3(.255,.175,.226)),.105);
  face=joinS(face,egg(h-vec3(.287,-.109,.319),vec3(.223,.247,.25)),.086);
  face=max(face,-egg(h-vec3(.243,.049,.561),vec3(.201,.131,.094)));
  face=joinS(face,egg(h-vec3(.205,.153,.5),vec3(.247,.079,.095)),.072);
  face=joinS(face,egg(h-vec3(.217,.031,.469),vec3(.149,.067,.067)),.039);
  float nose=rod(h,vec3(0,.128,.535),vec3(0,-.171,.717),.087);
  nose=max(nose,-h.y-.231);
  face=joinS(face,nose,.05);
  face=joinS(face,egg(h-vec3(.083,-.198,.596),vec3(.083,.066,.098)),.026);
  face=joinS(face,egg(h-vec3(0,-.333,.559),vec3(.206,.066,.107)),.055);
  face=joinS(face,egg(h-vec3(0,-.425,.561),vec3(.164,.057,.086)),.026);
  vec3 ear=h-vec3(.542,-.07,-.064);
  face=joinS(face,max(egg(ear,vec3(.093,.192,.12)),
                     -egg(ear-vec3(.072,.01,0),vec3(.038,.113,.071))),.049);
  return joinS(chest,face,.065)*.8;
}
`;

const rim = boundedShader(
  portrait +
    `
const vec3 BMIN=vec3(-1.35,-0.02,-1.05);
const vec3 BMAX=vec3(1.35,3.10,1.05);
vec2 fieldProps(vec3 p) {
  vec2 s=vec2(drum(p-vec3(0,.165,0),.775,.165,.025),2.);
  s=closer(s,drum(p-vec3(0,.065,0),.789,.022,.006),3.);
  return closer(s,bust(p-vec3(0,.33,0),.75),4.);
}
vec2 field(vec3 p) {
  vec2 s=floorPlane(p);
  vec2 pr=fieldProps(p);
  return closer(s,pr.x,pr.y);
}
`,
  `
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=vec2(42.,0.);
  if(ro.y>0. && rd.y<-0.0001) {
    float tf=-ro.y/rd.y;
    if(tf>0.015 && tf<hit.x) hit=vec2(tf,1.);
  }
  vec2 propHit=traceBox(ro,rd,BMIN,BMAX,hit.x);
  if(propHit.y!=0.) hit=propHit;
  vec3 v=-rd, p=ro+hit.x*rd;
  float sweep=exp(-3.5*pow(length(cross(rd,normalize(uCamTarget-ro))),2.));
  vec3 backdrop=vec3(.02,.022,.026)*(.22+.78*sweep);
  if(hit.y==0.) return backdrop;
  if(hit.y==1.) return backdrop*(1.-.84*exp(-dot(p.xz,p.xz)*.65));
  vec3 n=normalAtProps(p);
  vec3 albedo=(hit.y==3. ? vec3(.56,.28,.1) : vec3(.034,.036,.041))*(1.+.14*grain(p));
  float metal=hit.y==3. ? .92 : .08;
  vec3 key=normalize(vec3(-.5,.9,1.));
  float ao=occlusion(p,n);
  vec3 color=ao*(.108*albedo+.69*brdf(albedo,.58,metal,n,v,key));
  if(!afterMode) return color;
  float a=radians(uParamB);
  vec3 rear=normalize(vec3(sin(a),.44,-cos(a)));
  float edge=pow(1.-sat(dot(n,v)),3.2);
  vec3 gold=vec3(1.,.53,.174)*uParamA;
  float facing=sat(.49+dot(n,rear));
  vec3 strip=brdf(albedo,.36,metal,n,v,rear);
  vec3 fill=brdf(albedo,.57,metal,n,v,normalize(vec3(-.91,.09,-.29)));
  return color + (1.-uDefect)*ao*(gold*(edge*(.23+3.3*facing)+strip*3.1)
                   +vec3(.36,.63,1.)*fill*2.7);
}
`,
);

const concrete = `
vec3 stone(vec3 p,vec3 n) {
  vec2 uv=abs(n.y)>.65 ? p.xz : vec2(abs(n.z)>.65 ? p.x : p.z,p.y);
  vec2 panel=fract(uv/vec2(1.75,1.16)+.5);
  vec2 edge=min(panel,1.-panel);
  float seams=smoothstep(.0008,.0045,min(edge.x,edge.y));
  float holes=length((abs(panel-.5)-vec2(.35,.34))*vec2(1.75,1.16));
  float tie=abs(n.y)<.2 ? smoothstep(.012,.024,holes) : 1.;
  float patina=noise2(uv*2.35)*.12+noise2(uv*15.)*.068+grain(p)*.17;
  float slab=hash(floor(uv/vec2(1.75,1.16)+.5))*.054;
  return vec3(.53,.492,.427)*(.76+patina+slab)*(.8+.2*seams)*(.37+.63*tie);
}
`;

const colonnade = hallShader(
  concrete +
    `
float bay(float z) { return mod(z+1.6,3.2)-1.6; }
float opening(vec3 p) {
  return max(abs(p.y-4.6)-.88,abs(bay(p.z-1.6))-.73);
}
vec2 fieldArch(vec3 p) {
  vec2 s=vec2(36.,0.);
  if(uCamPos.x<3.85) s=closer(s,max(3.85-p.x,-opening(p)),2.);
  vec3 q=vec3(abs(p.x)-2.38,p.y-3.225,bay(p.z));
  float column=box(q,vec3(.385,3.245,.36),.033);
  column=min(column,box(vec3(q.x,abs(q.y)-3.09,q.z),vec3(.495,.152,.47),.019));
  s=closer(s,column,3.);
  return closer(s,box(vec3(p.x,p.y-6.25,q.z),vec3(3.85,.218,.36),.022),2.);
}
vec2 field(vec3 p) {
  vec2 s=floorPlane(p);
  if(uCamPos.y<6.45) s=closer(s,6.45-p.y,2.);
  if(uCamPos.z>-25.) s=closer(s,p.z+25.,2.);
  if(uCamPos.x>-3.85) s=closer(s,p.x+3.85,2.);
  vec2 arch=fieldArch(p);
  return closer(s,arch.x,arch.y);
}
// Project onto the real aperture plane and test both rows of square piers.
// Closed-form intervals avoid nesting a second march inside the volume integral.
float sunlight(vec3 p,vec3 l,float softness) {
  vec2 slope=l.yz/l.x;
  vec3 wall=vec3(3.85,p.yz+(3.85-p.x)*slope);
  float aperture=opening(wall);
  for(int i=0;i<2;i++){
    float dx=(i==0?-2.38:2.38)-p.x;
    if(dx>.0){
      float z=bay(p.z+dx*slope.y);
      aperture=max(aperture,.36+abs(slope.y)*min(dx,.385)-abs(z));
    }
  }
  return 1.-smoothstep(-softness,softness,aperture);
}
`,
  `
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=vec2(36.,0.);
  vec3 n=vec3(0.,1.,0.);
  bool analytic=false;
  if(ro.y>0. && rd.y<-0.0001) {
    float t=-ro.y/rd.y;
    if(t>0.015 && t<hit.x) { hit=vec2(t,1.); n=vec3(0.,1.,0.); analytic=true; }
  }
  if(ro.y<6.45 && rd.y>0.0001) {
    float t=(6.45-ro.y)/rd.y;
    if(t>0.015 && t<hit.x) { hit=vec2(t,2.); n=vec3(0.,-1.,0.); analytic=true; }
  }
  if(ro.z>-25. && rd.z<-0.0001) {
    float t=(-25.-ro.z)/rd.z;
    if(t>0.015 && t<hit.x) { hit=vec2(t,2.); n=vec3(0.,0.,1.); analytic=true; }
  }
  if(ro.x>-3.85 && rd.x<-0.0001) {
    float t=(-3.85-ro.x)/rd.x;
    if(t>0.015 && t<hit.x) { hit=vec2(t,2.); n=vec3(1.,0.,0.); analytic=true; }
  }
  vec2 archHit=traceHall(ro,rd,hit.x);
  if(archHit.y!=0.) { hit=archHit; analytic=false; }

  vec3 p=ro+rd*hit.x;
  vec3 l=normalize(vec3(1.,.34+uParamB,-.27));
  vec3 sun=vec3(1.,.655,.298);
  vec3 color=sun*2.7;
  if(hit.y!=0.) {
    if(!analytic) n=normalAtArch(p);
    vec3 albedo=stone(p,n);
    float vis=sunlight(p+n*.01,l,.046);
    float ao=occlusion(p,n);
    float rough=hit.y==1. ? .44 : .81;
    color=albedo*ao*vec3(.073,.092,.127)*(.94+.3*n.y);
    color+=brdf(albedo,rough,0.,n,-rd,l)*sun*vis*6.;
    if(hit.y==1.) color+=vec3(.04,.035,.025)*pow(1.-sat(-rd.y),4.)*ao;
  }
  if(!afterMode || uParamA<=0.) return color;

  float g=.48;
  float phase=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*dot(l,rd),1.5));
  float ds=hit.x/16.;
  float extinction=.112*uParamA;
  float transmittance=exp(-extinction*ds);
  float absorb=1.-transmittance;
  float transmission=1., scattering=0.;
  // Filter visibility over the projected length of a march interval.
  vec2 stepOnWall=ds*(rd.yz-rd.x*l.yz/l.x);
  float footprint=clamp(length(stepOnWall)*.64,.055,.72);
  float jitter=ign(gl_FragCoord.xy);
  for(int i=0;i<16;i++) {
    vec3 samplePoint=ro+rd*ds*(float(i)+jitter);
    scattering+=transmission*sunlight(samplePoint,l,footprint)*absorb;
    transmission*=transmittance;
  }
  return color*transmission+vec3(.086,.098,.117)*(1.-transmission)+sun*phase*scattering*11.;
}
`,
);

const gallery = boundedShader(
  concrete +
    `
const vec3 BMIN=vec3(-1.75,-0.05,-0.70);
const vec3 BMAX=vec3(2.10,0.92,0.38);
const vec3 BCEN=vec3(0.175,0.435,-0.16);
const vec3 BEXT=vec3(1.925,0.485,0.54);
vec2 fieldProps(vec3 p) {
  vec3 q=p-vec3(.17,0,-.16);
  float bench=box(q-vec3(0,.733,0),vec3(1.84,.119,.45),.02);
  vec3 leg=vec3(abs(q.x)-1.28,q.y,q.z);
  bench=min(bench,box(leg-vec3(0,.31,0),vec3(.116,.31,.397),.014));
  bench=min(bench,box(q-vec3(0,.412,0),vec3(1.27,.089,.092),.012));
  vec2 s=vec2(bench,3.);
  return closer(s,box(leg-vec3(0,.012,0),vec3(.105,.018,.377),.005),4.);
}
vec2 field(vec3 p) {
  vec2 s=floorPlane(p);
  if(uCamPos.z>-1.52) s=closer(s,p.z+1.52,2.);
  if(boxDist(p,BCEN,BEXT)<s.x) {
    vec2 pr=fieldProps(p);
    s=closer(s,pr.x,pr.y);
  }
  return s;
}
`,
  `
// A fixed canopy in light space. Leaves drift about their stems so the same
// silhouettes continue over the wall, floor and bench as the camera moves.
float foliage(vec2 uv) {
  float blur=.054+.322*uParamB;
  float wind=.041*sin(.91*uTime+uv.y*1.6)+.016*sin(uv.x*3.1+uTime*1.26);
  uv+=vec2(wind,.52*wind);
  float cover=.51*noise2(uv*1.15)+.275*noise2(uv*2.76)
             +.135*noise2(uv*5.6)+.08*noise2(uv*15.);
  float shade=smoothstep(.76-.48*uParamA-blur*.24,.76-.48*uParamA+blur*.24,cover);
  float leaves=0.;
  for(int i=0;i<3;i++) {
    vec2 grid=rot(1.23*float(i))*uv*(4.+float(i)*1.21);
    vec2 cell=floor(grid);
    float seed=hash(cell);
    vec2 local=fract(grid)-.5;
    local=rot(seed*6.28+.28*sin(seed*46.+1.45*uTime))*local;
    float leaf=length(local*vec2(1.,2.46));
    float size=.15+.29*seed;
    leaves+=smoothstep(.67-.36*uParamA,.93,cover+seed*.32)*(1.-smoothstep(size-blur,size+blur,leaf));
  }
  float branch=abs(uv.y-.57*uv.x-1.73-.144*sin(3.*uv.x));
  float twig=abs(uv.x+.31*uv.y-1.94-.073*sin(uv.y*4.));
  branch=min(branch,max(twig,2.38-uv.y));
  float b=1.-smoothstep(.018-blur*.27,.045+blur*.32,branch);
  return (1.-.97*shade)*(1.-sat(leaves*1.75))*(1.-b);
}
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=vec2(42.,0.);
  vec3 n=vec3(0.,1.,0.);
  if(ro.y>0. && rd.y<-0.0001) {
    float tf=-ro.y/rd.y;
    if(tf>0.015 && tf<hit.x) { hit=vec2(tf,1.); n=vec3(0.,1.,0.); }
  }
  if(ro.z>-1.52 && rd.z<-0.0001) {
    float tw=(-1.52-ro.z)/rd.z;
    if(tw>0.015 && tw<hit.x) { hit=vec2(tw,2.); n=vec3(0.,0.,1.); }
  }
  vec2 propHit=traceBox(ro,rd,BMIN,BMAX,hit.x);
  if(propHit.y!=0.) hit=propHit;
  if(hit.y==0.) return vec3(.24,.283,.32);
  vec3 p=ro+rd*hit.x;
  if(hit.y>2.) n=normalAtProps(p);
  vec3 l=normalize(vec3(-.69,.86,1.));
  vec3 albedo=stone(p,n);
  float rough=.81;
  if(hit.y==1.) { albedo*=.74; rough=.36; }
  if(hit.y==3.) {
    vec3 q=p;
    if(p.y<.612) q.xy=q.yx;
    albedo=oak(q); rough=.43;
  }
  if(hit.y==4.) albedo=vec3(.04);
  vec2 uv=p.xy-l.xy/l.z*(p.z+1.52);
  float pane=max(abs(uv.x+.22)-3.41,abs(uv.y-1.53)-3.09);
  float sun=1.-smoothstep(-.034,.034,pane);
  if(afterMode && sun>0.001) sun*=foliage(uv);
  if(sun>0.001) sun*=shadowBox(p+n*.006,l,6.,19.,BMIN,BMAX);
  float ao=occlusion(p,n);
  vec3 sky=vec3(.094,.112,.148)*(.98+.3*n.y);
  vec3 bounce=vec3(.12,.066,.029)*exp(-abs(p.y-.58)-abs(p.z+.22));
  return albedo*ao*(sky+bounce)+brdf(albedo,rough,0.,n,-rd,l)*vec3(5.4,3.68,1.95)*sun;
}
`,
);

const alcove = boundedShader(
  concrete +
    portrait +
    `
const float wallX=-1.42;
const vec3 BMIN=vec3(-1.32,-0.02,-1.05);
const vec3 BMAX=vec3(1.32,3.72,1.05);
const vec3 BCEN=vec3(0.0,1.85,0.0);
const vec3 BEXT=vec3(1.32,1.87,1.05);
vec2 fieldProps(vec3 p) {
  vec2 s=vec2(box(p-vec3(0,.49,0),vec3(.73,.49,.63),.022),4.);
  s=closer(s,box(p-vec3(0,.989,0),vec3(.674,.019,.574),.006),5.);
  vec3 q=p-vec3(0,1.008,0);
  q.xz=rot(-.26)*q.xz;
  float shape=bust(q,-.21);
  // Planar cuts in the plaster cast.
  shape=max(shape,abs(q.x)-.27*q.y-.69);
  shape=max(shape,dot(vec3(abs(q.x),q.y,q.z),vec3(.826,.555,.1))-1.711);
  shape=max(shape,dot(vec3(abs(q.x),q.y,q.z),vec3(.518,.835,.16))-2.205);
  return closer(s,shape,6.);
}
vec2 field(vec3 p) {
  vec2 s=floorPlane(p);
  if(uCamPos.x>wallX) s=closer(s,p.x-wallX,2.);
  if(uCamPos.z>-1.8) s=closer(s,p.z+1.8,3.);
  if(boxDist(p,BCEN,BEXT)<s.x) {
    vec2 pr=fieldProps(p);
    s=closer(s,pr.x,pr.y);
  }
  return s;
}
`,
  `
vec3 renderScene(vec3 ro,vec3 rd,bool afterMode) {
  vec2 hit=vec2(42.,0.);
  vec3 n=vec3(0.,1.,0.);
  if(ro.y>0. && rd.y<-0.0001) {
    float tf=-ro.y/rd.y;
    if(tf>0.015 && tf<hit.x) { hit=vec2(tf,1.); n=vec3(0.,1.,0.); }
  }
  if(ro.x>wallX && rd.x<-0.0001) {
    float tl=(wallX-ro.x)/rd.x;
    if(tl>0.015 && tl<hit.x) { hit=vec2(tl,2.); n=vec3(1.,0.,0.); }
  }
  if(ro.z>-1.8 && rd.z<-0.0001) {
    float tb=(-1.8-ro.z)/rd.z;
    if(tb>0.015 && tb<hit.x) { hit=vec2(tb,3.); n=vec3(0.,0.,1.); }
  }
  vec2 propHit=traceBox(ro,rd,BMIN,BMAX,hit.x);
  if(propHit.y!=0.) hit=propHit;
  if(hit.y==0.) return vec3(.21,.25,.29);
  vec3 p=ro+rd*hit.x;
  if(hit.y>3.) n=normalAtProps(p);
  vec3 l=normalize(vec3(1.,.63,.18));
  vec3 pigment=mix(vec3(.35),vec3(.79,.055,.014),uParamB);
  vec3 albedo=vec3(.85,.829,.786)*(1.+grain(p)*.1);
  if(hit.y==1.) albedo=stone(p,n)*vec3(1.28,1.19,1.04);
  if(hit.y==2.) albedo=pigment*(.96+grain(p)*.16);
  if(hit.y==3.) albedo=vec3(.49,.46,.434)*(.98+grain(p)*.12);
  if(hit.y==5.) albedo*=.45;
  float ao=occlusion(p,n);
  float visible=dot(n,l)>0. ? shadowBox(p+n*.008,l,7.,10.,BMIN,BMAX) : 0.;
  vec3 key=brdf(albedo,.67,0.,n,-rd,l)*vec3(4.65,4.38,4.09)*visible;
  vec3 color=key+albedo*ao*vec3(.119,.141,.182)*(.96+.28*n.y);
  if(!afterMode) return color;

  // Disk-to-differential-area form factor R²/(d²+R²) for the lit
  // patch of wall, with receiver foreshortening and a floor return.
  vec3 delta=vec3(wallX,2.47,.72)-p;
  float form=3.92/(3.92+dot(delta,delta));
  float receiver=sat(dot(n,normalize(delta)));
  vec3 outgoing=pigment*vec3(4.65,4.38,4.09)*l.x/PI;
  vec3 reflected=outgoing*form*receiver;
  vec3 secondary=outgoing*vec3(.55,.38,.26)*sat(.55-n.y)*exp(-.51*p.y-.62*(p.x-wallX));
  if(hit.y==2.) reflected=vec3(0.);
  return color+albedo*ao*uParamA*(reflected*2.15+secondary*.57);
}
`,
);

export const LIGHTING_3D_SCENES: Readonly<
  Record<
    'motivated-lighting' | 'rim-light' | 'volumetric-fog' | 'gobos' | 'color-bleeding',
    Studio3DSceneSpec
  >
> = {
  'motivated-lighting': {
    id: 'motivated-lighting',
    beforeLabel: 'Light from nowhere',
    afterLabel: 'Light from the lamp',
    camera: { yaw: -0.1, pitch: 0.348, distance: 5.58, target: [0, 0.815, 0], fovDeg: 31 },
    sliders: [
      {
        id: 'a',
        label: 'Lamp warmth',
        min: 2200,
        max: 5500,
        step: 50,
        defaultValue: 2700,
        unit: ' K',
        decimals: 0,
      },
      { id: 'b', label: 'Lamp intensity', min: 0.5, max: 2.5, step: 0.05, defaultValue: 1.55 },
    ],
    fragmentBody: study,
  },
  'rim-light': {
    id: 'rim-light',
    beforeLabel: 'Light from the front',
    afterLabel: 'Light from behind',
    camera: { yaw: 0, pitch: 0.064, distance: 6.84, target: [0, 1.46, 0], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Rim intensity', min: 0, max: 3, step: 0.05, defaultValue: 1.85 },
      {
        id: 'b',
        label: 'Backlight angle',
        min: -90,
        max: 90,
        step: 1,
        defaultValue: 38,
        unit: '°',
        decimals: 0,
      },
    ],
    fragmentBody: rim,
  },

  'volumetric-fog': {
    id: 'volumetric-fog',
    beforeLabel: 'Clear air',
    afterLabel: 'Light in the fog',
    camera: { yaw: 0.203, pitch: -0.086, distance: 6.16, target: [-0.67, 2.21, -1.89], fovDeg: 55 },
    sliders: [
      { id: 'a', label: 'Fog density', min: 0, max: 1, step: 0.01, defaultValue: 0.66 },
      { id: 'b', label: 'Sun angle', min: 0.15, max: 0.85, step: 0.01, defaultValue: 0.46 },
    ],
    fragmentBody: colonnade,
  },
  gobos: {
    id: 'gobos',
    beforeLabel: 'Bare window',
    afterLabel: 'Leaf shadows',
    animated: true,
    camera: { yaw: -0.28, pitch: 0.116, distance: 6.25, target: [0, 1.38, 0], fovDeg: 36 },
    sliders: [
      { id: 'a', label: 'Canopy density', min: 0.2, max: 0.9, step: 0.01, defaultValue: 0.56 },
      { id: 'b', label: 'Softness', min: 0.1, max: 1, step: 0.01, defaultValue: 0.54 },
    ],
    fragmentBody: gallery,
  },
  'color-bleeding': {
    id: 'color-bleeding',
    beforeLabel: 'Gray shadow',
    afterLabel: 'Red from the wall',
    camera: { yaw: 0.14, pitch: 0.081, distance: 7.72, target: [-0.12, 1.82, 0], fovDeg: 33 },
    sliders: [
      { id: 'a', label: 'Bounce strength', min: 0, max: 1.5, step: 0.01, defaultValue: 1.16 },
      { id: 'b', label: 'Wall saturation', min: 0, max: 1, step: 0.01, defaultValue: 1 },
    ],
    fragmentBody: alcove,
  },
};
