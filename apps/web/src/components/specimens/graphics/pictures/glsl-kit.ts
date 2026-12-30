/**
 * GLSL shared by every picture: random numbers, distance fields, light transport
 * and the film curve. A scene adds `vec4 shot(vec2 uv)`: the display-linear colour, or
 * whatever it measures about itself while `uProbe` is 1.
 *
 * Windows builds these shaders with a compiler that pastes every function into every
 * place that calls it and unrolls every loop it can count. A distance field is long, so
 * each scene calls its own from as few places as it can, and every loop around it starts
 * at `ZERO`, which the compiler cannot foresee. Twenty calls took it half a minute.
 *
 * `uv` spans -1…1 vertically and -aspect…aspect horizontally.
 */
export const GLSL_KIT = `
#define ZERO min(0,int(uSample))
const float PI = 3.14159265;
float sat(float v) { return clamp(v,0.,1.); }
float sq(float v) { return v*v; }
float luma(vec3 c) { return dot(c,vec3(.2126,.7152,.0722)); }
mat2 rot(float a) { float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }

// Interleaved gradient noise. Every channel walks at its own irrational pace, so
// the samples of a still frame fill an area instead of a line.
float dither(float channel) {
  float pace=channel<1.5 ? .7548777 : channel<2.5 ? .5698403 : .6180340;
  vec2 p=gl_FragCoord.xy+5.588238*channel;
  return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))+uSample*pace+channel*.7548777);
}
float hash1(float n) { return fract(sin(n*127.1)*43758.5453); }
float hash2(vec2 p) {
  vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float hash3(vec3 p) {
  p=fract(p*.1031);
  p+=dot(p,p.zyx+31.32);
  return fract((p.x+p.y)*p.z);
}
float noise2(vec2 x) {
  vec2 i=floor(x), f=fract(x);
  f=f*f*(3.-2.*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
}
float noise3(vec3 x) {
  vec3 i=floor(x), f=fract(x);
  f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);
}
float fbm2(vec2 p) {
  float a=.5, s=0.;
  for(int i=0;i<4;i++) { s+=a*noise2(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; }
  return s;
}

// ── distance fields
float smin(float a,float b,float k) { float h=max(0.,k-abs(a-b))/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k) { return -smin(-a,-b,k); }
float ball(vec3 p,vec3 r) { vec3 q=p/r; return length(q)*(length(q)-1.)/max(.0001,length(q/r)); }
float rod(vec3 p,vec3 a,vec3 b,float r) {
  vec3 d=b-a;
  return length(p-a-d*sat(dot(p-a,d)/dot(d,d)))-r;
}
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb) {
  vec3 d=b-a;
  float h=sat(dot(p-a,d)/dot(d,d));
  return length(p-a-d*h)-mix(ra,rb,h);
}
float block(vec3 p,vec3 b,float r) {
  vec3 q=abs(p)-b+r;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;
}
float drum(vec3 p,float radius,float h,float r) {
  vec2 d=abs(vec2(length(p.xz),p.y))-vec2(radius,h)+r;
  return min(max(d.x,d.y),0.)+length(max(d,0.))-r;
}
vec2 near(vec2 a,float d,float id) { return a.x<d ? a : vec2(d,id); }
vec2 slab(vec3 ro,vec3 rd,vec3 lo,vec3 hi) {
  vec3 inv=1./(rd+vec3(equal(rd,vec3(0)))*1e-6);
  vec3 a=(lo-ro)*inv, b=(hi-ro)*inv, n=min(a,b), f=max(a,b);
  return vec2(max(max(n.x,n.y),n.z),min(min(f.x,f.y),f.z));
}

// Corners of a tetrahedron. A normal is the sum of the field at the four of them.
vec3 corner(int i) { return vec3(((i+3)>>1)&1,(i>>1)&1,i&1)*2.-1.; }

// ── light
// Irradiance (over pi) of a one-sided rectangle. The edge integral is exact while the
// whole rectangle is above the horizon; below it, a sphere of equal flux stands in.
vec3 edgeForm(vec3 a,vec3 b) {
  float x=clamp(dot(a,b),-.9999,.9999);
  return cross(a,b)*acos(x)/sqrt(1.-x*x);
}
float rectLight(vec3 p,vec3 n,vec3 c,vec3 u,vec3 v) {
  vec3 a=normalize(c-u-v-p), b=normalize(c+u-v-p), d=normalize(c+u+v-p), e=normalize(c-u+v-p);
  vec3 f=(edgeForm(a,b)+edgeForm(b,d)+edgeForm(d,e)+edgeForm(e,a))/(2.*PI);
  f*=sign(dot(cross(u,v),c-p));
  float len=length(f);
  return max(0.,(len*len+dot(f,n))/(len+1.));
}
float ggx(vec3 n,vec3 v,vec3 l,float rough) {
  vec3 h=normalize(v+l);
  float nl=sat(dot(n,l)), nv=max(.001,dot(n,v)), nh=sat(dot(n,h));
  float a2=pow(rough,4.), d=nh*nh*(a2-1.)+1.;
  float g=.5/max(.0001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  return nl*a2/(PI*d*d)*g;
}
float schlick(float f0,float c) { return f0+(1.-f0)*pow(1.-sat(c),5.); }

// ── film: AgX base curve with a little more contrast
vec3 film(vec3 c) {
  c=mat3(.842479062,.042328242,.042375655,.0784336,.878468636,.0784336,.079223745,.079166127,.879142974)*max(c,vec3(1e-6));
  c=(clamp(log2(c),-12.47393,4.026069)+12.47393)/16.5;
  vec3 x2=c*c, x4=x2*x2;
  c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
  c=pow(max(c,0.),vec3(1.22));
  c=mix(vec3(luma(c)),c,1.22);
  c=mat3(1.196879005,-.052896852,-.052971636,-.098020881,1.15190313,-.09804345,-.099029744,-.098961177,1.151073673)*c;
  return pow(clamp(c,0.,1.),vec3(2.2));
}
vec3 lens(vec2 uv,vec3 from,vec3 to,float fovTan) {
  vec3 f=normalize(to-from), r=normalize(cross(f,vec3(0,1,0))), u=cross(r,f);
  return normalize(f+fovTan*(r*uv.x+u*uv.y));
}
`;
