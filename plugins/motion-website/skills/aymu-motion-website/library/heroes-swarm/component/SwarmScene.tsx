import { useEffect, useRef, useState } from 'react';
import { formCanvas } from './form';

type Props = {
  /** Portrait photo URL; without it the points sample a neutral abstract form. */
  src?: string;
  alt: string;
  headingLevel: 'h1' | 'h2';
  titleId: string;
  word: string;
  eyebrow: string;
  lines: string[];
  body: string;
  tagline: string;
  cta: { label: string; href: string };
  hint: string;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * A portrait drawn by tens of thousands of WebGL2 points that take the photo's colours (or, with no
 * photo, a neutral abstract form). On load the points fly in and assemble the image; the pointer
 * pushes them aside and they spring back; scrolling through the 260svh section pulls them, with a
 * swirl, into the word. Copy is DOM text. The portrait <img> (or the flat slot without a photo) is
 * the first paint, the no-WebGL fallback and the reduced-motion view.
 */
export default function SwarmScene({ src, alt, headingLevel, titleId, word, eyebrow, lines, body, tagline, cta, hint }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const fontEl = useRef<HTMLSpanElement>(null);
  const [m, setM] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const wrap = host.current, canvas = cv.current;
    if (!wrap || !canvas) return;
    let progress = 0, raf = 0;
    const readScroll = () => {
      const b = wrap.getBoundingClientRect(); const run = b.height - innerHeight;
      progress = clamp(-b.top / (run > 0 ? run : 1)); setM(progress);
    };
    readScroll();
    addEventListener('scroll', readScroll, { passive: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => removeEventListener('scroll', readScroll);

    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return () => removeEventListener('scroll', readScroll);
    const phone = innerWidth < 768;
    const dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);

    const vs = `#version 300 es
      in vec2 pos; in vec3 col; uniform vec2 res; uniform float size; out vec3 c;
      void main(){ vec2 p = pos / res * 2. - 1.; p.y = -p.y; gl_Position = vec4(p, 0., 1.); gl_PointSize = size; c = col; }`;
    const fs = `#version 300 es
      precision mediump float; in vec3 c; out vec4 o;
      void main(){ vec2 d = gl_PointCoord - .5; if (dot(d,d) > .25) discard; o = vec4(c, 1.); }`;
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(prog, 0, 'pos'); gl.bindAttribLocation(prog, 1, 'col'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => removeEventListener('scroll', readScroll);
    const uRes = gl.getUniformLocation(prog, 'res'), uSize = gl.getUniformLocation(prog, 'size');
    const posBuf = gl.createBuffer(), colBuf = gl.createBuffer();

    let N = 0, P = new Float32Array(0), V = new Float32Array(0), A = new Float32Array(0), B = new Float32Array(0), D = new Float32Array(0), R = new Float32Array(0);
    let W = 0, H = 0, start = 0;
    const img = new Image();
    if (src) { img.crossOrigin = 'anonymous'; img.src = src; }
    // The word is drawn in the display font the section's CSS resolves (system stack without it).
    const fam = (fontEl.current && getComputedStyle(fontEl.current).fontFamily) || 'sans-serif';

    const build = async () => {
      W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      if (src) { await img.decode().catch(() => {}); if (!img.naturalWidth) return; }
      await document.fonts.load(`800 100px ${fam}`).catch(() => {});

      // Portrait box: right side on wide screens, upper centre on phones.
      const bh = phone ? H * 0.56 : H * 0.92, bw = bh * 0.78;
      const bx = phone ? (W - bw) / 2 : W * 0.66 - bw / 2, by = phone ? H * 0.08 : H * 0.06;
      const step = Math.max(2, Math.round(Math.sqrt((bw * bh) / (phone ? 20000 : 60000))));
      const cols = Math.floor(bw / step), rows = Math.floor(bh / step);
      const oc = document.createElement('canvas'); oc.width = cols; oc.height = rows;
      const o = oc.getContext('2d', { willReadFrequently: true })!;
      if (src) {
        const ia = img.naturalWidth / img.naturalHeight, ba = cols / rows;
        const sw = ia > ba ? img.naturalHeight * ba : img.naturalWidth, shh = ia > ba ? img.naturalHeight : img.naturalWidth / ba;
        o.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - shh) * 0.35, sw, shh, 0, 0, cols, rows);
      } else {
        o.drawImage(formCanvas(cols, rows), 0, 0);
      }
      const px = o.getImageData(0, 0, cols, rows).data;
      const pts: number[] = [], cs: number[] = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (l < 0.07) continue;
        pts.push(bx + x * step + (Math.random() - 0.5) * step, by + y * step + (Math.random() - 0.5) * step);
        // Lift the low-key image so the points read on the dark stage.
        cs.push(Math.min(1, Math.pow(r, 0.8) * 1.35), Math.min(1, Math.pow(g, 0.8) * 1.35), Math.min(1, Math.pow(b, 0.8) * 1.35));
      }
      N = pts.length / 2;

      // Word target: the same count of points spread over the letters.
      const tc = document.createElement('canvas'); tc.width = Math.round(W / 2); tc.height = Math.round(H / 2);
      const t = tc.getContext('2d', { willReadFrequently: true })!;
      // Draw small enough that no glyph can be clipped; the fit below scales the points up.
      const fsz = Math.min(tc.height * 0.5, tc.width / (word.length * 0.95));
      t.font = `800 ${fsz}px ${fam}`;
      t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = '#fff'; t.fillText(word, tc.width / 2, tc.height * (phone ? 0.42 : 0.46));
      const td = t.getImageData(0, 0, tc.width, tc.height).data; const tp: number[] = [];
      for (let y = 0; y < tc.height; y += 2) for (let x = 0; x < tc.width; x += 2) if (td[(y * tc.width + x) * 4 + 3] > 128) tp.push(x * 2, y * 2);
      // Fit the drawn letters to 90 % of the stage width, centred, whatever the font metrics did.
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < tp.length; i += 2) { x0 = Math.min(x0, tp[i]); x1 = Math.max(x1, tp[i]); y0 = Math.min(y0, tp[i + 1]); y1 = Math.max(y1, tp[i + 1]); }
      const fit = Math.min((W * 0.9) / (x1 - x0 || 1), (H * 0.5) / (y1 - y0 || 1));
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ty0 = H * (phone ? 0.42 : 0.45);
      for (let i = 0; i < tp.length; i += 2) { tp[i] = W / 2 + (tp[i] - cx) * fit; tp[i + 1] = ty0 + (tp[i + 1] - cy) * fit; }
      const tn = tp.length / 2;

      P = new Float32Array(N * 2); V = new Float32Array(N * 2); A = new Float32Array(pts); B = new Float32Array(N * 2); D = new Float32Array(N); R = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const k = (Math.random() * tn) | 0;
        B[i * 2] = tp[k * 2] + (Math.random() - 0.5) * 3; B[i * 2 + 1] = tp[k * 2 + 1] + (Math.random() - 0.5) * 3;
        D[i] = Math.random(); R[i] = 0.4 + Math.random() * 0.8;
        // Intro: start scattered across the stage.
        P[i * 2] = Math.random() * W; P[i * 2 + 1] = Math.random() * H;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cs), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferData(gl.ARRAY_BUFFER, P, gl.DYNAMIC_DRAW);
      start = 0; setLive(true);
    };

    let mx = -1e4, my = -1e4;
    const onMove = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; };
    const onLeave = () => { mx = my = -1e4; };
    canvas.parentElement!.addEventListener('pointermove', onMove);
    canvas.parentElement!.addEventListener('pointerleave', onLeave);

    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }); io.observe(canvas);
    let resizeT = 0;
    const ro = new ResizeObserver(() => { clearTimeout(resizeT); resizeT = window.setTimeout(build, 150); }); ro.observe(canvas);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || !N) return;
      if (!start) start = now; // the face assembles the first time the stage is on screen
      const t = now / 1000, intro = clamp((now - start) / 1800), k = 0.02 + 0.06 * intro;
      const RAD = phone ? 70 : 110, R2 = RAD * RAD;
      for (let i = 0; i < N; i++) {
        const j = i * 2;
        const mi = ease(clamp((progress - D[i] * 0.3) / 0.6));
        let tx = A[j] + (B[j] - A[j]) * mi, ty = A[j + 1] + (B[j + 1] - A[j + 1]) * mi;
        const amp = Math.sin(Math.PI * mi) * 90 * R[i];
        if (amp > 0.5) {
          const ang = Math.sin(A[j] * 0.008 + t * 0.6) * Math.cos(A[j + 1] * 0.011 - t * 0.4) * 6.283;
          tx += Math.cos(ang) * amp; ty += Math.sin(ang) * amp;
        }
        const dx = P[j] - mx, dy = P[j + 1] - my, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const d = Math.sqrt(d2) + 0.001, f = (1 - d / RAD) * 5.5; V[j] += (dx / d) * f; V[j + 1] += (dy / d) * f; }
        V[j] = (V[j] + (tx - P[j]) * k) * 0.84; V[j + 1] = (V[j + 1] + (ty - P[j + 1]) * k) * 0.84;
        P[j] += V[j]; P[j + 1] += V[j + 1];
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.043, 0.039, 0.035, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog); gl.uniform2f(uRes, W, H); gl.uniform1f(uSize, (phone ? 2.2 : 2.6) * dpr);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, colBuf); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, N);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('scroll', readScroll);
      canvas.parentElement?.removeEventListener('pointermove', onMove); canvas.parentElement?.removeEventListener('pointerleave', onLeave);
    };
  }, [src, word]);

  const Title = headingLevel;
  const copyOut = clamp(1 - m * 3.2);
  const endIn = clamp((m - 0.78) / 0.15);

  return (
    <div ref={host} className="relative h-[260svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* First paint, fallback and reduced-motion view: the photo, or a flat neutral slot. */}
        {src ? (
          <img
            src={src}
            alt={alt}
            crossOrigin="anonymous"
            className={`absolute left-1/2 top-[8%] h-[56%] w-auto -translate-x-1/2 object-cover md:left-[66%] md:top-[6%] md:h-[92%] transition-opacity duration-700 ${live ? 'opacity-0' : 'opacity-100'}`}
            style={{ aspectRatio: '0.78' }}
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className={`absolute left-1/2 top-[8%] h-[56%] -translate-x-1/2 bg-(--color-night-2,#151311) md:left-[66%] md:top-[6%] md:h-[92%] transition-opacity duration-700 ${live ? 'opacity-0' : 'opacity-100'}`}
            style={{ aspectRatio: '0.78' }}
          />
        )}
        <span ref={fontEl} aria-hidden="true" className="hidden font-(family-name:--font-display,ui-sans-serif,system-ui,sans-serif)" />
        <canvas ref={cv} aria-hidden="true" className={`absolute inset-0 size-full transition-opacity duration-500 ${live ? 'opacity-100' : 'opacity-0'}`} />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-(--container-site,82rem) px-5 pb-10 sm:px-8 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
          style={{ opacity: copyOut, transform: `translateY(${(-m * 60).toFixed(1)}px)` }}
          aria-hidden={copyOut < 0.05}
        >
          <p className="font-(family-name:--font-mono,ui-monospace,Menlo,monospace) text-[11px] uppercase tracking-[0.18em] text-(--color-paper-muted,rgb(243_238_230/0.62))">{eyebrow}</p>
          <Title id={titleId} className="mt-4 max-w-[9ch] font-(family-name:--font-serif,ui-serif,Georgia,serif) text-[clamp(3rem,7.4vw,7rem)] leading-[0.92] tracking-[-0.02em] text-(--color-paper,#f3eee6)">
            {lines.map((l, i) => <span key={l} className="block transition-[opacity,translate,filter] duration-900 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-safe:starting:translate-y-3.5 motion-safe:starting:opacity-0 motion-safe:starting:blur-[10px]" style={{ transitionDelay: `${300 + i * 120}ms` }}>{i === lines.length - 1 ? <em>{l}</em> : l}</span>)}
          </Title>
          <p className="mt-6 max-w-[34ch] text-base leading-relaxed text-(--color-paper-muted,rgb(243_238_230/0.62))">{body}</p>
        </div>

        <div
          className="absolute inset-x-0 bottom-[14%] flex flex-col items-center gap-5 px-5 text-center md:bottom-[16%]"
          style={{ opacity: endIn, transform: `translateY(${((1 - endIn) * 16).toFixed(1)}px)`, pointerEvents: endIn > 0.9 ? 'auto' : 'none' }}
          aria-hidden={endIn < 0.9}
        >
          <p className="font-(family-name:--font-mono,ui-monospace,Menlo,monospace) text-xs uppercase tracking-[0.18em] text-(--color-paper,#f3eee6)">{tagline}</p>
          <a href={cta.href} tabIndex={endIn > 0.9 ? 0 : -1} className="rounded-(--radius-pill,999px) bg-(--color-paper,#f3eee6) px-6 py-3.5 text-sm font-semibold text-(--color-night,#0b0a09) transition-opacity hover:opacity-90">{cta.label}</a>
        </div>

        <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-(family-name:--font-mono,ui-monospace,Menlo,monospace) text-[11px] uppercase tracking-[0.16em] text-(--color-paper-muted,rgb(243_238_230/0.62)) max-md:hidden" style={{ opacity: clamp(1 - m * 6) }} aria-hidden="true">
          {hint}
        </p>
      </div>
    </div>
  );
}
