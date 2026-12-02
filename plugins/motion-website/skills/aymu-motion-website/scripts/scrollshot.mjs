#!/usr/bin/env node
// Scroll checkpoint screenshots for one page, on desktop and phone, plus a reduced-motion pass.
//
//   node scrollshot.mjs <url> [--out shots] [--points 0,25,50,75,100] [--wait 900]
//
// Needs Playwright in the project: npm i -D playwright && npx playwright install chromium
// Writes <out>/<viewport>-<point>.png and <out>/report.json, and prints a summary.
// Exits 1 when it finds console or page errors, sideways scroll, broken images, failed fonts,
// or a pinned stage that looks the same at two checkpoints (a frozen scene).
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const { values, positionals } = parseArgs({
  options: {
    out: { type: 'string', default: 'shots' },
    points: { type: 'string', default: '0,25,50,75,100' },
    wait: { type: 'string', default: '900' },
  },
  allowPositionals: true,
});
const url = positionals[0];
if (!url) {
  console.error('usage: node scrollshot.mjs <url> [--out shots] [--points 0,25,50,75,100] [--wait 900]');
  process.exit(2);
}
const points = values.points.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n >= 0 && n <= 100);
const settle = Math.max(200, Number(values.wait) || 900);
const out = resolve(values.out);

// Resolve Playwright from the project the script is run in, not from the skill's own folder.
let chromium;
try {
  const req = createRequire(join(process.cwd(), 'package.json'));
  const pw = await import(pathToFileURL(req.resolve('playwright')).href);
  chromium = pw.chromium ?? pw.default?.chromium;
  if (!chromium) throw new Error('no chromium export');
} catch {
  console.error('Playwright is not installed here. Run: npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false, reduced: false },
  { name: 'phone', width: 390, height: 844, isMobile: true, reduced: false },
  { name: 'reduced', width: 1440, height: 900, isMobile: false, reduced: true },
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const report = { url, points, viewports: [] };
let failed = false;

// Mean absolute pixel difference (0..255) between two PNGs, decoded in the page.
async function diff(page, a, b) {
  return page.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/png;base64,' + s; });
    const [x, y] = await Promise.all([load(a), load(b)]);
    const w = 160, h = Math.max(1, Math.round((160 * x.height) / x.width));
    const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const p = px(x), q = px(y);
    let s = 0;
    for (let i = 0; i < p.length; i += 4) s += Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]);
    return s / ((p.length / 4) * 3);
  }, [a.toString('base64'), b.toString('base64')]);
}

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
    reducedMotion: vp.reduced ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));

  const res = await page.goto(url, { waitUntil: 'load', timeout: 60_000 }).catch((e) => { errors.push(String(e)); return null; });
  if (!res || !res.ok()) errors.push(`page answered ${res ? res.status() : 'nothing'}`);
  // A live scene can keep the network busy for ever, so networkidle only gets a few seconds.
  await page.waitForLoadState('networkidle', { timeout: 8_000 }).catch(() => {});
  await Promise.race([page.evaluate(() => document.fonts.ready), page.waitForTimeout(5_000)]);
  await page.waitForTimeout(settle);

  const shots = [];
  let prev = null;
  for (const pt of points) {
    await page.evaluate((pt) => {
      const max = document.documentElement.scrollHeight - innerHeight;
      window.scrollTo({ top: Math.round((max * pt) / 100), behavior: 'instant' });
    }, pt);
    await page.waitForTimeout(settle);
    const state = await page.evaluate(() => {
      // A pinned stage is a sticky element about one screen high that is on screen now.
      const pinned = [...document.querySelectorAll('*')].some((el) => {
        if (getComputedStyle(el).position !== 'sticky') return false;
        const r = el.getBoundingClientRect();
        return r.height >= innerHeight * 0.8 && r.top <= 1 && r.bottom >= innerHeight - 1 && el.querySelector('canvas');
      });
      return { scrollY: Math.round(scrollY), pinned };
    });
    const buf = await page.screenshot({ type: 'png', timeout: 30_000, animations: 'allow' });
    const file = join(out, `${vp.name}-${String(pt).padStart(3, '0')}.png`);
    await writeFile(file, buf);
    let change = null;
    if (prev) change = Number((await diff(page, prev.buf, buf)).toFixed(2));
    const frozen = !vp.reduced && prev && prev.pinned && state.pinned && change !== null && change < 0.6;
    shots.push({ point: pt, file, scrollY: state.scrollY, pinned: state.pinned, changeFromPrevious: change, frozen: Boolean(frozen) });
    prev = { buf, pinned: state.pinned };
  }

  const page2 = await page.evaluate(() => ({
    sideways: document.documentElement.scrollWidth > innerWidth + 1,
    width: document.documentElement.scrollWidth,
    brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.currentSrc || i.src).slice(0, 10),
    failedFonts: [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family),
  }));

  const problems = [];
  if (errors.length) problems.push(`${errors.length} console/page error(s)`);
  if (page2.sideways) problems.push(`sideways scroll (page is ${page2.width}px wide)`);
  if (page2.brokenImages.length) problems.push(`${page2.brokenImages.length} broken image(s)`);
  if (page2.failedFonts.length) problems.push(`fonts failed: ${[...new Set(page2.failedFonts)].join(', ')}`);
  const frozenAt = shots.filter((s) => s.frozen).map((s) => s.point);
  if (frozenAt.length) problems.push(`pinned stage did not change before ${frozenAt.map((p) => p + '%').join(', ')}`);
  if (problems.length) failed = true;

  report.viewports.push({ name: vp.name, width: vp.width, height: vp.height, reducedMotion: vp.reduced, errors, ...page2, shots, problems });
  console.log(`${vp.name.padEnd(8)} ${problems.length ? 'FAIL  ' + problems.join('; ') : 'ok'}`);
  await context.close();
}

await browser.close();
await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2));
console.log(`shots and report.json in ${out}`);
process.exit(failed ? 1 : 0);
