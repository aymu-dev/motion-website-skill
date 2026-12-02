# Outpost · booking fly-through hero

A remote-cabin booking hero, told as a 3D camera move in four beats. These are the "load-bearing"
parts: keep them when you rebrand.

1. **Arrive.** A dim oak table under window light, with real shadows. On it are a paper booking card,
   a map, a mug and a brass key. The headline rises word by word.
2. **Book.** Scrolling glides the camera down to the card. The card types out the cabin, the dates and
   the nights, then gets an ink stamp.
3. **Step through.** The camera dives into the photo printed on the card until it fills the screen.
4. **Be there.** The full-bleed landscape, with depth parallax and drifting mist. Booking figures
   count up, and two calls to action appear.

Without WebGL2, or with reduced motion, the section is a single screen: the photo, the headline and a
booking panel. An inline script decides this before the first paint, so nothing jumps.

## Files

`component/` is the Astro version and holds the scene. `react/Outpost.tsx` is the same section for React and
Next.js. `frameworks.md` says which files to copy for each framework.

| File | What it is |
|---|---|
| `react/Outpost.tsx` | The section for React and Next.js (header, menu, text), using the same scene |
| `component/Outpost.astro` | The section: the header, the menu, the static view and the island |
| `component/OutpostScene.tsx` | The three.js scene, the scroll timeline and the end panel (`client:idle`) |
| `component/canvas.ts` | Draws the booking card, the map and the stamp onto canvases used as textures |
| `component/props.ts` | The tabletop objects (mug, key, pencil, map), the dust, the steam and the mist |
| `component/data.ts` | Sample booking and stay figures, and their number formats |

## Packages

```
npm i three@0.187.0 @astrojs/react@7.1.9 react@19.3.1 react-dom@19.3.1
npm i -D @types/three@0.187.0 @types/react@19.3.3 @types/react-dom@19.3.0
```

Needs Tailwind CSS v4.3 or newer, and React 19. In Astro (>=7.4.13 <8) also add `@astrojs/react`. In Next.js or Vite, leave `@astrojs/react` out.

## Use it

In Astro (in React or Next.js, import `Outpost` from the `.tsx` file and pass the same props):

```astro
---
import Outpost from '../components/aymu/heroes-outpost/Outpost.astro';
---
<Outpost
  photo="https://images.unsplash.com/photo-1504233529578-6d46baba6d34?auto=format&fit=crop&crop=focalpoint&fp-x=0.62&fp-y=0.5&w=2400&h=1500&q=82"
  photoAlt="Red wooden fishing cabin on stilts above a rocky shore, a sharp grey peak and still fjord water behind it"
  eyebrow="Cabins on the edge of the map"
  title="Sleep where the road runs out."
/>
```

The stand-in photo is "Red and white wooden house in front of body of water" by Seth Kane on Unsplash
(https://unsplash.com/photos/red-and-white-wooden-house-in-front-of-body-of-water-XOEAHbE_vO8). It is
free to use under the Unsplash licence. Keep the credit in the hand-over.

## Props

All props are optional:

| Prop | What to pass |
|---|---|
| `photo`, `photoAlt` | A 16:10 landscape: the place itself, shot wide, with a clear subject a little right of centre. It is printed on the card and becomes the final view. Serve it with CORS. |
| `brand`, `nav`, `cta`, `secondary` | Header name and links, the main and second calls to action, each as `{ label, href }` |
| `eyebrow`, `title`, `body`, `finale` | The text above the headline, the headline, the paragraph, and the line shown in the last beat |
| `booking` | What the card types: `ref`, `cabin`, `place`, `coords`, five `fields` of `{ k, v }`, a `note`, and `stamp: { top, mid, bottom }` |
| `stay` | Four figures that count up, each `{ k, value, format }`, where `format` is `eur`, `int` or `drive` (minutes). Change `formatStay` in `data.ts` for another currency. |
| `chapters` | Four short labels for the beats |
| `id`, `headingLevel` | Use `h1` when it is the page's first heading, `h2` otherwise |

## Tokens

Define these to restyle it. Otherwise the fallbacks below apply.

```css
@theme {
  --color-outpost-night: #0c0907;  /* stage */
  --color-outpost-ink: #17120e;    /* card ink */
  --color-outpost-paper: #f1ebe1;  /* text on dark, card paper */
  --color-outpost-muted: rgb(241 235 225 / 0.66);
  --color-outpost-line: rgb(241 235 225 / 0.2);
  --color-outpost-ember: #c4532f;  /* stamp and the one accent */
  --font-serif: "Instrument Serif", ui-serif, Georgia, serif;
  --font-sans: "Inter Tight Variable", ui-sans-serif, system-ui, sans-serif;
}
```

## Re-dressing it

The moment is "a document on a table becomes the place". The same scene works for an event ticket
that dives into the venue, a property brochure that dives into the house, or a tour itinerary that
dives into the mountain. Change the card's text in `booking`, keep the four beats, and pass a photo of
the destination.
