# motion-website plugin

This plugin carries one skill, `aymu-motion-website`. It builds websites and landing pages whose hero
does something on screen: a camera that flies into a photo, a portrait drawn by WebGL particles, or a
photo that moves like water. It works in Next.js, React (Vite) and Astro with Tailwind CSS v4.

The skill starts from the full source of three released Aymu hero sections (Outpost, Swarm and
Saltline), gets the chosen one running unchanged, then changes its words, colours, fonts and photos to
fit the user's brief. It finishes by taking screenshots down the scroll on desktop, on phone and with
reduced motion, and it fixes console errors, sideways scroll, broken images and a scene that stopped
moving.

## Install

In Claude Code:

```
/plugin marketplace add aymu-dev/motion-website-skill
/plugin install motion-website@aymu
```

In Codex, GitHub Copilot, Gemini CLI, Cursor and other agents that read Agent Skills:

```
npx skills add aymu-dev/motion-website-skill
```

Then ask for a landing page, a hero section or a scroll effect.

## Licence

The skill's instructions and scripts are MIT. The hero source in `skills/aymu-motion-website/library/`
is © Aymu: use it in your own sites, but don't redistribute it as part of another library. See the
`LICENSE` file at the repository root.
