'use client';
/**
 * Saltline for React and Next.js: the same section as Saltline.astro, with the header and the menu
 * in React. Put this file in the same folder as SaltlineFluid.tsx from component/.
 */
import { useId, useRef, useState } from 'react';
import SaltlineFluid from './SaltlineFluid';

type Link = { label: string; href: string };

export interface SaltlineProps {
  /** Optional id on the root element, for in-page links. */
  id?: string;
  /** Heading element for the title. */
  headingLevel?: 'h1' | 'h2';
  brand?: string;
  nav?: Link[];
  /** Aerial sea photo URL, shown full-bleed with object-cover. Serve it with CORS (WebGL reads it). */
  photo?: string;
  photoAlt?: string;
  /** Small label above the title; empty hides it. */
  eyebrow?: string;
  /** Title lines, one block per line. */
  title?: string[];
  /** The four "next swim" figures. */
  stats?: { label: string; value: string }[];
  headerCta?: Link;
  cta?: Link;
  secondary?: Link;
}

const lineIn = 'motion-safe:starting:opacity-0 motion-safe:starting:translate-y-3.5 motion-safe:starting:blur-[10px] transition-[opacity,translate,filter] duration-900 ease-[cubic-bezier(0.2,0.7,0.2,1)]';

export default function Saltline({
  id,
  headingLevel = 'h1',
  brand = 'Saltline',
  nav = [
    { label: 'Swims', href: '#swims' },
    { label: 'Coaching', href: '#coaching' },
    { label: 'Tide table', href: '#tides' },
    { label: 'Club', href: '#club' },
  ],
  photo,
  photoAlt = '',
  eyebrow = 'Open-water swim club · Est. 2016 · Move to stir the sea',
  title = ['Cold water,', 'warm crew.'],
  stats = [
    { label: 'Next swim', value: 'Sat 07:10' },
    { label: 'Meet at', value: 'North Pier' },
    { label: 'Water', value: '14 °C' },
    { label: 'Swell', value: '0.6 m' },
  ],
  headerCta = { label: 'Join a swim', href: '#join' },
  cta = { label: 'Book your first swim', href: '#join' },
  secondary = { label: 'See the tide table', href: '#tides' },
}: SaltlineProps) {
  const Heading = headingLevel;
  const uid = useId().replace(/:/g, '');
  const base = id ?? `heroes-saltline-${uid}`;
  const titleId = `${base}-title`;
  const menuId = `${base}-menu`;
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <section
      id={id}
      data-section="heroes-saltline"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-(--color-saltline-sea,#0a2230) text-(--color-saltline-paper,#f3eee6) font-(family-name:--font-sans,ui-sans-serif,system-ui,sans-serif)"
      aria-labelledby={titleId}
    >
      {photo ? (
        <img src={photo} alt={photoAlt} crossOrigin="anonymous" fetchPriority="high" className="absolute inset-0 -z-20 size-full object-cover brightness-[0.76]" />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-(--color-saltline-sea-2,#0d2b3c)"></div>
      )}
      <div className="absolute inset-0 -z-10"><SaltlineFluid src={photo} dim={0.76} /></div>

      <header className="relative z-10 mx-auto flex w-full max-w-(--container-site,82rem) items-center justify-between gap-6 px-5 pt-6 sm:px-8 sm:pt-8">
        <a href="/" className="rounded-(--radius-pill,999px) bg-(--color-saltline-sea,#0a2230) px-4 py-2 font-(family-name:--font-display,ui-sans-serif,system-ui,sans-serif) text-lg font-[750] tracking-[0.02em] uppercase [font-stretch:80%]">{brand}</a>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-7 rounded-(--radius-pill,999px) bg-(--color-saltline-sea,#0a2230) px-6 py-2.5 text-sm text-(--color-saltline-muted,rgb(243_238_230/0.62))">
            {nav.map((n) => <li key={n.href + n.label}><a href={n.href} className="transition-colors hover:text-(--color-saltline-paper,#f3eee6)">{n.label}</a></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <a href={headerCta.href} className="rounded-(--radius-pill,999px) bg-(--color-saltline-paper,#f3eee6) px-4 py-2 text-sm font-semibold text-(--color-saltline-sea,#0a2230) transition-opacity hover:opacity-85">{headerCta.label}</a>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((o) => !o)}
            onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}
            className="rounded-(--radius-pill,999px) bg-(--color-saltline-sea,#0a2230) px-4 py-2 text-sm font-medium md:hidden"
          >Menu</button>
        </div>
        <nav
          id={menuId}
          hidden={!open}
          aria-label="Main"
          onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } }}
          className="absolute inset-x-5 top-full mt-2 rounded-2xl bg-(--color-saltline-sea,#0a2230) p-2 text-sm md:hidden"
        >
          <ul className="grid gap-1">
            {nav.map((n) => <li key={n.href + n.label}><a href={n.href} className="block rounded-xl px-4 py-3 text-(--color-saltline-paper,#f3eee6) hover:bg-(--color-saltline-paper,#f3eee6) hover:text-(--color-saltline-sea,#0a2230)">{n.label}</a></li>)}
          </ul>
        </nav>
      </header>

      <div className="pointer-events-none mx-auto flex w-full max-w-(--container-site,82rem) flex-1 flex-col justify-end px-5 pb-6 pt-28 sm:px-8 sm:pb-8">
        {eyebrow && <p className={`self-start rounded-(--radius-pill,999px) bg-(--color-saltline-sea,#0a2230) px-3 py-1.5 font-(family-name:--font-mono,ui-monospace,Menlo,monospace) text-[11px] uppercase tracking-[0.18em] ${lineIn}`}>{eyebrow}</p>}
        <Heading id={titleId} className="mt-4 font-(family-name:--font-display,ui-sans-serif,system-ui,sans-serif) text-[clamp(4rem,13.5vw,13rem)] font-[800] uppercase leading-[0.8] tracking-[-0.02em] [font-stretch:72%]">
          {title.map((line, i) => <span key={i} className={`block ${lineIn}`} style={{ transitionDelay: `${120 * (i + 1)}ms` }}>{line}</span>)}
        </Heading>
        <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <dl className={`pointer-events-auto grid w-full grid-cols-2 gap-px overflow-hidden rounded-2xl bg-(--color-saltline-sea,#0a2230) text-sm sm:w-auto sm:grid-cols-4 delay-380 ${lineIn}`}>
            {stats.map((s) => (
              <div key={s.label} className="bg-(--color-saltline-sea,#0a2230) px-5 py-4">
                <dt className="font-(family-name:--font-mono,ui-monospace,Menlo,monospace) text-[10px] uppercase tracking-[0.16em] text-(--color-saltline-muted,rgb(243_238_230/0.62))">{s.label}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className={`pointer-events-auto flex flex-wrap gap-3 delay-460 ${lineIn}`}>
            <a href={cta.href} className="rounded-(--radius-pill,999px) bg-(--color-saltline-paper,#f3eee6) px-6 py-3.5 text-sm font-semibold text-(--color-saltline-sea,#0a2230) transition-opacity hover:opacity-90">{cta.label}</a>
            <a href={secondary.href} className="rounded-(--radius-pill,999px) bg-(--color-saltline-sea,#0a2230) px-6 py-3.5 text-sm font-medium transition-colors hover:bg-(--color-saltline-paper,#f3eee6) hover:text-(--color-saltline-sea,#0a2230)">{secondary.label}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
