/**
 * 2D-canvas art for the Outpost scene: oak table planks, the window cookie the sun throws through,
 * a topographic map sheet, and the booking card that types itself. Everything is procedural; no
 * image files are needed beyond the one landscape photo.
 */
import type { booking as Booking } from './data';

const rnd = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** Oiled oak: six planks with grain, seams, end joints and a few knots. */
export function woodCanvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; const r = rnd(7);
  const rows = 6, ph = h / rows;
  for (let i = 0; i < rows; i++) {
    const y0 = i * ph, l = 22 + r() * 7, hue = 24 + r() * 6;
    g.fillStyle = `hsl(${hue} 42% ${l}%)`; g.fillRect(0, y0, w, ph);
    // Grain: long wavy strokes, darker and lighter.
    for (let k = 0; k < 140; k++) {
      const yy = y0 + r() * ph, amp = 1 + r() * 5, f = 0.002 + r() * 0.006, ph0 = r() * 6.28;
      g.beginPath();
      for (let x = 0; x <= w; x += 16) g.lineTo(x, yy + Math.sin(x * f + ph0) * amp + Math.sin(x * f * 3.1) * amp * 0.3);
      const dark = r() < 0.7;
      g.strokeStyle = dark ? `rgba(28,15,6,${0.05 + r() * 0.16})` : `rgba(255,214,170,${0.03 + r() * 0.05})`;
      g.lineWidth = 0.6 + r() * 2.4; g.stroke();
    }
    // Knots.
    for (let k = 0; k < 2; k++) if (r() < 0.6) {
      const kx = r() * w, ky = y0 + ph * (0.3 + r() * 0.4);
      for (let q = 7; q > 0; q--) { g.beginPath(); g.ellipse(kx, ky, q * 7, q * 2.6, 0, 0, 6.283); g.strokeStyle = `rgba(30,16,6,${0.12 + (7 - q) * 0.03})`; g.lineWidth = 1.5; g.stroke(); }
    }
    // End joint and seam.
    const jx = w * (0.2 + r() * 0.6);
    g.fillStyle = 'rgba(14,8,3,0.85)'; g.fillRect(jx, y0, 2, ph);
    g.fillStyle = 'rgba(12,7,3,0.95)'; g.fillRect(0, y0, w, 3);
  }
  // Wear: soft lighter patches where hands rest.
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,225,190,${r() * 0.025})`; g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 200, 20 + r() * 60, 0, 0, 6.283); g.fill(); }
  return c;
}

/** Light cookie: a four-pane window with mullions, softly blurred, for SpotLight.map. */
export function windowCookie(size: number) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, size, size);
  g.filter = `blur(${Math.round(size / 90)}px)`;
  const m = size * 0.16, bar = size * 0.035, cw = (size - 2 * m - bar) / 2, chh = (size - 2 * m - 2 * bar) / 3;
  g.fillStyle = '#fff';
  for (let x = 0; x < 2; x++) for (let y = 0; y < 3; y++) g.fillRect(m + x * (cw + bar), m + y * (chh + bar), cw, chh);
  // A plant leaf silhouette on the sill breaks the hard geometry.
  g.fillStyle = '#000';
  for (let k = 0; k < 5; k++) { g.save(); g.translate(m + cw * 0.4, size - m - 4); g.rotate(-1.2 + k * 0.42); g.beginPath(); g.ellipse(0, -size * 0.09, size * 0.022, size * 0.1, 0, 0, 6.283); g.fill(); g.restore(); }
  return c;
}

/** Folded walking map: contour rings, a trail and a fold line. */
export function mapCanvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; const r = rnd(42);
  g.fillStyle = '#c9bfa8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#93a9a8'; g.beginPath(); g.moveTo(0, h * 0.62); g.bezierCurveTo(w * 0.3, h * 0.5, w * 0.5, h * 0.85, w, h * 0.7); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  for (let p = 0; p < 3; p++) {
    const cx = w * (0.2 + r() * 0.6), cy = h * (0.15 + r() * 0.4);
    for (let q = 1; q < 14; q++) {
      g.beginPath();
      for (let a = 0; a <= 6.3; a += 0.15) { const rr = q * 11 * (1 + 0.18 * Math.sin(a * 3 + p) + 0.08 * Math.sin(a * 7 + q)); g.lineTo(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr); }
      g.strokeStyle = q % 5 ? 'rgba(110,70,40,0.55)' : 'rgba(110,70,40,0.9)'; g.lineWidth = q % 5 ? 1.6 : 3; g.stroke();
    }
  }
  g.setLineDash([10, 8]); g.strokeStyle = 'rgba(150,50,30,0.8)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(w * 0.05, h * 0.9); g.bezierCurveTo(w * 0.3, h * 0.4, w * 0.6, h * 0.75, w * 0.85, h * 0.25); g.stroke(); g.setLineDash([]);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(w / 2 - 1, 0, 3, h);
  return c;
}

type Art = { canvas: HTMLCanvasElement; total: number; draw: (typed: number, stamp: number, caret: boolean) => void };

/**
 * The booking card, 1.6 × 1.0 units at `k` px per unit. The print window (0.06, 0.06, 0.8 × 0.5) is
 * left dark because the photo is its own plane above it. `draw` types `typed` characters of the
 * values and lands the stamp as `stamp` goes 0 → 1.
 */
export function cardArt(b: typeof Booking, k: number): Art {
  const W = 1.6 * k, H = 1.0 * k, s = k / 1280;
  const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H);
  const g = c.getContext('2d')!;

  // Paper with fibres, drawn once.
  const paper = document.createElement('canvas'); paper.width = c.width; paper.height = c.height;
  const pg = paper.getContext('2d')!; const r = rnd(3);
  pg.fillStyle = '#eee6d8'; pg.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { pg.fillStyle = r() < 0.5 ? 'rgba(120,100,70,0.06)' : 'rgba(255,255,255,0.18)'; pg.fillRect(r() * W, r() * H, 1 + r() * 3 * s, 1 * s); }
  pg.fillStyle = '#211d19'; pg.fillRect(77 * s, 77 * s, 1024 * s, 640 * s);

  // Inked stamp, drawn once with worn patches.
  const st = document.createElement('canvas'); st.width = st.height = Math.round(360 * s);
  const sg = st.getContext('2d')!; const R = 170 * s, cx = st.width / 2;
  sg.strokeStyle = sg.fillStyle = 'rgb(150,44,28)';
  sg.lineWidth = 12 * s; sg.beginPath(); sg.arc(cx, cx, R, 0, 6.283); sg.stroke();
  sg.lineWidth = 4 * s; sg.beginPath(); sg.arc(cx, cx, R - 22 * s, 0, 6.283); sg.stroke();
  sg.textAlign = 'center'; sg.textBaseline = 'middle';
  sg.font = `500 ${30 * s}px "Inter Tight Variable", "Inter Tight", sans-serif`;
  sg.fillText(b.stamp.top.toUpperCase().split('').join(' '), cx, cx - 72 * s);
  sg.fillText(b.stamp.bottom.toUpperCase().split('').join(' '), cx, cx + 74 * s);
  sg.fillRect(cx - R + 26 * s, cx - 42 * s, (R - 26 * s) * 2, 6 * s); sg.fillRect(cx - R + 26 * s, cx + 38 * s, (R - 26 * s) * 2, 6 * s);
  sg.font = `800 ${62 * s}px "Archivo Variable", "Archivo", sans-serif`;
  sg.fontStretch = 'condensed';
  sg.fillText(b.stamp.mid.toUpperCase(), cx, cx + 2 * s, (R - 30 * s) * 2);
  sg.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { sg.globalAlpha = r() * 0.7; sg.beginPath(); sg.arc(r() * st.width, r() * st.width, r() * 3.5 * s, 0, 6.283); sg.fill(); }
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over';

  const vals = [b.cabin, b.place, b.coords, ...b.fields.map((f) => f.v)];
  const total = vals.reduce((n, v) => n + v.length, 0);
  const stretch = (x: CanvasRenderingContext2D, v: CanvasFontStretch) => { x.fontStretch = v; };

  const draw = (typed: number, stamp: number, caret: boolean) => {
    g.drawImage(paper, 0, 0);
    g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    // Printed form: brand, reference, labels, rules.
    g.fillStyle = '#1d1915';
    g.font = `800 ${74 * s}px "Archivo Variable", "Archivo", sans-serif`; stretch(g, 'condensed');
    g.fillText('OUTPOST', 1180 * s, 160 * s); stretch(g, 'normal');
    g.font = `500 ${26 * s}px "Inter Tight Variable", "Inter Tight", sans-serif`; g.fillStyle = '#7d7266';
    g.textAlign = 'right'; g.fillText('STAY CONFIRMATION', 1970 * s, 120 * s); g.fillText(b.ref.toUpperCase(), 1970 * s, 160 * s); g.textAlign = 'left';
    g.fillStyle = '#1d1915'; g.fillRect(1180 * s, 200 * s, 790 * s, 3 * s);
    const rows: [string, number, number][] = [['Arrive', 1180, 290], ['Leave', 1180, 450], ['Nights', 1180, 610], ['Guests', 1580, 610], ['Getting there', 1180, 770]];
    g.font = `500 ${24 * s}px "Inter Tight Variable", "Inter Tight", sans-serif`; g.fillStyle = '#8a7e70';
    for (const [label, x, y] of rows) g.fillText(label.toUpperCase().split('').join(' '), x * s, y * s);
    g.fillStyle = 'rgba(29,25,21,0.18)';
    for (const y of [370, 530, 690, 850]) g.fillRect(1180 * s, y * s, 790 * s, 2 * s);
    // Perforation and fine print.
    g.fillStyle = 'rgba(29,25,21,0.35)';
    for (let x = 77; x < 1970; x += 22) g.fillRect(x * s, 1068 * s, 10 * s, 3 * s);
    g.font = `400 ${26 * s}px "Inter Tight Variable", "Inter Tight", sans-serif`; g.fillStyle = '#6f655a';
    g.fillText(b.note, 77 * s, 1160 * s);

    // Typed values.
    let left = typed, cx2 = 0, cy2 = 0;
    // Each value shrinks to fit its column, whatever font the browser ended up with.
    const put = (v: string, x: number, y: number, font: string, color: string, maxW = 790) => {
      const n = Math.max(0, Math.min(v.length, left)); left -= v.length;
      g.font = font; g.fillStyle = color; const t = v.slice(0, n);
      const fit = Math.min(1, (maxW * s) / (g.measureText(v).width || 1));
      g.save(); g.translate(x * s, y * s); g.scale(fit, fit); g.fillText(t, 0, 0); g.restore();
      if (n > 0 && n <= v.length && (left < 0 || (left === 0 && n === v.length))) { cx2 = x * s + g.measureText(t).width * fit; cy2 = y * s; }
    };
    put(b.cabin, 77, 860, `400 ${120 * s}px "Instrument Serif", Georgia, serif`, '#1d1915', 1024);
    put(b.place, 80, 935, `500 ${42 * s}px "Inter Tight Variable", "Inter Tight", sans-serif`, '#3c352e');
    put(b.coords, 80, 990, `400 ${30 * s}px ui-monospace, Menlo, monospace`, '#7d7266');
    const fy = [345, 505, 665, 665, 825], fx = [1180, 1180, 1180, 1580, 1180];
    b.fields.forEach((f, i) => put(f.v, fx[i], fy[i], `600 ${f.v.length < 4 ? 64 : 48}px "Inter Tight Variable", "Inter Tight", sans-serif`, '#1d1915', i === 2 ? 360 : 790));
    if (caret && typed > 0 && typed < total) { g.fillStyle = 'rgb(150,44,28)'; g.fillRect(cx2 + 6 * s, cy2 - 44 * s, 5 * s, 52 * s); }

    // Stamp: drops from above, slightly rotated, ink settles.
    if (stamp > 0) {
      const e = Math.min(1, stamp), sc = 1 + (1 - e) * (1 - e) * 0.9;
      g.save(); g.translate(1810 * s, 985 * s); g.rotate(-0.2 + (1 - e) * 0.12); g.scale(sc, sc);
      g.globalAlpha = Math.min(1, e * 1.6) * 0.92; g.drawImage(st, -st.width / 2, -st.width / 2); g.restore(); g.globalAlpha = 1;
    }
  };
  return { canvas: c, total, draw };
}
