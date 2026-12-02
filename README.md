# Aymu Motion Website

**A free AI agent skill for websites whose hero does something. Next.js, React or Astro.**

Works in Claude Code, Codex, GitHub Copilot, Gemini CLI, Cursor and other agents that read
[Agent Skills](https://agentskills.io).

Ask an AI for a landing page and you usually get a stack of cards that fade in. The pages people
share have one moment that makes them stop: the camera flies into a photo, a face turns into points of
light, the sea moves under your hand. This skill builds those pages in **Next.js, React (Vite) or
Astro** with Tailwind CSS v4. It starts from the **complete source of real, released Aymu hero
sections**, not a description of one.

![Outpost, Swarm and Saltline, the three free heroes in this skill](docs/shelf.jpg)
<sub>The three free heroes: Outpost, Swarm, Saltline. Live demo: <a href="https://heroes.aymu.dev/?utm_source=github&utm_campaign=motion-website-skill#heroes-outpost">heroes.aymu.dev</a></sub>

## What your agent does with it

1. **Pins down the brief**, and names the page's moment in one sentence.
2. **Picks a starting build**: the closest hero, or, for an Astro site, one of five free full-site templates.
3. **Gets it running unchanged first**: the real source, set up for your framework.
4. **Makes it yours**: your words as props, your colours and fonts as tokens, your photos.
5. **Checks the whole scroll**: screenshots at 0, 25, 50, 75 and 100% on desktop and phone, plus a
   reduced-motion pass. It reports errors, sideways scroll, broken images and fonts, and **a scene
   that stopped moving**, then fixes what it finds.
6. **Hands it over** with the shots, what it changed, and what to replace before launch.

## What's inside

- **Three free heroes** (`library/`), the same files Aymu customers install:
  - **Outpost**: a three.js booking fly-through. A booking card types itself out on a lit oak table,
    then the camera dives into the photo printed on it.
  - **Swarm**: a portrait drawn by tens of thousands of WebGL2 points. They scatter around your cursor
    and swirl into the brand name as you scroll.
  - **Saltline**: a sea photo running as a live fluid simulation that the cursor stirs into foam.

  Each hero ships as a React component (Next.js, Vite) and as an Astro component, around the same
  scene. Every word is a prop and every colour is a token. Each hero has a still, readable fallback
  for reduced motion and for browsers without WebGL2.
- **Framework setup** (`frameworks.md`): Next.js 16, Vite 8 and Astro 7, each tested with all three
  heroes (build, type check, lint and screenshots).
- **Five free full-site templates** (`templates.md`): Peaky, Cloudy, Flowy, Botly and Zippy,
  multi-page Astro sites under MIT.
- **House style** (`house-style.md`): grounds, accent, type, shape, motion and scroll lengths.
- **Patterns** (`patterns.md`): pinned scroll stages, the decide-before-first-paint script, a WebGL2
  island that cleans up after itself, points from a photo, and fluid over a photo.
- **Checkpoint screenshots** (`scripts/scrollshot.mjs`): Node + Playwright. They catch a pinned
  stage that never moves, so a broken scene can't pass on a good first screen.
- **An Astro starter** (`starter/`): Astro 7, Tailwind v4, React for islands, and fonts from npm.

## Install

**Claude Code, as a plugin**

```
/plugin marketplace add aymu-dev/motion-website-skill
/plugin install motion-website@aymu
```

**Claude Code, by hand.** Copy `plugins/motion-website/skills/aymu-motion-website` into
`~/.claude/skills/` (every project) or into `.claude/skills/` (one project).

**Claude.ai and the desktop app.** Download
[aymu-motion-website.zip](https://github.com/aymu-dev/motion-website-skill/releases/latest/download/aymu-motion-website.zip),
then go to Customize → Skills → Upload a skill. Code execution needs to be on.

**Codex, GitHub Copilot, Gemini CLI, Cursor and other agents.** One command installs it into
`.agents/skills/`, the skills folder these agents read:

```
npx skills add aymu-dev/motion-website-skill
```

Or copy `plugins/motion-website/skills/aymu-motion-website` into your agent's skills folder yourself
(for example `.agents/skills/`).

**For the screenshots**, once per project:

```
npm i -D playwright && npx playwright install chromium
```

## Try it

- *"Build a Next.js landing page for a surf school in Ericeira. The sea should move when you touch it."*
- *"A one-page site for an architecture studio. The hero draws our tower in particles, then becomes our name."*
- *"Landing page for a mountain lodge. Scrolling should dive from the booking confirmation into the view."*
- *"Make the hero on my React site feel less like a template."*
- *"An Astro site for a photo studio, with the portrait turning into our name as you scroll."*

## The free shelf

| Build | The moment | Page |
|---|---|---|
| Outpost | 3D table → a booking card types itself → the camera dives into the photo → the landscape | [aymu.dev](https://aymu.dev/library/sections?view=heroes-outpost&utm_source=github&utm_campaign=motion-website-skill) |
| Swarm | A portrait in WebGL2 points, pushed by the cursor, swirled into a word by the scroll | [aymu.dev](https://aymu.dev/library/sections?view=heroes-swarm&utm_source=github&utm_campaign=motion-website-skill) |
| Saltline | A sea photo as a live fluid simulation, stirred into foam | [aymu.dev](https://aymu.dev/library/sections?view=heroes-saltline&utm_source=github&utm_campaign=motion-website-skill) |
| Peaky, Cloudy, Flowy, Botly, Zippy | Full multi-page SaaS sites | [github.com/aymu-dev](https://github.com/aymu-dev) |

## More builds

These are the free shelf of [Aymu](https://aymu.dev/?utm_source=github&utm_campaign=motion-website-skill),
which has 1,000+ Astro templates and sections built the same way. With the Aymu MCP server connected,
your agent can search the whole library and install a build straight into an Astro project, and this skill
uses it automatically. The installer shows every file first and never overwrites yours.

Connect it in Claude Code (you sign in to Aymu in the browser; no key goes in the command):

```
claude mcp add --transport http --scope user aymu https://mcp.aymu.dev/mcp
claude mcp login aymu
```

In other agents, add the remote MCP server `https://mcp.aymu.dev/mcp` (Streamable HTTP) and sign in when it asks.

## Licence

The skill's own files (instructions, house style, patterns, checks, the starter and the scripts) are
MIT. The three heroes in `library/` are © Aymu: use them in your own and your clients' websites, paid
work included, but don't redistribute them as templates or sections. The five templates are MIT in
their own repositories. Photos are free Unsplash photos, credited in each hero's README. Details are in
[LICENSE](LICENSE).
