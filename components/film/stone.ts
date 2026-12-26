/* A loose oval diamond, traced ray by ray: 65 real facets, light bent on the way in, bounced around inside, and split
   into colour on the way out. Tilt it and it flashes the way a stone does over a jeweller's counter. */

const LONG = 1.34; // how much longer than wide
const rad = (d: number) => (d * Math.PI) / 180;
/** every cut on the stone, as a plane: which way it faces, and how far out it sits */
function facets() {
  const out: number[] = [], add = (tilt: number, turn: number, d: number, up = 1) => { const s = Math.sin(rad(tilt)), x = (s * Math.cos(rad(turn))) / LONG, y = s * Math.sin(rad(turn)), z = Math.cos(rad(tilt)) * up, l = Math.hypot(x, y, z); out.push(x / l, y / l, z / l, d / l); };
  const sn = (a: number) => Math.sin(rad(a)), cs = (a: number) => Math.cos(rad(a)), T = 0.57, top = 0.30, g = 0.02;
  add(0, 0, top);
  for (let k = 0; k < 8; k++) { add(33.5, k * 45, sn(33.5) + cs(33.5) * g); add(21, k * 45 + 22.5, sn(21) * T * cs(22.5) + cs(21) * top); add(40.9, k * 45, sn(40.9) + cs(40.9) * g, -1); }
  for (let k = 0; k < 16; k++) { const t = k * 22.5 + 11.25; add(40.5, t, sn(40.5) * 0.988 + cs(40.5) * g); add(42.6, t, sn(42.6) * 0.988 + cs(42.6) * g, -1); }
  for (let k = 0; k < 8; k++) add(90, k * 45 + 22.5, 0.985);
  return new Float32Array(out);
}
const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = (n: number) => `precision highp float;
uniform vec4 F[${n}];uniform vec2 R;uniform mat3 M;uniform vec3 L;uniform float zoom;
vec3 room(vec3 d){ // a jeweller's window in the morning: cream walls, tall panes, a lamp in your hand, and enough dark to sparkle against
  float up=d.y*.5+.5;vec3 c=mix(vec3(.20,.17,.17),vec3(1.12,1.06,1.0),smoothstep(.16,.92,up));
  float a=atan(d.x,d.z);float pane=smoothstep(.32,.40,fract(a*1.9+.2))*smoothstep(.92,.84,fract(a*1.9+.2));
  c+=vec3(1.5,1.35,1.12)*pane*smoothstep(-.05,.25,d.y)*smoothstep(.92,.6,d.y);
  c*=mix(.16,1.12,smoothstep(.0,.55,abs(sin(a*2.3+d.y*3.1+.6))));
  c+=vec3(9.,8.4,7.6)*pow(max(0.,dot(d,L)),190.)+vec3(1.6,1.35,1.)*pow(max(0.,dot(d,L)),14.);
  return c;}
void main(){
  vec2 q=(gl_FragCoord.xy*2.-R)/min(R.x/${LONG.toFixed(2)},R.y)*zoom;
  vec3 ro=vec3(q,6.)*M,rd=normalize(vec3(q*-.04,-1.))*M;
  float a=-1e5,b=1e5;vec3 na=vec3(0.);
  for(int i=0;i<${n};i++){float s=dot(F[i].xyz,rd),h=(F[i].w-dot(F[i].xyz,ro))/s;if(s<0.){if(h>a){a=h;na=F[i].xyz;}}else if(h<b)b=h;}
  if(a>b){gl_FragColor=vec4(0.);return;}
  vec3 p=ro+rd*a,V=rd;float f0=pow(1.-abs(dot(rd,na)),5.)*.83+.17;
  vec3 sum=room(M*reflect(rd,na))*f0*.75,r=refract(rd,na,1./2.42);float keep=1.-f0;
  for(int j=0;j<6;j++){
    float t=1e5;vec3 nn=vec3(0.);
    for(int i=0;i<${n};i++){float s=dot(F[i].xyz,r);if(s>1e-4){float h=(F[i].w-dot(F[i].xyz,p))/s;if(h<t){t=h;nn=F[i].xyz;}}}
    p+=r*t;vec3 o=refract(r,-nn,2.42);
    if(dot(o,o)>.01){float k=pow(1.-abs(dot(o,nn)),5.)*.83+.17;vec3 or_=refract(r,-nn,2.38),ob=refract(r,-nn,2.47);if(dot(or_,or_)<.01)or_=o;if(dot(ob,ob)<.01)ob=o;
      sum+=keep*(1.-k)*vec3(room(M*or_).r,room(M*o).g,room(M*ob).b);keep*=k;}
    r=reflect(r,nn);keep*=.97;if(keep<.03)break;
  }
  sum+=keep*vec3(.5,.45,.4);sum*=1.62;sum=sum/(1.+sum*.30);
  float edge=smoothstep(0.,.03,b-a);gl_FragColor=vec4(pow(sum,vec3(.86))*edge,edge);
}`;

export function stone(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const F = facets(), n = F.length / 4, mk = (t: number, s: string) => { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); return h; }, P = gl.createProgram()!;
  gl.attachShader(P, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS(n))); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (s: string) => gl.getUniformLocation(P, s), uR = u("R"), uM = u("M"), uL = u("L"), uZ = u("zoom"); gl.uniform4fv(u("F"), F);
  let q = Math.min(1.5, devicePixelRatio || 1), slow = 0, last = 0;
  const size = () => { const w = Math.round(canvas.clientWidth * q), h = Math.round(canvas.clientHeight * q); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
  return {
    /** ax and ay tip it towards you and away, az turns it, lx and ly are where the light in your hand is */
    draw(ax: number, ay: number, az: number, lx: number, ly: number, zoom = 1.16) {
      const now = performance.now(); if (now - last < 200) { slow = slow * 0.94 + (now - last > 26 ? 0.06 : 0); if (slow > 0.7 && q > 0.55) { q *= 0.82; slow = 0; } } last = now; size();
      const [a, b, c] = [Math.sin(ax), Math.sin(ay), Math.sin(az)], [A, B, C] = [Math.cos(ax), Math.cos(ay), Math.cos(az)];
      gl.uniformMatrix3fv(uM, false, [B * C, A * c + a * b * C, a * c - A * b * C, -B * c, A * C - a * b * c, a * C + A * b * c, b, -a * B, A * B]);
      const l = Math.hypot(lx, ly, 0.9); gl.uniform3f(uL, lx / l, ly / l, 0.9 / l); gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uZ, zoom); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    end() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
