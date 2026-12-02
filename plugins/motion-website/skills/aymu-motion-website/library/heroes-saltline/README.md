# Saltline · fluid water hero

A one-screen hero for an open-water swim club. The photo itself is the interaction. These are the
"load-bearing" parts: keep them when you rebrand.

1. **The photo is live.** A full-bleed aerial photo of the sea runs through a real-time fluid
   simulation in raw WebGL2: advection, vorticity and pressure projection.
2. **Touch.** Moving the cursor pushes the water and leaves white foam. After two idle seconds, a
   slow automatic stroke keeps it moving, so a visitor who doesn't move still sees it alive.
3. **Read.** A huge condensed two-line title, a mono label pill, a four-figure "next swim" panel and
   two calls to action sit over a uniformly dimmed photo. They rise in with a short blur-and-fade.

The `<img>` is the first paint, and also the fallback when WebGL2 is missing or the visitor prefers
reduced motion. Without a photo, the section shows a flat sea tone, and the water stirs over a
procedural blue texture.

## Files

`component/` is the Astro version and holds the scene. `react/Saltline.tsx` is the same section for React and
Next.js. `frameworks.md` says which files to copy for each framework.

| File | What it is |
|---|---|
| `react/Saltline.tsx` | The section for React and Next.js (header, menu, text), using the same scene |
| `component/Saltline.astro` | The section: the header, the menu, the text layer, the stats and the island |
| `component/SaltlineFluid.tsx` | The fluid simulation and the pointer, idle and resize handling (`client:idle`) |

## Packages

```
npm i @astrojs/react@7.1.9 react@19.3.1 react-dom@19.3.1
npm i -D @types/react@19.3.3 @types/react-dom@19.3.0
```

Needs Tailwind CSS v4.3 or newer, and React 19. In Astro (>=7.4.13 <8) also add `@astrojs/react`. In Next.js or Vite, leave `@astrojs/react` out.

## Use it

In Astro (in React or Next.js, import `Saltline` from the `.tsx` file and pass the same props):

```astro
---
import Saltline from '../components/aymu/heroes-saltline/Saltline.astro';
---
<Saltline
  photo="https://images.unsplash.com/photo-1508624217470-5ef0f947d8be?auto=format&fit=crop&w=2400&q=80"
  photoAlt="Aerial view of a breaking wave, white foam spreading over deep blue water"
  title={['Salt air,', 'early start.']}
/>
```

The stand-in photo is "Bird's eye view of sea waves" by Andrzej Kryszpiniuk on Unsplash
(https://unsplash.com/photos/birds-eye-view-of-sea-waves-4wFqHZ1ONnM). It is free to use under the
Unsplash licence. Keep the credit in the hand-over.

## Props

All props are optional:

| Prop | What to pass |
|---|---|
| `photo`, `photoAlt` | A full-bleed landscape photo, about 2400px wide, served with CORS (WebGL reads its pixels). Use top-down texture with no horizon line: water, sand, clouds, smoke, fabric. An empty `photoAlt` marks the photo as decorative. |
| `title` | The headline lines, one block per line. Two short lines suit the huge condensed type. |
| `eyebrow` | The label pill. An empty string hides it. |
| `stats` | Four `{ label, value }` figures. Keep them short (about 10 characters) so the panel stays on one row. |
| `brand`, `nav`, `headerCta`, `cta`, `secondary` | Header name and links, and the calls to action as `{ label, href }` |
| `id`, `headingLevel` | Use `h1` when it is the page's first heading, `h2` otherwise |

## Tokens

```css
@theme {
  --color-saltline-sea: #0a2230;    /* flat tone before the photo loads */
  --color-saltline-sea-2: #0d2b3c;
  --color-saltline-paper: #f3eee6;  /* text */
  --color-saltline-muted: rgb(243 238 230 / 0.62);
  --font-display: "Archivo Variable", ui-sans-serif, system-ui, sans-serif; /* the title, set condensed */
  --font-sans: "Inter Tight Variable", ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, monospace;
}
```

## Re-dressing it

The moment is "the photo responds to your hand". It works for a surf school, a desert retreat (sand),
a skydiving or aviation brand (clouds), a coffee roaster (crema from above), or a textile studio
(silk). Change the photo, the title and the four figures. Keep the dimming, which keeps the text
readable over any photo.
