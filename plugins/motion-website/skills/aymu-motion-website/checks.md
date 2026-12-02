# Checks

A good first screen proves nothing about a scroll scene. Check the page all the way down, on desktop
and on a phone.

## Run the shots

Once per project:

```
npm i -D playwright && npx playwright install chromium
```

Then, with the dev server or the production preview running, pass its URL (Next.js uses
`localhost:3000`, Vite `localhost:5173`, Astro `localhost:4321` by default):

```
node <skill folder>/scripts/scrollshot.mjs http://localhost:3000/ --out shots
```

Run it from the project folder: it loads Playwright from the project.

The script opens the page at 1440×900 and at 390×844. It scrolls to 0, 25, 50, 75 and 100% of the
page and saves one PNG at each point. It also runs one pass with reduced motion. It writes
`shots/report.json` and prints a short summary. The run fails when it finds:

- console errors or page errors
- sideways scroll, where the page is wider than the window
- broken images, or fonts that failed to load
- **a frozen stage**: a pinned canvas that looks the same at two checkpoints, which usually means the
  scene didn't start or the scroll value isn't reaching it

Pass `--points 0,10,20,40,60,80,100` for a long stage, where one beat may fall between two default
checkpoints.

## Look at every shot

Open each PNG and check it with your own eyes:

1. **Top, desktop**: the headline is readable, the call to action is visible, and nothing sits under
   the header.
2. **Each checkpoint**: the moment has moved on since the last shot, and the text over the scene is
   still readable.
3. **Phone**: no sideways scroll, the menu button works, the headline doesn't run off screen, and
   the stage still moves.
4. **Reduced motion**: a complete, good-looking still page, not an empty frame.
5. **Last shot**: the page ends cleanly, with no white gap after a pinned stage.

## Fix, then shoot again

Fix anything that blocks the moment first (errors, a frozen stage, unreadable text). Then fix the three
worst breaks from `house-style.md`. Shoot once more and compare. Never claim a check you didn't run.
If you can't run a browser, say so and list what the user should look at.
