import type { Studio3DSceneSpec } from './studio-3d-types';

// Metres, +Y up, +Z out of the wall. Both interiors use closed-form intersections.
const gallery = /* glsl */ `
float sat(float x) { return clamp(x, 0.0, 1.0); }

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031,0.1030,0.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

float value2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),
             mix(hash(i+vec2(0.0,1.0)),hash(i+1.0),f.x),f.y);
}

// Keep the orbit on the occupied side of the room past the end of the wall.
void interiorOrbit(inout vec3 ro, inout vec3 rd) {
  vec2 axis = normalize(ro.xz-uCamTarget.xz);
  if (axis.y < 0.48) {
    vec2 facing = normalize(vec2(axis.x,0.48));
    vec2 cs = vec2(dot(axis,facing),axis.x*facing.y-axis.y*facing.x);
    mat2 turn = mat2(cs.x,cs.y,-cs.y,cs.x);
    ro.xz = uCamTarget.xz + turn*(ro.xz-uCamTarget.xz);
    rd.xz = turn*rd.xz;
  }
}

float joint(float x, float spacing) {
  return abs(x-spacing*floor(x/spacing+0.5));
}

float schlick(float cosine) {
  float c = 1.0-sat(cosine);
  return c*c*c*c*c;
}

// GGX distribution and height-correlated Smith visibility, including N.L.
float ggx(vec3 n, vec3 v, vec3 l, float rough) {
  vec3 h = normalize(v+l);
  float nl = max(dot(n,l),0.0), nv = max(dot(n,v),0.001);
  float nh = sat(dot(n,h));
  float a = rough*rough;
  float a2 = a*a + 0.0004;
  float d = 1.0 + nh*nh*(a2-1.0);
  float g = nl*sqrt(nv*nv*(1.0-a2)+a2) + nv*sqrt(nl*nl*(1.0-a2)+a2);
  return 0.159155*nl*a2/(d*d*max(g,0.0001));
}

vec3 stoneFloor(vec3 p, vec3 rd, vec3 reflected, vec3 irradiance) {
  vec2 st = p.xz*vec2(0.78,1.32);
  float seam = min(joint(st.x+0.2,1.0),joint(st.y,1.0));
  float grit = value2(st*vec2(81.0,168.0));
  float veining = value2(st*vec2(4.0,23.0)+grit*0.25);
  float stone = 0.55+0.35*grit+0.35*veining+0.18*hash(floor(st+vec2(0.2,0.0)));
  float sheen = 0.055+0.34*schlick(-rd.y);
  vec3 c = irradiance*stone + sheen*reflected*(0.8+0.4*grit);
  return c*(0.52+0.48*smoothstep(0.0,0.004,seam))*(1.0-0.93*exp(-16.0*p.z));
}
`;

const waviness =
  gallery +
  /* glsl */ `
// Analytic derivative of a millimetre-scale height wave. k is in radians/metre.
vec2 wave(vec2 p, vec2 k, float height, float phase) {
  return k*(height*cos(dot(p,k)+phase));
}

// Analytic x derivative of smooth value noise for the fine blade ridges.
float ridges(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float lower = hash(i+vec2(1.0,0.0))-hash(i);
  float upper = hash(i+1.0)-hash(i+vec2(0.0,1.0));
  return 6.0*f.x*(1.0-f.x)*mix(lower,upper,f.y*f.y*(3.0-2.0*f.y));
}

vec2 trowel(vec2 p) {
  return wave(p,vec2(3.8,1.6),0.0038,0.5)
       + wave(p,vec2(5.6,-2.8),0.0021,2.4)
       + wave(p,vec2(7.7,4.7),0.0011,1.3)
       + wave(p,vec2(12.9,-1.7),0.00052,4.5)
       + wave(p,vec2(15.2,0.6),0.00035,0.7)
       + vec2(0.007*ridges(p*vec2(8.7,3.8))+0.003*ridges(p*vec2(30.0,7.4)),0.0);
}

vec2 glassBow(vec2 p) {
  return wave(p,vec2(3.6,0.8),0.0037,3.8)
       + wave(p,vec2(-1.3,4.3),0.0031,0.1)
       + wave(p,vec2(5.7,-3.3),0.0012,2.8)
       + wave(p,vec2(1.9,7.2),0.0007,4.0);
}

// Intersect the reflected ray with the opposite clerestory. Offset the deep
// jambs from the glass to produce parallax between their near and far edges.
vec3 clerestory(vec3 p, vec3 r, float blur) {
  vec2 slope = r.xy/max(0.05,r.z);
  vec2 w = p.xy + (3.4-p.z)*slope;
  float sky = smoothstep(-0.38,3.9,w.y);
  vec3 light = mix(vec3(0.36,0.60,0.92),vec3(13.2,15.8,17.0),sky);
  float bay = joint(w.x+0.85,4.2);
  float bars = min(joint(w.x+0.85,1.05)-0.036,joint(w.y+0.32,1.38)-0.045);
  float jamb = min(bay-0.11,joint(w.x+0.85+slope.x*0.15,4.2)-0.105);
  float opening = min(min(bars,jamb),min(w.y+0.32,3.82-w.y));
  light *= 0.68+0.32*smoothstep(-1.0,1.0,sin(w.x*1.35));
  light *= 0.46+0.54*smoothstep(0.7,1.1,w.y+0.35*w.x);
  float panes = smoothstep(-blur,blur,opening);
  vec3 room = vec3(0.052,0.094,0.13)*(0.65+0.7*sky);
  room += vec3(0.44,0.32,0.19)*smoothstep(0.10,0.16,bay)*(1.0-smoothstep(0.16,0.21,bay));
  room += vec3(0.26,0.34,0.41)*exp(-9.0*abs(w.y+0.4));
  return mix(room,light,panes);
}

const vec2 pane = vec2(1.54,1.28);
const vec2 size = vec2(0.67,1.09);

vec3 renderScene(vec3 ro, vec3 rd, bool afterMode) {
  interiorOrbit(ro,rd);
  float wall = ro.z/max(-rd.z,0.0001);
  float floorT = ro.y/max(-rd.y,0.0001);
  float strength = afterMode ? uParamA : 0.0;
  float angle = uParamB;
  vec3 l = vec3(vec2(-0.97436,0.225)*cos(angle),sin(angle));
  vec3 sky = mix(vec3(0.082,0.139,0.214),vec3(0.061,0.113,0.19),uDarkTheme);
  vec3 sun = vec3(1.0,0.65,0.342)*0.80/sin(angle);
  if (floorT < wall && rd.y < 0.0) {
    vec3 p = ro+rd*floorT;
    vec3 q = ro+rd*wall;
    q.y = -q.y;
    float blur = 0.07+0.2*p.z;
    vec2 edge = abs(q.xy-pane)-size;
    float glass = 1.0-smoothstep(-blur,blur,max(edge.x,edge.y));
    vec3 reflection = mix(vec3(0.148,0.143,0.136),vec3(0.065,0.094,0.128),glass);
    reflection += 0.102*glass*clerestory(q,vec3(rd.x,-rd.y,-rd.z),blur);
    float beam = smoothstep(-0.07,0.08,p.z-0.70+0.32*p.x);
    reflection *= 1.0-0.8*exp(-12.0*joint(q.x-0.87,1.68));
    return stoneFloor(p,rd,reflection,vec3(0.049,0.047,0.045)*(sky+sun*l.y*beam));
  }
  if (rd.z >= -0.001 || wall > 45.0) return sky;
  vec3 p = ro+rd*wall;
  vec3 v = -rd;
  vec2 local = p.xy-pane;
  vec2 d = abs(local)-size;
  float edge = max(d.x,d.y);
  float px = 2.0*uFovTan*wall/uResolution.y;
  if (edge < 0.0) {
    // Trace through the front aperture to the inset glass. An oblique
    // sightline may hit the bronze return before it reaches the pane.
    p += rd*(0.046/v.z);
    vec2 inset = p.xy-pane;
    vec2 gap = size-abs(inset);
    float rim = min(min(gap.x,gap.y),abs(inset.x)+0.012);
    if (rim <= 0.0) return vec3(0.033,0.021,0.012)*(0.42+sat(-edge*26.0));
    if (rim < 0.032) {
      float glint = exp(-abs(rim-0.028)*470.0)+0.4*exp(-abs(rim-0.005)*400.0);
      return vec3(0.103,0.068,0.039)*(0.23+glint*4.8+0.41*sat(local.y+0.5));
    }
    vec3 n = normalize(vec3(-strength*glassBow(p.xy),1.0));
    vec3 r = reflect(rd,n);
    float f = 0.057+0.943*schlick(dot(v,n));
    vec3 reflected = clerestory(p,r,0.012+px*1.6);
    // Fainter secondary reflection from the back surface of the glazing.
    reflected += 0.105*clerestory(p-0.026*n,r,0.028+px*1.8);
    vec3 glass = vec3(0.005,0.015,0.022) + f*reflected;
    return glass*(0.58+0.42*smoothstep(0.03,0.072,rim));
  }
  if (p.y < 0.115) {
    float strip = exp(-abs(p.y-0.092)*330.0);
    return vec3(0.022,0.019,0.016)*(0.31+strip*4.0+0.5*smoothstep(0.05,0.09,p.y));
  }
  float x = p.x-(pane.x-size.x);
  float groove = joint(x,1.68);
  float cut = min(edge,groove);
  float footprint = px/max(0.05,v.z);
  float bevel = (1.0-smoothstep(0.009,0.026,footprint))*sign(x-1.68*round(x/1.68))*(1.0-smoothstep(0.006,0.022,groove));
  vec2 slope = strength*trowel(p.xy);
  vec3 n = normalize(vec3(-slope.x-0.026*bevel,-slope.y,1.0));
  // A narrow grazing strip from the clerestory skims below the key.
  vec3 rake = normalize(vec3(l.xy,l.z*0.24));
  // Average a narrow strip at glancing incidence to soften the terminator.
  float cosine = dot(n,rake);
  float nl = 0.39*sat(dot(n,l))+1.22*(cosine+sqrt(cosine*cosine+0.00037));
  float grain = value2(p.xy*185.0)-0.5;
  float beam = p.y+0.31*p.x;
  float window = smoothstep(-0.59,-0.29,beam)*(1.0-smoothstep(2.1,2.34,beam));
  float shadow = (0.12+0.88*window)*(0.24+0.76*smoothstep(0.11,0.22,p.y));
  float seam = 1.0-smoothstep(0.009-0.65*footprint,0.009+0.65*footprint,cut);
  float ao = (1.0-0.95*seam*min(1.0,0.023/footprint))*(1.0-0.55*exp(-20.0*edge));
  vec3 lime = vec3(0.54,0.49,0.42)*(1.0+0.16*grain);
  float f = 0.04+0.96*schlick(dot(normalize(v+l),v));
  vec3 lit = lime*nl + f*ggx(n,v,l,0.48);
  return ao*(lime*sky+lit*sun*shadow);
}
`;

const wear =
  gallery +
  /* glsl */ `
const vec2 plate = vec2(0.235,1.12);
const vec2 vent = vec2(0.82,0.355);
const float pier = 1.42;

// Slab intersections retain the winning box so its bevel can be shaded once.
struct Hit {
  float t;
  float material;
  vec3 center;
  vec3 halfSize;
};

void block(inout Hit hit, vec3 ro, vec3 inv, vec3 c, vec3 b, float id) {
  vec3 mid = (c-ro)*inv, span = b*abs(inv);
  vec3 a = mid-span, z = mid+span;
  float t = max(a.x,max(a.y,a.z));
  if (t > 0.0 && t < hit.t && t < min(z.x,min(z.y,z.z))) hit = Hit(t,id,c,b);
}

Hit masonry(vec3 ro, vec3 rd) {
  vec3 inv = (2.0*step(vec3(0.0),rd)-1.0)/max(abs(rd),vec3(0.000001));
  Hit h = Hit(ro.z/max(-rd.z,0.00001),0.0,vec3(0.0),vec3(0.0));
  vec3 wallPoint = ro+rd*h.t;
  // Bound the section swept by this ray through the depth of the trim.
  vec2 spread = 0.21*abs(inv.z*rd.xy);
  for (int i = 0; i < 2; i++) {
    float x = i == 0 ? -pier : pier;
    if (abs(wallPoint.x-x) > 0.2+spread.x) continue;
    block(h,ro,inv,vec3(x,0.98,0.05),vec3(0.159,0.98,0.077),1.0);
    block(h,ro,inv,vec3(x,0.099,0.084),vec3(0.19,0.099,0.10),2.0);
    block(h,ro,inv,vec3(x,1.854,0.072),vec3(0.196,0.048,0.108),3.0);
    block(h,ro,inv,vec3(x,0.936,0.062),vec3(0.172,0.041,0.097),4.0);
  }
  if (wallPoint.y < 0.16+spread.y)
    block(h,ro,inv,vec3(0.0,0.08,0.012),vec3(50.0,0.08,0.026),2.0);
  if (wallPoint.y > 1.88-spread.y) {
    block(h,ro,inv,vec3(0.0,1.966,0.076),vec3(50.0,0.086,0.088),3.0);
    block(h,ro,inv,vec3(0.0,2.053,0.092),vec3(50.0,0.021,0.114),3.0);
  }
  if (abs(wallPoint.y-0.936) < 0.042+spread.y)
    block(h,ro,inv,vec3(0.0,0.936,0.012),vec3(50.0,0.041,0.035),4.0);
  if (abs(wallPoint.y-plate.y) < 0.10+spread.y)
    block(h,ro,inv,vec3(plate,0.005),vec3(0.114,0.098,0.007),5.0);
  if (abs(wallPoint.y-vent.y) < 0.12+spread.y)
    block(h,ro,inv,vec3(vent,0.004),vec3(0.32,0.114,0.009),6.0);
  return h;
}

float rect(vec2 p, vec2 b) {
  vec2 q = abs(p)-b;
  return max(q.x,q.y);
}

float cavity(float d, float k) { return exp(-k*abs(d)); }

// Penumbrae from the depth of each projection along the incoming sun ray.
float visibility(vec3 p, vec3 l) {
  vec2 slope = l.xy/l.z;
  float cornice = (0.164-p.z)*slope.y;
  float vis = 1.0-smoothstep(1.86,1.90,p.y+cornice);
  if (p.y > 1.879) vis = 1.0;
  if (p.y < 0.895) vis *= 1.0-smoothstep(0.887,0.903,p.y+(0.047-p.z)*slope.y);
  float proj = (0.127-p.z)*slope.x;
  vec2 dx = abs(p.x+0.5*proj+vec2(-pier,pier));
  if (p.z < 0.126 && p.y < 1.88)
    vis *= smoothstep(0.139,0.179,min(dx.x,dx.y)-0.5*abs(proj));
  if (p.z < 0.001) {
    vis *= smoothstep(-0.003,0.003,rect(p.xy+0.012*slope-plate,vec2(0.114,0.098)));
    vis *= smoothstep(-0.003,0.003,rect(p.xy+0.013*slope-vent,vec2(0.32,0.114)));
  }
  // Daylight admitted by the high windows across the gallery.
  float s = p.y+0.52*p.x+slope.y*0.39-p.z*0.3;
  float sash = smoothstep(0.057,0.135,abs(s-0.16));
  return vis*(0.025+0.975*sash*smoothstep(-0.24,-0.05,s)*(1.0-smoothstep(2.17,2.39,s)));
}

float cloud(vec2 p) {
  mat2 octave = mat2(1.72,1.29,-1.29,1.72);
  float f = 0.48*value2(p);
  p = octave*p;
  f += 0.28*value2(p);
  p = octave*p;
  return f+0.16*value2(p)+0.08*value2(octave*p);
}

void patina(vec2 p, float grain, bool afterMode, inout vec3 base, inout float rough) {
  float age = uParamA;
  if (!afterMode) {
    float f = cloud(p*5.2);
    rough = 0.74;
    base *= 1.0-min(0.82,age*(0.075+0.53*smoothstep(0.30,0.77,f+0.135*grain)));
    return;
  }
  float f = 0.65*value2(p*5.2)+0.35*value2(p*14.7);
  // Porous plaster above the plinth draws water up to an uneven wet edge.
  if (p.y < 0.86) {
    float tide = 0.155+age*(0.028+0.297*f+0.056*value2(p*27.0))+0.031*grain;
    float damp = sat(age)*(1.0-smoothstep(tide-0.056,tide+0.014,p.y));
    float salt = cavity(p.y-tide,105.0);
    float scuff = value2(vec2(p.x*64.0,(p.y+0.13*p.x)*149.0));
    float boots = smoothstep(0.74,0.965,scuff+0.25*grain)*(1.0-smoothstep(0.18,0.43,p.y));
    base *= 1.0-sat(0.65*damp+age*(0.19*salt+0.295*boots))*vec3(0.96,0.945,0.91);
    rough = mix(rough,0.36,damp);
    vec2 q = p-vent;
    float flue = value2(vec2(37.0*q.x+0.74*f,4.0*q.y));
    float plume = sat(1.0-abs(q.x)*2.8)*smoothstep(0.09,0.14,q.y)*(1.0-smoothstep(0.14,0.51,q.y));
    base *= 1.0-age*plume*(0.18+0.43*flue);
  }
  // Overlapping contacts on the switch surround and the continuous handrail.
  if (p.y > 0.78 && p.y < 1.4) {
    vec2 q = (p-plate)*vec2(2.29,5.95);
    float palm = 1.0-smoothstep(0.43,1.4,length(q)+1.2*(f-0.5)+0.092*grain);
    float rail = 1.0-smoothstep(0.023,0.114,abs(p.y-0.948)+0.047*(f-0.5));
    float oil = sat(age*(palm+rail*(0.46+0.67*f)));
    base *= 1.0-oil*vec3(0.45,0.54,0.61);
    rough = mix(rough,0.23+0.064*f,oil);
  }
  // Runoff starts at the underside of the cornice and thins down the wall.
  if (p.y > 1.31) {
    float down = 1.88-p.y;
    float run = value2(vec2(18.0*p.x+f*0.22,down*1.8));
    float drip = value2(vec2(83.0*p.x+f*0.39,down*3.1));
    float reach = (0.084+0.39*run+0.079*drip)*sqrt(age);
    float stain = (0.03+0.4*drip+0.31*run)*(1.0-smoothstep(0.045,reach+0.052,down));
    stain *= 1.0-smoothstep(0.46,0.56,down);
    base *= 1.0-sat(age*stain)*vec3(0.83,0.89,0.95);
  }
}

// Recessed black ceramic rockers, countersunk screws and spun brass collars.
vec3 switchPlate(vec2 q, vec3 r, float grain) {
  float brush = value2(q*vec2(17.0,375.0));
  float strip = smoothstep(-0.088,0.094,r.x+0.234+q.y*0.91);
  vec3 brass = vec3(0.84,0.45,0.128)*(0.064+0.64*strip+0.112*brush+0.055*grain);
  vec2 screw = abs(q)-vec2(0.093,0.078);
  float bolt = length(screw);
  if (bolt < 0.008) return brass*(0.3+0.7*smoothstep(-0.001,0.004,abs(screw.x+0.5*screw.y)));
  vec2 key = vec2(abs(q.x)-0.043,q.y);
  float d = rect(key,vec2(0.029,0.056));
  if (d < 0.008) {
    float shine = 0.044+0.38*smoothstep(-0.067,0.085,q.y)+0.96*cavity(d,390.0);
    if (d > 0.0) shine = 0.024;
    if (abs(key.x) < 0.012 && abs(key.y-0.029) < 0.003) return vec3(1.0,0.41,0.056);
    return vec3(0.19,0.179,0.155)*shine;
  }
  return brass*(1.0+1.6*cavity(d-0.009,430.0));
}

vec3 renderScene(vec3 ro, vec3 rd, bool afterMode) {
  interiorOrbit(ro,rd);
  Hit h = masonry(ro,rd);
  vec3 l = normalize(vec3(-0.88+0.31*uParamB,0.35+0.35*uParamB,0.52));
  vec3 sun = vec3(1.0,0.69,0.385)*1.34;
  vec3 sky = mix(vec3(0.136,0.195,0.31),vec3(0.095,0.155,0.27),uDarkTheme);
  float floorT = ro.y/max(-rd.y,0.0001);
  if (floorT < h.t && rd.y < 0.0) {
    vec3 p = ro+rd*floorT;
    float ray = ro.z/max(-rd.z,0.0001);
    vec3 q = ro+rd*ray;
    float slab = smoothstep(0.05,0.27,-q.y);
    float light = visibility(p,l);
    vec3 reflected = mix(vec3(0.034),vec3(0.47,0.342,0.21),slab);
    float gap = max(abs(abs(p.x)-pier)-0.19,p.z-0.184);
    float contact = 1.0-0.94*exp(-max(0.0,gap)*21.0);
    return contact*stoneFloor(p,rd,reflected,vec3(0.124,0.12,0.117)*(sky+light*sun*l.y));
  }
  if (h.t > 40.0) return sky;
  vec3 p = ro+rd*h.t;
  vec3 n = vec3(0.0,0.0,1.0);
  if (h.material > 0.0) {
    vec3 q = p-h.center;
    float radius = h.material >= 5.0 ? 0.004 : 0.008;
    n = normalize(sign(q)*max(abs(q)-h.halfSize+radius,0.0));
  }
  vec2 uv = vec2(p.x+p.z,p.y);
  float grain = value2(uv*172.0)-0.5;
  float fine = value2(uv*63.0)-0.5;
  float rough = 0.88;
  vec3 base = vec3(0.54,0.467,0.378);
  float ao = 1.0;
  float foot = abs(abs(p.x)-pier);
  float rail = abs(p.y-0.936);
  if (h.material < 1.5) {
    if (p.y > 2.05) base = vec3(0.14,0.17,0.195);
    ao *= 1.0-0.64*cavity(rail-0.041,54.0);
    ao *= 1.0-0.75*cavity(p.y-0.16,44.0);
    ao *= 1.0-0.80*cavity(p.y-1.88,21.0);
    if (h.material == 0.0) {
      ao *= 1.0-0.56*cavity(foot-0.159,19.0);
      ao *= 1.0-0.63*cavity(rect(p.xy-plate,vec2(0.114,0.098)),132.0);
      ao *= 1.0-0.70*cavity(rect(p.xy-vent,vec2(0.32,0.114)),94.0);
    }
    n = normalize(n+vec3(grain,fine,0.0)*0.084);
  } else if (h.material == 2.0) {
    base = vec3(0.044,0.048,0.053);
    float gap = min(joint(p.x+0.54,1.1),abs(p.y-0.021));
    ao = (0.26+0.74*smoothstep(0.0,0.006,gap))*smoothstep(0.0,0.032,p.y);
    rough = 0.43;
  } else if (h.material == 3.0) {
    base = vec3(0.49,0.405,0.296);
    ao = 1.0-0.86*cavity(p.y-1.909,107.0)-0.60*cavity(p.y-2.03,89.0);
  } else if (h.material == 4.0) {
    base = vec3(0.31,0.254,0.197);
    ao = 1.0-0.75*cavity(p.y-0.912,146.0);
  } else if (h.material == 5.0) {
    return switchPlate(p.xy-plate,reflect(rd,n),grain)*(0.42+0.58*visibility(p,l));
  } else {
    vec2 q = p.xy-vent;
    float rim = rect(q,vec2(0.298,0.095));
    float slot = joint(q.y,0.024);
    float fin = smoothstep(0.005,0.009,slot);
    float brace = 1.0-smoothstep(0.003,0.007,joint(q.x,0.15));
    float metal = rim > 0.0 ? 0.58+0.84*cavity(rim-0.015,350.0) : 0.035+max(fin,brace);
    return vec3(0.122,0.099,0.069)*metal*(0.45+visibility(p,l));
  }
  if ((h.material < 1.5 && p.y < 1.88) || h.material == 4.0)
    patina(uv,grain,afterMode,base,rough);
  base *= 1.0+0.19*grain+0.14*fine;
  float nl = max(0.0,dot(n,l));
  float lit = visibility(p,l)*(0.35+0.65*smoothstep(-1.96,0.92,p.x+0.63*p.y));
  vec3 v = -rd;
  // The opposite window catches the rubbed plaster at eye level.
  vec3 window = normalize(vec3(-0.04,0.22,1.0)-p*0.25);
  vec3 sheen = vec3(1.0,0.91,0.78)*ggx(n,v,window,rough)*0.074;
  vec3 direct = sun*(base*nl+0.09*ggx(n,v,l,rough))*lit;
  return (base*sky*(1.0+0.48*n.y)+sheen+direct)*ao;
}
`;

export const SURFACE_REALISM_3D_SCENES: Readonly<
  Record<'height-stratified-wear' | 'macro-waviness', Studio3DSceneSpec>
> = {
  'height-stratified-wear': {
    id: 'height-stratified-wear',
    beforeLabel: 'Same dirt everywhere',
    afterLabel: 'Dirt by height',
    camera: { yaw: 0.271, pitch: 0.086, distance: 4.17, target: [0, 0.99, 0], fovDeg: 33 },
    sliders: [
      {
        id: 'a',
        label: 'Weathering age',
        min: 0,
        max: 1.5,
        step: 0.05,
        defaultValue: 1,
        decimals: 2,
      },
      {
        id: 'b',
        label: 'Light angle',
        min: -0.7,
        max: 0.8,
        step: 0.05,
        defaultValue: 0.2,
        unit: 'rad',
        decimals: 2,
      },
    ],
    fragmentBody: wear,
  },
  'macro-waviness': {
    id: 'macro-waviness',
    beforeLabel: 'Perfectly flat',
    afterLabel: 'Slightly wavy',
    camera: { yaw: 0.77, pitch: 0.105, distance: 4.55, target: [0, 1.05, 0], fovDeg: 34 },
    sliders: [
      {
        id: 'a',
        label: 'Wave amplitude',
        min: 0,
        max: 2,
        step: 0.05,
        defaultValue: 1,
        decimals: 2,
      },
      {
        id: 'b',
        label: 'Raking angle',
        min: 0.06,
        max: 0.65,
        step: 0.02,
        defaultValue: 0.16,
        unit: 'rad',
        decimals: 2,
      },
    ],
    fragmentBody: waviness,
  },
};
