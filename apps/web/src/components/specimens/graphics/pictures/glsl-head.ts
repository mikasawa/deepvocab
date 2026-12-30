/**
 * A sculpted head with tied-back hair, in head units: chin at y = -1, crown at
 * y = 1, the face looks along +z and x is mirrored. Cut off below the collarbones.
 */
export const GLSL_HEAD = `
float headField(vec3 q) {
  // A slightly rounded mirror keeps the centre line free of creases.
  vec3 p=vec3(sqrt(q.x*q.x+.0009),q.yz);
  // Skull, face wedge, jaw and chin.
  float d=ball(p-vec3(0,.26,-.13),vec3(.655,.735,.80));
  d=smin(d,ball(p-vec3(0,-.30,.17),vec3(.475,.62,.50)),.22);
  d=smin(d,cone(p,vec3(.43,-.44,-.02),vec3(.13,-.865,.46),.115,.105),.24);
  d=smin(d,ball(p-vec3(0,-.865,.515),vec3(.165,.12,.14)),.14);
  // Cheekbones, muzzle and brow.
  d=smin(d,ball(p-vec3(.285,-.165,.425),vec3(.19,.12,.18)),.20);
  d=smin(d,ball(p-vec3(0,-.56,.54),vec3(.225,.19,.185)),.15);
  d=smin(d,cone(p,vec3(.03,.19,.615),vec3(.36,.205,.50),.066,.06),.13);
  // The rim of the socket runs from the brow down to the cheekbone.
  d=smin(d,cone(p,vec3(.385,.19,.385),vec3(.395,-.06,.33),.060,.060),.17);
  d=smin(d,ball(p-vec3(.33,-.36,.16),vec3(.165,.26,.24)),.18);
  // Eye sockets, then eyeballs under an upper and a lower lid.
  d=smax(d,-ball(p-vec3(.235,.045,.735),vec3(.165,.085,.135)),.13);
  vec3 e=p-vec3(.232,.022,.505);
  float slit=length((e.xy-vec2(.004,-.004+.10*e.x))/vec2(.125,.047))-1.;
  float lids=smax(length(e)-.157,-slit*.05,.012);
  lids=smin(lids,rod(e,vec3(-.10,.054,.112),vec3(.11,.047,.090),.018),.035);
  d=smin(d,smin(lids,length(e)-.1455,.006),.045);
  // Nose: bridge, tip, wings, nostrils.
  float nose=cone(p,vec3(0,.12,.635),vec3(0,-.27,.840),.056,.070);
  nose=smin(nose,ball(p-vec3(0,-.305,.855),vec3(.075,.066,.075)),.06);
  nose=smin(nose,ball(p-vec3(.078,-.332,.765),vec3(.05,.05,.075)),.045);
  nose=smax(nose,-ball(p-vec3(.040,-.388,.805),vec3(.026,.03,.045)),.025);
  d=smin(d,nose,.075);
  // Lips with a parting line; the corners tuck in.
  float curl=.035*p.x*p.x*9.;
  float lips=ball(p-vec3(.055,-.516-curl*.5,.700),vec3(.135,.040,.062));
  lips=smin(lips,ball(p-vec3(0,-.612+curl*.45,.676),vec3(.150,.052,.074)),.016);
  d=smin(d,lips,.06);
  d=smax(d,-rod(p,vec3(0,-.560,.800),vec3(.17,-.572,.672),.009),.03);
  d=smax(d,-ball(p-vec3(0,-.43,.775),vec3(.016,.045,.02)),.05);
  // Ear.
  vec3 a=p-vec3(.60,-.075,-.10);
  a.xz=rot(-.42)*a.xz;
  a.yz=rot(.18)*a.yz;
  float ear=ball(a,vec3(.055,.20,.125));
  ear=smax(ear,-ball(a-vec3(.052,.03,.015),vec3(.05,.125,.075)),.03);
  ear=smin(ear,ball(a-vec3(.022,-.015,-.018),vec3(.022,.075,.035)),.03);
  d=smin(d,ear,.05);
  // Neck: column, the two straps from ear to collar, shoulders and clavicles.
  float neck=cone(p,vec3(0,-.55,-.20),vec3(0,-1.60,-.26),.345,.40);
  neck=smin(neck,cone(p,vec3(.43,-.52,-.16),vec3(.085,-1.50,.16),.062,.045),.17);
  float chest=ball(p-vec3(0,-2.18,-.20),vec3(1.30,.70,.60));
  chest=smin(chest,cone(p,vec3(.18,-1.22,-.40),vec3(1.05,-1.80,-.26),.17,.24),.28);
  chest=smin(chest,cone(p,vec3(.11,-1.555,.21),vec3(.84,-1.66,-.06),.045,.02),.14);
  neck=smin(neck,chest,.18);
  d=smin(d,neck,.12);
  return d;
}
/** Hair combed back into a low knot. Returns distance; strands run front to back. */
float hairField(vec3 q) {
  vec3 p=vec3(abs(q.x),q.yz);
  float cap=ball(p-vec3(0,.285,-.165),vec3(.70,.775,.825));
  // The hairline rises over the forehead and drops behind the ear.
  float line=dot(p-vec3(0,.60,.44),normalize(vec3(.30,-.62,.78)));
  line=smax(line,dot(p-vec3(.60,.02,-.02),normalize(vec3(0,-.55,.83))),.18);
  float turn=atan(p.x,p.y-.02);
  cap+=.013*sin(turn*34.+3.*sin(p.z*3.2))*(1.-smoothstep(-.22,-.02,line));
  cap=smax(cap,line,.10);
  vec3 k=q-vec3(0,-.06,-1.02);
  float swirl=atan(k.y,k.x)+2.2*length(k.xy);
  float knot=ball(k,vec3(.335,.31,.255))+.016*sin(swirl*9.);
  return smin(cap,knot,.09);
}
float headBound(vec3 p) { return min(length(p-vec3(0,.1,-.15))-1.25,block(p-vec3(0,-1.7,-.2),vec3(1.5,1.0,.9),.1)); }
`;
