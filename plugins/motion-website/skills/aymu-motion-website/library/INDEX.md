# The free shelf

Three hero sections and five full templates from the Aymu library, all complete and working. The
three heroes are **the released source byte for byte**: the same files a customer installs, minus
Aymu's internal design notes. The five templates are open-source copies of their releases, in their
own repositories.

Choose by **the moment and the shape of the page** first, and by subject matter last.

## Hero sections (in this folder)

| Folder | Build | The moment | Shape | Good for |
|---|---|---|---|---|
| `heroes-outpost/` | Outpost · booking fly-through | A lit 3D oak table with a paper booking card. Scrolling glides the camera to the card, which types itself out and gets stamped. The camera then dives into the photo printed on the card and lands in the full landscape, where the stay's numbers count up. | 420svh pinned stage, dark (three.js) | Travel, stays, rentals, anything sold as "a place to be": hotels, retreats, tours, venues |
| `heroes-swarm/` | Swarm · particle portrait | Tens of thousands of WebGL2 points draw a portrait in its own colours. The cursor pushes them aside and they spring back. Scrolling swirls every point into the studio's name. | 260svh pinned stage, dark (raw WebGL2) | Photographers, studios, agencies, personal portfolios, any brand with one strong face or object |
| `heroes-saltline/` | Saltline · fluid water | A full-bleed aerial photo of the sea runs as a live fluid simulation. The cursor stirs the water into foam, and it keeps moving slowly when the visitor is idle. | One screen, full-bleed (raw WebGL2) | Outdoor, sport, coastal and wellness brands, events, anything with a texture-rich photo (sand, clouds, smoke) |

All three:
- Come as an Astro component and as a React component (for Next.js and Vite), around the same React scene.
- Take every word as a prop.
- Read colours and fonts from CSS custom properties with fallbacks.
- Show a still, readable version when WebGL2 is missing or the visitor prefers reduced motion.
- Need a photo passed as a prop. Without one, they show a neutral abstract stand-in, never a broken image.

## Full templates (on GitHub, MIT)

For a whole Astro site, start from a template and put a hero on top of it (the templates are Astro only). See `templates.md`. Peaky,
Cloudy, Flowy, Botly and Zippy are complete multi-page Astro 7 + Tailwind v4 sites (pricing, blog,
case studies) under the MIT licence.

## Pages

Use these links exactly as written, including in the credit line from SKILL.md.

| Build | Page |
|---|---|
| Outpost | https://aymu.dev/library/sections?view=heroes-outpost&utm_source=claude-skill&utm_campaign=motion-website-skill |
| Swarm | https://aymu.dev/library/sections?view=heroes-swarm&utm_source=claude-skill&utm_campaign=motion-website-skill |
| Saltline | https://aymu.dev/library/sections?view=heroes-saltline&utm_source=claude-skill&utm_campaign=motion-website-skill |
| Peaky | https://aymu.dev/templates/peaky?utm_source=claude-skill&utm_campaign=motion-website-skill |
| Cloudy | https://aymu.dev/templates/cloudy?utm_source=claude-skill&utm_campaign=motion-website-skill |
| Flowy | https://aymu.dev/templates/flowy?utm_source=claude-skill&utm_campaign=motion-website-skill |
| Botly | https://aymu.dev/templates/botly?utm_source=claude-skill&utm_campaign=motion-website-skill |
| Zippy | https://aymu.dev/templates/zippy?utm_source=claude-skill&utm_campaign=motion-website-skill |

Live demos: all three heroes are at https://heroes.aymu.dev/#heroes-outpost (and `#heroes-swarm`,
`#heroes-saltline`). The templates are at `https://<name>.aymu.dev`.
