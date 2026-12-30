import type { Studio3DSceneSpec } from './studio-3d-types';

// Each generated shader has its own distance field, material lookup and lighting rig.
// The plane is intersected analytically so it doesn't slow down grazing rays.
const geometry = /* glsl */ `
bool crafted;
float defect;
mat2 rig;
vec3 tableColor;
float skyPower;


mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}

float sdRoundBox(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float roundedSection(vec2 d, float r) {
  d += r;
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r;
}

float drum(vec3 p, float radius, float height, float edge) {
  return roundedSection(vec2(length(p.xz) - radius, abs(p.y) - height), edge);
}

vec2 nearer(vec2 hit, float d, float id) {
  return d < hit.x ? vec2(d, id) : hit;
}

float grain(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float texture3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.0 - 2.0*f);
  vec3 x = vec3(1,0,0), y = x.zxy, z = x.yzx;
  return mix(mix(mix(grain(i), grain(i+x), f.x), mix(grain(i+y), grain(i+x+y), f.x), f.y),
             mix(mix(grain(i+z), grain(i+x+z), f.x), mix(grain(i+y+z), grain(i+1.0), f.x), f.y), f.z);
}

struct Finish {
  vec3 base;
  float metal;
  float rough;
  float brush;
  float specAO;
};
`;

const lighting = /* glsl */ `
float field(vec3 p) { return model(p).x; }

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.0006, -0.0006);
  return normalize(
    e.xyy * field(p + e.xyy) +
    e.yyx * field(p + e.yyx) +
    e.yxy * field(p + e.yxy) +
    e.xxx * field(p + e.xxx)
  );
}

// Visibility of an area light from the minimum angular clearance along its ray.
float visibility(vec3 p, vec3 l, float start, float stop, float focus) {
  float t = start, shadow = 1.0;
  for (int i = 0; i < 18; ++i) {
    float h = field(p + l*t);
    shadow = min(shadow, mix(focus*h/t,1.0,smoothstep(0.72*stop,stop,t)));
    t += max(h, 0.002);
    if (shadow < 0.002 || t >= stop) break;
  }
  return smoothstep(0.0, 1.0, shadow);
}

float ambient(vec3 p, vec3 n) {
  float occ = 0.0, h = 0.035;
  for (int i = 0; i < 4; ++i) {
    vec3 q = p+n*h;
    occ += clamp(1.0 - min(field(q), q.y)/h, 0.0, 1.0);
    h *= 2.25;
  }
  return max(0.05, 1.0 - occ*0.29);
}

// Project the reflection onto rectangular emitters. Broaden the footprint
// with the GGX slope widths and reduce radiance as the footprint spreads.
float panel(vec3 r, vec3 axis, vec2 size, vec2 slope) {
  vec3 x = normalize(cross(vec3(0,1,0), axis));
  vec3 y = cross(axis, x);
  float z = dot(r, axis);
  vec2 uv = abs(vec2(dot(r, x), dot(r, y))) / max(0.01, z);
  vec2 blur = 0.018 + 2.3*slope;
  vec2 area = size/(size + blur);
  vec2 mask = 1.0 - smoothstep(size - 0.45*blur, size + blur, uv);
  return mask.x*mask.y*area.x*area.y*smoothstep(0.0, 0.2, z);
}

vec3 studio(vec3 surfacePoint, vec3 r, vec2 slope) {
  r = normalize(r + (surfacePoint-vec3(0,0.7,0))*0.19);
  r.xz = rig*r.xz;
  float top = smoothstep(-0.15, 0.85, r.y);
  vec3 env = mix(vec3(0.045,0.054,0.072), vec3(0.74,0.84,1.0)*skyPower, top);
  env += vec3(0.5,0.56,0.65)*max(0.0,skyPower-0.8);
  env += vec3(0.13,0.12,0.105)*smoothstep(0.15,0.85,-r.y);
  env += vec3(9.0,8.5,7.8)*panel(r, normalize(vec3(-0.85,0.65,0.42)), vec2(0.26,0.84), slope);
  env += vec3(6.2,7.8,10.0)*panel(r, normalize(vec3(0.94,0.34,0.12)), vec2(0.16,0.94), slope);
  env += vec3(12.0)*panel(r, normalize(vec3(0.0,1.0,-0.36)), vec2(1.55,0.105), slope);
  #ifdef STRIP_LIGHT
  env += vec3(7.5,8.0,9.0)*panel(r,normalize(vec3(0.54,0.32,-0.79)),vec2(0.64,0.085),slope);
  #endif
  #ifdef FILL_CARD
  env += vec3(3.8,4.0,4.25)*panel(r,normalize(vec3(-0.33,-0.20,1.0)),vec2(0.48,0.24),slope);
  #endif
  return env;
}

vec3 fresnel(vec3 f0, float cosine) {
  return f0 + (1.0-f0)*pow(clamp(1.0-cosine, 0.0, 1.0), 5.0);
}

// Anisotropic Trowbridge-Reitz distribution with height-correlated Smith masking.
vec3 shade(vec3 p, Finish m, vec3 n, vec3 v, vec3 l, float shadow, float ao) {
  vec3 h = normalize(l+v);
  float nv = max(dot(n,v), 0.001), nl = max(dot(n,l), 0.0);
  vec3 f0 = mix(vec3(0.04), m.base, m.metal);
  vec3 f = fresnel(f0, dot(h,v));
  vec3 t = normalize(cross(abs(n.y) < 0.98 ? vec3(0,1,0) : vec3(0,0,1), n));
  vec3 b = cross(n,t);
  float aspect = sqrt(1.0-0.9*m.brush);
  vec2 slope = max(0.003, m.rough*m.rough)*vec2(aspect, 1.0/aspect);
  // Give the direct emitter a finite angular size.
  vec2 a = sqrt(slope*slope + 0.004);
  vec3 q = vec3(dot(t,h)/a.x, dot(b,h)/a.y, dot(n,h));
  float d = 0.31831/(a.x*a.y*dot(q,q)*dot(q,q));
  float gv = length(vec3(a*vec2(dot(t,v),dot(b,v)), nv));
  float gl = length(vec3(a*vec2(dot(t,l),dot(b,l)), nl));
  float vis = 0.5/max(0.0001, nl*gv + nv*gl);
  vec3 diffuse = m.base*(1.0-m.metal)*(1.0-f);
  vec3 direct = (0.31831*diffuse + f*d*vis)*nl*shadow*vec3(2.4,2.22,2.03);
  vec3 fill = diffuse*mix(vec3(0.16,0.13,0.11), vec3(0.41,0.48,0.59), n.y*0.5+0.5)*ao;
  vec3 reflected = studio(p, reflect(-v,n), slope)*fresnel(f0,nv)*(1.0-0.65*m.rough)*m.specAO;
  return direct + fill + reflected;
}
`;

const renderer = /* glsl */ `
vec3 renderScene(vec3 ro, vec3 rd, bool afterMode) {
  crafted = afterMode;
  defect = afterMode ? uDefect : 1.0;
  skyPower = 0.68;
  configure();
  vec3 l = normalize(vec3(-0.74,1.0,0.46));
  l.xz = transpose(rig)*l.xz;
  float plane = ro.y > 0.0 && rd.y < -0.0001 ? -ro.y/rd.y : 80.0;
  float limit = min(plane, 14.0);
  // All five models fit inside this sphere, including at the slider limits.
  vec3 center = vec3(0,0.84,0)-ro;
  float along = dot(center,rd);
  float discr = along*along - dot(center,center) + 4.0;
  float t = limit;
  float marchEnd = limit;
  vec2 hit = vec2(0.0);
  bool matched = false;
  if (discr >= 0.0) {
    float root = sqrt(discr);
    t = max(0.0, along - root);
    marchEnd = min(limit, along + root);
    for (int i = 0; i < 68; ++i) {
      if (t >= marchEnd) break;
      hit = model(ro + rd*t);
      if (hit.x < max(0.0006, 0.00035 * t)) {
        matched = true;
        break;
      }
      t += hit.x;
    }
  }
  vec3 backdrop = tableColor*mix(0.52,0.13,uDarkTheme);
  if (!matched) {
    if (plane >= 30.0) return backdrop;
    vec3 p = ro + rd*plane;
    float dist = length(p.xz);
    float fleck = texture3(p*145.0) - 0.5;
    float grit = 0.89 + 0.22*texture3(p*5.0) + 0.26*fleck;
    float light = dist < 4.0 ? groundLight(p,l) : 1.0;
    vec3 floorLit = tableColor*grit*light*mix(1.0,0.54,uDarkTheme);
    return mix(floorLit, backdrop, smoothstep(0.9,5.5,dist));
  }
  vec3 p = ro + rd*t, n = normalAt(p);
  float ao = ambient(p,n);
  #ifdef BIASED_PLANE
  ao = mix(ao,mix(1.0,ao,smoothstep(0.0,0.15,p.y)),defect);
  #endif
  float shadow = dot(n,l) > 0.0 ? visibility(p+n*0.002,l,0.008,2.6,4.0) : 0.0;
  Finish m = Finish(vec3(0.5), 0.0, 0.5, 0.0, ao);
  finishAt(p,n,rd,hit.y,ao,m);
  return shade(p,m,n,-rd,l,shadow,ao);
}
`;

const floorLighting = /* glsl */ `
float groundLight(vec3 p, vec3 l) {
  float penumbra = visibility(p,l,0.012,3.0,2.15);
  float contact = ambient(p,vec3(0,1,0));
  return (0.36 + 0.64*penumbra)*contact;
}
`;

function studio(model: string, surface: string, ground = floorLighting) {
  return geometry + model + lighting + surface + ground + renderer;
}

const ceramic = studio(
  /* glsl */ `
void configure() {
  rig = turn(uParamB);
  tableColor = vec3(0.39,0.322,0.25);
}

#define BIASED_PLANE
vec3 coinSpace(vec3 p) { return p - vec3(0.839,0.058,0.745); }
vec3 mugSpace(vec3 p) { return p - vec3(-0.185,0.0,-0.13); }

vec2 model(vec3 p) {
  vec3 q = mugSpace(p);
  float r = length(q.xz);
  // Revolve the ceramic profile including the rolled lip and foot ring.
  float cup = roundedSection(vec2(r-0.778,abs(q.y-0.788)-0.765),0.178);
  float well = roundedSection(vec2(r-0.694,0.192-q.y),0.15);
  float wall = roundedSection(vec2(abs(r-0.736)-0.042,q.y-1.6),0.042);
  cup = q.y > 1.26 ? wall : max(cup,-well);
  float foot = roundedSection(vec2(abs(r-0.616)-0.056,abs(q.y-0.033)-0.033),0.017);
  float handle = length(vec2(length(q.xy-vec2(0.748,0.85))-0.446,q.z))-0.104;
  handle = max(handle,0.715-q.x);
  float joint = max(0.09-abs(cup-handle),0.0);
  cup = min(max(min(cup,handle)-joint*joint/0.36,-well),foot);
  vec3 c = coinSpace(p);
  float token = drum(c,0.367,0.054,0.022);
  float border = roundedSection(vec2(abs(length(c.xz)-0.328)-0.024,abs(c.y)-0.058),0.009);
  return nearer(vec2(cup,1.0),min(token,border),2.0);
}
`,
  /* glsl */ `
void finishAt(vec3 p, vec3 n, vec3 rd, float id, float ao, inout Finish m) {
  if (id == 1.0) {
    vec3 q = mugSpace(p);
    float fleck = texture3(p*110.0);
    float inside = 1.0 - smoothstep(0.69,0.74,length(q.xz));
    float bounce = mix(1.0,0.16+0.84*smoothstep(0.1,1.58,q.y),inside);
    m.base = vec3(0.68,0.575,0.444)*bounce*(1.0-0.44*smoothstep(0.81,0.97,fleck));
    m.rough = 0.365+0.07*fleck;
  } else {
    vec3 c = coinSpace(p);
    float r = length(c.xz), angle = atan(c.z,c.x);
    float engraving = smoothstep(0.75,0.95,cos(40.0*angle))*smoothstep(0.237,0.25,r)*(1.0-smoothstep(0.28,0.29,r));
    engraving += 1.0-smoothstep(0.003,0.01,abs(r-0.22));
    float star = max(abs(c.x),abs(c.z))+2.6*min(abs(c.x),abs(c.z));
    engraving += 1.0-smoothstep(0.01,0.018,abs(star-0.162));
    m.base = vec3(0.89,0.51,0.145)*(1.0-0.64*engraving);
    m.metal = 0.96;
    m.rough = 0.25 + 0.16*texture3(c*vec3(10,95,320));
    m.brush = 0.67;
  }
}
`,
  /* glsl */ `
float groundLight(vec3 p, vec3 l) {
  vec2 mug = mugSpace(p).xz, coin = coinSpace(p).xz;
  float base = min(length(mug)-0.672,length(coin)-0.35);
  // The large emitter projects soft footprints offset by each object's height.
  float broad = 0.59*(1.0-smoothstep(0.50,1.62,length(mug+l.xz*0.59)))
              + 0.42*(1.0-smoothstep(0.26,0.64,length(coin+l.xz*0.11)));
  // A biased shadow map starts this far away from the foot and leaves a lit ring.
  float leak = defect > 0.0 ? smoothstep(0.033*defect,0.142*defect,base) : 1.0;
  if (!crafted) return 1.0 - broad*leak;
  if (base > 0.9) return 1.0 - broad;
  // Resolve both the key and the short sky rays directed in towards the foot.
  vec2 inward = length(mug)-0.672 < length(coin)-0.35 ? -mug : -coin;
  vec3 probe = normalize(vec3(inward.x,0.58*length(inward),inward.y));
  float key = visibility(p,l,0.004,0.28,3.8*uParamA);
  float sky = visibility(p,probe,0.004,0.28,1.35*uParamA);
  float contact = exp(-max(0.0,base)*(5.0+8.0*uParamA));
  return (1.0-broad*leak)*mix(1.0,0.025+0.27*key+0.18*sky,contact*leak*(1.0-defect));
}
`,
);

const blocks = studio(
  /* glsl */ `
#define STRIP_LIGHT
float radius;
mat2 blockTurn;
void configure() {
  rig = turn(uParamB);
  tableColor = vec3(0.112,0.134,0.164);
  radius = crafted ? uParamA : 0.001;
  blockTurn = turn(0.22);
}

vec2 model(vec3 p) {
  vec3 upright = p - vec3(0.725,0.91,-0.176);
  float tall = sdRoundBox(upright, vec3(0.608,0.91,0.574),radius);
  vec3 part = p - vec3(-0.779,0.43,0.21);
  part.xz = blockTurn*part.xz;
  float low = sdRoundBox(part,vec3(0.594,0.43,0.69),radius);
  vec2 hit = nearer(vec2(tall,1.0),low,2.0);
  part.y -= 0.464;
  hit = nearer(hit,drum(part,0.492,0.034,min(radius,0.021)),3.0);
  part.y -= 0.228;
  return nearer(hit,drum(part,0.466,0.194,radius),4.0);
}
`,
  /* glsl */ `
void finishAt(vec3 p, inout vec3 n, vec3 rd, float id, float ao, inout Finish m) {
  // Flat machining normals suppress isolated subpixel glints at the sharp limit.
  if (!crafted) {
    if (id == 2.0) n.xz = blockTurn*n.xz;
    // Arithmetic on purpose: see the note on faces in studio-3d-types.ts.
    float level = step(0.707,abs(n.y)), east = step(abs(n.z),abs(n.x));
    vec3 side = mix(vec3(n.x+1e-6,0,n.z),(step(0.0,n)*2.0-1.0)*vec3(east,0,1.0-east),step(id,2.5));
    n = mix(normalize(side),vec3(0,step(0.0,n.y)*2.0-1.0,0),level);
    if (id == 2.0) n.xz = transpose(blockTurn)*n.xz;
  }
  float brush = texture3(p*vec3(8,225,182));
  m.base = (id == 1.0 ? vec3(0.182,0.225,0.288) : vec3(0.124,0.15,0.19))*(0.92+0.16*brush);
  m.rough = 0.246 + 0.05*brush;
  m.metal = 0.91;
  m.brush = 0.42;
  if (id == 3.0) m.base = vec3(0.032);
  if (id == 4.0) {
    vec2 uv = p.xz - vec2(-0.779,0.21);
    float r = length(uv);
    float ticks = smoothstep(0.83,0.99,cos(48.0*atan(uv.y,uv.x)));
    ticks *= smoothstep(0.301,0.31,r)*(1.0-smoothstep(0.36,0.37,r));
    m.base = vec3(0.33,0.39,0.47)*(1.0-0.83*ticks);
    m.rough = 0.216+0.04*sin(540.0*r);
  }
}
`,
);

const rangefinder = studio(
  /* glsl */ `
#define FILL_CARD
void configure() {
  rig = turn(uParamB);
  tableColor = vec3(0.165,0.153,0.134);
}

vec3 lensSpace(vec3 p) { return p - vec3(0.085,0.707,0.0); }
vec3 dialSpace(vec3 p) { return p - vec3(0.988,1.676,0.0); }

float housing(vec3 p, float mid, float h, float inset) {
  float profile = roundedSection(abs(p.xz)-vec2(1.448,0.404)+inset,0.196);
  return roundedSection(vec2(profile,abs(p.y-mid)-h),0.018);
}

vec2 model(vec3 p) {
  vec2 hit = vec2(housing(p,0.649,0.556,0.007),1.0);
  hit = nearer(hit,housing(p,0.048,0.048,0.0),2.0);
  hit = nearer(hit,housing(p,1.405,0.196,0.0),2.0);
  hit = nearer(hit,housing(p,1.205,0.022,0.018),3.0);
  if (hit.x > 1.258-p.y) {
    vec3 dial = dialSpace(p);
    hit = nearer(hit,drum(dial,0.248,0.086,0.013),6.0);
    hit = nearer(hit,drum(dial-vec3(0,0.095,0),0.18,0.023,0.01),2.0);
    hit = nearer(hit,drum(p-vec3(0.539,1.649,0.054),0.104,0.059,0.016),3.0);
    hit = nearer(hit,drum(p-vec3(0.539,1.713,0.054),0.078,0.015,0.01),7.0);
    vec3 shoe = p-vec3(-0.177,1.62,-0.052);
    hit = nearer(hit,sdRoundBox(shoe,vec3(0.213,0.028,0.191),0.012),3.0);
    shoe.x = abs(shoe.x)-0.201;
    hit = nearer(hit,sdRoundBox(shoe,vec3(0.025,0.055,0.19),0.009),2.0);
    vec3 finder = p-vec3(-1.005,1.409,0.399);
    hit = nearer(hit,sdRoundBox(finder,vec3(0.253,0.136,0.034),0.028),3.0);
    hit = nearer(hit,sdRoundBox(finder-vec3(0,0,0.031),vec3(0.206,0.097,0.017),0.014),8.0);
    hit = nearer(hit,drum((p-vec3(-0.534,1.406,0.404)).xzy,0.074,0.012,0.005),7.0);
  }
  if (hit.x > 0.36 - p.z) {
    vec3 q = lensSpace(p).xzy;
    hit = nearer(hit,drum(q-vec3(0,0.47,0),0.651,0.081,0.023),2.0);
    hit = nearer(hit,drum(q-vec3(0,0.787,0),0.568,0.267,0.024),3.0);
    hit = nearer(hit,drum(q-vec3(0,0.747,0),0.613,0.116,0.018),4.0);
    hit = nearer(hit,drum(q-vec3(0,0.904,0),0.584,0.021,0.008),2.0);
    float r = length(q.xz);
    float rim = roundedSection(vec2(abs(r-0.524)-0.035,abs(q.y-1.039)-0.041),0.009);
    hit = nearer(hit,rim,5.0);
    float seat = roundedSection(vec2(abs(r-0.361)-0.021,abs(q.y-1.053)-0.019),0.008);
    hit = nearer(hit,seat,3.0);
    float glass = length(q-vec3(0,0.411,0))-0.735;
    hit = nearer(hit,max(glass,r-0.348),9.0);
  }
  return hit;
}
`,
  /* glsl */ `
// A fill card below the lens axis makes the polished baseline legible on the grip.
void finishAt(vec3 p, inout vec3 n, vec3 rd, float id, float ao, inout Finish m) {
  float amount = crafted ? uParamA : 0.0;
  vec3 q = lensSpace(p);
  float r = length(q.xy);
  float angle = atan(q.y,q.x);

  m.base = vec3(0.031,0.035,0.042);
  m.metal = 0.84;
  m.rough = 0.355;
  if (id == 1.0) {
    float pebble = texture3(p*73.0), graininess = texture3(p*139.0);
    m.base = vec3(0.048,0.042,0.036)*(0.23+1.4*pebble);
    m.metal = 0.0;
    m.rough = 0.68+0.14*pebble;
    n = normalize(n+vec3(pebble-0.5,graininess-0.5,0.0)*0.23*amount);
  } else if (id == 2.0 || id == 6.0 || id == 5.0) {
    float brush = texture3(p*vec3(8,245,215));
    m.base = vec3(0.636,0.655,0.673)*(0.9+0.2*brush);
    m.metal = 0.97;
    m.rough = id == 2.0 ? 0.28 : 0.06;
    m.brush = id == 2.0 ? 0.73*amount : 0.0;
    vec3 dial = dialSpace(p);
    if (id == 6.0 && abs(n.y) < 0.7) {
      float teeth = sin(44.0*atan(dial.z,dial.x));
      n = normalize(n + vec3(n.z,0,-n.x)*0.275*teeth);
      m.base *= 0.72+0.28*teeth;
    }
    if (p.y > 1.77 && length(dial.xz) > 0.092 && abs(dial.z) < 0.012 && dial.x > 0.0)
      m.base = vec3(0.012);
  } else if (id == 4.0) {
    float knurl = sin(112.0*angle);
    n = normalize(n+vec3(n.y,-n.x,0)*0.34*knurl);
    m.base *= 0.88+0.34*knurl;
  } else if (id == 7.0) {
    m.base = vec3(0.73,0.032,0.009);
    m.metal = 0.28;
  } else if (id == 8.0 || id == 9.0) {
    m.rough = 0.06;
    m.metal = 0.42;
    m.base = vec3(0.008,0.058,0.074);
    if (id == 9.0) {
      vec2 uv = q.xy + 0.13*rd.xy;
      float pupil = length(uv);
      float iris = smoothstep(0.131,0.147,pupil);
      float rings = 0.5+0.5*cos(134.0*pupil);
      m.base *= 0.04+iris*(0.39+0.33*rings);
      m.base += vec3(0.04,0.025,0.103)*smoothstep(0.14,0.35,pupil);
    }
  } else if (p.z > 1.05) {
    float ticks = smoothstep(0.87,0.99,cos(angle*60.0))*smoothstep(0.436,0.444,r);
    m.base += vec3(0.45*ticks);
  }
  m.rough = mix(0.14,m.rough,amount);
}
`,
);

const equipmentCase = studio(
  /* glsl */ `
void configure() {
  rig = turn(0.42);
  tableColor = vec3(0.255,0.231,0.199);
  skyPower = 1.04;
}

vec2 model(vec3 p) {
  vec3 q = vec3(abs(p.x),p.y,abs(p.z));
  float hull = sdRoundBox(p-vec3(0,0.562,0),vec3(1.462,0.542,0.803),0.108);
  float seal = sdRoundBox(p-vec3(0,1.119,0),vec3(1.41,0.066,0.753),0.039);
  float lid = sdRoundBox(p-vec3(0,1.307,0),vec3(1.49,0.167,0.832),0.076);
  vec2 hit = nearer(vec2(min(hull,lid),1.0),seal,2.0);
  // Raised skids wrap around the underside and return up the back wall.
  vec3 rail = q - vec3(0.717,0.52,0.0);
  rail.x = abs(rail.x)-0.483;
  hit = nearer(hit,sdRoundBox(rail,vec3(0.092,0.52,0.857),0.048),1.0);
  rail.y -= 0.841;
  hit = nearer(hit,sdRoundBox(rail,vec3(0.098,0.173,0.866),0.048),1.0);
  vec3 side = q-vec3(1.453,0.533,0.42);
  hit = nearer(hit,sdRoundBox(side,vec3(0.057,0.463,0.094),0.038),1.0);
  // Two draw latches with a recessed catch, folded lever and pivot barrel.
  vec3 c = vec3(q.x-0.718,p.y-1.024,p.z-0.833);
  if (hit.x > -c.z-0.055) {
    float plate = sdRoundBox(c,vec3(0.218,0.317,0.055),0.034);
    float recess = sdRoundBox(c-vec3(0,-0.022,0.057),vec3(0.155,0.24,0.034),0.02);
    hit = nearer(hit,max(plate,-recess),3.0);
    float lever = sdRoundBox(c-vec3(0,-0.067,0.075),vec3(0.11,0.187,0.052),0.022);
    hit = nearer(hit,lever,3.0);
    float pivot = drum((c-vec3(0,0.063,0.127)).yxz,0.038,0.142,0.009);
    hit = nearer(hit,pivot,3.0);
    vec3 hook = c-vec3(0,0.172,0.068);
    float loop = sdRoundBox(hook,vec3(0.141,0.094,0.035),0.022);
    float hole = sdRoundBox(hook,vec3(0.094,0.051,0.095),0.015);
    hit = nearer(hit,max(loop,-hole),3.0);
  }
  return hit;
}
`,
  /* glsl */ `
// 4-point tetrahedral discrete Laplacian (mathematically identical to the
// 6-point stencil to 2nd order at s = h / sqrt(2), with 43% fewer SDF evals).
float convexity(vec3 p, float h) {
  float s = h * 0.70710678;
  vec2 e = vec2(s, -s);
  float sum = field(p + e.xyy) + field(p + e.yyx) + field(p + e.yxy) + field(p + e.xxx);
  return max(0.0, sum / h);
}

void finishAt(vec3 p, vec3 n, vec3 rd, float id, float ao, inout Finish m) {
  float enamel = texture3(p*137.0);
  m.base = (id == 3.0 ? vec3(0.071,0.083,0.052) : vec3(0.139,0.163,0.073))*(0.91+0.18*enamel);
  m.rough = 0.52+0.12*enamel;
  m.metal = 0.12;
  if (id == 2.0) {
    m.base = vec3(0.014,0.015,0.012);
    m.metal = 0.0;
  } else if (crafted && uParamA > 0.0) {
    float ridge = convexity(p,0.059);
    float scale = mix(13.0,78.0,uParamB);
    float pits = 0.3*texture3(p*9.0)+0.31*texture3(p*scale)+0.24*texture3(p*scale*2.7)+0.15*enamel;
    float exposure = min(1.0,ridge*1.35)*uParamA;
    float mask = smoothstep(0.36,0.48,exposure+2.3*(pits-0.5));
    mask *= smoothstep(0.06,0.22,ridge)*smoothstep(0.0,0.18,uParamA);
    float steel = texture3(p*vec3(17,251,181));
    m.base = mix(m.base,vec3(0.64,0.66,0.69)*(0.77+0.39*steel),mask);
    m.rough = mix(m.rough,0.24,mask);
    m.metal = mix(m.metal,0.92,mask);
    m.brush = 0.62*mask;
  }
}
`,
);

const vent = studio(
  /* glsl */ `
void configure() {
  rig = turn(0.25);
  tableColor = vec3(0.22,0.235,0.25);
  skyPower = 1.26;
}

vec2 model(vec3 p) {
  vec3 q = p - vec3(0,0.35,0);
  float shell = sdRoundBox(q, vec3(1.42,0.35,0.92), 0.085);
  if (shell > 0.16) return vec2(shell,1.0);
  float depth = 0.46*uParamA;
  float x = p.x - 0.19*clamp(round(p.x/0.19),-5.0,5.0);
  float flute = sdRoundBox(vec3(x,p.y-0.77,p.z), vec3(0.062,depth+0.07,0.756), 0.036);
  vec3 s = vec3(abs(p.x)-1.222,p.y-0.68,abs(p.z)-0.691);
  float pocket = drum(s,0.123,0.16,0.022);
  float cut = -min(flute,pocket);
  float fillet = max(0.024-abs(shell-cut),0.0);
  vec2 hit = vec2(max(shell,cut)+fillet*fillet/0.096,1.0);
  s.y += 0.131;
  float bolt = drum(s,0.096,0.035,0.012);
  float hex = max(abs(s.z),dot(abs(s.xz),vec2(0.8660254,0.5)));
  return nearer(hit,max(bolt,min(0.043-hex,s.y-0.006)),2.0);
}
`,
  /* glsl */ `
void finishAt(vec3 p, vec3 n, vec3 rd, float id, float ao, inout Finish m) {
  float lines = texture3(p*vec3(245,198,6));
  m.base = (id == 1.0 ? vec3(0.59,0.65,0.72) : vec3(0.31,0.32,0.34))*(0.89+0.22*lines);
  m.metal = 0.94;
  m.rough = 0.27 + 0.11*lines;
  m.brush = 0.54;
  m.specAO = 1.0;
  if (crafted) {
    vec3 r = reflect(rd,n);
    float horizon = (p.y > 0.695 && r.y > 0.02) ? 1.0 : visibility(p+n*0.003,r,0.009,0.86,3.0);
    float specAO = clamp(pow(ao,1.8)*(0.22+0.78*horizon),0.0,1.0);
    m.specAO = mix(1.0,specAO,uParamB);
  }
}
`,
);

export const MATERIALS_3D_SCENES: Readonly<
  Record<
    'contact-shadows' | 'bevel-edges' | 'microfacet-roughness' | 'specular-occlusion' | 'edge-wear',
    Studio3DSceneSpec
  >
> = {
  'contact-shadows': {
    id: 'contact-shadows',
    beforeLabel: 'Shadow starts late',
    afterLabel: 'Shadow at the foot',
    camera: { yaw: -0.12, pitch: 0.42, distance: 5.48, target: [0.09, 0.68, 0], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Contact tightness', min: 0.2, max: 1.5, step: 0.01, defaultValue: 0.86 },
      { id: 'b', label: 'Key angle', min: -1.2, max: 1.2, step: 0.01, defaultValue: -0.48 },
    ],
    fragmentBody: ceramic,
  },
  'bevel-edges': {
    id: 'bevel-edges',
    beforeLabel: 'Sharp corners',
    afterLabel: 'Rounded edges',
    camera: { yaw: 0.42, pitch: 0.49, distance: 6.09, target: [0, 0.88, 0], fovDeg: 31 },
    sliders: [
      {
        id: 'a',
        label: 'Bevel radius',
        min: 0.005,
        max: 0.08,
        step: 0.001,
        defaultValue: 0.059,
        decimals: 3,
      },
      { id: 'b', label: 'Light sweep', min: -1.4, max: 1.4, step: 0.01, defaultValue: 0.1 },
    ],
    fragmentBody: blocks,
  },
  'microfacet-roughness': {
    id: 'microfacet-roughness',
    beforeLabel: 'Same shine everywhere',
    afterLabel: 'Each material its own shine',
    camera: { yaw: 0.4, pitch: 0.318, distance: 5.82, target: [0, 0.81, 0.115], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Roughness contrast', min: 0, max: 1, step: 0.01, defaultValue: 1 },
      { id: 'b', label: 'Studio rotation', min: -3.14, max: 3.14, step: 0.01, defaultValue: 0 },
    ],
    fragmentBody: rangefinder,
  },
  'edge-wear': {
    id: 'edge-wear',
    beforeLabel: 'Factory paint',
    afterLabel: 'Exposed steel',
    camera: { yaw: 0.468, pitch: 0.415, distance: 6.24, target: [0, 0.72, 0], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Wear amount', min: 0, max: 1, step: 0.01, defaultValue: 0.62 },
      { id: 'b', label: 'Chipping grain', min: 0.2, max: 1, step: 0.01, defaultValue: 0.47 },
    ],
    fragmentBody: equipmentCase,
  },
  'specular-occlusion': {
    id: 'specular-occlusion',
    beforeLabel: 'Sky shines in the slots',
    afterLabel: 'Dark slots',
    camera: { yaw: 0.42, pitch: 0.76, distance: 5.9, target: [0, 0.31, 0], fovDeg: 31 },
    sliders: [
      { id: 'a', label: 'Cavity depth', min: 0.3, max: 1.2, step: 0.01, defaultValue: 0.89 },
      { id: 'b', label: 'Occlusion strength', min: 0, max: 1, step: 0.01, defaultValue: 1 },
    ],
    fragmentBody: vent,
  },
};
