/**
 * The neutral form the Swarm particles sample when no portrait is passed: five soft, flowing
 * ribbons in warm paper and clay tones on black, drawn on a canvas. It is abstract on purpose (no
 * face, no figure); the black ground is skipped by the sampler, so only the ribbons become points.
 */
const BANDS = ['#7a5640', '#a67a58', '#c99f7b', '#e0c6a6', '#f3eee6'];

export function formCanvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.filter = `blur(${Math.max(1, Math.round(w / 70))}px)`;
  g.lineCap = 'round';
  for (let k = 0; k < BANDS.length; k++) {
    const y0 = h * (0.2 + k * 0.15), amp = h * (0.06 + k * 0.012), ph = k * 0.8;
    g.beginPath();
    for (let x = -w * 0.05; x <= w * 1.05; x += Math.max(1, w / 60)) {
      const u = x / w;
      // A slow diagonal drift plus one long wave, so the ribbons read as one flowing form.
      g.lineTo(x, y0 - (u - 0.5) * h * 0.16 + Math.sin(u * Math.PI * 1.8 + ph) * amp);
    }
    g.strokeStyle = BANDS[k];
    g.lineWidth = h * (0.075 - k * 0.006);
    g.stroke();
  }
  return c;
}
