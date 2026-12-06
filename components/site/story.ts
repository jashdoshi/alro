import * as THREE from "three";

/**
 * The home page story, driven by scroll progress (0–1):
 *   0.00–0.10  a crumpled paper ball turns slowly in a quiet room
 *   0.08–0.40  it opens out into a creased sheet with a dated website printed on it
 *   0.40–0.62  the creases relax and the print dissolves into the good version of the same business
 *   0.62–0.82  the sheet steps back and real projects fan out beside it
 *   0.82–1.00  everything settles for the closing line
 * One mesh does the paper: a dense plane whose vertices are pulled onto a ball and pushed along
 * ridged noise, shaded with screen-space normals so every crease catches the light.
 */

export type Story = { dispose: () => void; setProgress: (p: number) => void; setActive: (on: boolean) => void; setPrint: (before: string, after: string) => void };

const NOISE = /* glsl */ `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  // sharp-edged noise: paper folds are lines, not hills
  float ridged(vec3 p){return 1.0-abs(snoise(p));}
`;

const paperVert = /* glsl */ `
  uniform float uBall;
  uniform float uCrinkle;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying vec3 vView;
  ${NOISE}
  void main(){
    vUv = uv;
    vec3 flat_ = position;
    // the same point, wrapped onto a ball
    float lon = (position.x / uSize.x) * 2.0 * 3.14159 * 0.92;
    float lat = (position.y / uSize.y) * 3.14159 * 0.92;
    float r = 0.72;
    vec3 ball = r * vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    vec3 n = mix(vec3(0.0, 0.0, 1.0), normalize(ball), uBall);
    vec3 p = mix(flat_, ball, uBall);
    // folds: big ones while balled, fine ones left on the sheet
    vec3 q = position * 1.6;
    float f = ridged(q * 1.05) * 0.68 + ridged(q * 2.5 + 4.0) * 0.25 + ridged(q * 6.0 + 9.0) * 0.07;
    float amp = uCrinkle * (0.06 + 0.3 * uBall);
    p += n * (f - 0.62) * amp;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const paperFrag = /* glsl */ `
  uniform sampler2D uBefore;
  uniform sampler2D uAfter;
  uniform float uMix;
  uniform float uReady;
  uniform float uCrinkle;
  varying vec2 vUv;
  varying vec3 vView;
  ${NOISE}
  void main(){
    // faceted normals from screen-space derivatives: every fold gets its own light
    vec3 N = normalize(cross(dFdx(vView), dFdy(vView)));
    vec3 L = normalize(vec3(-0.35, 0.75, 0.55));
    float diff = max(dot(N, L), 0.0);
    float rim = pow(1.0 - max(dot(N, normalize(-vView)), 0.0), 3.0);
    vec3 paper = vec3(0.955, 0.95, 0.94);
    vec3 col;
    if (gl_FrontFacing) {
      vec3 a = texture2D(uBefore, vUv).rgb;
      vec3 b = texture2D(uAfter, vUv).rgb;
      // the new print spreads outward from the middle in a soft, uneven edge
      float n = snoise(vec3(vUv * 3.2, 2.0)) * 0.18 + distance(vUv, vec2(0.5)) * 1.1;
      float t = uMix * 1.35;
      float m = smoothstep(t, t - 0.12, n);
      col = mix(mix(paper, a, uReady), b, m * uReady);
    } else {
      col = paper * 0.96;
    }
    // creased paper reads greyer; the flat sheet reads clean
    float light = mix(0.72 + diff * 0.36, 0.97 + diff * 0.05, 1.0 - uCrinkle);
    col *= light;
    col += rim * 0.05 * uCrinkle;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function createStory(canvas: HTMLCanvasElement, src: { before: string; after: string; fan: string[] }, { reduced }: { reduced: boolean }): Story {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 7);

  const loader = new THREE.TextureLoader();
  const tex = (url: string, done?: () => void) =>
    loader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      done?.();
    });

  // the paper
  const W = 3.2;
  const H = 2.0;
  const u = {
    uBall: { value: 1 },
    uCrinkle: { value: 1 },
    uMix: { value: 0 },
    uReady: { value: 0 },
    uSize: { value: new THREE.Vector2(W, H) },
    uBefore: { value: null as THREE.Texture | null },
    uAfter: { value: null as THREE.Texture | null },
  };
  let loaded = 0;
  u.uBefore.value = tex(src.before, () => loaded++);
  u.uAfter.value = tex(src.after, () => loaded++);
  const paperGeo = new THREE.PlaneGeometry(W, H, 200, 125);
  const paper = new THREE.Mesh(paperGeo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: paperVert, fragmentShader: paperFrag, side: THREE.DoubleSide }));
  scene.add(paper);

  // a soft contact shadow on the floor
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const g = sc.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.28)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);

  // the real projects that fan out at the end
  const fanGeo = new THREE.PlaneGeometry(W, H);
  const fan = src.fan.map((url) => {
    const m = new THREE.MeshBasicMaterial({ map: tex(url), transparent: true, opacity: 0, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(fanGeo, m);
    scene.add(mesh);
    return mesh;
  });

  const pointer = new THREE.Vector2();
  const onMove = (e: PointerEvent) => pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  addEventListener("pointermove", onMove, { passive: true });

  let narrow = false;
  const resize = () => {
    const { clientWidth: cw, clientHeight: ch } = canvas;
    if (!cw || !ch) return;
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    narrow = cw / ch < 1;
    // on a portrait screen pull back until the flat sheet fits the width
    camera.position.z = narrow ? Math.min(16, 6.2 / Math.max(0.4, cw / ch)) : 7;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let target = 0;
  let p = 0;
  let px = 0;
  let py = 0;
  let raf = 0;
  let active = true;
  const clock = new THREE.Clock();

  const tick = () => {
    raf = active ? requestAnimationFrame(tick) : 0;
    const t = clock.getElapsedTime();
    // ease toward the scroll position so a flick of the wheel still reads as one smooth motion
    p += (target - p) * (reduced ? 1 : 0.08);
    px += (pointer.x - px) * 0.05;
    py += (pointer.y - py) * 0.05;

    const open = ease(span(p, 0.08, 0.4));
    const smooth = ease(span(p, 0.4, 0.62));
    const spread = ease(span(p, 0.62, 0.82));
    const settle = ease(span(p, 0.82, 1));
    if (loaded >= 2) u.uReady.value = Math.min(1, u.uReady.value + 0.05);

    u.uBall.value = 1 - open;
    u.uCrinkle.value = 1 - smooth;
    u.uMix.value = smooth;

    // the ball tumbles slowly; as it opens it turns to face us
    const idle = reduced ? 0 : t * 0.35;
    paper.rotation.set(
      (1 - open) * (0.5 + Math.sin(idle) * 0.25) + py * 0.06,
      (1 - open) * Math.sin(idle * 0.8) * 0.7 + px * 0.1 * (1 - spread * 0.5) + open * (1 - smooth) * -0.18,
      (1 - open) * 0.3,
    );
    const floatY = (1 - open) * (Math.sin(t * 1.2) * 0.05 + 0.15);
    const scale = (0.85 + open * 0.15) * (1 - spread * 0.42) * (narrow ? 0.9 + (1 - open) * 0.5 : 1);
    paper.scale.setScalar(scale);
    paper.position.set(0, floatY - spread * 0.05 + settle * 0.25, -spread * 0.4);

    // the shadow tightens as the ball lands and fades once the sheet stands up
    const floor = -1.15;
    shadow.position.set(0, floor, 0);
    shadow.scale.set(1.6 + open * 2.6, (1.6 + open * 2.6) * 0.35, 1);
    (shadow.material as THREE.MeshBasicMaterial).opacity = (1 - smooth * 0.7) * (1 - spread);

    // projects fan out from behind the sheet into a gentle arc
    const n = fan.length;
    fan.forEach((m, i) => {
      const k = i - (n - 1) / 2;
      const side = Math.sign(k) || 1;
      const slot = k + side * 0.5;
      const gap = narrow ? 0.62 : 1.12;
      const x = slot * gap * spread;
      const z = -0.5 - Math.abs(slot) * 0.75 * spread;
      m.position.set(x, -spread * 0.05 + settle * 0.25 + Math.abs(slot) * -0.04 * spread, z);
      m.rotation.set(py * 0.05, -slot * 0.18 * spread + px * 0.08, 0);
      m.scale.setScalar(scale * (narrow ? 0.9 : 0.92));
      (m.material as THREE.MeshBasicMaterial).opacity = span(spread, 0.05, 0.4);
      m.visible = spread > 0.001;
    });

    renderer.render(scene, camera);
  };
  tick();

  return {
    setProgress(v) {
      target = v;
    },
    // swap the business printed on the paper; the old print stays until both new images are in
    setPrint(before, after) {
      let n = 0;
      const next: THREE.Texture[] = [];
      const done = () => {
        if (++n < 2) return;
        u.uBefore.value?.dispose();
        u.uAfter.value?.dispose();
        [u.uBefore.value, u.uAfter.value] = next;
      };
      next.push(tex(before, done), tex(after, done));
    },
    setActive(on) {
      active = on;
      if (on && !raf) tick();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      paperGeo.dispose();
      fanGeo.dispose();
      u.uBefore.value?.dispose();
      u.uAfter.value?.dispose();
      fan.forEach((m) => (m.material as THREE.MeshBasicMaterial).map?.dispose());
      renderer.dispose();
    },
  };
}
