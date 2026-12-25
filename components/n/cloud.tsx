"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "@/lib/logo-paths";

const vert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const frag = /* glsl */ `
uniform sampler2D uScene;   // the work under the cloud, in full colour
uniform sampler2D uMask;    // where the cloud has been cleared: white is clear
uniform sampler2D uGhost;   // the same template, over and over, drifting in the cloud
uniform vec2 uFit;          // scales the scene's uv so it covers the screen
uniform float uT;
uniform float uAspect;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

void main() {
  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  // the vapour: two layers of noise drifting at different speeds, warped into each other
  vec2 w = vec2(fbm(p * 1.6 + vec2(uT * 0.02, 0.0)), fbm(p * 1.6 + vec2(4.3, uT * 0.015)));
  float c = fbm(p * 2.2 + w * 1.4 + vec2(uT * 0.035, uT * 0.01));
  vec3 fog = mix(vec3(0.80, 0.82, 0.85), vec3(0.985, 0.985, 0.99), smoothstep(0.25, 0.8, c));

  // websites that all look the same, faint, drifting slowly through it
  vec2 gp = vec2(vUv.x * uAspect * 0.9 + uT * 0.012, vUv.y * 0.9 - uT * 0.004);
  float ghost = texture2D(uGhost, fract(gp)).a;
  fog = mix(fog, vec3(0.55, 0.57, 0.61), ghost * 0.32 * smoothstep(0.2, 0.7, c));

  // cleared: the mask, broken up by the vapour's own noise so the edge is mist, not an eraser
  float m = texture2D(uMask, vUv).r;
  float edge = (fbm(p * 7.0 + uT * 0.05) - 0.5) * 0.42;
  float clear = smoothstep(0.38, 0.66, m + edge);
  // a brighter lip of vapour where it is thinning
  float lip = smoothstep(0.18, 0.45, m + edge) * (1.0 - clear);
  fog += lip * 0.06;

  vec2 su = (vUv - 0.5) * uFit + 0.5;
  vec3 scene = texture2D(uScene, su).rgb;
  gl_FragColor = vec4(mix(fog, scene, clear), 1.0);
}`;

/** A generic website, drawn once in thin grey lines: a bar, a hero, three cards, a button. */
function ghostSheet() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1024;
  const x = c.getContext("2d")!;
  x.strokeStyle = "rgba(0,0,0,1)";
  x.lineWidth = 3;
  const site = (ox: number, oy: number, s: number) => {
    const r = (a: number, b: number, w: number, h: number, rr = 10) => {
      x.beginPath();
      x.roundRect(ox + a * s, oy + b * s, w * s, h * s, rr * s);
      x.stroke();
    };
    r(0, 0, 400, 260, 14);
    r(16, 14, 60, 12, 4);
    for (let i = 0; i < 3; i++) r(240 + i * 40, 16, 28, 8, 3);
    r(40, 54, 220, 22, 6);
    r(40, 84, 160, 22, 6);
    r(40, 118, 90, 26, 13);
    for (let i = 0; i < 3; i++) r(40 + i * 112, 170, 96, 70, 8);
  };
  site(40, 60, 1);
  site(560, 300, 0.85);
  site(120, 560, 0.9);
  site(620, 720, 0.7);
  return c;
}

/**
 * The cloud moment, alone: a real project in full colour under a drifting cloud full of identical
 * websites. The cursor or a finger thins the cloud where it goes (it slowly closes again); after a
 * few strokes, or as soon as the visitor keeps scrolling, the rest opens by itself in the shape of
 * the A. Vertical swipes always scroll. It never locks anything.
 */
export function ClearTheCloud({ scene, title, line }: { scene: string; title: string; line: string }) {
  const host = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [opened, setOpened] = useState(false);
  const openRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = cv.current!, root = host.current!;
    const section = root.closest<HTMLElement>("section") ?? root;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);

    // the mask the strokes paint into, small on purpose: the shader's noise gives the edge its detail
    const MW = 256;
    let MH = 256;
    const mask = document.createElement("canvas");
    const mx = mask.getContext("2d")!;
    const maskTex = new THREE.CanvasTexture(mask);
    maskTex.minFilter = maskTex.magFilter = THREE.LinearFilter;
    const ghostTex = new THREE.CanvasTexture(ghostSheet());
    ghostTex.wrapS = ghostTex.wrapT = THREE.RepeatWrapping;
    const sceneTex = new THREE.TextureLoader().load(scene, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      fit();
    });
    sceneTex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag,
      uniforms: { uScene: { value: sceneTex }, uMask: { value: maskTex }, uGhost: { value: ghostTex }, uFit: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uAspect: { value: 1 } },
      depthTest: false, depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    quad.frustumCulled = false;
    const scn = new THREE.Scene();
    scn.add(quad);
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let W = 0, H = 0;
    const fit = () => {
      const img = sceneTex.image as HTMLImageElement | undefined;
      const ia = img ? img.width / img.height : 1.6, sa = W / Math.max(H, 1);
      mat.uniforms.uFit.value.set(sa > ia ? 1 : sa / ia, sa > ia ? ia / sa : 1);
    };
    const size = () => {
      const r = root.getBoundingClientRect();
      W = r.width;
      H = r.height;
      renderer.setSize(W, H, false);
      mat.uniforms.uAspect.value = W / Math.max(H, 1);
      MH = Math.max(64, Math.round((MW * H) / Math.max(W, 1)));
      mask.width = MW;
      mask.height = MH;
      mx.fillStyle = "#000";
      mx.fillRect(0, 0, MW, MH);
      fit();
    };
    size();
    addEventListener("resize", size);

    // strokes: a soft round puff, laid along the way the pointer went
    let last: [number, number] | null = null, travelled = 0, open = 0, opening = false;
    const puff = (x: number, y: number, r: number) => {
      const g = mx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      mx.fillStyle = g;
      mx.beginPath();
      mx.arc(x, y, r, 0, Math.PI * 2);
      mx.fill();
    };
    const toMask = (e: PointerEvent): [number, number] => {
      const r = root.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * MW, ((e.clientY - r.top) / r.height) * MH];
    };
    let touchStart: [number, number] | null = null, sideways = false;
    const onDown = (e: PointerEvent) => {
      const p = toMask(e);
      touchStart = [e.clientX, e.clientY];
      sideways = false;
      puff(p[0], p[1], MW * 0.09);
      last = p;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        // on a phone only sideways strokes clear; up and down is the page's
        if (!touchStart) return;
        if (!sideways) {
          const dx = Math.abs(e.clientX - touchStart[0]), dy = Math.abs(e.clientY - touchStart[1]);
          if (dy > dx && dy > 8) return;
          if (dx > 8) sideways = true;
          else return;
        }
      }
      const p = toMask(e);
      if (last) {
        const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
        const steps = Math.max(1, Math.ceil(d / 3));
        for (let i = 1; i <= steps; i++) puff(last[0] + ((p[0] - last[0]) * i) / steps, last[1] + ((p[1] - last[1]) * i) / steps, MW * 0.08);
        travelled += d;
      }
      last = p;
      // a few strokes are enough: the rest opens by itself
      if (!opening && travelled > MW * 5) beginOpen();
    };
    const onUp = () => {
      last = null;
      touchStart = null;
    };
    const onLeave = () => (last = null);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    root.addEventListener("pointerleave", onLeave);

    // the A: the cloud opening in its shape, from small to past the edges of the screen
    const [vx, vy, vw, vh] = SYMBOL_VIEWBOX.split(" ").map(Number);
    const paths = SYMBOL_PATHS.map((d) => new Path2D(d));
    const drawA = (k: number) => {
      const s = (MH * (0.25 + k * k * 7)) / vh;
      mx.save();
      mx.translate(MW / 2, MH * 0.52);
      mx.scale(s, s);
      mx.translate(-(vx + vw / 2), -(vy + vh / 2));
      mx.fillStyle = `rgba(255,255,255,${Math.min(1, 0.25 + k * 1.5)})`;
      for (const p of paths) mx.fill(p);
      mx.restore();
    };
    function beginOpen() {
      if (opening) return;
      opening = true;
      setOpened(true);
    }
    openRef.current = beginOpen;

    let raf = 0, prev = 0, t = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 0.016;
      prev = now;
      if (!still) t += dt;
      // keep scrolling and it opens by itself
      const sb = section.getBoundingClientRect();
      if (!opening && sb.top < -innerHeight * 0.18) beginOpen();
      if (opening) {
        open = Math.min(1, open + dt * (still ? 4 : 0.55));
        drawA(open * (2 - open));
        // once the A has opened it, what is left of the cloud thins away too
        if (open > 0.7) {
          mx.fillStyle = `rgba(255,255,255,${((open - 0.7) * 0.12).toFixed(3)})`;
          mx.fillRect(0, 0, MW, MH);
        }
      } else {
        // the cloud closes back in, slowly, over what was cleared
        mx.fillStyle = "rgba(0,0,0,0.012)";
        mx.fillRect(0, 0, MW, MH);
      }
      maskTex.needsUpdate = true;
      mat.uniforms.uT.value = t;
      renderer.render(scn, cam);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("pointerup", onUp);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      renderer.dispose();
      mat.dispose();
      maskTex.dispose();
      ghostTex.dispose();
      sceneTex.dispose();
    };
  }, [scene]);

  return (
    <div className={`ctc${opened ? " is-open" : ""}`} ref={host}>
      <canvas ref={cv} className="ctc-canvas" aria-hidden="true" />
      <div className="ctc-words">
        <h2 className="ctc-h">Go on. Clear it.</h2>
        <p className="ctc-p">We start with your brand, not a layout. Then we build something only you could have.</p>
        <button type="button" className="ctc-btn" onClick={() => openRef.current()}>Clear the cloud</button>
      </div>
      <div className="ctc-cap" aria-live="polite">
        <h3>{title}</h3>
        <p>{line}</p>
      </div>
    </div>
  );
}
