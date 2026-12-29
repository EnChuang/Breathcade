import type { Brush } from './brush';
const gold = ['#ff713d', '#ffb34d', '#fff1b1', '#ff8768'];
const tau = Math.PI * 2;
export function spark(
  b: Brush,
  x: number,
  y: number,
  s: number,
  color: string,
  star = false,
) {
  b.rect(x - s, y - s, s * 3, s * 3, color + '33');
  b.rect(x, y, s, s, color);
  if (star) {
    b.rect(x - s, y, 3 * s, s, color);
    b.rect(x, y - s, s, 3 * s, color);
    b.rect(x, y, s, s, '#fff7ce');
  }
}
// Fixed seeds keep the same particles visible across pause and resume.
export function burst(
  b: Brush,
  x: number,
  y: number,
  age: number,
  color: string,
  soft: boolean,
) {
  if (age < 0 || age > 0.54) return;
  for (let i = 0; i < (soft ? 9 : 34); i++) {
    const a = i * 2.39996,
      u = age / (0.29 + (i % 7) * 0.04);
    if (u >= 1) continue;
    const r = 39 + (1 - (1 - u) ** 2) * (24 + (i % 6) * 11);
    b.c.globalAlpha = 1 - u * u;
    spark(
      b,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r * 0.82 - u * 30 + u * u * 40,
      1 + (i % 3),
      i % 3 ? gold[i % 4] : color,
      i % 8 === 0,
    );
  }
  b.c.globalAlpha = 1;
}
export function aura(
  b: Brush,
  t: number,
  phase: number,
  f: number,
  color: string,
  pulse: number,
  soft: boolean,
) {
  for (let i = 0; i < (soft ? 20 : 48); i++) {
    const u = (t * (0.22 + (i % 5) * 0.04) + i * 0.618) % 1;
    const radius =
      phase === 0 ? 1 - u : phase === 2 ? u : 0.45 + 0.22 * Math.sin(i + t * 2);
    const angle = i * 2.4 + (phase % 2 ? t * 0.46 : t * 0.08);
    const x = 180 + Math.cos(angle) * (92 + radius * 70 + f * 9);
    const y = 166 + Math.sin(angle) * (68 + radius * 40);
    b.c.globalAlpha = Math.sin(u * Math.PI) * 0.9;
    spark(
      b,
      x,
      y,
      1 + (i % 3),
      i % 3 === 0 ? color : gold[i % 4],
      i % 10 === 0,
    );
  }
  b.c.globalAlpha = 1;
  if (phase === 1 || phase === 3) {
    const full = phase === 1;
    for (let i = 0; i < 36; i++) {
      const a = (i * tau) / 36 + t * 0.28;
      const radius = (full ? 34 : 21) + pulse * 3;
      b.rect(
        179 + Math.cos(a) * radius,
        161 + Math.sin(a) * radius,
        2,
        2,
        full ? '#ffdd95' : '#cba2ff',
      );
    }
  }
  for (const side of [-1, 1]) {
    const x = 180 + side * (87 + 12 * f);
    b.glow(x, 182, 70, '#ff703f', 0.19 + pulse * 0.2);
    // Stepped arcs frame the lungs and open as they expand.
    for (let j = -17; j <= 17; j++) {
      const a = j * 0.054;
      const d = 111 + 10 * f + pulse * 3;
      const s = j % 6 === 0 ? 4 : 2;
      b.rect(
        180 + side * Math.cos(a) * d,
        157 + Math.sin(a) * 96,
        s,
        s,
        j % 6 === 0 ? '#ffde98' : color + 'aa',
      );
    }
  }
}
