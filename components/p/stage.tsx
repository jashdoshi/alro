"use client";

import { useEffect, useRef } from "react";
import { box } from "@/components/p/layout";
import * as THREE from "three";
import { FORMS, LIST, W, rnd, type Ctx, type Out } from "@/components/p/forms";

/**
 * The cards, drawn twice. First as paper: each card bends and sways with its own speed and is lit
 * from the upper left, its corners just rounded, the far ones fading into the ground. Then the
 * whole frame is drawn again through a lens: round the hero's ring and towards the frame's edges
 * the cards are drawn out into rays whose colours part, the pointer leaves a wake that drags
 * them, and a fine grain keeps the greys from banding. The page sits on top of it.
 */

// raw sRGB values: the shaders write them straight to the screen, unconverted
const N = 44;
const SEG = 14;

const cardVert = /* glsl */ `
uniform float uBend;
uniform float uAxis;
uniform float uFlutter;
uniform float uPhase;
varying vec2 vUv;
varying vec3 vNormal;
varying float vDepth;
void main() {
  vUv = uv;
  vec2 d = position.xy;
  float c = cos(uAxis), s = sin(uAxis);
  float across = d.x * c + d.y * s;
  float along = -d.x * s + d.y * c;
  float bent = across, z = 0.0, tilt = 0.0;
  if (abs(uBend) > 1e-4) {
    float r = ${W.toFixed(3)} / uBend;
    tilt = across / r;
    bent = r * sin(tilt);
    z = r * (1.0 - cos(tilt));
  }
  // half a wave along its long side: it sways, never folds into an S
  float k = 3.14159265;
  float wave = along * k + uPhase;
  z += uFlutter * sin(wave);
  vec3 lie = normalize(vec3(-sin(tilt), -uFlutter * k * cos(wave), cos(tilt)));
  vec3 local = vec3(bent * c - along * s, bent * s + along * c, z);
  vec3 n = vec3(lie.x * c - lie.y * s, lie.x * s + lie.y * c, lie.z);
  vNormal = normalize(mat3(modelMatrix) * n);
  vec4 mv = modelViewMatrix * vec4(local, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const cardFrag = /* glsl */ `
uniform sampler2D uMap;
uniform float uShade;
uniform float uCorner;
uniform float uAlpha;
uniform vec3 uGround;
uniform float uClip;
varying vec2 vUv;
varying vec3 vNormal;
varying float vDepth;
void main() {
  vec2 uv = vUv;
  vec3 n = normalize(vNormal);
  // turned over, the sheet shows the same picture the right way round
  if (!gl_FrontFacing) { uv.x = 1.0 - uv.x; n = -n; }
  vec3 col = texture2D(uMap, uv).rgb;
  // pixels in from the edge, corners rounded by a share of the width
  vec2 px = max(fwidth(vUv), vec2(1e-6));
  vec2 half_ = 0.5 / px;
  float r = uCorner / px.x;
  vec2 q = abs(vUv - 0.5) / px - (half_ - r);
  float inside = r - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
  // a hair of shade along the edge: a white poster still has a shape on a ground nearly as white
  col *= 1.0 - 0.14 * (1.0 - smoothstep(0.0, 1.4, inside));
  // lit from the upper left, in front: full face on, darker as it turns away
  float lit = dot(n, normalize(vec3(-0.35, 0.5, 0.8)));
  col *= 1.0 - uShade * (1.0 - smoothstep(-0.1, 0.8, lit));
  // the far ones fade into the ground
  float haze = smoothstep(11.0, 19.0, vDepth) * 0.75;
  col = mix(col, uGround, haze);
  // the wall's frame cuts it at a line down the page
  float keep = clamp(uClip - gl_FragCoord.x + 0.5, 0.0, 1.0);
  float a = clamp(inside, 0.0, 1.0) * uAlpha * keep;
  if (a < 0.004) discard;
  gl_FragColor = vec4(col * a, a);
}`;

const quadVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// the pointer's wake: a little fluid that is carried along by itself, spreads, fades and is pushed along the stroke
const wakeFrag = /* glsl */ `
uniform sampler2D field;
uniform vec2 texel;
uniform vec2 frame;
uniform float dt;
uniform vec2 from;
uniform vec2 to;
uniform vec2 force;
uniform float radius;
uniform float take;
varying vec2 vUv;
vec2 at(vec2 uv) { return texture2D(field, uv).xy; }
void main() {
  vec2 uv = vUv - at(vUv) * dt / frame;
  vec2 e = vec2(texel.x, 0.0), n = vec2(0.0, texel.y);
  vec2 c = at(uv), E = at(uv + e), Wv = at(uv - e), Nn = at(uv + n), S = at(uv - n);
  vec2 NE = at(uv + e + n), NW = at(uv - e + n), SE = at(uv + e - n), SW = at(uv - e - n);
  vec2 gathers = vec2(E.x - 2.0 * c.x + Wv.x + 0.25 * (NE.y - NW.y - SE.y + SW.y),
                      Nn.y - 2.0 * c.y + S.y + 0.25 * (NE.x - NW.x - SE.x + SW.x));
  c = (c + 0.2 * gathers) * exp(-dt / 0.35);
  vec2 p = vUv * frame;
  vec2 stroke = to - from;
  float along = clamp(dot(p - from, stroke) / max(dot(stroke, stroke), 1e-6), 0.0, 1.0);
  float d = length(p - from - stroke * along);
  c += (force - c) * take * exp(-d * d / (radius * radius)) * step(1e-3, dot(force, force));
  gl_FragColor = vec4(c, (E.y - Wv.y) - (Nn.x - S.x), 1.0);
}`;

const compFrag = /* glsl */ `
uniform sampler2D sheets;
uniform sampler2D wake;
uniform float stirred;
uniform vec2 nose;
uniform vec2 size;
uniform vec2 centre;
uniform vec2 ring;
uniform float appear;
uniform float prism;
uniform float edges;
uniform vec3 paper;
uniform float pixel;
varying vec2 vUv;

vec4 tap(vec2 p) {
  vec2 uv = p / size;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(sheets, uv);
}
// red at 0, through green, to blue at 1
vec3 spectrum(float t) {
  vec3 c = clamp(abs(mod(t * 4.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return mix(vec3(1.0), c, 0.85);
}
float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }

// the sheets at p, drawn out along dir over reach pixels, each colour from its own place along it
vec4 rays(vec2 p, vec2 dir, float reach, out vec3 cover) {
  cover = vec3(0.0);
  if (reach < 0.75 * pixel) { vec4 c = tap(p); cover = vec3(c.a); return c; }
  vec3 colour = vec3(0.0), weights = vec3(0.0);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float taps = clamp(ceil(reach / (3.0 * pixel)), 4.0, 20.0);
  for (int i = 0; i < 20; i++) {
    if (float(i) >= taps) break;
    float t = (float(i) + grain) / taps;
    vec4 c = tap(p + dir * reach * (t - 0.5));
    vec3 k = spectrum(t);
    colour += c.rgb * k;
    cover += c.a * k;
    weights += k;
  }
  cover /= weights;
  return vec4(colour / weights, 1.0);
}

void main() {
  vec2 m = vUv - 0.5;
  vec2 p = vUv * size;
  vec2 c = p - centre;
  float dist = length(c);
  vec2 dir = dist > 0.0 ? c / dist : vec2(0.0);
  float shorter = min(size.x, size.y);
  // the lens over the whole frame: everything is seen larger, most in the middle
  float far0 = dist / shorter;
  float pull = 0.2 * appear * exp(-far0 * far0 / 0.3528);
  vec2 flow = vec2(0.0);
  float curl = 0.0;
  if (stirred > 0.5) { vec4 w = texture2D(wake, vUv); flow = w.xy; curl = w.z; }
  float speed = length(flow);
  vec2 seenAt = c * (1.0 - pull) - flow * 0.011 * pixel;
  float d = length(seenAt);
  // drawn out into rays where the sheets come out of the ring, and again towards the frame's edges; clean between
  float x = (d - ring.x) / ring.y;
  float near = prism * exp(-pow((x + 1.0) / 0.6, 2.0));
  vec2 e = abs(2.0 * vUv - 1.0);
  float far = edges * ease((max(e.x, e.y) - 0.8) / 0.2);
  float reach = ring.y * near * 0.46 + shorter * far * 0.058;
  vec2 stretch = dir * reach;
  if (speed > 1.0) {
    vec2 way = flow / speed;
    float drawn = min(speed * 0.03, shorter / pixel * 0.035) * pixel;
    stretch += (dot(way, dir) < 0.0 ? -way : way) * drawn;
  }
  float drawnOut = length(stretch);
  vec2 way = drawnOut > 0.0 ? stretch / drawnOut : dir;
  // the light in the ring's hole falls on the sheets alone: they come out of white, the page stays the page
  float light = appear * exp(-pow(d / max(0.8 * (ring.x - ring.y), 1.0), 2.0));
  vec3 cover;
  vec4 seen = rays(centre + seenAt, way, drawnOut, cover);
  vec3 colour = paper * (1.0 - cover) + mix(seen.rgb, cover, light);
  colour *= 1.0 + 0.035 * clamp(curl / 500.0, -1.0, 1.0);
  if (speed > 1.0) {
    // the flow read a little ahead and behind: where it rises or falls the three colours part
    vec2 apart = flow / speed * 20.0 * pixel / size;
    vec3 parted = vec3(length(texture2D(wake, vUv + apart).xy), speed, length(texture2D(wake, vUv - apart).xy));
    vec2 round_ = (vUv * size - nose) / (0.08 * shorter);
    colour += 0.25 * exp(-dot(round_, round_)) * (parted - dot(parted, vec3(1.0 / 3.0))) / 1700.0;
  }
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 17.0, vec2(0.06711056, 0.00583715))));
  gl_FragColor = vec4(colour + (noise - 0.5) / 255.0, 1.0);
}`;

/** How much ring, ray and edge each formation asks of the lens. */
const LOOK: Record<string, [number, number, number]> = {
  enter: [0, 0, 1],
  hero: [1, 1, 1],
  drum: [0, 0.35, 1],
  wall: [0, 0, 0.25],
  spiral: [0, 0.3, 1],
  arc: [0, 0, 0.35],
  stack: [0, 0, 1],
  hide: [0, 0, 1],
  cta: [0.55, 0.7, 1],
};
const lookOf = (f: string) => LOOK[f] ?? [0, 0.2, 1];

export function Stage({ cards, lists, ground = "#f5f5f7" }: { cards: string[]; lists: number[][]; ground?: string }) {
  // the ground the cards sit on: paper by default, or the night the home page ends in
  // read straight from the hex, in the same space the shaders draw in (a THREE.Color would linearise it)
  const GROUND_HEX = parseInt(ground.replace("#", ""), 16);
  const GROUND = new THREE.Vector3(((GROUND_HEX >> 16) & 255) / 255, ((GROUND_HEX >> 8) & 255) / 255, (GROUND_HEX & 255) / 255);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    const dpr = Math.min(devicePixelRatio, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(GROUND_HEX, 1);
    renderer.autoClear = false;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
    camera.position.set(0, 0, 10);

    const loader = new THREE.TextureLoader();
    let loaded = 0;
    const tex = cards.map((src) =>
      loader.load(src, (t) => {
        t.anisotropy = 8;
        t.needsUpdate = true;
        // send it to the GPU now, while nothing is moving, not on the frame it is first needed
        (window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 30)))(() => renderer.initTexture(t));
        loaded++;
        document.documentElement.style.setProperty("--load", String(loaded / cards.length));
        if (loaded === cards.length) document.documentElement.classList.add("cards-on");
      }),
    );
    tex.forEach((t) => {
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
    });

    // the cards, as paper
    const geo = new THREE.PlaneGeometry(W, 1, SEG, SEG);
    const items = Array.from({ length: N }, (_, i) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: cardVert,
        fragmentShader: cardFrag,
        uniforms: {
          uMap: { value: tex[i % tex.length] },
          uBend: { value: 0 }, uAxis: { value: 0 }, uFlutter: { value: 0 }, uPhase: { value: rnd(i, 30) * 6.28 },
          uShade: { value: 0.42 }, uCorner: { value: 0.03 }, uAlpha: { value: 1 }, uGround: { value: GROUND }, uClip: { value: 1e6 },
        },
        side: THREE.DoubleSide,
        transparent: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return {
        mesh, mat, form: "enter", next: "enter", at: 0,
        speed: 3.2 + rnd(i, 40) * 2.8,
        tgt: { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 1 } as Out,
        prev: new THREE.Vector2(), has: false, sp: 0, ax: 0, sway: rnd(i, 31) * 6.28,
      };
    });

    // full-frame passes
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    const flat = new THREE.Scene();
    flat.add(quad);
    const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let sheets = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, samples: 4 });
    const WAKE = 144;
    const mkWake = () => new THREE.WebGLRenderTarget(WAKE, WAKE, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    let wa = mkWake(), wb = mkWake();

    const wakeMat = new THREE.ShaderMaterial({
      vertexShader: quadVert, fragmentShader: wakeFrag,
      uniforms: {
        field: { value: wa.texture }, texel: { value: new THREE.Vector2(1 / WAKE, 1 / WAKE) }, frame: { value: new THREE.Vector2(1, 1) },
        dt: { value: 0 }, from: { value: new THREE.Vector2() }, to: { value: new THREE.Vector2() }, force: { value: new THREE.Vector2() },
        radius: { value: 60 }, take: { value: 0.5 },
      },
    });
    const compMat = new THREE.ShaderMaterial({
      vertexShader: quadVert, fragmentShader: compFrag,
      uniforms: {
        sheets: { value: sheets.texture }, wake: { value: wa.texture }, stirred: { value: 0 }, nose: { value: new THREE.Vector2() },
        size: { value: new THREE.Vector2(1, 1) }, centre: { value: new THREE.Vector2() }, ring: { value: new THREE.Vector2(150, 55) },
        appear: { value: 0 }, prism: { value: 0 }, edges: { value: 1 }, paper: { value: GROUND }, pixel: { value: dpr },
      },
      depthTest: false, depthWrite: false,
    });

    // the sections, and the formation each asks for
    const sections = () => Array.from(document.querySelectorAll<HTMLElement>("[data-f]"));
    let secs = sections();
    let global = "enter";
    const read = () => {
      const vh = innerHeight;
      let cur = secs[0], p = 0;
      const sy = scrollY;
      for (const s of secs) {
        const b = box(s);
        const r = { top: b.top - sy, height: b.height };
        if (r.top <= vh * 0.5) {
          cur = s;
          p = Math.min(Math.max(-r.top / Math.max(r.height - vh, 1), 0), 1);
        }
      }
      let f = cur?.dataset.f ?? "hero";
      let k = 0;
      if (f === "list") {
        k = Math.min(LIST.length - 1, Math.floor(p * LIST.length));
        f = LIST[k];
      }
      return { f, p, k, base: cur?.dataset.f ?? "hero" };
    };

    // the pointer, in the page's pixels, with its speed
    let ptrX = 0, ptrY = 0, camX = 0, camY = 0;
    const ptr = { x: 0, y: 0, vx: 0, vy: 0, active: false, t: performance.now() };
    let lastStroke: [number, number] | null = null;
    let sinceStroke = 99;
    const onPtr = (ev: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max((now - ptr.t) / 1000, 1 / 240);
      ptr.vx = (ev.clientX - ptr.x) / dt;
      ptr.vy = (ev.clientY - ptr.y) / dt;
      ptr.x = ev.clientX;
      ptr.y = ev.clientY;
      ptr.t = now;
      ptr.active = true;
      ptrX = ev.clientX / innerWidth - 0.5;
      ptrY = ev.clientY / innerHeight - 0.5;
    };
    const onLeave = () => (ptr.active = false);
    addEventListener("pointermove", onPtr, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    let w = 0, h = 0;
    const resize = () => {
      w = innerWidth;
      h = innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
      sheets.dispose();
      sheets = new THREE.WebGLRenderTarget(bw, bh, { depthBuffer: true, samples: 4 });
      compMat.uniforms.sheets.value = sheets.texture;
      compMat.uniforms.size.value.set(bw, bh);
      compMat.uniforms.centre.value.set(bw / 2, bh / 2);
      const short = Math.min(w, h);
      compMat.uniforms.ring.value.set(Math.min(Math.max(0.312 * short, 110), 350) * dpr, Math.min(Math.max(0.11 * short, 39), 125) * dpr);
      wakeMat.uniforms.frame.value.set(w, h);
      wakeMat.uniforms.radius.value = Math.max(36, short * 0.07);
      secs = sections();
    };
    resize();
    addEventListener("resize", resize);

    const ax = new THREE.Vector3(), ay = new THREE.Vector3(), c0 = new THREE.Vector3(), cur2 = new THREE.Vector2();
    const clock = new THREE.Clock();
    let raf = 0, t = 0, life = 0, changed = 0;
    const look = [1, 1, 1];
    const ctx: Ctx = { i: 0, n: N, t: 0, p: 0, k: 0, aspect: 1 };
    const pxPerUnit = () => h / (2 * 10 * Math.tan((35 * Math.PI) / 360));

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      t += still ? 0 : dt;
      const ready = document.documentElement.classList.contains("ready");
      if (ready) life += dt;
      const { f, p, k, base } = read();
      // nothing to draw while the cards wait out of sight behind the first room
      if (f === "enter" && global === "enter" && t - changed > 2.5) return;
      if (f !== global) {
        changed = t;
        items.forEach((it, i) => {
          it.next = f;
          it.at = t + (still ? 0 : (i / N) * 0.55);
        });
        global = f;
        dispatchEvent(new CustomEvent("alro:turn"));
      }

      // the lens: what this formation asks for, eased; the hero's ring opens as the page arrives and closes as you leave
      const want = lookOf(base === "list" ? "list" : f);
      const intro = Math.min(life / 1.6, 1);
      const heroK = base === "hero" ? intro * (1 - p) : 1;
      const kL = 1 - Math.exp(-dt * 3);
      look[0] += (want[0] * heroK - look[0]) * kL;
      look[1] += (want[1] * heroK - look[1]) * kL;
      look[2] += (want[2] - look[2]) * kL;
      compMat.uniforms.appear.value = look[0];
      compMat.uniforms.prism.value = look[1];
      compMat.uniforms.edges.value = look[2];

      camX += (ptrX * 0.35 - camX) * 0.05;
      camY += (-ptrY * 0.25 - camY) * 0.05;
      camera.position.x = camX;
      camera.position.y = camY;
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      ctx.t = t;
      ctx.p = p;
      ctx.k = k;
      ctx.aspect = w / h;
      const ppu = pxPerUnit();
      items.forEach((it, i) => {
        if (t >= it.at) it.form = it.next;
        ctx.i = i;
        FORMS[it.form](it.tgt, ctx);
        const listRow = LIST.indexOf(it.form);
        const pool = listRow >= 0 ? lists[k] : null;
        const tx = pool ? tex[pool[i % pool.length]] : tex[i % tex.length];
        if (it.mat.uniforms.uMap.value !== tx) it.mat.uniforms.uMap.value = tx;

        const m = it.mesh;
        const kf = still ? 1 : 1 - Math.exp(-dt * it.speed);
        m.position.lerp(it.tgt.p, kf);
        m.quaternion.slerp(it.tgt.q, kf);
        const s = m.scale.x + (it.tgt.s - m.scale.x) * kf;
        m.scale.setScalar(s);
        m.visible = s > 0.01;
        m.updateMatrixWorld();

        // its speed across the screen, in its own axes: paper bends across the way it goes, and sways
        c0.copy(m.position).project(camera);
        ax.set(W * 0.5, 0, 0).applyMatrix4(m.matrixWorld).project(camera).sub(c0);
        ay.set(0, 0.5, 0).applyMatrix4(m.matrixWorld).project(camera).sub(c0);
        cur2.set(c0.x, c0.y);
        if (it.has && dt > 0) {
          const dx = cur2.x - it.prev.x, dy = cur2.y - it.prev.y;
          const pxs = (Math.hypot(dx * w, dy * h) / 2) / dt;
          it.sp += (pxs - it.sp) * 0.15;
          const det = ax.x * ay.y - ax.y * ay.x;
          if (Math.abs(det) > 1e-5 && pxs > 5) {
            const vu = (dx * ay.y - dy * ay.x) / det, vv = (ax.x * dy - ax.y * dx) / det;
            const a = Math.atan2(vv, vu);
            let da = a - it.ax;
            while (da > Math.PI) da -= Math.PI * 2;
            while (da < -Math.PI) da += Math.PI * 2;
            it.ax += da * 0.1;
          }
        }
        it.prev.copy(cur2);
        it.has = true;
        const amt = Math.min(it.sp / 2400, 1) * (ppu / 127);
        const idle = it.form === "hero" || it.form === "cta" ? 0.35 : 0.12;
        const curl = it.form === "wall" ? -0.55 : it.form === "drum" ? 0.4 : 0;
        it.sway += dt * (1.2 + 4 * amt);
        it.mat.uniforms.uBend.value = 1.1 * amt + idle * 0.25 * Math.sin(t * 0.7 + i) + curl;
        it.mat.uniforms.uAxis.value = curl !== 0 && amt < 0.15 ? 0 : it.ax;
        it.mat.uniforms.uFlutter.value = 0.05 * (amt + idle * 0.4);
        it.mat.uniforms.uPhase.value = it.sway;
        it.mat.uniforms.uClip.value = it.form === "wall" && w / h >= 0.9 ? w * 0.52 * dpr : 1e6;
      });

      // the wake
      sinceStroke += dt;
      let force: [number, number] = [0, 0];
      let from: [number, number] = [0, 0], to: [number, number] = [0, 0];
      if (ptr.active && !still) {
        const at: [number, number] = [ptr.x, h - ptr.y];
        from = lastStroke ?? at;
        to = at;
        lastStroke = at;
        const sp = Math.hypot(ptr.vx, ptr.vy);
        if (sp >= 12 && performance.now() - ptr.t < 80) {
          sinceStroke = 0;
          const cap = Math.min(1, 1700 / sp);
          force = [ptr.vx * cap, -ptr.vy * cap];
        }
      } else lastStroke = null;
      const live = sinceStroke < 0.35 * 7;
      if (live) {
        wakeMat.uniforms.field.value = wa.texture;
        wakeMat.uniforms.dt.value = dt;
        wakeMat.uniforms.from.value.set(...from);
        wakeMat.uniforms.to.value.set(...to);
        wakeMat.uniforms.force.value.set(...force);
        quad.material = wakeMat;
        renderer.setRenderTarget(wb);
        renderer.render(flat, flatCam);
        [wa, wb] = [wb, wa];
      }
      compMat.uniforms.stirred.value = live ? 1 : 0;
      compMat.uniforms.wake.value = wa.texture;
      compMat.uniforms.nose.value.set(ptr.x * dpr, (h - ptr.y) * dpr);

      // the cards into the sheets, the sheets through the lens onto the page
      renderer.setRenderTarget(sheets);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.setClearColor(GROUND_HEX, 1);
      quad.material = compMat;
      renderer.render(flat, flatCam);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onPtr);
      document.removeEventListener("pointerleave", onLeave);
      removeEventListener("resize", resize);
      items.forEach((it) => it.mat.dispose());
      geo.dispose();
      tex.forEach((x) => x.dispose());
      sheets.dispose();
      wa.dispose();
      wb.dispose();
      renderer.dispose();
    };
  }, [cards, lists]);

  return <canvas ref={ref} className="stage" aria-hidden="true" />;
}
