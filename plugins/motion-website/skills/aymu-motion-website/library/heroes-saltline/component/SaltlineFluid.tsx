import { useEffect, useRef } from 'react';

type Props = {
  /**
   * The same photo the section shows as its first paint (needs CORS, e.g. images.unsplash.com).
   * Optional: without it the water runs over a procedural sea texture of flat deep blue bands.
   */
  src?: string;
  /** How far the water pushes the photo, in UV units per unit of velocity. */
  strength?: number;
  /** Uniform dim on the photo so overlaid copy stays readable (1 = none). */
  dim?: number;
};

/**
 * Procedural stand-in for the photo: wavy bands of flat deep blue tones, so stirring the water
 * still visibly displaces something when no photo is passed. Drawn once, 640 x 400.
 */
function seaCanvas() {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 400;
  const g = c.getContext('2d');
  if (!g) return c;
  const tones = ['#0a2230', '#0d2b3c', '#103447', '#0b2635', '#123a4e', '#0e2f41'];
  g.fillStyle = tones[0]; g.fillRect(0, 0, 640, 400);
  for (let i = 0; i < 22; i++) {
    const y0 = i * 20 - 20, amp = 6 + (i % 4) * 3, len = 140 + (i % 5) * 30, ph = i * 1.7;
    g.fillStyle = tones[(i * 5) % tones.length];
    g.beginPath(); g.moveTo(0, y0);
    for (let x = 0; x <= 640; x += 8) g.lineTo(x, y0 + Math.sin(x / len * Math.PI * 2 + ph) * amp);
    for (let x = 640; x >= 0; x -= 8) g.lineTo(x, y0 + 14 + Math.sin(x / len * Math.PI * 2 + ph + 0.6) * amp);
    g.closePath(); g.fill();
  }
  return c;
}

/**
 * A real-time 2D fluid simulation (stable fluids: advection, vorticity, pressure projection) in
 * WebGL2. The pointer stirs the water; the velocity field displaces the photo and the dye adds
 * foam. With no pointer for 2 s, a slow automatic stroke keeps the water moving. The canvas fades
 * in over the section's <img> (or its flat sea-tone slot when no photo is given), which stays the
 * first paint, the no-WebGL fallback and the reduced-motion view.
 */
export default function FluidPhoto({ src, strength = 0.00055, dim = 0.82 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>('[data-section="heroes-saltline"]');
    if (!canvas || !host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return;
    gl.getExtension('OES_texture_float_linear');

    const phone = innerWidth < 768;
    const SIM = phone ? 96 : 160;
    const DYE = phone ? 384 : 768;
    const dpr = Math.min(devicePixelRatio || 1, phone ? 1.25 : 1.5);

    const vs = `#version 300 es
in vec2 p; out vec2 uv; out vec2 l; out vec2 r; out vec2 t; out vec2 b; uniform vec2 px;
void main(){ uv=p*.5+.5; l=uv-vec2(px.x,0.); r=uv+vec2(px.x,0.); t=uv+vec2(0.,px.y); b=uv-vec2(0.,px.y); gl_Position=vec4(p,0.,1.); }`;
    const head = `#version 300 es
precision highp float; in vec2 uv; in vec2 l; in vec2 r; in vec2 t; in vec2 b; out vec4 o;`;
    const FS = {
      splat: `${head} uniform sampler2D tx; uniform vec2 pt; uniform vec3 c; uniform float rad; uniform float asp;
        void main(){ vec2 d=uv-pt; d.x*=asp; o=vec4(texture(tx,uv).xyz+c*exp(-dot(d,d)/rad),1.); }`,
      advect: `${head} uniform sampler2D v; uniform sampler2D s; uniform float dt; uniform float diss; uniform vec2 px;
        void main(){ vec2 co=uv-dt*texture(v,uv).xy*px; o=texture(s,co)/(1.+diss*dt); }`,
      curl: `${head} uniform sampler2D v;
        void main(){ float L=texture(v,l).y, R=texture(v,r).y, T=texture(v,t).x, B=texture(v,b).x; o=vec4(.5*(R-L-T+B),0.,0.,1.); }`,
      vort: `${head} uniform sampler2D v; uniform sampler2D cu; uniform float k; uniform float dt;
        void main(){ float L=texture(cu,l).x, R=texture(cu,r).x, T=texture(cu,t).x, B=texture(cu,b).x, C=texture(cu,uv).x;
          vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L)); f/=length(f)+1e-4; f*=k*C; f.y*=-1.;
          o=vec4(texture(v,uv).xy+f*dt,0.,1.); }`,
      div: `${head} uniform sampler2D v;
        void main(){ float L=texture(v,l).x, R=texture(v,r).x, T=texture(v,t).y, B=texture(v,b).y; o=vec4(.5*(R-L+T-B),0.,0.,1.); }`,
      press: `${head} uniform sampler2D pr; uniform sampler2D dv;
        void main(){ float L=texture(pr,l).x, R=texture(pr,r).x, T=texture(pr,t).x, B=texture(pr,b).x; o=vec4((L+R+B+T-texture(dv,uv).x)*.25,0.,0.,1.); }`,
      grad: `${head} uniform sampler2D pr; uniform sampler2D v;
        void main(){ float L=texture(pr,l).x, R=texture(pr,r).x, T=texture(pr,t).x, B=texture(pr,b).x; o=vec4(texture(v,uv).xy-vec2(R-L,T-B),0.,1.); }`,
      clear: `${head} uniform sampler2D tx; uniform float k; void main(){ o=k*texture(tx,uv); }`,
      show: `${head} uniform sampler2D photo; uniform sampler2D v; uniform sampler2D dye; uniform vec2 cover; uniform float str; uniform float dim;
        void main(){
          vec2 vel=texture(v,uv).xy;
          vec2 q=(uv-.5)*cover+.5; q.y=1.-q.y;
          vec2 off=vel*str; off.y=-off.y;
          vec3 col=texture(photo,q-off).rgb*dim;
          float foam=clamp(texture(dye,uv).r,0.,1.);
          col=mix(col,vec3(.93,.96,.97),foam*.55);
          o=vec4(col,1.);
        }`,
    };

    const compile = (type: number, s: string) => { const sh = gl.createShader(type)!; gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader'); return sh; };
    const vsh = compile(gl.VERTEX_SHADER, vs);
    type P = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
    const prog = (fs: string): P => {
      const p = gl.createProgram()!; gl.attachShader(p, vsh); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
      const u: P['u'] = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i)!.name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    let P: Record<keyof typeof FS, P>;
    try { P = Object.fromEntries(Object.entries(FS).map(([k, s]) => [k, prog(s)])) as Record<keyof typeof FS, P>; } catch { return; }

    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    type T = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };
    const target = (w: number, h: number, ifmt: number, fmt: number): T => {
      const tex = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, gl.HALF_FLOAT, null);
      const fb = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb, w, h };
    };
    const pair = (w: number, h: number, ifmt: number, fmt: number) => { let a = target(w, h, ifmt, fmt), b = target(w, h, ifmt, fmt); return { get r() { return a; }, get w() { return b; }, swap() { [a, b] = [b, a]; } }; };

    let vel: ReturnType<typeof pair>, dye: ReturnType<typeof pair>, prs: ReturnType<typeof pair>, dvg: T, crl: T;
    let aspect = 1;
    const size = () => {
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      canvas.width = w; canvas.height = h; aspect = w / h;
      const sw = Math.round(SIM * Math.max(1, aspect)), sh = Math.round(SIM / Math.min(1, aspect));
      const dw = Math.round(DYE * Math.max(1, aspect)), dh = Math.round(DYE / Math.min(1, aspect));
      vel = pair(sw, sh, gl.RG16F, gl.RG); prs = pair(sw, sh, gl.R16F, gl.RED);
      dvg = target(sw, sh, gl.R16F, gl.RED); crl = target(sw, sh, gl.R16F, gl.RED);
      dye = pair(dw, dh, gl.RGBA16F, gl.RGBA);
    };
    size();

    const photo = gl.createTexture()!;
    let photoAspect = 1.5, ready = false;
    const upload = (source: TexImageSource, aspectRatio: number) => {
      gl.bindTexture(gl.TEXTURE_2D, photo);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      photoAspect = aspectRatio; ready = true;
      canvas.style.opacity = '1';
    };
    if (src) {
      const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async'; img.src = src;
      img.onload = () => upload(img, img.naturalWidth / img.naturalHeight);
      img.onerror = () => upload(seaCanvas(), 640 / 400);
    } else {
      upload(seaCanvas(), 640 / 400);
    }

    const bindTex = (u: WebGLUniformLocation | null, unit: number, t: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, unit); };
    const draw = (to: T | null, w: number, h: number) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const use = (pp: P, w: number, h: number) => { gl.useProgram(pp.p); gl.uniform2f(pp.u.px, 1 / w, 1 / h); return pp.u; };

    const splat = (x: number, y: number, dx: number, dy: number, foam: number) => {
      let u = use(P.splat, vel.w.w, vel.w.h);
      bindTex(u.tx, 0, vel.r.tex); gl.uniform2f(u.pt, x, y); gl.uniform3f(u.c, dx, dy, 0); gl.uniform1f(u.rad, 0.0016); gl.uniform1f(u.asp, aspect);
      draw(vel.w, vel.w.w, vel.w.h); vel.swap();
      u = use(P.splat, dye.w.w, dye.w.h);
      bindTex(u.tx, 0, dye.r.tex); gl.uniform3f(u.c, foam, foam, foam); gl.uniform1f(u.rad, 0.0009); gl.uniform1f(u.asp, aspect);
      draw(dye.w, dye.w.w, dye.w.h); dye.swap();
    };

    // Pointer, in UV space (0..1, y up).
    let px = -1, py = -1, lastMove = -1e9, has = false;
    const onMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width, y = 1 - (e.clientY - b.top) / b.height;
      if (has) { const dx = x - px, dy = y - py; if (dx || dy) splat(x, y, dx * 9000 * aspect, dy * 9000, Math.min(1, Math.hypot(dx, dy) * 18)); }
      px = x; py = y; has = true; lastMove = performance.now();
    };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', () => { has = false; });

    let raf = 0, prev = performance.now(), ax = 0.2, ay = 0.5, visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);
    const ro = new ResizeObserver(() => size()); ro.observe(canvas);

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!visible || !ready) { prev = now; return; }
      const dt = Math.min((now - prev) / 1000, 1 / 30); prev = now;

      if (now - lastMove > 2000) { // automatic stroke, a slow lazy-eight across the frame
        const t = now / 1000, nx = 0.5 + Math.sin(t * 0.55) * 0.34, ny = 0.5 + Math.sin(t * 1.1) * 0.22;
        splat(nx, ny, (nx - ax) * 7000 * aspect, (ny - ay) * 7000, 0.35); ax = nx; ay = ny;
      }

      const sw = vel.r.w, sh = vel.r.h;
      let u = use(P.curl, sw, sh); bindTex(u.v, 0, vel.r.tex); draw(crl, sw, sh);
      u = use(P.vort, sw, sh); bindTex(u.v, 0, vel.r.tex); bindTex(u.cu, 1, crl.tex); gl.uniform1f(u.k, 22); gl.uniform1f(u.dt, dt); draw(vel.w, sw, sh); vel.swap();
      u = use(P.div, sw, sh); bindTex(u.v, 0, vel.r.tex); draw(dvg, sw, sh);
      u = use(P.clear, sw, sh); bindTex(u.tx, 0, prs.r.tex); gl.uniform1f(u.k, 0.8); draw(prs.w, sw, sh); prs.swap();
      u = use(P.press, sw, sh); bindTex(u.dv, 1, dvg.tex);
      for (let i = 0; i < 20; i++) { bindTex(u.pr, 0, prs.r.tex); draw(prs.w, sw, sh); prs.swap(); }
      u = use(P.grad, sw, sh); bindTex(u.pr, 0, prs.r.tex); bindTex(u.v, 1, vel.r.tex); draw(vel.w, sw, sh); vel.swap();
      u = use(P.advect, sw, sh); bindTex(u.v, 0, vel.r.tex); bindTex(u.s, 1, vel.r.tex); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, 0.6); draw(vel.w, sw, sh); vel.swap();
      u = use(P.advect, sw, sh); bindTex(u.v, 0, vel.r.tex); bindTex(u.s, 1, dye.r.tex); gl.uniform1f(u.dt, dt); gl.uniform1f(u.diss, 1.4); draw(dye.w, dye.r.w, dye.r.h); dye.swap();

      u = use(P.show, canvas.width, canvas.height);
      bindTex(u.photo, 0, photo); bindTex(u.v, 1, vel.r.tex); bindTex(u.dye, 2, dye.r.tex);
      const ca = canvas.width / canvas.height;
      gl.uniform2f(u.cover, ca > photoAspect ? 1 : ca / photoAspect, ca > photoAspect ? photoAspect / ca : 1);
      gl.uniform1f(u.str, strength); gl.uniform1f(u.dim, dim);
      draw(null, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(step);

    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); host.removeEventListener('pointermove', onMove); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }, [src, strength, dim]);

  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full opacity-0 transition-opacity duration-700" />;
}
