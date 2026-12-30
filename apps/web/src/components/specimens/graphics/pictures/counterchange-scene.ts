import type { PictureSource } from './picture-gl';

/** Heights on the tower, in metres above the sea; the shadow edge moves between them. */
export const TOWER = { foot: 3.0, top: 19.2 } as const;

/** uA.x: height of the cloud shadow's lower edge, in metres. */
export const COUNTERCHANGE: PictureSource = {
  id: 'counterchange',
  probe: 216,
  glsl: `
const vec3 SUN=normalize(vec3(-.66,.50,.72));
const float FOOT=${TOWER.foot.toFixed(1)}, TOP=${TOWER.top.toFixed(1)};

float rockHeight(vec2 p) {
  float r=length(p*vec2(.78,1.))+3.2*(noise2(p*.16+3.)-.5);
  float h=mix(3.2,-2.2,smoothstep(6.,15.5,r));
  float craggy=smoothstep(3.0,7.5,r);
  vec2 w=p+.8*vec2(noise2(p*.7),noise2(p*.7+4.));
  h+=craggy*(1.7*(.62-abs(2.*noise2(w*.36)-1.))+.55*(.55-abs(2.*noise2(w*.95+7.)-1.))+.22*(noise2(w*3.1)-.5));
  // Ledges: the slope steps down in beds.
  float bed=h*1.5+.5*noise2(p*.3);
  return mix(h,(floor(bed)+smoothstep(.25,.75,fract(bed))-.5*noise2(p*.3))/1.5,.30*craggy);
}
float towerRadius(float y) { return mix(2.05,1.28,pow(sat((y-FOOT)/(TOP-FOOT)),.8)); }
vec2 field(vec3 p) {
  vec2 s=vec2((p.y-rockHeight(p.xz))*.42,1.);
  float r=length(p.xz);
  if(r<4.6) {
    vec2 q=vec2(r,p.y);
    float body=max((r-towerRadius(p.y))*.985,abs(p.y-(FOOT+TOP)*.5+.6)-(TOP-FOOT)*.5-.6);
    // Foot, string course and the corbelled gallery.
    body=min(body,length(max(abs(q-vec2(0,FOOT+.1))-vec2(2.32,.42),0.))-.05);
    body=min(body,length(max(abs(q-vec2(0,TOP-1.55))-vec2(1.42,.07),0.))-.04);
    float cove=max(r-mix(1.28,2.05,smoothstep(TOP-.95,TOP,p.y)),abs(p.y-TOP+.45)-.45);
    body=min(body,cove*.8);
    body=min(body,length(max(abs(q-vec2(0,TOP+.08))-vec2(2.10,.08),0.))-.02);
    // Windows up the stair and a door.
    float a=atan(p.x,p.z);
    for(int i=0;i<3;i++) {
      float y=FOOT+4.4+4.1*float(i);
      vec2 w=vec2((a-.34)*towerRadius(y),p.y-y);
      float hole=max(abs(w.x)-.25,max(abs(w.y)-.52,length(w+vec2(0,.05))-.55));
      body=max(body,-max(hole,.22-(r-towerRadius(y)+.44)));
      s=near(s,max(hole,abs(r-towerRadius(y)+.24)-.02),4.);
    }
    vec2 d=vec2((a-.34)*2.05,p.y-FOOT-1.35);
    float door=max(abs(d.x)-.52,max(d.y-1.05,length(d+vec2(0,.1))-1.32));
    body=max(body,-max(door,1.80-r));
    s=near(s,max(door,abs(r-1.78)-.03),5.);
    s=near(s,body,2.);
    // Rail, lantern and cap.
    float y=p.y-TOP;
    float turn=mod(a+PI/16.,PI/8.)-PI/16.;
    float rail=max(length(vec2(turn*2.02,r-2.02))-.030,abs(y-.62)-.50);
    rail=min(rail,length(vec2(r-2.02,y-1.10))-.035);
    rail=min(rail,length(vec2(r-2.02,y-.62))-.022);
    float bars=max(length(vec2((mod(a+PI/8.,PI/4.)-PI/8.)*1.02,r-1.02))-.035,abs(y-1.2)-1.1);
    rail=min(rail,bars);
    rail=min(rail,length(max(abs(vec2(r,y-.42))-vec2(1.04,.28),0.))-.02);
    s=near(s,rail,5.);
    s=near(s,max(abs(r-.96)-.01,abs(y-1.3)-1.0),6.);
    s=near(s,max(r-.42-.07*sin(y*22.),abs(y-1.35)-.62),7.);
    float cap=max(r-1.30*sqrt(max(0.,1.-sq(sat((y-2.25)/1.05)))),abs(y-2.75)-.52);
    cap=min(cap*.7,length(p-vec3(0,TOP+3.36,0))-.17);
    cap=min(cap,max(r-.025,abs(y-3.9)-.5));
    s=near(s,cap,8.);
  } else s=near(s,r-4.3,1.);
  return s;
}
vec3 normalAt(vec3 p,float t) {
  vec3 n=vec3(0);
  for(int i=ZERO;i<4;i++) { vec3 e=corner(i); n+=e*field(p+e*max(.004,.00035*t)).x; }
  return normalize(n);
}
// 1 in the sun, 0 under the cloud. Everything above the edge is in shade.
float sunlit(vec3 p) {
  float edge=uA.x+.16*p.x+.35*(noise2(p.xz*.6+p.y*.2)-.5);
  return 1.-smoothstep(edge-.55,edge+.55,p.y);
}
float shadowAt(vec3 p,vec3 n) {
  vec3 l=normalize(SUN+.02*vec3(dither(1.)-.5,dither(2.)-.5,0));
  float t=.05, light=1.;
  p+=n*.03;
  for(int i=ZERO;i<36;i++) {
    float h=field(p+l*t).x;
    light=min(light,.5+.5*h/(.012*t+.004));
    if(light<=0. || t>14.) break;
    t+=clamp(h,.05,1.5);
  }
  light=sat(light);
  return light*light*(3.-2.*light);
}
float ao(vec3 p,vec3 n) {
  float o=0., w=1.;
  for(int i=ZERO;i<4;i++) { float r=.08+.30*float(i); o+=w*max(0.,r-field(p+n*r).x)/r; w*=.65; }
  return sat(1.-.42*o);
}
// A lit bank of cloud above, a wooded shore in shade below.
vec3 sky(vec3 d) {
  vec2 q=d.xy/max(.2,-d.z);
  float billow=fbm2(q*vec2(3.2,5.4)+vec2(2.,.4))+.35*fbm2(q*vec2(9.,13.));
  vec3 c=mix(vec3(1.20,1.16,1.08),vec3(.80,.84,.90),smoothstep(.42,.90,billow));
  float gap=smoothstep(.62,.80,fbm2(q*vec2(1.6,3.8)+vec2(7.3,2.2)))*smoothstep(.10,.32,q.y);
  c=mix(c,vec3(.52,.66,.80),gap*.75);
  return c*1.42;
}
vec3 behind(vec3 d) {
  vec3 c=sky(vec3(d.x,abs(d.y),d.z));
  vec2 q=d.xy/max(.2,-d.z);
  // Five rows of spruce, each nearer row lower and darker, with mist between them.
  for(int i=0;i<5;i++) {
    float f=float(i), size=1.+f*.22;
    float crest=.128-f*.023+.046*(noise2(vec2(q.x*(2.4+f*.5)+4.+f*7.,1.))-.5)-.030*q.x;
    float at1=q.x*82./size+f*.37+.6*noise2(vec2(q.x*31.,f)), k=floor(at1);
    float height=.021*size*(.45+.55*hash1(k+f*17.));
    float side=abs(fract(at1)-.5)*2.;
    float jag=.10*fract((q.y-crest)*330./size);
    if(q.y<crest+height*(1.-side*1.25-jag)-.006) {
      float down=sat((crest+height-q.y)/.040);
      c=mix(vec3(.060,.086,.080),vec3(.036,.056,.050),f/4.)*(.85+.4*hash1(k*3.1+f)-.35*side*(1.-down));
      c+=mix(vec3(.052,.062,.070),vec3(.020,.026,.030),f/4.)*(.55+.9*down*down);
    }
  }
  return c;
}
vec4 scene(vec2 uv) {
  float aspect=uRes.x/uRes.y;
  // The tower keeps to the left so that the plot has room on the right.
  float half1=.292;
  vec3 ro=vec3(0,5.6,42.);
  vec3 rd=normalize(vec3(half1*(uv.x+aspect*.16),half1*uv.y+.150,-1.));
  float water=rd.y<0. ? -ro.y/rd.y : 1e4;
  // The eye's ray, and where it ends on open water, the ray that leaves the water.
  vec3 from=ro, d=rd, up=vec3(0,1,0);
  float t=22., far=min(water,66.), hit=0.;
  int steps=150;
  bool wet=false;
  for(int leg=ZERO;leg<2;leg++) {
    for(int i=ZERO;i<steps;i++) {
      vec2 s=field(from+d*t);
      if(s.x<(wet ? .03 : .0006*t)) { hit=s.y; break; }
      t+=s.x;
      if(t>far) break;
    }
    if(hit>0. || wet || water>=1e3) break;
    wet=true;
    from=ro+rd*water;
    float calm=1./(1.+water*.012);
    vec2 w=from.xz*vec2(.55,1.7);
    vec2 b=vec2(noise2(w)-.5,noise2(w+8.)-.5)+.6*vec2(noise2(w*3.1)-.5,noise2(w*3.1+5.)-.5);
    up=normalize(vec3(b.x*.16*calm,1.,b.y*.26*calm));
    d=reflect(rd,up);
    d.y=abs(d.y);
    t=.2; far=34.; steps=44;
  }
  vec3 c, p=from+d*t, n=vec3(0,1,0);
  float mask=0.;
  if(hit>0.) n=normalAt(p,wet ? 40. : t);
  if(hit==0.) c=behind(d);
  // The tower and the rock in the water.
  else if(wet) c=vec3(hit==1. ? .10 : .74)*(vec3(1.,.90,.76)*3.2*sat(dot(n,SUN))*sunlit(p)+vec3(.27,.31,.37));
  else {
    vec3 base;
    float id=hit, rough=.7;
    if(id==1.) {
      float strata=noise2(vec2(p.x*.5+p.z*.3,p.y*3.4))*.6+noise2(p.xz*3.)*.4;
      base=mix(vec3(.060,.056,.052),vec3(.21,.185,.155),strata);
      float turf=smoothstep(.66,.84,n.y+.24*(noise2(p.xz*1.4)-.5))*smoothstep(1.7,2.6,p.y);
      float crack=1.1-smoothstep(.0,.10,abs(noise2(vec2(p.x*1.1+p.z*.5,p.y*2.2))-.5))*.6-smoothstep(.0,.08,abs(noise3(p*2.1)-.5))*.5;
      base*=(.72+.55*fbm2(p.xy*4.+p.z))*(1.-.62*crack);
      n=normalize(n+.55*(vec3(noise3(p*4.2),noise3(p*4.2+9.),noise3(p*4.2+17.))-.5)+.3*(vec3(noise3(p*11.),noise3(p*11.+9.),noise3(p*11.+17.))-.5));
      base=mix(base,mix(vec3(.050,.058,.026),vec3(.125,.122,.058),noise2(p.xz*vec2(7,7))),turf);
      base*=mix(.35,1.,smoothstep(.1,.8,p.y));
    } else if(id==2.) {
      float a=atan(p.x,p.z);
      vec2 course=vec2(a*5.2+.5*mod(floor(p.y/.46),2.),p.y/.46);
      vec2 e=abs(fract(course)-.5);
      base=vec3(.80,.785,.755)*(.965+.05*hash2(floor(course)))*(1.-.09*smoothstep(.44,.49,max(e.x*.97,e.y)));
      base*=1.-.10*smoothstep(.5,.85,noise2(vec2(a*7.,p.y*.35)));
      mask=1.;
    } else if(id==4. || id==7.) { base=vec3(.05,.06,.07); rough=.2; }
    else if(id==5.) base=vec3(.055,.06,.065);
    else if(id==6.) base=vec3(.25,.29,.30);
    else { base=vec3(.055,.06,.065); rough=.35; }
    float o=ao(p,n), sun=sat(dot(n,SUN))*sunlit(p);
    if(sun>.001) sun*=shadowAt(p,n);
    vec3 ambient=mix(vec3(.115,.115,.10),vec3(.255,.295,.35),.5+.5*n.y);
    c=base*(vec3(1.,.90,.76)*3.3*sun+ambient*o);
    c+=vec3(1.,.9,.76)*2.5*.05*ggx(n,-rd,SUN,rough)*step(.001,sun);
    if(id==6.) c=mix(sky(rd)*.75,c,.35);
  }
  if(wet) {
    c=mix(vec3(.018,.040,.046),c,schlick(.03,dot(up,-rd))*.88);
    float shoal=-rockHeight(from.xz)+.30*(noise2(from.xz*1.7)-.5);
    c=mix(vec3(.62,.66,.68),c,smoothstep(.02,.30,shoal));
  }
  return vec4(c,mask);
}
vec4 shot(vec2 uv) {
  vec4 s=scene(uv);
  vec3 c=film(s.rgb);
  return uProbe>.5 ? vec4(s.a,pow(luma(c),1./2.2),0,1) : vec4(c,1);
}
`,
};
