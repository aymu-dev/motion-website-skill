# Free templates

Five complete Aymu sites, open source under MIT. Each one is Astro 7 + Tailwind CSS v4, with no React
needed, and has a live demo. Use one when the user wants a full site, then put a hero from `library/`
on its home page in place of the template's own hero.

| Template | Look | Pages | Repo | Demo |
|---|---|---|---|---|
| Peaky | Dark SaaS / fintech, dashboard hero, chart feature rows | Home, pricing (billing switch), case studies, blog | https://github.com/aymu-dev/peaky-astro-template | https://peaky.aymu.dev |
| Cloudy | Bright SaaS in violet and orange, floating dashboard cards | 5 pages, including pricing, plan comparison and a journal | https://github.com/aymu-dev/cloudy-astro-template | https://cloudy.aymu.dev |
| Flowy | Clean SaaS for lead-gen software, gradient product mockups | 5 pages, including pricing comparison, FAQ and blog | https://github.com/aymu-dev/flowy-astro-template | https://flowy.aymu.dev |
| Botly | Soft pastel SaaS, HTML product mockups | 7 pages, including pricing, comparison, blog and case studies | https://github.com/aymu-dev/botly-astro-template | https://botly.aymu.dev |
| Zippy | Clean violet SaaS / fintech, phone mockups | Pricing with comparison, product and customer-story pages | https://github.com/aymu-dev/zippy-astro-template | https://zippy.aymu.dev |

## Start from one

```
git clone --depth 1 https://github.com/aymu-dev/peaky-astro-template my-site
cd my-site && rm -rf .git && git init
```

The templates use pnpm with a lockfile. Run `pnpm install`, then `pnpm dev` (or `npm install`, if the
user doesn't have pnpm).

Read the template's README first. It says where the content, the tokens (`@theme` in the theme CSS)
and the pages live. Then:

- **Words**: rewrite the content files completely. Don't leave any of the sample company's copy.
- **Look**: change the values in the `@theme` block and keep the names. Every section reads them.
- **A hero from `library/`**: the templates don't install React, so add `@astrojs/react`, `react` and
  `react-dom` (the hero's README lists the exact versions) and put `react()` in `integrations`. Swap
  the home page's hero component for the library hero, and map the hero's tokens onto the template's
  colours (for example, `--color-night` → the template's dark ground).
- Run `pnpm build`. It runs `astro check` and must finish with 0 errors.

Licence: MIT. The user may ship, change and sell sites built from them.
