# Frameworks

The heroes are React components with Tailwind CSS v4 classes. Every visual moment (the three.js scene,
the WebGL2 points, the fluid) is a React component in `component/*.tsx`. Each hero comes in two
versions:

- `component/<Name>.astro`: the section for Astro, with the scene as an island.
- `react/<Name>.tsx`: the same section for React and Next.js.

Both read the same props, tokens and fonts. All three setups below were tested with the three heroes on
one page: build, type check, lint, and checkpoint screenshots on desktop, phone and reduced motion.

## Next.js (App Router)

Tested on Next.js 16 with React 19 and Tailwind CSS 4.3.

1. Make sure the project has Tailwind v4. `create-next-app --tailwind` sets it up. Otherwise, follow
   Tailwind's Next.js guide (`@tailwindcss/postcss`).
2. Copy each hero's `component/*.tsx` and `component/*.ts` files and its `react/<Name>.tsx` into one
   folder, for example `components/aymu/heroes-saltline/`. Don't copy the `.astro` file.
3. Install the packages from the hero's README, apart from `@astrojs/react`. Next already has React.
4. In `app/globals.css`, after `@import "tailwindcss";`, import the fonts and set the tokens. Replace
   the starter's font variables, because the heroes read `--font-sans`, `--font-serif` and
   `--font-display`:

   ```css
   @import "@fontsource/instrument-serif/400.css";
   @import "@fontsource/instrument-serif/400-italic.css";
   @import "@fontsource-variable/inter-tight";
   @import "@fontsource-variable/archivo/wdth.css";

   @theme {
     --font-display: "Archivo Variable", "Archivo", ui-sans-serif, system-ui, sans-serif;
     --font-sans: "Inter Tight Variable", "Inter Tight", ui-sans-serif, system-ui, sans-serif;
     --font-serif: "Instrument Serif", ui-serif, Georgia, serif;
     --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
     --container-site: 82rem;
     --radius-pill: 999px;
   }
   ```

   Install the fonts with `npm i @fontsource/instrument-serif@5.3.0 @fontsource-variable/inter-tight@5.3.0 @fontsource-variable/archivo@5.2.8`.
5. Use the hero in a page. The page can stay a server component, because the hero files start with
   `'use client'`:

   ```tsx
   import Saltline from '@/components/aymu/heroes-saltline/Saltline';

   export default function Home() {
     return <main><Saltline headingLevel="h1" photo="…" photoAlt="…" /></main>;
   }
   ```
6. Add the hero folder to the ESLint ignores in `eslint.config.mjs`. This is release code kept
   unchanged; one of its WebGL helpers is named `use`, which `react-hooks` mistakes for a hook:

   ```js
   globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "components/aymu/**"]),
   ```
7. `npm run build` and `npm run lint` must both pass.

The photos come from `images.unsplash.com` as plain `<img>` tags, which WebGL needs to read with
CORS. Don't swap them for `next/image`. To serve the user's own photos, put them in `public/`.

## React with Vite

Tested on Vite 8 with React 19 and Tailwind CSS 4.3.

1. Add Tailwind v4: `npm i -D tailwindcss@4.3.5 @tailwindcss/vite@4.3.5`, then add `tailwindcss()` from
   `@tailwindcss/vite` to `plugins` in `vite.config.ts`.
2. Copy the files as for Next.js, into `src/components/aymu/<build>/`.
3. Put the same font imports and `@theme` block in `src/index.css`, under `@import "tailwindcss";`.
4. Render the hero in `App.tsx`. `'use client'` at the top of the files does nothing in Vite and is
   harmless there.
5. The Vite template lints with oxlint. Add the hero folder to `.oxlintrc.json`:
   `"ignorePatterns": ["src/components/aymu/**"]`.
6. `npm run build` (which type checks) and `npm run lint` must both pass.

Outpost brings three.js, which adds about 220 KB gzipped. If Outpost isn't the first thing on the page,
load it with `React.lazy` so the rest of the page paints first.

## Astro

Use `starter/` for a new project. It is Astro 7, Tailwind v4, React for islands, and the fonts and
tokens already set.

1. Copy all of `component/` to `src/components/aymu/<build>/`.
2. Install the packages from the hero's README, including `@astrojs/react`. Put `react()` in
   `integrations` and `tailwindcss()` from `@tailwindcss/vite` in `vite.plugins` (the starter does this).
3. Use the `.astro` component on a page.
4. `npm run build` runs `astro check` first, and must finish with 0 errors.

For a full multi-page site, start from a free template in `templates.md` instead of the starter.

## How the React version decides to run the scene

Outpost's scene runs only when the section carries `data-scene="1"`, which needs WebGL2 and motion
allowed. With server rendering (Next.js), a small inline script in the section sets the flag before
the first paint, so nothing jumps. In a client-only app (Vite), `useLayoutEffect` sets it before the
scene starts. Swarm and Saltline make the same check inside their scene components. When the check
fails, all three show their still version.
