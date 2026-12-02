'use client';
/**
 * Outpost for React and Next.js: the same section as Outpost.astro, with the header, the menu and the
 * pre-paint WebGL check in React. Put this file in the same folder as OutpostScene.tsx, canvas.ts,
 * props.ts and data.ts from component/.
 *
 * The scene runs only when the section carries data-scene="1" (WebGL2 available, motion allowed).
 * With server rendering (Next.js) the inline script sets it before first paint; in a client-only app
 * (Vite) useLayoutEffect sets it before the scene's own effect runs.
 */
import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import OutpostScene from './OutpostScene';
import { booking as sampleBooking, stay as sampleStay } from './data';

type Link = { label: string; href: string };

export interface OutpostProps {
  /** Optional id on the root element, for in-page links. */
  id?: string;
  /** Heading element for the title. */
  headingLevel?: 'h1' | 'h2';
  brand?: string;
  nav?: Link[];
  /** Landscape photo URL, used 16:10 (card print, poster and the landscape). Serve it with CORS. */
  photo?: string;
  photoAlt?: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  finale?: string;
  booking?: typeof sampleBooking;
  stay?: typeof sampleStay;
  chapters?: string[];
  cta?: Link;
  secondary?: Link;
}

const PREPAINT = `(function(s){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var g=document.createElement('canvas').getContext('webgl2');if(!g)return;var x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();s.dataset.scene='1';}catch(e){}})(document.currentScript.parentElement);`;

// True while rendering on the server and during hydration, false in a client-only render. The inline
// script is only useful (and only allowed by React) in server-rendered HTML.
const noop = () => () => {};
const useServerHtml = () => useSyncExternalStore(noop, () => false, () => true);

function canRunScene() {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const g = document.createElement('canvas').getContext('webgl2');
    if (!g) return false;
    g.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export default function Outpost({
  id,
  headingLevel = 'h1',
  brand = 'Outpost',
  nav = [
    { label: 'Cabins', href: '#cabins' },
    { label: 'Regions', href: '#regions' },
    { label: 'Gift a stay', href: '#gift' },
    { label: 'Journal', href: '#journal' },
  ],
  photo,
  photoAlt = 'Landscape photo',
  eyebrow = 'Remote cabins in Norway, Scotland and the Faroes',
  title = 'Wake up somewhere quiet.',
  body = 'Off-grid cabins at the end of the road. Real beds, a wood stove, no signal, and water outside the door.',
  finale = "You're already here.",
  booking = sampleBooking,
  stay = sampleStay,
  chapters = ['Find a cabin', 'Book it', 'Step through', 'Arrive'],
  cta = { label: 'Check dates', href: '#dates' },
  secondary = { label: 'See Rorbu No. 7', href: '#cabins' },
}: OutpostProps) {
  const uid = useId().replace(/:/g, '');
  const base = id ?? `heroes-outpost-${uid}`;
  const titleId = `${base}-title`;
  const menuId = `${base}-menu`;
  const root = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const serverHtml = useServerHtml();

  useLayoutEffect(() => {
    const s = root.current;
    if (s && s.dataset.scene !== '1' && canRunScene()) s.dataset.scene = '1';
  }, []);

  return (
    <section
      ref={root}
      id={id}
      data-section="heroes-outpost"
      className="group/op relative bg-(--color-outpost-night,#0c0907) text-(--color-outpost-paper,#f1ebe1) font-(family-name:--font-sans,ui-sans-serif,system-ui,sans-serif)"
      aria-labelledby={titleId}
      suppressHydrationWarning
    >
      {serverHtml && <script dangerouslySetInnerHTML={{ __html: PREPAINT }} />}

      <div className="absolute inset-x-0 top-0 z-10 group-data-[scene]/op:sticky group-data-[scene]/op:h-0">
        <header className="relative mx-auto flex max-w-(--container-site,82rem) items-center justify-between gap-6 px-5 pt-5 sm:px-8 sm:pt-7">
          <a href="/" className="rounded-(--radius-pill,999px) bg-(--color-outpost-ink,#17120e) px-4 pb-1.5 pt-1 font-(family-name:--font-serif,ui-serif,Georgia,serif) text-[1.6rem] leading-none tracking-[-0.01em] motion-safe:starting:opacity-0 motion-safe:starting:-translate-y-2 transition duration-700">{brand}</a>
          <nav aria-label="Main" className="hidden md:block motion-safe:starting:opacity-0 motion-safe:starting:-translate-y-2 transition duration-700 delay-100">
            <ul className="flex gap-1 rounded-(--radius-pill,999px) bg-(--color-outpost-ink,#17120e) p-1 text-sm">
              {nav.map((n) => <li key={n.href + n.label}><a href={n.href} className="block rounded-(--radius-pill,999px) px-4 py-1.5 text-(--color-outpost-muted,rgb(241_235_225/0.66)) transition-colors hover:bg-(--color-outpost-paper,#f1ebe1) hover:text-(--color-outpost-night,#0c0907)">{n.label}</a></li>)}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <a href={cta.href} className="rounded-(--radius-pill,999px) bg-(--color-outpost-paper,#f1ebe1) px-4 py-2 text-sm font-semibold text-(--color-outpost-night,#0c0907) transition-opacity hover:opacity-85 motion-safe:starting:opacity-0 motion-safe:starting:-translate-y-2 duration-700 delay-200">{cta.label}</a>
            <button
              ref={toggle}
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((o) => !o)}
              onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
              className="rounded-(--radius-pill,999px) bg-(--color-outpost-ink,#17120e) px-4 py-2 text-sm font-medium md:hidden"
            >Menu</button>
          </div>
          <nav
            id={menuId}
            hidden={!open}
            aria-label="Main"
            onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } }}
            className="absolute inset-x-5 top-full mt-2 rounded-2xl bg-(--color-outpost-ink,#17120e) p-2 text-sm md:hidden"
          >
            <ul className="grid gap-1">
              {nav.map((n) => <li key={n.href + n.label}><a href={n.href} className="block rounded-xl px-4 py-3 text-(--color-outpost-paper,#f1ebe1) hover:bg-(--color-outpost-paper,#f1ebe1) hover:text-(--color-outpost-night,#0c0907)">{n.label}</a></li>)}
            </ul>
          </nav>
        </header>
      </div>

      <OutpostScene
        print={photo}
        alt={photoAlt}
        headingLevel={headingLevel}
        titleId={titleId}
        eyebrow={eyebrow}
        title={title}
        body={body}
        finale={finale}
        booking={booking}
        stay={stay}
        chapters={chapters}
        cta={cta}
        secondary={secondary}
      />
    </section>
  );
}
