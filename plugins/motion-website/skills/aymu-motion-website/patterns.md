# Patterns

Use these when no build in `library/` fits and you write a moment from scratch. They are the same
techniques the library heroes use, cut down to the bones. Read a hero's source for the full version.

## 1. Pinned scroll stage

A tall wrapper with a sticky, screen-high stage inside it. Progress runs from 0 to 1 over the wrapper's
extra height.

```astro
<section data-section="my-hero" class="relative">
  <div data-run class="relative h-[320svh]">
    <div class="sticky top-0 h-svh overflow-hidden">
      <!-- the still view: photo + headline + CTA, always in the DOM -->
      <canvas class="absolute inset-0 size-full" aria-hidden="true"></canvas>
    </div>
  </div>
</section>
```

```ts
const clamp = (v: number) => Math.min(1, Math.max(0, v));
let target = 0, p = 0;
const readScroll = () => {
  const b = wrap.getBoundingClientRect();
  const run = b.height - innerHeight;
  target = clamp(-b.top / (run > 0 ? run : 1));
};
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);

function frame() {
  p += (target - p) * 0.12;           // damped follow: glides instead of jumping with the wheel
  render(p);
  raf = requestAnimationFrame(frame);
}
```

Split the progress into beats with small windows rather than one long tween:

```ts
const win = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const typing = ease(win(p, 0.18, 0.42));   // beat 2
const dive   = ease(win(p, 0.45, 0.72));   // beat 3
```

## 2. Decide before first paint

An inline script on the section turns the scene on only when it can run, so the static view never
flashes away and comes back.

```astro
<section data-section="my-hero" class="group/hero">
  ...
  <script is:inline>
    (function (s) {
      try {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var g = document.createElement('canvas').getContext('webgl2');
        if (!g) return;
        var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
        s.dataset.scene = '1';
      } catch (e) {}
    })(document.currentScript.parentElement);
  </script>
</section>
```

Then make the scene's height and visibility depend on it, for example
`h-svh group-data-[scene]/hero:h-[420svh]`, and hide the still image with
`group-data-[scene]/hero:hidden`.

## 3. A WebGL2 island that cleans up after itself

Hydrate with `client:idle` so the text paints first. Every scene in the library follows this lifecycle:

```tsx
useEffect(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return;
  const phone = matchMedia('(max-width: 640px)').matches;
  const dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);

  let visible = true, raf = 0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);

  let t = 0;
  const ro = new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(build, 150); });
  ro.observe(canvas);

  const img = new Image();
  img.crossOrigin = 'anonymous';   // required to read a photo's pixels
  img.src = src;

  const frame = () => { if (visible) draw(); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}, [src]);
```

With three.js, dispose every geometry, material, texture and the renderer in the cleanup, as
`OutpostScene.tsx` does.

## 4. Points from a photo (Swarm)

Draw the photo to a small offscreen canvas and read it with `getImageData`. Emit one point for each
sampled pixel brighter than a floor, so the dark background is skipped. Store each point's home
position and colour. Each frame:
- spring every point toward home;
- push it away from the pointer within a radius;
- blend home toward a second set of positions, sampled from text drawn on a canvas, by scroll progress.

## 5. Fluid over a photo (Saltline)

This is a stable-fluids solver on half-float framebuffers: advect, then vorticity, then divergence,
then pressure, then subtract the gradient. The photo is the texture being advected. The
pointer adds force and dye, and an idle timer adds a slow automatic stroke. Copy `SaltlineFluid.tsx`
rather than writing it again; the solver is the hard part.

## 6. Text that rises in once

```astro
<h1 class="motion-safe:starting:opacity-0 motion-safe:starting:translate-y-3.5 motion-safe:starting:blur-[10px]
           transition-[opacity,translate,filter] duration-900 ease-[cubic-bezier(0.2,0.7,0.2,1)]">
```

Tailwind v4's `starting:` variant (`@starting-style`) animates it on first render with no JavaScript.
Stagger the lines with `delay-*`.
