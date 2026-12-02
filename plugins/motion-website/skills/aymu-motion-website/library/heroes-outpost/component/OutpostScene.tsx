import { Fragment, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { cardArt, mapCanvas, windowCookie, woodCanvas } from './canvas';
import { dust, key, mapSheet, mist, mug, pencil, steam } from './props';
import { formatStay, type booking as Booking, type stay as Stay } from './data';

type Props = {
  /** 16:10 crop of one photo: the print on the card and the landscape the camera dives into. Optional: without it the section shows a neutral slot. */
  print?: string;
  alt: string;
  /** Heading element for the title. */
  headingLevel: 'h1' | 'h2';
  /** Unique id for the title (aria-labelledby on the section root). */
  titleId: string;
  eyebrow: string;
  title: string;
  body: string;
  finale: string;
  booking: typeof Booking;
  stay: typeof Stay;
  chapters: string[];
  cta: { label: string; href: string };
  secondary: { label: string; href: string };
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Scroll beats: 0–0.35 the card types, 0.35–0.70 the dive, 0.70–1 the stay. */
const B2 = 0.35, B3 = 0.7;

/**
 * Outpost: a 3D tabletop fly-through. A dimly lit oak table with a paper booking card; scrolling
 * glides the camera to the card (which types itself and gets stamped), dives into the photo
 * printed on it until the landscape fills the screen, then holds there with mist and depth
 * parallax while the booking chips count up. All copy is DOM text. The section's inline script
 * sets data-scene only when WebGL2 is available and motion is allowed; otherwise this renders the
 * static view: the full photo with the headline and the booking panel.
 */
export default function OutpostScene(p: Props) {
  const host = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  const cueBar = useRef<HTMLSpanElement>(null);
  const chap = useRef<HTMLDivElement>(null);
  const chapList = useRef<HTMLUListElement>(null);
  const segs = useRef<(HTMLSpanElement | null)[]>([]);
  const fin = useRef<HTMLDivElement>(null);
  const finWords = useRef<(HTMLSpanElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLDivElement | null)[]>([]);
  const nums = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const wrap = host.current, canvas = cv.current, section = wrap?.closest('section');
    if (!wrap || !canvas || !section || section.dataset.scene !== '1') return;
    let raf = 0, dead = false, visible = true;
    let target = 0, ps = 0, prev = performance.now();
    let mx = 0, my = 0, sx = 0, sy = 0, hasPointer = false;
    let revealAt = 0;
    let three: null | ((now: number, t: number) => void) = null;
    let cleanup3 = () => {};

    const readScroll = () => { const b = wrap.getBoundingClientRect(); const run = b.height - innerHeight; target = clamp(-b.top / (run > 0 ? run : 1)); };
    const onMove = (e: PointerEvent) => { mx = (e.clientX / innerWidth) * 2 - 1; my = -((e.clientY / innerHeight) * 2 - 1); hasPointer = true; };
    readScroll(); ps = target;
    addEventListener('scroll', readScroll, { passive: true });
    addEventListener('resize', readScroll);
    section.addEventListener('pointermove', onMove);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(wrap);

    // DOM layers, driven by the damped scroll progress every frame.
    const dom = (now: number) => {
      const P = ps;
      const io_ = 1 - sm(0.015, 0.11, P);
      if (intro.current) { intro.current.style.opacity = String(io_); intro.current.style.transform = `translateY(${(-P * 160).toFixed(1)}px)`; intro.current.style.visibility = io_ < 0.01 ? 'hidden' : ''; }
      if (cue.current) cue.current.style.opacity = String(1 - sm(0, 0.04, P));
      if (cueBar.current) cueBar.current.style.transform = `translateY(${(((now / 1400) % 1) * 200 - 100).toFixed(1)}%)`;
      const idx = P < 0.03 ? 0 : P < B2 ? 1 : P < B3 ? 2 : 3;
      if (chapList.current) chapList.current.style.transform = `translateY(${(-idx * 100) / p.chapters.length}%)`;
      const spans = [[0, 0.03], [0.03, B2], [B2, B3], [B3, 0.86]];
      segs.current.forEach((s, i) => { if (s) s.style.transform = `scaleX(${clamp((P - spans[i][0]) / (spans[i][1] - spans[i][0])).toFixed(3)})`; });
      const fo = sm(B3, 0.77, P);
      if (fin.current) { fin.current.style.opacity = String(fo); fin.current.style.visibility = fo < 0.01 ? 'hidden' : 'visible'; }
      finWords.current.forEach((w, i) => { if (w) w.style.transform = `translateY(${((1 - ease(sm(B3 + i * 0.018, 0.8 + i * 0.018, P))) * 115).toFixed(1)}%)`; });
      if (panel.current) { panel.current.style.pointerEvents = fo > 0.9 ? 'auto' : 'none'; }
      chips.current.forEach((c, i) => { if (c) { const k = ease(sm(0.73 + i * 0.025, 0.83 + i * 0.025, P)); c.style.opacity = String(k); c.style.transform = `translateY(${((1 - k) * 28).toFixed(1)}px)`; } });
      if (P > 0.74 && !revealAt) revealAt = now; else if (P < 0.7) revealAt = 0;
      const ck = revealAt ? ease(clamp((now - revealAt - 250) / 1500)) : 0;
      p.stay.forEach((s, i) => { const el = nums.current[i]; if (el) el.textContent = formatStay(s.value * ck, s.format); });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      ps += (target - ps) * (1 - Math.exp(-dt * 5.5));
      if (hasPointer) { sx += (mx - sx) * (1 - Math.exp(-dt * 3)); sy += (my - sy) * (1 - Math.exp(-dt * 3)); }
      if (!visible) return;
      dom(now);
      three?.(now, now / 1000);
    };
    raf = requestAnimationFrame(frame);

    // WebGL failed or the context was lost: stop the loop and hand back the static view as rendered.
    const fallback = () => {
      cancelAnimationFrame(raf); cleanup3(); cleanup3 = () => {}; three = null; delete section.dataset.scene;
      [intro.current, cue.current, cueBar.current, chapList.current, fin.current, panel.current, ...segs.current, ...finWords.current, ...chips.current].forEach((el) => el?.removeAttribute('style'));
      p.stay.forEach((st, i) => { const el = nums.current[i]; if (el) el.textContent = formatStay(st.value, st.format); });
    };

    const init = async () => {
      const phone = innerWidth < 768;
      const dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, powerPreference: 'high-performance' });
      renderer.setPixelRatio(dpr);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
      const aniso = renderer.capabilities.getMaxAnisotropy();

      // Nothing blocks the first frame: the print and the card fonts arrive while the lights come up.
      const fontsReady = Promise.all([
        document.fonts.load('400 120px "Instrument Serif"'),
        document.fonts.load('600 48px "Inter Tight Variable"'),
        document.fonts.load('800 74px "Archivo Variable"'),
      ]).catch(() => []);
      const photo = new THREE.Texture(); photo.colorSpace = THREE.SRGBColorSpace; photo.anisotropy = aniso;
      if (p.print) {
        const shot = new Image(); shot.crossOrigin = 'anonymous'; shot.decoding = 'async'; shot.src = p.print;
        shot.decode().then(() => { if (dead) return; photo.image = shot; photo.needsUpdate = true; }).catch(() => {});
      } else {
        // Neutral photo slot: flat tone bands (sky, ridge, water) in the section's own colours.
        const slot = document.createElement('canvas'); slot.width = 640; slot.height = 400;
        const g = slot.getContext('2d')!;
        g.fillStyle = '#3a3a36'; g.fillRect(0, 0, 640, 400);
        g.fillStyle = '#2b2b28'; g.beginPath(); g.moveTo(0, 250); g.lineTo(220, 120); g.lineTo(360, 210); g.lineTo(470, 150); g.lineTo(640, 240); g.lineTo(640, 400); g.lineTo(0, 400); g.fill();
        g.fillStyle = '#22221f'; g.fillRect(0, 290, 640, 110);
        photo.image = slot; photo.needsUpdate = true;
      }

      const scene = new THREE.Scene();
      const night = new THREE.Color(0x0c0907);
      scene.background = night; scene.fog = new THREE.Fog(night, 4.2, 10);
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.16;

      // Window light: a spot with a mullion cookie, so pane shadows fall across the table.
      const cookie = new THREE.CanvasTexture(windowCookie(512));
      const sun = new THREE.SpotLight(0xffd0a0, 85, 0, 0.44, 0.75, 2);
      sun.position.set(-2.9, 3.8, -2.3); sun.target.position.set(0.45, 0, -0.05);
      sun.map = cookie; sun.castShadow = true;
      sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
      sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.012; sun.shadow.radius = 5;
      sun.shadow.camera.near = 2; sun.shadow.camera.far = 9;
      scene.add(sun, sun.target);
      const hemi = new THREE.HemisphereLight(0x8fa3bb, 0x2a1a10, 0.28); scene.add(hemi);

      // Oak table.
      const woodTex = new THREE.CanvasTexture(woodCanvas(phone ? 1024 : 2048, phone ? 512 : 1024));
      woodTex.colorSpace = THREE.SRGBColorSpace; woodTex.anisotropy = aniso;
      const bump = new THREE.CanvasTexture(woodTex.image as HTMLCanvasElement); bump.anisotropy = aniso;
      const table = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: bump, bumpScale: 1.2, roughness: 0.58 }));
      table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);

      // Booking card: lifts a little at the right edge, like paper does.
      let typedPrev = -1;
      const curl = (x: number, z: number) => 0.045 * Math.pow(clamp((x - 0.25) / 0.55), 2.2) * (0.55 + 0.45 * clamp((0.5 - z) / 1)) + 0.003 * (z / 0.5) ** 2;
      const bend = (geo: THREE.BufferGeometry, lift: number, ox = 0, oz = 0) => {
        const a = geo.attributes.position;
        for (let i = 0; i < a.count; i++) a.setY(i, lift + curl(a.getX(i) + ox, a.getZ(i) + oz));
        geo.computeVertexNormals(); return geo;
      };
      const card = cardArt(p.booking, phone ? 640 : 1280);
      card.draw(0, 0, false);
      fontsReady.then(() => { typedPrev = -1; });
      const cardTex = new THREE.CanvasTexture(card.canvas); cardTex.colorSpace = THREE.SRGBColorSpace; cardTex.anisotropy = aniso;
      const g = new THREE.Group(); g.position.set(0.15, 0, 0.05); g.rotation.y = -0.14; scene.add(g);
      const cardGeo = new THREE.PlaneGeometry(1.6, 1, 48, 30); cardGeo.rotateX(-Math.PI / 2); bend(cardGeo, 0.004);
      const cardMat = new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.82, side: THREE.DoubleSide }); cardMat.shadowSide = THREE.DoubleSide;
      const cardMesh = new THREE.Mesh(cardGeo, cardMat); cardMesh.castShadow = cardMesh.receiveShadow = true; g.add(cardMesh);

      // The print: its own plane over the card's window, full-resolution photo, with a depth
      // offset (foreground rocks move most, sky least) and a blend to the raw photo for beat 4.
      const PX = -0.34, PZ = -0.19, PW = 0.8, PH = 0.5;
      const printGeo = new THREE.PlaneGeometry(PW, PH, 24, 16); printGeo.rotateX(-Math.PI / 2);
      bend(printGeo, 0.0052, PX, PZ); printGeo.translate(PX, 0, PZ);
      const U = { uRaw: { value: 0 }, uOff: { value: new THREE.Vector2() }, uScale: { value: 0.94 }, uDim: { value: 0.74 }, uTime: { value: 0 } };
      const printMat = new THREE.MeshStandardMaterial({ map: photo, roughness: 0.36 });
      printMat.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U);
        s.fragmentShader = s.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uRaw; uniform vec2 uOff; uniform float uScale; uniform float uDim; uniform float uTime;')
          .replace('#include <map_fragment>', `
            vec2 pu = .5 + (vMapUv - .5) * uScale;
            float depth = 1. - smoothstep(.12, .8, pu.y);
            pu += uOff * (depth - .35);
            vec3 rawTex = texture2D(map, pu).rgb;
            diffuseColor.rgb *= rawTex;`)
          .replace('#include <dithering_fragment>', `#include <dithering_fragment>
            float grain = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.7, vec2(12.9898, 78.233))) * 43758.5453) - .5;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(rawTex * uDim, 1.)).rgb + grain * .035, uRaw);`);
      };
      const printMesh = new THREE.Mesh(printGeo, printMat); printMesh.receiveShadow = true; g.add(printMesh);

      // Mist over the print, at three heights: real parallax once the camera is inside.
      const mists = [[0.1, 1.1, 0.42, 0.7], [0.24, 1.0, 0.4, 0.5], [0.38, 0.9, 0.36, 0.35]].map(([y, w, h, a], i) => {
        const m = mist(w, h, i * 3.1); m.position.set(PX, 0.006 + y * 0.8, PZ - 0.1); (m.userData as { a: number }).a = a; g.add(m); return m;
      });

      // Props.
      const mapTex = new THREE.CanvasTexture(mapCanvas(1024, 720)); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = aniso;
      const sheet = mapSheet(mapTex); sheet.position.set(-1.6, 0, -0.75); sheet.rotation.y = 0.42; scene.add(sheet);
      const cup = mug(); cup.position.set(1.18, 0, -0.9); cup.rotation.y = 2.2; scene.add(cup);
      const wisp = steam(); wisp.position.set(1.18, 0.6, -0.9); scene.add(wisp);
      const k = key(); k.position.set(0.55, 0, 0.88); k.rotation.y = 0.5; scene.add(k);
      const pen = pencil(); pen.position.set(-1.25, 0, 0.82); pen.rotation.y = -0.35; scene.add(pen);
      const motes = dust(phone ? 140 : 320); scene.add(motes);
      const moteMat = motes.material as THREE.ShaderMaterial; moteMat.uniforms.uPx.value = dpr;

      const cam = new THREE.PerspectiveCamera(phone ? 40 : 30, 1, 0.02, 30);

      // Camera keyframes in the card's frame: overview, reading, above the print, inside it.
      g.updateMatrixWorld();
      const L = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(g.matrixWorld);
      const cardNorth = new THREE.Vector3(0, 0, -1).applyQuaternion(g.quaternion);
      const look = (pos: THREE.Vector3, tgt: THREE.Vector3, up: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(pos, tgt, up));
      const K = { p0: new THREE.Vector3(), t0: new THREE.Vector3(), q0: new THREE.Quaternion(), p1: new THREE.Vector3(), q1: new THREE.Quaternion(), p2: new THREE.Vector3(), q2: new THREE.Quaternion(), p3: new THREE.Vector3() };
      const worldUp = new THREE.Vector3(0, 1, 0);
      const layout = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
        renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
        const asp = cam.aspect, tanH = Math.tan((cam.fov * Math.PI) / 360);
        const d1 = Math.max(1.15, 2.15 / asp) / (2 * tanH), e1 = (57 * Math.PI) / 180;
        const t1 = L(0, 0, phone ? 0.08 : 0.03);
        K.p1.copy(L(0, Math.sin(e1) * d1, (phone ? 0.08 : 0.03) + Math.cos(e1) * d1)); K.q1.copy(look(K.p1, t1, worldUp));
        const d0 = d1 * (phone ? 1.2 : 1.5), e0 = (36 * Math.PI) / 180, yaw = 0.24;
        K.t0.copy(phone ? L(0, 0, 0.42) : L(-0.62, 0, 0.18));
        K.p0.copy(K.t0).add(new THREE.Vector3(Math.sin(yaw) * Math.cos(e0) * d0, Math.sin(e0) * d0, Math.cos(yaw) * Math.cos(e0) * d0)); K.q0.copy(look(K.p0, K.t0, worldUp));
        // Fill: the frustum stays inside the print (minus the shader's overscan) at any aspect.
        const dF = Math.min(PH * 0.9, (PW * 0.9) / asp) / (2 * tanH);
        const half = (2 * dF * tanH * asp) / 2;
        const tx = clamp(phone ? -0.74 + 0.72 * PW : PX, PX - PW / 2 + half, PX + PW / 2 - half);
        K.p2.copy(L(tx, dF * 2.1, PZ)); K.q2.copy(look(K.p2, L(tx, 0, PZ), cardNorth));
        K.p3.copy(L(tx, 0.006 + dF, PZ));
      };
      layout();
      const ro = new ResizeObserver(() => layout()); ro.observe(canvas);

      let started = 0, caretPrev = false, stampAt = 0, stampPrev = -1, shakeAt = 0;
      const pos = new THREE.Vector3(), q = new THREE.Quaternion(), tmp = new THREE.Vector3(), right = new THREE.Vector3(), upv = new THREE.Vector3();

      three = (now, t) => {
        if (!started) { started = now; canvas.style.opacity = '1'; }
        const P = ps, intro_ = ease(clamp((now - started) / 2600));
        renderer.toneMappingExposure = 0.03 + 0.97 * ease(clamp((now - started) / 1500));

        // Camera along the keyframes.
        if (P < B2) {
          const s = ease(sm(0, B2 * 0.92, P));
          tmp.copy(K.p0).sub(K.t0).multiplyScalar(1 + 0.22 * (1 - intro_)).add(K.t0);
          pos.lerpVectors(tmp, K.p1, s); q.slerpQuaternions(K.q0, K.q1, s);
        } else if (P < 0.53) {
          const s = ease(clamp((P - B2) / (0.53 - B2)));
          pos.lerpVectors(K.p1, K.p2, s); q.slerpQuaternions(K.q1, K.q2, s);
        } else {
          const s = ease(clamp((P - 0.53) / (0.68 - 0.53)));
          pos.lerpVectors(K.p2, K.p3, s); q.copy(K.q2);
          const push = sm(B3, 1, P) * (0.08 + 0.05 * (0.5 - 0.5 * Math.cos(t * 0.45))); pos.y = 0.006 + (pos.y - 0.006) * (1 - push);
        }
        cam.quaternion.copy(q);
        right.set(1, 0, 0).applyQuaternion(q); upv.set(0, 1, 0).applyQuaternion(q);
        const amp = 0.11 - 0.1 * sm(0.4, 0.6, P);
        pos.addScaledVector(right, sx * amp).addScaledVector(upv, sy * amp * 0.6);
        // Slow handheld drift so no frame is ever still.
        pos.addScaledVector(right, Math.sin(t * 0.37) * 0.012 * (1 - sm(0.5, 0.65, P))).addScaledVector(upv, Math.sin(t * 0.29 + 1) * 0.008 * (1 - sm(0.5, 0.65, P)));
        if (shakeAt) { const e = (now - shakeAt) / 1000; pos.addScaledVector(upv, Math.sin(e * 60) * Math.exp(-e * 9) * 0.012); }
        cam.position.copy(pos);

        // Card typing and stamp.
        const typed = Math.round(sm(0.04, 0.27, P) * card.total);
        const caret = Math.floor(now / 420) % 2 === 0;
        if (P > 0.285 && !stampAt) stampAt = now; else if (P < 0.26) { stampAt = 0; shakeAt = 0; }
        const stamp = stampAt ? clamp((now - stampAt) / 420) : 0;
        if (stamp >= 1 && !shakeAt) shakeAt = now;
        if (typed !== typedPrev || caret !== caretPrev || stamp !== stampPrev) { card.draw(typed, ease(stamp), caret); cardTex.needsUpdate = true; typedPrev = typed; caretPrev = caret; stampPrev = stamp; }

        // Light breathes as clouds pass; the beam drifts.
        sun.intensity = 85 * (0.9 + 0.1 * Math.sin(t * 0.41) * Math.sin(t * 0.17 + 2));
        sun.position.x = -2.9 + Math.sin(t * 0.08) * 0.3;
        moteMat.uniforms.uTime.value = t; moteMat.uniforms.uAlpha.value = 1 - sm(0.4, 0.55, P);
        const sMat = wisp.material as THREE.ShaderMaterial; sMat.uniforms.uTime.value = t; sMat.uniforms.uAlpha.value = 1 - sm(0.3, 0.45, P);
        wisp.quaternion.copy(cam.quaternion);
        U.uRaw.value = sm(0.5, 0.67, P); U.uTime.value = t;
        U.uOff.value.set(sx * 0.02 + Math.sin(t * 0.33) * 0.009, sy * 0.012 + Math.sin(t * 0.27) * 0.006 + sm(B3, 1, P) * 0.015);
        for (const m of mists) { const mm = m.material as THREE.ShaderMaterial; mm.uniforms.uTime.value = t; mm.uniforms.uAlpha.value = sm(0.58, 0.76, P) * (m.userData as { a: number }).a; }
        renderer.render(scene, cam);
      };

      cleanup3 = () => {
        ro.disconnect(); renderer.dispose(); pmrem.dispose();
        scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose()); });
        [photo, cookie, woodTex, bump, cardTex, mapTex].forEach((x) => x.dispose());
      };
      canvas.addEventListener('webglcontextlost', fallback, { once: true });
    };

    // WebGL starts after load; the poster below shares the print's URL, so the texture reuses it.
    const start = () => { if (!dead) init().catch(fallback); };
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });

    return () => {
      dead = true; cancelAnimationFrame(raf); io.disconnect(); cleanup3();
      removeEventListener('scroll', readScroll); removeEventListener('resize', readScroll); removeEventListener('load', start);
      section.removeEventListener('pointermove', onMove);
    };
  }, [p.print]);

  const Title = p.headingLevel;
  const words = p.title.split(' ');
  const finWordsList = p.finale.split(' ');
  return (
    <div ref={host} data-outpost-run className="relative h-svh group-data-[scene]/op:h-[420svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Static view: first paint without WebGL, and the reduced-motion view. */}
        {p.print
          ? <img src={p.print} alt={p.alt} crossOrigin="anonymous" fetchPriority="high" className="absolute inset-0 size-full object-cover brightness-[0.68] group-data-[scene]/op:hidden" />
          : <div role="img" aria-label="Landscape photo placeholder" className="absolute inset-0 bg-(--color-outpost-ink,#17120e) group-data-[scene]/op:hidden" />}
        <canvas ref={cv} aria-hidden="true" className="absolute inset-0 hidden size-full opacity-0 transition-opacity duration-1000 group-data-[scene]/op:block" />

        {/* Chapter rail: four beats, the current one fills as you scroll. */}
        <div ref={chap} aria-hidden="true" className="absolute left-5 top-20 hidden items-center gap-3 rounded-(--radius-pill,999px) bg-(--color-outpost-ink,#17120e) py-2 pl-3 pr-4 sm:left-8 sm:top-24 group-data-[scene]/op:flex motion-safe:starting:opacity-0 transition-opacity delay-700 duration-700">
          <span className="flex gap-1">
            {p.chapters.map((_, i) => (
              <span key={i} className="relative h-1 w-5 overflow-hidden rounded-full bg-(--color-outpost-line,rgb(241_235_225/0.2))">
                <span ref={(el) => { segs.current[i] = el; }} className="absolute inset-0 origin-left scale-x-0 bg-(--color-outpost-paper,#f1ebe1)" />
              </span>
            ))}
          </span>
          <span className="relative block h-[1.25rem] overflow-hidden text-xs font-medium leading-[1.25rem] tracking-[0.02em]">
            <ul ref={chapList} className="transition-transform duration-700 ease-[cubic-bezier(.2,.7,.1,1)]">
              {p.chapters.map((c, i) => <li key={c} className="h-[1.25rem] whitespace-nowrap"><span className="tabular-nums text-(--color-outpost-muted,rgb(241_235_225/0.66))">0{i + 1}</span>&ensp;{c}</li>)}
            </ul>
          </span>
        </div>

        <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-(--container-site,82rem) flex-col justify-end gap-8 px-5 pb-6 sm:px-8 sm:pb-10">
          {/* Beat 1 copy. */}
          <div ref={intro} className="max-w-[46rem]">
            <p className="inline-flex items-center gap-2 rounded-(--radius-pill,999px) bg-(--color-outpost-ink,#17120e) px-3 py-1.5 text-xs font-medium motion-safe:starting:opacity-0 motion-safe:starting:translate-y-2 transition duration-700 delay-150">
              <span className="size-1.5 rounded-full bg-(--color-outpost-ember,#c4532f)" aria-hidden="true" />{p.eyebrow}
            </p>
            <Title id={p.titleId} className="mt-5 font-(family-name:--font-serif,ui-serif,Georgia,serif) text-[clamp(3.3rem,8.2vw,8.6rem)] leading-[0.92] tracking-[-0.025em] text-balance">
              {words.map((w, i) => (<Fragment key={i}>{i > 0 ? ' ' : ''}
                <span className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
                  <span className="inline-block transition-transform duration-[1200ms] ease-[cubic-bezier(.2,.75,.1,1)] motion-safe:starting:translate-y-[110%]" style={{ transitionDelay: `${250 + i * 95}ms` }}>{i === words.length - 1 ? <em>{w}</em> : w}</span>
                </span></Fragment>
              ))}
            </Title>
            <p className="mt-5 max-w-[36ch] text-base leading-relaxed text-(--color-outpost-muted,rgb(241_235_225/0.66)) sm:text-lg motion-safe:starting:opacity-0 motion-safe:starting:translate-y-3 transition duration-1000 delay-700">{p.body}</p>
          </div>

          {/* Beat 4: the stay. In the static view it sits under the headline with final numbers. */}
          <div ref={fin} className="flex flex-col gap-5 group-data-[scene]/op:absolute group-data-[scene]/op:inset-x-5 group-data-[scene]/op:bottom-6 sm:group-data-[scene]/op:inset-x-8 sm:group-data-[scene]/op:bottom-10 group-data-[scene]/op:invisible group-data-[scene]/op:opacity-0">
            <p aria-hidden="true" className="hidden font-(family-name:--font-serif,ui-serif,Georgia,serif) text-[clamp(3rem,7.6vw,8rem)] leading-[0.92] tracking-[-0.025em] group-data-[scene]/op:block">
              {finWordsList.map((w, i) => (<Fragment key={i}>{i > 0 ? ' ' : ''}
                <span className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
                  <span ref={(el) => { finWords.current[i] = el; }} className="inline-block">{i === finWordsList.length - 1 ? <em>{w}</em> : w}</span>
                </span></Fragment>
              ))}
            </p>
            <div ref={panel} className="pointer-events-auto flex flex-col gap-3 lg:flex-row lg:items-stretch">
              <dl className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:flex-1">
                {p.stay.map((s, i) => (
                  <div key={s.k} ref={(el) => { chips.current[i] = el; }} className="rounded-2xl bg-(--color-outpost-ink,#17120e) px-4 py-3 sm:px-5 sm:py-4">
                    <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-(--color-outpost-muted,rgb(241_235_225/0.66))">{s.k}</dt>
                    <dd ref={(el) => { nums.current[i] = el; }} className="mt-1 text-2xl font-semibold tabular-nums sm:text-3xl">{formatStay(s.value, s.format)}</dd>
                  </div>
                ))}
              </dl>
              <div className="grid grid-cols-2 gap-1 lg:w-56 lg:grid-cols-1">
                <a href={p.cta.href} className="flex items-center justify-center rounded-2xl bg-(--color-outpost-paper,#f1ebe1) px-5 py-3.5 text-sm font-semibold text-(--color-outpost-night,#0c0907) transition-opacity hover:opacity-90">{p.cta.label}</a>
                <a href={p.secondary.href} className="flex items-center justify-center rounded-2xl bg-(--color-outpost-ink,#17120e) px-5 py-3.5 text-sm font-medium transition-colors hover:bg-(--color-outpost-paper,#f1ebe1) hover:text-(--color-outpost-night,#0c0907)">{p.secondary.label}</a>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue. */}
        <div ref={cue} aria-hidden="true" className="absolute bottom-10 right-8 hidden items-center gap-3 text-xs font-medium tracking-[0.04em] text-(--color-outpost-muted,rgb(241_235_225/0.66)) lg:group-data-[scene]/op:flex motion-safe:starting:opacity-0 transition-opacity delay-1000 duration-700">
          Scroll to book a stay
          <span className="relative block h-10 w-px overflow-hidden bg-(--color-outpost-line,rgb(241_235_225/0.2))"><span ref={cueBar} className="absolute inset-0 bg-(--color-outpost-paper,#f1ebe1)" /></span>
        </div>
      </div>
    </div>
  );
}
