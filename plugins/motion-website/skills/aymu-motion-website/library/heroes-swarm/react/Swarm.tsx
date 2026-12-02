'use client';
/**
 * Swarm for React and Next.js: the same section as Swarm.astro, with the header and the menu in
 * React. Put this file in the same folder as SwarmScene.tsx and form.ts from component/.
 */
import { useId, useRef, useState } from 'react';
import SwarmScene from './SwarmScene';

type Link = { label: string; href: string };

export interface SwarmProps {
  /** Optional id on the root element, for in-page links. */
  id?: string;
  /** Heading element for the title. */
  headingLevel?: 'h1' | 'h2';
  /** Studio name in the header. */
  brand?: string;
  /** Header links; below 640px they move into the Menu panel. */
  nav?: Link[];
  /** Portrait photo URL, cropped 0.78:1, subject on a dark plain ground. Serve it with CORS. */
  portrait?: string;
  /** Alt text for the portrait, or the label of the neutral slot without one. */
  portraitAlt?: string;
  /** The word the points gather into at the end of the scroll. */
  word?: string;
  eyebrow?: string;
  /** Title lines; the last one is set in italics. */
  lines?: string[];
  body?: string;
  tagline?: string;
  cta?: Link;
  hint?: string;
}

export default function Swarm({
  id,
  headingLevel = 'h1',
  brand = 'Kestrel',
  nav = [
    { label: 'Portraits', href: '#portraits' },
    { label: 'Films', href: '#films' },
    { label: 'Studio', href: '#studio' },
  ],
  portrait,
  portraitAlt = portrait ? 'Portrait photo' : 'Portrait photo placeholder',
  word = 'KESTREL',
  eyebrow = 'Portrait & film studio · Lisbon',
  lines = ['Faces worth', 'a second look.'],
  body = 'Studio portraits and short films for people who hate having their photo taken. Move across the image, then scroll.',
  tagline = 'Portraits · Films · Since 2014',
  cta = { label: 'Book a sitting', href: '#book' },
  hint = 'Move across the image · scroll to see the name',
}: SwarmProps) {
  const uid = useId().replace(/:/g, '');
  const base = id ?? `heroes-swarm-${uid}`;
  const titleId = `${base}-title`;
  const menuId = `${base}-menu`;
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <section
      id={id}
      data-section="heroes-swarm"
      className="relative bg-(--color-night,#0b0a09) text-(--color-paper,#f3eee6) font-(family-name:--font-sans,ui-sans-serif,system-ui,sans-serif)"
      aria-labelledby={titleId}
    >
      <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-(--container-site,82rem) items-center justify-between gap-6 px-5 pt-6 sm:px-8 sm:pt-8">
        <a href="/" className="font-(family-name:--font-display,ui-sans-serif,system-ui,sans-serif) text-xl font-[800] uppercase tracking-[0.04em] [font-stretch:75%]">{brand}</a>
        <nav aria-label="Main" className="hidden sm:block">
          <ul className="flex gap-8 text-sm text-(--color-paper-muted,rgb(243_238_230/0.62))">
            {nav.map((n) => <li key={n.href + n.label}><a href={n.href} className="transition-colors hover:text-(--color-paper,#f3eee6)">{n.label}</a></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={cta.href} className="rounded-(--radius-pill,999px) bg-(--color-paper,#f3eee6) px-4 py-2 text-sm font-semibold text-(--color-night,#0b0a09) transition-opacity hover:opacity-85">{cta.label}</a>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
            onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
            className="rounded-(--radius-pill,999px) bg-(--color-night-2,#151311) px-4 py-2 text-sm font-medium sm:hidden"
          >Menu</button>
        </div>
        <nav
          id={menuId}
          hidden={!open}
          aria-label="Main"
          onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } }}
          className="absolute inset-x-5 top-full mt-2 rounded-2xl bg-(--color-night-2,#151311) p-2 text-sm sm:hidden"
        >
          <ul className="grid gap-1">
            {nav.map((n) => <li key={n.href + n.label}><a href={n.href} className="block rounded-xl px-4 py-3 text-(--color-paper,#f3eee6) hover:bg-(--color-paper,#f3eee6) hover:text-(--color-night,#0b0a09)">{n.label}</a></li>)}
          </ul>
        </nav>
      </header>
      <SwarmScene
        src={portrait}
        alt={portraitAlt}
        headingLevel={headingLevel}
        titleId={titleId}
        word={word}
        eyebrow={eyebrow}
        lines={lines}
        body={body}
        tagline={tagline}
        cta={cta}
        hint={hint}
      />
    </section>
  );
}
