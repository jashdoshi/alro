/* The sky, drawn live. No footage. In order, every frame:
   1. the sea of cloud, marched small, split into three depths
   2. the sky, the far cloud, the two leaves of the mark, the middle cloud
   3. things: letters, the project screens, the full stop (ordinary geometry, sorted by depth)
   4. the near cloud over them, the grey crowd, the lens, the grain */

export const VERT = /* glsl */ `#version 300 es
in vec2 a; out vec2 uv;
void main(){ uv = a*.5+.5; gl_Position = vec4(a,0.,1.); }`;

const COMMON = /* glsl */ `
uniform sampler2D uNoise, uSdf;
uniform float uT, uFov, uAspect, uTravel;
uniform vec3 uCam, uSun, uSunCol, uLit, uShade, uHor, uZen;
uniform mat3 uBasis;
uniform vec3 uLeafC[2]; uniform mat3 uLeafR[2]; uniform float uLeafS; // the two leaves: where, which way, how big

float noise(vec3 x){
  vec3 p=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  vec2 q=(p.xy+vec2(37.,239.)*p.z)+f.xy;
  vec2 rg=textureLod(uNoise,(q+.5)/256.,0.).yx;
  return mix(rg.x,rg.y,f.z);
}
float n2(vec2 x){ vec2 p=floor(x), f=fract(x); f=f*f*(3.-2.*f); return textureLod(uNoise,(p+f+.5)/256.,0.).x; }
float fbm2(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*n2(p); p=p*2.03+11.7; a*=.5; } return v; }
// each leaf's distance in its own channel. The domain is x +-1.5, y +-1.2 in the mark's own units
vec2 sdLeaves(vec2 p){ return textureLod(uSdf, clamp(p,vec2(-1.49,-1.19),vec2(1.49,1.19))/vec2(3.,2.4)+.5, 0.).rg; }
vec3 rayOf(vec2 uv){ vec2 q=(uv*2.-1.)*vec2(uAspect,1.); return normalize(uBasis*vec3(q,-uFov)); }
`;

export const CLOUDS = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 uv;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
${COMMON}
uniform sampler2D uWake, uCast, uP0, uP1, uP2;
uniform sampler2DArray uShots;
uniform float uBlend, uSeed, uRoad, uSwell, uSplit, uSplit2, uCastOn, uTop, uGlow, uGlowZ, uLayer;
uniform vec4 uGlowRect;
uniform vec4 uShock[3];          // x, z, radius, strength
uniform vec4 uLamp[4]; uniform vec3 uLampC[4]; // small lights over the sea: place and strength, colour
uniform vec3 uBolt;               // lightning inside the cloud: x, z, how bright
uniform float uUnder, uBot;       // 1 when we are below it all: the slab gets an underside
uniform int uSteps, uShocks, uLamps; uniform float uBeat; // the first lamp is the full stop; when it beats its light carries further

float rw2(float z){ float w=.62+.115*max(z-uSplit,0.); return w*w; }
float dens(vec3 p, bool fine){
  vec3 q=vec3(p.x,p.y,p.z-uTravel)*vec3(.78,.98,.78)+vec3(uT*.07,-uT*.06,uT*.02);
  float f=.5*noise(q); q=q*2.02;
  f+=.25*noise(q); q=q*2.03;
  if(fine){ f+=.125*noise(q); q=q*2.01; f+=.0625*noise(q); q=q*2.02; f+=.03*noise(q); } else f+=.105;
  float big=noise(vec3(p.x*.12,(p.z-uTravel)*.12,2.5+uT*.05));
  float h=-p.y*1.25-1.02+2.35*f+(big-.5)*uSwell;
  if(uUnder>.5){ // it hangs: heavy bellies, lit by the city
    return clamp(min(h,(p.y-uBot-1.05)*1.15+(f-.5)*3.4+(big-.5)*2.4),0.,1.);
  }
  // whatever has passed: a trough with a lip thrown up either side of it
  vec2 w=vec2(p.x/36.+.5,(p.z+16.)/32.);
  if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){ float k=textureLod(uWake,w,0.).r; h+=(-1.75*k+.42*smoothstep(.01,.20,k)*(1.-smoothstep(.20,.62,k)))*(.45+1.1*f); }
  // a press: a ring that runs out across the sea
  for(int i=0;i<uShocks;i++){ float r=length(p.xz-uShock[i].xy)-uShock[i].z; h+=uShock[i].w*(1.0*exp(-r*r*1.1)-1.15*exp(-(r+1.6)*(r+1.6)*.8))*(.55+.9*f); }
  h-=uRoad*2.6*exp(-p.x*p.x/rw2(p.z))*smoothstep(uSplit-3.,uSplit+.5,p.z);
  return clamp(h,0.,1.);
}
float shadow(vec3 p){
  float s=1.;
  if(abs(uSun.z)>.02){
    float k=(uLeafC[0].z-p.z)/uSun.z;
    if(k>0.&&uLeafC[0].y>-6.){
      vec2 at=p.xy+uSun.xy*k; float soft=.03+.012*k;
      float d=min(sdLeaves((at-uLeafC[0].xy)/uLeafS).r,sdLeaves((at-uLeafC[1].xy)/uLeafS).g);
      s*=mix(.34,1.,smoothstep(-soft,soft,d));
    }
    if(uCastOn>.01){
      k=(uSplit-p.z)/uSun.z;
      if(k>0.){ vec2 q=vec2((p.x+uSun.x*k+10.)/20.,(p.y+uSun.y*k+3.)/11.); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) s*=1.-.5*uCastOn*(1.-uRoad)*textureLod(uCast,q,2.5).r; }
    }
  }
  return s;
}
void main(){
  vec3 ro=uCam, rd=rayOf(uv);
  vec4 L0=vec4(0.),L1=vec4(0.),L2=vec4(0.);
  float TOP=uTop, BOT=uBot;
  float t0=0.,t1=-1.;
  if(ro.y<BOT){ if(rd.y>.0005){ t0=(BOT-ro.y)/rd.y; t1=(TOP-ro.y)/rd.y; } }
  else if(ro.y>TOP){ if(rd.y<-.0005){ t0=(TOP-ro.y)/rd.y; t1=(BOT-ro.y)/rd.y; } }
  else { t1=rd.y<0.?(BOT-ro.y)/rd.y:(TOP-ro.y)/max(rd.y,.0005); }
  t1=min(t1,95.);
  if(t1>t0){
    float tP=rd.z<-.001?(uSplit-ro.z)/rd.z:1e5, tM=rd.z<-.001?(uSplit2-ro.z)/rd.z:1e5;
    float jit=fract(sin(dot(gl_FragCoord.xy+uSeed*17.3,vec2(12.9898,78.233)))*43758.5453);
    float t=t0, T=1.;
    float dt=max(.11,.045*t);
    t+=dt*jit;
    float fwd=pow(clamp(dot(rd,uSun),0.,1.),7.);
    for(int i=0;i<uSteps;i++){
      if(t>t1||T<.012) break;
      vec3 p=ro+rd*t;
      float d=dens(p,t<34.);
      dt=max(.11,.045*t);
      if(d>.012){
        float dif=clamp((d-dens(p+uSun*.30,false))/.42,0.,1.);
        float sh=shadow(p);
        vec3 c=mix(uShade,uLit,clamp(p.y*.50+.36,0.,1.)*.85);
        c+=uSunCol*dif*sh*1.05;
        c+=uSunCol*fwd*(1.-d)*.7*sh;
        c*=mix(1.16,.66,d*d);
        if(uUnder>.5) c=c*.8+vec3(.74,.40,.20)*(.16+.44*(1.-d))*smoothstep(uBot+2.2,uBot+.2,p.y);
        if(uBolt.z>.002){ vec2 b=p.xz-uBolt.xy; c+=vec3(.62,.70,1.)*uBolt.z*exp(-dot(b,b)*.012)*(.35+.9*(1.-d)); }
        if(uGlow>.001){
          vec2 e=max(abs(p.xy-uGlowRect.xy)-uGlowRect.zw*.9,0.);
          float dist=length(vec3(e,p.z-uGlowZ));
          vec2 q=clamp((p.xy-uGlowRect.xy)/uGlowRect.zw,-.85,.85);
          c+=textureLod(uShots,vec3(q*vec2(.5,-.5)+.5,uLayer),6.).rgb*uGlow*exp(-dist*.62)*1.5;
        }
        for(int j=0;j<uLamps;j++) c+=uLampC[j]*uLamp[j].w*exp(-length(p-uLamp[j].xyz)*(j==0?1.05-.62*min(uBeat,1.):1.05));
        c=mix(c,uHor,1.-exp(-.00026*t*t));
        c+=uSunCol*uRoad*.62*exp(-p.x*p.x/(rw2(p.z)*1.7))*smoothstep(uSplit-2.,uSplit+1.,p.z)*smoothstep(1.2,-.9,p.y);
        float a=1.-exp(-d*dt*2.6);
        vec4 s=vec4(c,1.)*a;
        if(t<tP) L0+=(1.-L0.a)*s; else if(t<tM) L1+=(1.-L1.a)*s; else L2+=(1.-L2.a)*s;
        T*=1.-a;
      }
      t+=dt;
    }
  }
  o0=mix(texture(uP0,uv),L0,uBlend); o1=mix(texture(uP1,uv),L1,uBlend); o2=mix(texture(uP2,uv),L2,uBlend);
}`;

export const BACK = /* glsl */ `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
${COMMON}
uniform sampler2D uV1,uV2;
uniform float uStars,uDisc,uTime,uPx,uCity; uniform vec3 uBolt;
uniform vec2 uSq;                  // the sun as the full stop: how big, how much of it glows
uniform vec4 uWall, uLit2;         // the row of towers over the bay. wall: how wide the name is, how far, where it starts, how high. lit2: how much of the name is on, how dark the city is, our own window, one window's size
uniform sampler2D uName;

float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }

vec3 sky(vec3 rd){
  float y=max(rd.y,0.);
  float a=1.-exp(-y*3.1);
  vec3 c=mix(uHor,uZen,a); c=mix(c,c*1.16+vec3(.035,.02,.03),4.*a*(1.-a));
  float s=max(dot(rd,uSun),0.);
  c+=uSunCol*(pow(s,5.)*.13+pow(s,48.)*.30+pow(s,700.)*.8);
  c=mix(c,vec3(1.,.97,.92)*max(max(max(uSunCol.r,uSunCol.g),.35)*1.25,max(c.r,max(c.g,c.b))*1.04),smoothstep(.99935,.99965,s)*uDisc);
  if(uSq.x>.001){ vec3 r0=normalize(cross(vec3(0,1,0),uSun)), u0=cross(uSun,r0); vec2 q=vec2(dot(rd,r0),dot(rd,u0))/max(s,.01); float d=max(abs(q.x),abs(q.y))-uSq.x;
    c+=uSq.y*vec3(1.,.42,.20)*(.26*exp(-max(d,0.)*16.)+.10*exp(-max(d,0.)*4.)); c=mix(c,vec3(1.,.25,.13)*1.12,smoothstep(.0016,-.0016,d)); }
  if(rd.y>.015){
    vec2 q=rd.xz/(rd.y+.06); q.y-=uTravel*.05;
    float f=fbm2(q*vec2(.42,.9)+vec2(uT*.03,0.)+fbm2(q*.7)*.8);
    c=mix(c,mix(uLit,uSunCol,.25),smoothstep(.46,.86,f)*.34*smoothstep(.015,.22,rd.y)*(1.-uStars*.8));
    if(uStars>.01){
      vec2 g=rd.xy/(abs(rd.z)+.3)*70.; vec2 id=floor(g), f2=fract(g)-.5;
      float r=h21(id); vec2 off=vec2(h21(id+3.1),h21(id+7.7))-.5;
      float st=step(.90,r)*smoothstep(.10,.0,length(f2-off*.7))*(.35+.65*h21(id+1.3));
      c+=st*uStars*smoothstep(.0,.25,rd.y)*(.7+.3*sin(uTime*2.2+r*90.));
    }
  }
  return c;
}
// Mumbai at night from under the cloud: a black bay, the string of lamps round it, and the city going on for ever
float lamps(vec2 g, float cell, float dens, float px, float seed){
  vec2 id=floor(g/cell), f=fract(g/cell)-.5; float h=h21(id+seed); if(h>dens) return 0.;
  vec2 o=(vec2(h21(id+seed+3.1),h21(id+seed+7.7))-.5)*.62; float r=max(.055,px/cell*.75), d=length(f-o);
  float tw=.75+.25*sin(uTime*(1.+3.*h21(id+1.7))+h*90.);
  return tw*(.35+.65*h21(id+5.3))*exp(-d*d/(r*r))*min(1.,.0062/(r*r)+.06);
}
// how far inland: below zero is water. A round bay, open to the sea on the left
const vec2 BAY=vec2(-15.,-74.); const float BAYR=47.;
float shore(vec2 g){ return min(length(g-BAY)-BAYR, g.x+44.+5.*sin(g.y*.06)); }
const vec3 AIR=vec3(.185,.118,.092); // the glow a city hangs in, on a wet night
vec3 city(vec3 ro, vec3 rd){
  float y=min(rd.y,-.0006), t=(ro.y+27.)/-y; vec2 g=ro.xz+rd.xz*t; float px=t*uPx/max(sqrt(-y),.02);
  vec2 c=g-BAY; float rr=length(c), an=atan(c.y,c.x), sh=shore(g), land=smoothstep(-.5,.5,sh), open=smoothstep(-2.,3.,g.x+44.);
  float blocks=.25+1.35*smoothstep(.30,.72,fbm2(g*.040+3.)), far=smoothstep(.9,3.2,px);
  vec3 warm=vec3(1.,.60,.25), cool=vec3(.78,.88,1.), col=vec3(.010,.013,.022);
  vec2 q=mat2(.92,.39,-.39,.92)*(g+9.*vec2(fbm2(g*.022+7.),fbm2(g*.022+19.))); float w1=max(.20,px);
  float grid=exp(-pow(abs(fract(q.x/7.)-.5)*7./w1,2.))+exp(-pow(abs(fract(q.y/10.5)-.5)*10.5/w1,2.));
  float bead=.45+.55*sin((q.x+q.y)*3.1);
  vec3 near=warm*lamps(g,1.05,.82,px,1.)*3.4+cool*lamps(g,2.3,.34,px,9.)*3.4+warm*lamps(g,.60,.72,px,17.)*2.3+warm*min(grid,1.)*(.10+.26*bead);
  col+=land*(blocks*mix(near,warm*.46+cool*.07,far)+warm*.045*blocks);
  // the promenade: its lamps, the light they pour on the road, and the cars
  float d=rr-BAYR, w=max(.34,px*1.0), arc=an*BAYR, lamp=mix(exp(-pow((fract(arc/3.4)-.5)*3.4/w,2.)),.34,smoothstep(.55,2.2,px));
  col+=open*(vec3(1.,.82,.52)*(lamp*exp(-pow((d-1.)/w,2.))*3.0*min(1.,.55/w)+.30*exp(-pow((d-2.)/2.2,2.))));
  float cars=exp(-pow((d-2.3)/max(.16,px*.7),2.))*step(.55,h21(vec2(floor(arc/1.1-uTime*1.6),3.)))*.9*min(1.,.4/max(px,.01)), back=exp(-pow((d-3.2)/max(.16,px*.7),2.))*step(.55,h21(vec2(floor(arc/1.1+uTime*1.4),7.)))*.9*min(1.,.4/max(px,.01));
  col+=open*(vec3(1.,.95,.85)*cars+vec3(1.,.13,.06)*back);
  // what the water gives back: each lamp drawn out towards us
  float in_=max(-sh,0.), rip=.45+1.1*fbm2(vec2(g.x*1.7,g.y*.35)+uTime*.22);
  col+=(1.-land)*(vec3(1.,.70,.36)*rip*(.34*exp(-max(-d,0.)*.16)+.07*exp(-max(-d,0.)*.035))*smoothstep(-16.,14.,g.x+44.)+vec3(.020,.022,.032));
  col=mix(col,AIR,1.-exp(-t*.0048));
  // towers against the glow, three rows deep, their windows still on
  float hl=length(rd.xz), az=atan(rd.x,-rd.z), wall=step(.5,uWall.y);
  vec3 air=mix(AIR,vec3(.060,.045,.045),smoothstep(0.,.35,rd.y));
  col=mix(col*mix(1.,.16,uLit2.y),air*mix(1.,.42,uLit2.y),wall*step(-.0006,rd.y)); if(wall<.5) col=mix(col,air,step(-.0006,rd.y));
  if(wall<.5) for(int i=2;i>=0;i--){ float fi=float(i), D=104.+fi*46., wd=(3.4+fi*.9)/D, id=floor(az/wd), fx=fract(az/wd), h=h21(vec2(id,fi*17.+2.)); vec2 foot=ro.xz+rd.xz/hl*D; if(shore(foot)<4.||t<D/hl*.98) { if(shore(foot)<4.) continue; }
    float top=3.+13.*h*h+(h>.93?9.:0.), yy=ro.y+27.+rd.y/hl*D, e=uPx*D*.6, m=smoothstep(e,-e,yy-top)*smoothstep(0.,.03,fx-.06)*smoothstep(0.,.03,.94-fx)*step(0.,yy)*step(.28,h);
    vec2 wv=vec2(fx*10.,yy/.78), wi=floor(wv), wf=abs(fract(wv)-.5); float on=step(.60,h21(wi+vec2(id*13.,fi*5.)));
    float lit=on*smoothstep(.40,.22,wf.x)*smoothstep(.40,.20,wf.y); vec3 body=mix(vec3(.030,.024,.026),AIR,.34+fi*.20);
    vec3 b2=body+mix(warm,cool,step(.8,h21(wi+id)))*lit*(.62-fi*.16); if(h>.93) b2+=vec3(1.,.10,.05)*smoothstep(1.0,0.,abs(yy-top+.4))*smoothstep(.10,0.,abs(fx-.5))*(.5+.5*sin(uTime*2.+id));
    col=mix(col,b2,m); }
  if(wall>.5){
    float D=uWall.y, x=az*D, cw=uLit2.w, nh=uWall.w, base=uWall.z, yy=ro.y+27.+rd.y/hl*D, bw=8.; float bx=(x+400.)/(bw*cw), id=floor(bx), edge=fract(bx), h=h21(vec2(id,5.)), h2=h21(vec2(id,8.));
    float top=mix(base+nh*1.12+h*7.+(h2>.86?5.:0.),3.+h*13.,smoothstep(uWall.x*.5+10.,uWall.x*.5+22.,abs(x))), e2=uPx*D*.5;
    float body=smoothstep(e2,-e2,yy-top)*step(0.,yy)*smoothstep(0.,.02,edge-.03)*smoothstep(0.,.02,.97-edge);
    vec2 wv=vec2((x+400.)/cw,yy/cw), wi=floor(wv), wf=abs(fract(wv)-.5), nm=vec2(((wi.x+.5)*cw-400.)/uWall.x+.5,((wi.y+.5)*cw-base)/nh); float rnd=h21(wi+3.);
    float in_n=step(0.,nm.x)*step(nm.x,1.)*step(0.,nm.y)*step(nm.y,1.), on=in_n*smoothstep(.42,.55,textureLod(uName,vec2(nm.x,1.-nm.y),0.).r)*smoothstep(rnd*.86,rnd*.86+.10,uLit2.x);
    float win=smoothstep(.41,.33,wf.x)*smoothstep(.41,.30,wf.y);
    vec3 tower=mix(vec3(.014,.016,.026),AIR*.55,.12+.22*h2+.10*smoothstep(10.,0.,yy))*mix(1.,.62,uLit2.y);
    vec3 cc=tower+win*(on*vec3(1.,.76,.44)*(1.25+.35*rnd)+(1.-on)*step(.962,rnd)*vec3(1.,.6,.3)*.34*(1.-uLit2.y)*(1.-in_n*uLit2.x));
    vec2 me=vec2(floor((400.+uWall.x*.5+cw*2.2)/cw),floor((base+nh*.078)/cw+.5)); float ours=step(me.x,wi.x)*step(wi.x,me.x+2.)*step(me.y,wi.y)*step(wi.y,me.y+2.);
    cc=mix(cc,tower+vec3(1.,.24,.12)*1.35*uLit2.z*mix(win,1.,.80),ours*step(.01,uLit2.z));
    col=mix(col,cc,body);
    float mx=(me.x+1.5)*cw-400., my=(me.y+1.5)*cw, dd=length(vec2(x-mx,yy-my)); col+=vec3(1.,.20,.08)*uLit2.z*(.34*exp(-dd*.42)+.05*exp(-dd*.10));
    if(uLit2.x>.01){ float halo=0.; vec2 q=vec2(x/uWall.x+.5,(yy-base)/nh); for(int j=0;j<9;j++){ float a=float(j)*2.4; vec2 o2=q+vec2(cos(a)*nh/uWall.x,sin(a))*(.04+.022*float(j)); halo+=textureLod(uName,vec2(o2.x,1.-o2.y),0.).r*step(0.,o2.x)*step(o2.x,1.)*step(0.,o2.y)*step(o2.y,1.); } col+=vec3(1.,.52,.20)*halo/9.*.24*uLit2.x; }
    if(yy<0.&&shore(g)<0.){ // the bay gives it all back
      float dn=-yy, wv2=fbm2(vec2(x*.9,dn*2.6)+uTime*.2)-.5, rough=.55+.9*fbm2(vec2(x*.5,dn*7.)-uTime*.3); vec2 q=vec2((x+wv2*3.4)/uWall.x+.5,(dn*1.25-base+wv2*2.)/nh); float r=0.;
      for(int j=0;j<7;j++) r+=textureLod(uName,vec2(q.x,1.-(q.y+float(j-3)*.05)),0.).r; r*=step(0.,q.x)*step(q.x,1.)*step(-.1,q.y)*step(q.y,1.1)/7.;
      col+=vec3(1.,.60,.27)*r*.66*rough*uLit2.x; float dx=x-mx+wv2*2.2; col+=vec3(1.,.18,.07)*exp(-dx*dx*.9)*rough*.62*exp(-dn*.045)*uLit2.z;
    }
  }
  return col+vec3(.35,.42,.62)*uBolt.z*.16;
}
float one(vec2 p,int i){ vec2 d=sdLeaves(p); return i==0?d.r:d.g; }

/** One leaf of the mark: a sail with a little thickness, turned any way the wind likes. */
vec4 leaf(vec3 ro, vec3 rw, int i){
  vec2 piv=i==0?vec2(-.40,-.02):vec2(.655,-.225);
  vec3 q=(ro-uLeafC[i])/uLeafS; // its own centre is its hinge
  q=q*uLeafR[i]+vec3(piv,0.); vec3 rd=rw*uLeafR[i];
  const float H=.13;
  float sg=rd.z<0.?1.:-1.;
  if(abs(rd.z)<.02) return vec4(0.);
  float t0=(H*sg-q.z)/rd.z, t1=(-H*sg-q.z)/rd.z;
  if(t1<0.) return vec4(0.);
  vec2 p=q.xy+rd.xy*t0, pe=q.xy+rd.xy*t1;
  if(min(p.x,pe.x)>1.45||max(p.x,pe.x)<-1.45||min(p.y,pe.y)>1.15||max(p.y,pe.y)<-1.15) return vec4(0.);
  float px=t0*uPx/abs(rd.z);
  float d=one(p,i); vec2 e=vec2(.045,0.);
  float a=clamp(.5-d/px,0.,1.);
  vec3 L=uSun*uLeafR[i], up=vec3(0.,1.,0.)*uLeafR[i];
  vec3 col=vec3(0.); float A=0.; float back=max(dot(rw,uSun),0.);
  { vec2 g=vec2(one(p+e.xy,i)-one(p-e.xy,i),one(p+e.yx,i)-one(p-e.yx,i))/.09;
    float b=smoothstep(-.34,0.,d); b*=b;
    vec3 n=normalize(vec3(g*b*1.9,sg));
    vec3 amb=mix(uShade,mix(uZen,uLit,.45),dot(n,up)*.5+.55);
    float face=.80+.20*n2(p*9.);
    vec3 c=amb*(.80+.16*face)+uSunCol*max(dot(n,L),0.)*.95;
    float turn=max(dot(normalize(vec3(g,0.)+1e-4),L),0.);
    c+=uSunCol*step(0.,-uSun.z)*(smoothstep(-.05,0.,d)*(.12+1.25*turn)+pow(b,2.)*turn*.55)*(.35+.9*pow(back,6.));
    // a sheen that slides over it as it turns
    vec3 hv=normalize(L-rd); c+=(uLit*.5+uSunCol)*pow(max(dot(n,hv),0.),38.)*.55;
    col=c; A=a; }
  if(a<.99){
    float len=length(rd.xy), t=t0; float hit=0.;
    if(len>.0005) for(int k=0;k<22;k++){ float z=one(q.xy+rd.xy*t,i); if(z<.0015){ hit=1.; break; } t+=max(z,.002)/len; if(t>t1) break; }
    if(hit>.5&&t<=t1){
      vec2 s=q.xy+rd.xy*t; vec3 n=vec3(normalize(vec2(one(s+e.xy,i)-one(s-e.xy,i),one(s+e.yx,i)-one(s-e.yx,i))+1e-5),0.);
      vec3 c=mix(uShade,uLit,dot(n,up)*.35+.4)*.8+uSunCol*(max(dot(n,L),0.)+.35*pow(back,3.));
      col=mix(c,col,A); A=1.;
    }
  }
  float dist=min(t0,30./uLeafS)*uLeafS;
  return vec4(mix(col,uHor,min(.35,1.-exp(-.00055*dist*dist))),A);
}
void main(){
  vec3 rd=rayOf(uv);
  vec3 c=sky(rd);
  if(uCity>.001){ vec3 under=rd.y<.34?city(uCam,rd):vec3(.060,.045,.045)*mix(1.,.42,uLit2.y)+vec3(.35,.42,.62)*uBolt.z*.16; c=mix(c,under,uCity); }
  vec4 l=texture(uV2,uv); c=c*(1.-l.a)+l.rgb;
  if(uLeafC[0].y>-7.){ vec4 k=leaf(uCam,rd,0); c=mix(c,k.rgb,k.a); k=leaf(uCam,rd,1); c=mix(c,k.rgb,k.a); }
  l=texture(uV1,uv); c=c*(1.-l.a)+l.rgb;
  o=vec4(c,1.);
}`;

const PROJECT = /* glsl */ `
uniform vec3 uCam; uniform mat3 uBasis; uniform float uFov, uAspect, uFlat;
vec4 project(vec3 p){
  if(uFlat>.5) return vec4((p.x+10.)/10.-1.,(p.y+3.)/5.5-1.,0.,1.); // laid flat, for the shadow it casts
  vec3 v=(p-uCam)*uBasis; return vec4(uFov*v.x/uAspect,uFov*v.y,0.,-v.z);
}`;

/** A letter: a few sheets deep, so it has a side when it turns. */
export const GLYPH_V = /* glsl */ `#version 300 es
precision highp float;
${PROJECT}
uniform vec3 uPos; uniform mat3 uRot; uniform vec4 uQuad, uUv; uniform float uDeep; uniform int uSheets;
out vec2 vUv; out float vK, vH; out vec3 vN, vW;
void main(){
  vec2 c=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:0., gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.);
  float k=float(uSheets-1-gl_InstanceID)/max(float(uSheets-1),1.); // the back sheet first
  vec3 l=vec3(mix(uQuad.x,uQuad.z,c.x),mix(uQuad.y,uQuad.w,c.y),(.5-k)*uDeep);
  vW=uPos+uRot*l; gl_Position=project(vW);
  vUv=vec2(mix(uUv.x,uUv.z,c.x),mix(uUv.w,uUv.y,c.y)); vK=k; vH=c.y; vN=uRot*vec3(0.,0.,1.);
}`;
export const GLYPH_F = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; in float vK, vH; in vec3 vN, vW; out vec4 o;
uniform vec4 uHeart; uniform sampler2D uAtlas; uniform vec3 uSun,uSunCol,uLit,uShade; uniform float uFlat,uHit;
void main(){
  float a=texture(uAtlas,vUv).r;
  if(uFlat>.5){ o=vec4(a); return; }
  if(a<.004) discard;
  vec3 front=mix(mix(uLit,vec3(1.),.55),vec3(1.),vH*.6)*mix(.92,1.06,vH);
  front*=.80+.24*clamp(vN.z,0.,1.); front+=uSunCol*max(dot(vN,uSun),0.)*.22+uHit*.12;
  vec3 side=mix(uShade,uLit,.35+.4*vH)*.92;
  vec3 c=mix(front,side,smoothstep(0.,.12,vK)); float hd=length(vW-uHeart.xyz);
  c=mix(c,vec3(1.,.30,.17)*(.55+.45*vH),min(.85,uHeart.w*1.15*exp(-hd*.34))); // the beat, washing over them
  o=vec4(c,1.)*a;
}`;

/** A project's screen: a sheet that bends with its own speed, flutters, and ripples where it is pressed. */
export const CARD_V = /* glsl */ `#version 300 es
precision highp float;
in vec2 a; // 0 to 1
${PROJECT}
uniform vec3 uPos; uniform mat3 uRot; uniform vec2 uSize; uniform vec2 uBend; uniform float uFlutter,uPhase; uniform vec4 uTap;
out vec2 vUv; out vec3 vN; out float vZ;
float lift(vec2 q){
  float z=-uBend.x*q.x*q.x-uBend.y*q.y*q.y+uFlutter*sin(q.x*3.+q.y*2.2+uPhase);
  if(uTap.w>.001){ float d=length((q-uTap.xy)*vec2(uSize.x/uSize.y,1.)); z+=uTap.w*sin((d-uTap.z)*9.)*exp(-pow(abs(d-uTap.z)*1.7,2.)); }
  return z;
}
void main(){
  vec2 q=a*2.-1.; float e=.04;
  float z=lift(q); vec2 g=vec2(lift(q+vec2(e,0.))-z,lift(q+vec2(0.,e))-z)/e;
  vec3 l=vec3(q*uSize*.5,z*uSize.x*.5);
  vec3 w=uPos+uRot*l; gl_Position=project(w);
  vN=normalize(uRot*vec3(-g.x,-g.y*uSize.x/uSize.y,1.)); vUv=vec2(a.x,1.-a.y); vZ=length(w-uCam);
}`;
export const CARD_F = /* glsl */ `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 vUv; in vec3 vN; in float vZ; out vec4 o;
uniform sampler2DArray uShots; uniform float uLayer,uAlpha,uRatio; uniform vec3 uHor,uCam;
void main(){
  vec3 n=normalize(vN); vec2 u=vUv; if(!gl_FrontFacing){ u.x=1.-u.x; n=-n; }
  vec3 c=texture(uShots,vec3(u,uLayer)).rgb;
  vec2 b=abs(vUv-.5)*vec2(uRatio,1.)-vec2(uRatio,1.)*.5+.028; float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.028;
  float a=clamp(.5-d/fwidth(d),0.,1.)*uAlpha; if(a<.004) discard;
  c*=.62+.42*clamp(n.z,0.,1.); c+=pow(max(dot(n,normalize(vec3(-.35,.55,.75))),0.),24.)*.16;
  c+=smoothstep(.012,0.,-d)*.10;
  c=mix(c,uHor*1.2,smoothstep(12.,34.,vZ)*.8);
  o=vec4(c*a,a);
}`;

/** The full stop. */
export const CUBE_V = /* glsl */ `#version 300 es
precision highp float;
in vec3 p; in vec3 n;
${PROJECT}
uniform vec3 uPos; uniform mat3 uRot; uniform float uSide;
out vec3 vL, vNl, vW;
void main(){ vL=p; vNl=n; vec3 w=uPos+uRot*(p*uSide*.5); vW=w; gl_Position=project(w); }`;
export const CUBE_F = /* glsl */ `#version 300 es
precision highp float;
in vec3 vL, vNl, vW; out vec4 o;
uniform mat3 uRot; uniform vec3 uSun,uSunCol,uLit,uCam; uniform float uFlat,uHot;
void main(){
  if(uFlat>.5){ o=vec4(1.); return; }
  // the normal rolls over towards the edges, so the block looks worn smooth
  vec3 k=sign(vL)*pow(abs(vL),vec3(14.)); vec3 n=normalize(uRot*normalize(vNl+k*.85*(1.-abs(vNl))));
  vec3 v=normalize(uCam-vW);
  vec3 c=vec3(1.,.27,.14)*(.76+.24*clamp(n.y*.5+.5,0.,1.)+.22*clamp(n.z,0.,1.));
  c+=vec3(1.,.5,.35)*uSunCol*max(dot(n,uSun),0.)*.35;
  c+=vec3(1.,.75,.65)*pow(max(dot(n,normalize(v+normalize(vec3(-.3,.8,.6)))),0.),40.)*.5;
  c+=vec3(1.,.55,.4)*pow(1.-max(dot(n,v),0.),3.)*.18+uHot*vec3(.22,.08,.04);
  o=vec4(c,1.);
}`;

export const FINAL = /* glsl */ `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uNoise,uScene,uV0,uMask,uSite;
uniform float uT,uAspect,uCrowd,uClear,uCz,uTime,uGrain,uPx,uRush,uDim;
uniform vec2 uLook; uniform vec3 uSunCol;
uniform vec4 uRing[3]; // where on screen, how far out, how strong
uniform vec4 uPtr;     // where on screen, how it is moving
uniform float uRain, uBeat, uBoltF; uniform vec4 uIris; uniform vec4 uVeil; // rain; the red cut: where, how far open; a wash of cloud
uniform vec4 uDot;     // the full stop: where on screen, its size. It is warm, so the near cloud thins around it

float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 x){ vec2 p=floor(x), f=fract(x); f=f*f*(3.-2.*f); return textureLod(uNoise,(p+f+.5)/256.,0.).x; }
float fbm2(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*n2(p); p=p*2.03+11.7; a*=.5; } return v; }

vec3 crowd(vec2 uv){
  vec2 s=(uv*2.-1.)*vec2(uAspect,1.);
  // they lean away from the hand, and further the faster it moves
  vec2 to=s-uPtr.xy; float d2=dot(to,to); float hand=exp(-d2*3.2);
  s-=to*hand*.42+uPtr.zw*hand*.10;
  vec3 rd=normalize(vec3(s+uLook*.16,-1.25)); vec3 ro=vec3(uLook.x*1.1,uLook.y*.5,uCz);
  float mist=fbm2(s*1.1+vec2(uT*.05,uT*.02)+fbm2(s*2.+uT*.03));
  vec3 fog=mix(vec3(.66,.675,.70),vec3(.90,.905,.915),smoothstep(.22,.75,mist)*.75+.22*uv.y);
  vec3 c=vec3(0.); float T=1.;
  float D=4.2, first=floor(ro.z/D);
  for(int k=0;k<13;k++){
    float zi=first-float(k), t=(zi*D-ro.z)/rd.z; if(t<=0.05) continue;
    vec2 p=(ro+rd*t).xy;
    vec2 cell=vec2(4.7,3.5); p.x+=h21(vec2(zi,3.7))*cell.x+uT*.10*(h21(vec2(zi,1.9))-.5); p.y+=h21(vec2(zi,9.1))*cell.y;
    vec2 id=floor(p/cell); vec2 q=p-(id+.5)*cell;
    if(h21(id+zi*7.31)>.50) continue;
    float ph=h21(id+zi*2.3)*6.28;
    q+=(vec2(h21(id+zi*1.7),h21(id+zi*5.3))-.5)*vec2(1.1,1.2)+vec2(0.,sin(uT*.9+ph)*.10);
    float tl=sin(uT*.6+ph)*.05; q=mat2(cos(tl),-sin(tl),sin(tl),cos(tl))*q; // each one idles in the air
    vec2 hs=vec2(1.6,1.0); vec2 b=abs(q)-hs+.06; float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.06;
    float a=clamp(.5-d/(t*uPx*1.28),0.,1.)*smoothstep(.6,3.2,t);
    float dsh=length(max(abs(q-vec2(0.,-.16))-hs+.1,0.));
    float near=exp(-t*.082);
    vec3 site=texture(uSite,q/hs*vec2(.5,-.5)+.5).rgb;
    float sh=(1.-smoothstep(0.,.5,dsh))*.22*near*smoothstep(.6,3.2,t);
    c+=T*a*mix(fog,site,near); T*=1.-a;
    c+=T*sh*fog*.45; T*=1.-sh;
    if(T<.02) break;
  }
  return c+T*fog;
}
void main(){
  vec2 s=(uv*2.-1.)*vec2(uAspect,1.), u=uv; float glint=0.;
  // a press bends the light as it passes
  for(int i=0;i<3;i++) if(uRing[i].w>.002){ vec2 d=s-uRing[i].xy; float l=length(d), x=l-uRing[i].z; float k=uRing[i].w*exp(-x*x*70.); u-=d/max(l,.001)*k*.034*vec2(1./uAspect,1.); glint+=k*smoothstep(-.12,.05,x); }
  float open=1., lip=0.;
  if(uCrowd>.001){
    float m=texture(uMask,u).r;
    float e=(fbm2(s*2.6+uT*.10)-.47)*1.05+(fbm2(s*8.+uT*.06)-.47)*.40;
    open=mix(smoothstep(.20,.80,m+e*smoothstep(0.,.25,m)*(1.-m*m)),1.,uClear);
    lip=open*(1.-open)*4.;
  }
  vec3 c=vec3(0.); float white=smoothstep(0.,.5,uCrowd);
  if(open>.003||uCrowd<.5){
    c=texture(uScene,u).rgb;
    if(uRush>.004){ vec2 v=(u-.5)*uRush; c=c*.34+texture(uScene,u-v*.35).rgb*.26+texture(uScene,u-v*.7).rgb*.22+texture(uScene,u-v).rgb*.18; }
    vec4 l=texture(uV0,u); if(uDot.w>0.){ float d=length(s-uDot.xy)/uDot.z; l*=1.-uDot.w*.86*exp(-pow(d*.62,4.)); } c=c*(1.-l.a)+l.rgb;
  }
  if(uCrowd>.001){
    vec3 g=vec3(.93,.935,.945);
    vec3 inside=uCrowd>.5?mix(g,crowd(u),smoothstep(.5,1.,uCrowd)):g;
    inside=mix(inside,vec3(.96,.97,.985),lip*.45);
    c=mix(c,inside,white*(1.-open*step(.5,uCrowd)));
  }
  c+=glint*(uSunCol*.10+.05);
  if(uRain>.002){ // three sheets of it, each lit by whatever is near: the city, the lightning, the heart
    float heart=uBeat*exp(-length(s-uDot.xy)*1.15), lit=.26+uBoltF*1.3; float rn=0.;
    for(int i=0;i<3;i++){ float fi=float(i), sc=9.+fi*9.; vec2 q=s; q.x+=q.y*(.09+.02*fi); q=q*vec2(sc,sc*.13)+vec2(fi*7.3,uTime*(3.1-fi*.55)*1.9);
      vec2 id=floor(q), f=fract(q); float h=h21(id+fi*31.); if(h>.46) continue; float x=abs(f.x-.2-.6*h21(id+4.4)); float th=max(.030,uPx*sc*.9);
      rn+=smoothstep(th,0.,x)*smoothstep(0.,.35,f.y)*smoothstep(1.,.75,f.y)*(1.-fi*.24)*(.4+.6*h21(id+9.)); }
    c+=rn*uRain*(vec3(.50,.58,.74)*lit+vec3(1.,.30,.17)*heart*1.5);
  }
  if(uVeil.a>.001) c=mix(c,uVeil.rgb*(.94+.12*fbm2(s*1.3+uTime*.05)),uVeil.a);
  if(uIris.w>.001){ // the cut: the full stop comes up until it is all there is
    vec2 d=s-uIris.xy; float a=(1.-uIris.w)*.9, cs=cos(a), sn=sin(a); d=mat2(cs,-sn,sn,cs)*d; float z=max(abs(d.x),abs(d.y))-uIris.z;
    c=mix(c,vec3(1.,.29,.17)*(1.03-.05*length(s-uIris.xy)),smoothstep(uPx*2.,-uPx*2.,z)); }
  c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.)*.6);
  // the cloud nearest us lies in shade: the words down here have to be read
  if(uDim>0.){ float k=uDim*smoothstep(uAspect<.85?.62:.42,uAspect<.85?.22:.04,uv.y+.05*(fbm2(s*1.6+uT*.02)-.5)); c=mix(c,c*c*vec3(.70,.76,.90)+vec3(.0,.012,.03),k); }
  vec2 v=uv-.5; c*=1.-dot(v,v)*.22;
  c+=(h21(uv*vec2(1733.,1291.)+fract(uTime)*uGrain)-.5)*.028;
  o=vec4(c,1.);
}`;
