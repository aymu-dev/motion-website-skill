# House style

These are the rules the Aymu heroes in `library/` are built to. Follow them when you re-dress a hero,
and when you write a page or a hero from scratch. The five templates have their own palettes, and
some use two accents or gradient mockups: keep those when you start from one. Break a rule only when
the brief clearly needs it, and say which one you broke.

## Ground and colour

- **Pick one ground**: deep warm near-black (`#0b0a09` to `#17120e`) or warm off-white paper
  (`#f1ebe1` to `#f3eee6`). Pure `#000` and pure `#fff` look cheap next to photos.
- **Use one accent**, and use it sparingly: a stamp, a single word, the primary button. Two accents
  fight each other.
- Muted text is the main text colour at 60–66% opacity, not a different grey.
- **Separate surfaces by tone, not by lines.** A card is a slightly lighter or darker tone of the
  ground. Use no borders, no outline rings and no drop shadows on cards, panels, badges or menus.
  Form fields keep a quiet border, and the keyboard focus ring stays everywhere.
- **No gradient washes or glows** added for decoration. Light comes from the photo or the scene.

## Type

- Use two families, plus mono for small labels:
  - a **serif** for emotional headlines (Instrument Serif)
  - a **condensed display sans** for loud headlines and single words (Archivo, set at `font-stretch: 75%`, weight 800, uppercase)
  - a **neutral sans** for everything else (Inter Tight)
- Make headlines big and short: two to four lines, and three to five words a line. In a serif
  headline, set the last line or one key word in italics.
- Labels and eyebrows: mono or small sans, 11–13px, uppercase with wide tracking, or a pill.
- Body text: 15–17px, with a 1.5 line height and at most about 60 characters a line.
- Install fonts from npm (`@fontsource`), never from a font CDN at runtime.

## Shape

- Pills (`999px`) for buttons and labels, and 16–24px radii for panels.
- A site container of about `82rem`, with 20px side padding on phones and 32px on desktop.
- Glass panels: a translucent tone of the ground with a backdrop blur, no border.

## Motion

- **Use one moment a page.** Everything else is quiet: text rises in once with fade, 14px of
  movement and a little blur, over about 0.9s on `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Pin a scroll stage for **250–450svh** (`sticky top-0 h-svh` inside a taller wrapper). Shorter feels
  rushed, and longer makes the visitor think the page is stuck.
- Ease the scroll value toward its target every frame (a damped follow), so the scene glides
  instead of jumping with the wheel.
- **Plan the still version first.** With reduced motion, or without WebGL2, show a complete, good
  looking page: the photo, the headline and the calls to action. That is also the first paint.
- Pause rendering when the stage is off screen. Cap the device pixel ratio at 2 on desktop and 1.5 on
  phones.

## Copy

- Specific beats clever: "Sat 07:10, North Pier, 14 °C" rather than "Join our community".
- Put a verb on every button ("Check dates", "Book a sitting"). Never use "Learn more" alone.
- Use sample names and figures that are plausible and clearly invented. Never use real companies or
  real people's quotes.
