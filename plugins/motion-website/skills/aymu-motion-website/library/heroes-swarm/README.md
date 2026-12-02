# Swarm · particle portrait hero

A hero for a portrait or film studio, drawn with raw WebGL2 (no three.js). These are the
"load-bearing" parts: keep them when you rebrand.

1. **Assemble.** On load, tens of thousands of points fly in from across the stage and draw the
   portrait, each point in the photo's own colour.
2. **Touch.** The cursor pushes the points aside, and they spring back when it leaves.
3. **Become the name.** Scrolling through the 260svh pinned stage fades the serif headline and pulls
   every point, with a swirl, into one word set in the display font. A tagline and a call to action
   appear.

Without WebGL2, or with reduced motion, the section shows the still photo beside the text. If no
photo is passed, it shows a flat neutral slot instead. The points then sample a soft abstract ribbon
form (`form.ts`), never a face.

## Files

`component/` is the Astro version and holds the scene. `react/Swarm.tsx` is the same section for React and
Next.js. `frameworks.md` says which files to copy for each framework.

| File | What it is |
|---|---|
| `react/Swarm.tsx` | The section for React and Next.js (header, menu, text), using the same scene |
| `component/Swarm.astro` | The section: the header, the menu panel on phones, and the island |
| `component/SwarmScene.tsx` | The WebGL2 points, the pointer push, the scroll swirl and the end panel (`client:idle`) |
| `component/form.ts` | The neutral ribbon form, used when there is no portrait |

## Packages

```
npm i @astrojs/react@7.1.9 react@19.3.1 react-dom@19.3.1
npm i -D @types/react@19.3.3 @types/react-dom@19.3.0
```

Needs Tailwind CSS v4.3 or newer, and React 19. In Astro (>=7.4.13 <8) also add `@astrojs/react`. In Next.js or Vite, leave `@astrojs/react` out.

## Use it

In Astro (in React or Next.js, import `Swarm` from the `.tsx` file and pass the same props):

```astro
---
import Swarm from '../components/aymu/heroes-swarm/Swarm.astro';
---
<Swarm
  portrait="https://images.unsplash.com/photo-1653508036272-a3c11c6d5d8a?auto=format&fit=crop&w=1400&q=80"
  portraitAlt="Portrait of a smiling bearded man in a grey T-shirt against a dark background"
  lines={['Sit still.', "We'll do the rest."]}
/>
```

The stand-in photo is "A close up of a person with a beard" by Ahmed Elnokrashy on Unsplash
(https://unsplash.com/photos/a-close-up-of-a-person-with-a-beard-LYE99m0TMQU). It is free to use
under the Unsplash licence. Keep the credit in the hand-over.

## Props

All props are optional:

| Prop | What to pass |
|---|---|
| `portrait`, `portraitAlt` | A portrait crop, about 0.78:1, with the subject lit against a **dark, plain background**. The sampler skips near-black pixels, so only the subject turns into points. A busy or bright background turns into noise. Serve it with CORS. |
| `word` | The single word the points gather into, usually the brand. Short and uppercase reads best (4–8 letters). |
| `brand`, `nav`, `cta` | Header name and links, and the call to action as `{ label, href }` (shown in the header and at the end) |
| `eyebrow`, `lines`, `body`, `tagline`, `hint` | The label, the headline lines (the last line is set in italics), the paragraph, the closing line, and the "move / scroll" hint |
| `id`, `headingLevel` | Use `h1` when it is the page's first heading, `h2` otherwise |

## Tokens

```css
@theme {
  --color-night: #0b0a09;       /* stage */
  --color-night-2: #151311;     /* menu, buttons on dark */
  --color-paper: #f3eee6;       /* text */
  --color-paper-muted: rgb(243 238 230 / 0.62);
  --font-serif: "Instrument Serif", ui-serif, Georgia, serif;          /* headline */
  --font-display: "Archivo Variable", ui-sans-serif, system-ui, sans-serif; /* the word, set condensed */
  --font-sans: "Inter Tight Variable", ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, monospace;
}
```

## Re-dressing it

The moment is "a picture made of light turns into a name". It works with any single subject on a dark
ground: a product shot (a watch, a bottle, a shoe), a building at night, or a logo mark. Pick the image
for its silhouette, because the points read shape and colour, not fine detail.
