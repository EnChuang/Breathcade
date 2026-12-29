import { colors } from '../level';
import type { Brush } from './brush';
import { band, lanes, center, Y } from './geometry';
import { spark } from './particles';

export function tracks(
  b: Brush,
  t: number,
  active: number,
  pulse: number,
  reduced: boolean,
) {
  b.glow(180, 335, 105, '#ff804f', 0.4);
  for (const l of lanes) {
    const color = colors[l],
      on = active === l;
    b.path(band(l, 0.16, 1.44, -53, 53), '#0c1029');
    b.path(band(l, 0.16, 1.44, -50, 50), color + (on ? '40' : '1e'));
    for (const sign of [-1, 1]) {
      const edge = (a: number, q: number, lo: number, hi: number, c: string) =>
        b.path(band(l, a, q, lo * sign, hi * sign), c);
      edge(0.16, 1.44, 38, 52, color + '24');
      edge(0.16, 1.44, 46, 51, color + (on ? 'ea' : '94'));
      edge(0.16, 1.44, 47, 49, on ? '#fff5cd' : color);
      for (let i = 0; i < 13; i++) {
        const v = (i + (reduced ? 0 : (t * 0.9 + 4) % 1)) / 13;
        const a = 0.16 + v * v * 1.28;
        edge(a, a + 0.055 * a, 38, 43, i % 3 === 1 ? '#ffae68' : color + 'aa');
        b.rect(center(l, a) - 37 * a, Y(a), 74 * a, 1, color + '44');
      }
      if (on && !reduced)
        for (let i = 0; i < 10; i++) {
          const u = (i * 0.618 + t * 0.48) % 1;
          const a = 0.2 + 0.84 * (l === 0 ? 1 - u : u);
          spark(
            b,
            center(l, a) + sign * (32 + 5 * Math.sin(i + t)) * a,
            Y(a),
            Math.ceil(a * 2),
            i % 2 ? '#ffd67c' : color,
          );
        }
    }
    if (on) b.glow(center(l, 0.82), 475, 100, color, 0.22 + pulse * 0.16);
  }
}
