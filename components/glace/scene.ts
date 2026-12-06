import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

/* GLACÉ: one ice cube on a studio floor. Scroll progress p (0–1) lifts it into a hero
   float, lands it, then melts it: corners round, it slumps and spreads, a puddle grows. */

export type GlaceScene = {
  set(p: number): void;
  pointer(x: number, y: number): void;
  dispose(): void;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// cheap 3D value noise, enough to make the melt look unmachined
function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w) * 2 - 1;
}

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// camera path: [p, position, target]
const SHOTS: [number, [number, number, number], [number, number, number]][] = [
  [0.0, [0, 1.5, 7.4], [0, 1.45, 0]],
  [0.15, [2.4, 2.1, 6.4], [0, 1.3, 0]],
  [0.3, [0, 2.5, 7.2], [0, 0.95, 0]],
  [0.6, [-1.8, 3.6, 6.2], [0, 0.5, 0]],
  [0.86, [0, 7.6, 3.6], [0, 0, 0]],
  [1.0, [0, 8.5, 0.8], [0, 0, 0]],
];

export function createScene(canvas: HTMLCanvasElement, { reduced }: { reduced: boolean }): GlaceScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const BG = new THREE.Color("#05090d");
  scene.background = BG;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = env;
  scene.environmentIntensity = 1;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  /* studio: one curved sweep (floor bending up into a back wall), unlit and painted, so there's
     no horizon line. A light pool sits under the cube and a cold glow behind it for the ice to bend. */
  const FLOOR = 19, R = 4, WALL = 14, L = FLOOR + (Math.PI / 2) * R + WALL, W = 40;
  const sweepTex = canvasTexture(1024, (g, sz) => {
    g.scale(sz / W, sz / L);
    const base = g.createLinearGradient(0, 0, 0, L);
    base.addColorStop(0, "#04080b");
    base.addColorStop(14 / L, "#070e14");
    base.addColorStop(24 / L, "#0a1620");
    base.addColorStop(1, "#05090d");
    g.fillStyle = base;
    g.fillRect(0, 0, W, L);
    const glow = (y: number, r: number, stops: [number, string][]) => {
      const gr = g.createRadialGradient(W / 2, y, 0, W / 2, y, r);
      stops.forEach(([o, c]) => gr.addColorStop(o, c));
      g.fillStyle = gr;
      g.fillRect(0, 0, W, L);
    };
    glow(14, 6, [[0, "rgba(70,110,136,1)"], [0.35, "rgba(30,54,72,0.75)"], [1, "rgba(10,22,32,0)"]]);
    // the camera looks through the cube at the bend, so the glow sits there
    glow(23, 10, [[0, "rgba(150,200,226,1)"], [0.22, "rgba(44,86,112,0.95)"], [0.6, "rgba(11,24,35,0.5)"], [1, "rgba(5,9,13,0)"]]);
  });
  {
    const rows = 140, cols = 8;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= rows; i++) {
      const d = (i / rows) * L;
      let y: number, z: number;
      if (d <= FLOOR) [y, z] = [0, 14 - d];
      else if (d <= FLOOR + (Math.PI / 2) * R) {
        const a = (d - FLOOR) / R;
        [y, z] = [R - R * Math.cos(a), -5 - R * Math.sin(a)];
      } else [y, z] = [R + (d - FLOOR - (Math.PI / 2) * R), -5 - R];
      for (let j = 0; j <= cols; j++) {
        pos.push((j / cols - 0.5) * W, y, z);
        uv.push(j / cols, 1 - d / L);
      }
    }
    for (let i = 0; i < rows; i++)
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j, b = a + cols + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: sweepTex, fog: false, side: THREE.DoubleSide })));
  }

  const key = new THREE.SpotLight("#eaf5ff", 140, 0, 0.42, 1, 2);
  key.position.set(0.6, 9, 3);
  key.target.position.set(0, 0, 0);
  scene.add(key, key.target);
  const rim = new THREE.PointLight("#7fd2ff", 26, 0, 2);
  rim.position.set(-3, 3, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight("#ffffff", 0.9);
  fill.position.set(4, 6, 5);
  scene.add(fill);

  /* the cube: a subdivided box, vertices merged so the rounded edges shade smoothly */
  const raw = new THREE.BoxGeometry(2, 2, 2, 36, 36, 36);
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const geo = mergeVertices(raw);
  raw.dispose();
  const base = (geo.attributes.position.array as Float32Array).slice();
  const posAttr = geo.attributes.position as THREE.BufferAttribute;

  const frost = canvasTexture(256, (g, s) => {
    const img = g.createImageData(s, s);
    for (let i = 0; i < s * s; i++) {
      const x = i % s, y = (i / s) | 0;
      const n = (noise(x / 9, y / 9, 0.5) * 0.6 + noise(x / 3, y / 3, 3.1) * 0.4) * 0.5 + 0.5;
      const v = (n * 255) | 0;
      img.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(img, 0, 0);
  });
  frost.colorSpace = THREE.NoColorSpace;
  frost.wrapS = frost.wrapT = THREE.RepeatWrapping;

  const iceMat = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    transmission: 1,
    thickness: 1.1,
    roughness: 0.1,
    ior: 1.31,
    attenuationColor: new THREE.Color("#a9dcff"),
    attenuationDistance: 4,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    specularIntensity: 1,
    bumpMap: frost,
    bumpScale: 0.6,
    envMapIntensity: 1.6,
  });
  const ice = new THREE.Mesh(geo, iceMat);
  scene.add(ice);

  // the cloudy core and trapped air every real cube has
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, 4),
    new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#cfe9ff", emissiveIntensity: 0.25, transparent: true, opacity: 0.22, roughness: 1, depthWrite: false }),
  );
  ice.add(core);
  const bubbles = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, roughness: 0.2, depthWrite: false }),
    36,
  );
  {
    const m = new THREE.Matrix4();
    for (let i = 0; i < 36; i++) {
      const r = 0.15 + hash(i, 1, 2) * 0.45;
      const th = hash(i, 3, 4) * Math.PI * 2, ph = Math.acos(hash(i, 5, 6) * 2 - 1);
      const s = 0.012 + hash(i, 7, 8) * 0.028;
      m.compose(
        new THREE.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th)),
        new THREE.Quaternion(),
        new THREE.Vector3(s, s, s),
      );
      bubbles.setMatrixAt(i, m);
    }
  }
  ice.add(bubbles);

  /* puddle: an irregular disc, mirror-smooth so it reads by its reflections */
  const pGeo = new THREE.CircleGeometry(1, 180);
  {
    const a = pGeo.attributes.position.array as Float32Array;
    for (let i = 3; i < a.length; i += 3) {
      const ang = Math.atan2(a[i + 1], a[i]);
      const k = 1 + 0.16 * noise(Math.cos(ang) * 1.6, Math.sin(ang) * 1.6, 7.3) + 0.05 * noise(Math.cos(ang) * 5, Math.sin(ang) * 5, 2);
      a[i] *= k;
      a[i + 1] *= k;
    }
  }
  const puddle = new THREE.Mesh(
    pGeo,
    new THREE.MeshPhysicalMaterial({
      color: "#e4f4ff",
      transmission: 1,
      thickness: 0.12,
      ior: 1.33,
      roughness: 0.03,
      specularIntensity: 0.25,
      clearcoat: 0.35,
      clearcoatRoughness: 0,
      bumpMap: frost,
      bumpScale: 0.7,
    }),
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(0.15, 0.004, 0.1);
  scene.add(puddle);

  const shadowTex = canvasTexture(128, (g, s) => {
    const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    gr.addColorStop(0, "rgba(0,0,0,0.85)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, s, s);
  });
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  // drips that slide down the faces you can see while it melts
  const drips = Array.from({ length: 3 }, (_, i) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), iceMat);
    d.userData = { theta: 0.35 + i * 0.55, phase: i * 0.37, speed: 0.45 + i * 0.12 };
    scene.add(d);
    return d;
  });

  /* deform the cube for melt m (0 crisp → 1 gone) */
  let melt = -1;
  let dims = { h: 1, w: 1, s: 1, m: 0 };
  function deform(m: number) {
    const r = 0.09 + 0.62 * Math.pow(m, 0.8);
    const lim = 1 - r;
    const h = 1 - 0.8 * Math.pow(m, 0.85);
    const w = 1 + 0.3 * m;
    const s = 1 - 0.5 * m;
    const amp = 0.008 + 0.07 * m;
    const a = posAttr.array as Float32Array;
    for (let i = 0; i < a.length; i += 3) {
      let x = base[i], y = base[i + 1], z = base[i + 2];
      const ix = clamp(x, -lim, lim), iy = clamp(y, -lim, lim), iz = clamp(z, -lim, lim);
      const dx = x - ix, dy = y - iy, dz = z - iz;
      const l = Math.hypot(dx, dy, dz) || 1;
      x = ix + (dx / l) * r;
      y = iy + (dy / l) * r;
      z = iz + (dz / l) * r;
      const n = 1 + amp * noise(x * 1.8 + 4.2, y * 1.8, z * 1.8);
      x *= n;
      z *= n;
      const yN = (y + 1) / 2;
      const spread = 1 + 0.6 * m * Math.pow(1 - yN, 3);
      a[i] = x * w * spread * s;
      a[i + 1] = y * h * s;
      a[i + 2] = z * w * spread * s;
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    core.scale.set(w * s * (1 - m * 0.6), h * s * (1 - m * 0.4), w * s * (1 - m * 0.6));
    bubbles.scale.copy(core.scale);
    dims = { h, w, s, m };
  }

  /* state */
  let target = 0, p = 0;
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  let raf = 0, last = performance.now(), clock = 0, running = true;
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();

  function shot(v: number) {
    let i = 0;
    while (i < SHOTS.length - 2 && v > SHOTS[i + 1][0]) i++;
    const [p0, a0, t0] = SHOTS[i], [p1, a1, t1] = SHOTS[i + 1];
    const k = smooth(p0, p1, v);
    camPos.set(lerp(a0[0], a1[0], k), lerp(a0[1], a1[1], k), lerp(a0[2], a1[2], k));
    camTgt.set(lerp(t0[0], t1[0], k), lerp(t0[1], t1[1], k), lerp(t0[2], t1[2], k));
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the cube a similar size on tall screens
    camera.fov = camera.aspect < 1 ? Math.min(58, 30 / Math.pow(camera.aspect, 0.85)) : 30;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!running) return;
    clock += reduced ? 0 : dt;
    p += (target - p) * (1 - Math.exp(-dt * 7));
    ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 4));
    ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 4));

    const land = smooth(0.17, 0.3, p);
    const m = clamp((p - 0.3) / 0.56);
    if (Math.abs(m - melt) > 0.0008) {
      deform(m);
      melt = m;
    }
    const { h, w, s } = dims;
    const gone = smooth(0.86, 0.93, p); // the last sliver evaporates
    ice.visible = gone < 1;
    ice.scale.setScalar(1 - gone * 0.9);

    const hover = (0.55 + Math.sin(clock * 1.3) * 0.06) * (1 - land);
    ice.position.y = h * s * (1 - gone * 0.9) + hover;
    const spin = clock * 0.28 + p * 7;
    ice.rotation.set(lerp(0.42 + ptr.y * 0.2, 0, land), lerp(spin + ptr.x * 0.4, 0.62, land), lerp(0.18, 0, land));

    const sw = 2.4 * w * s * (1 + 0.6 * m);
    shadow.scale.set(sw * (1 + hover), sw * (1 + hover), 1);
    (shadow.material as THREE.MeshBasicMaterial).opacity = lerp(0.35, 0.7, land) * (1 - gone);

    const pg = smooth(0.3, 1, p);
    puddle.visible = pg > 0.001;
    puddle.scale.setScalar(0.3 + 1.25 * pg);

    // drips run down the camera-facing faces while there's a cube to drip from
    const dripOn = m > 0.04 && m < 0.85 && !reduced;
    for (const d of drips) {
      const u = d.userData as { theta: number; phase: number; speed: number };
      d.visible = dripOn;
      if (!dripOn) continue;
      const t = (clock * u.speed + u.phase) % 1;
      const yN = 1 - t * t;
      const top = 2 * h * s;
      const half = w * s * (1 + 0.6 * m * Math.pow(1 - yN, 3)) + 0.04;
      const th = u.theta + ice.rotation.y - 0.62;
      d.position.set(Math.sin(th) * half, Math.max(0.03, yN * top * 0.85), Math.cos(th) * half);
      d.scale.set(1, 1 + t * 0.8, 1);
    }

    shot(p);
    camera.position.copy(camPos).add(new THREE.Vector3(ptr.x * 0.35, ptr.y * 0.2, 0).multiplyScalar(1 - smooth(0.7, 1, p)));
    camera.lookAt(camTgt);
    renderer.render(scene, camera);
  }

  const onVis = () => {
    running = !document.hidden;
    last = performance.now();
  };
  document.addEventListener("visibilitychange", onVis);
  raf = requestAnimationFrame(frame);

  return {
    set(v) {
      target = clamp(v);
    },
    pointer(x, y) {
      ptr.tx = x;
      ptr.ty = y;
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((mm) => mm.dispose());
      });
      [sweepTex, frost, shadowTex, env].forEach((t) => t.dispose());
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
