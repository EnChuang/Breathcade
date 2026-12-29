import { clamp, colors, type Note } from '../level';
import { band, center, Y } from './geometry';
import type { Brush } from './brush';
const project = (dt: number) => 0.19 + 0.81 * Math.pow(clamp(1 - dt / 3), 1.65);
export function longNote(
  b: Brush,
  n: Note,
  t: number,
  held: boolean,
  reduced: boolean,
) {
  const dt = n.hitTime - t,
    end = dt + n.duration;
  if (dt > 3 || end <= 0) return;
  const l = n.lane,
    color = colors[l],
    a = project(end),
    z = project(dt);
  const strip = (w: number, fill: string) => b.path(band(l, a, z, -w, w), fill);
  strip(36, color + '52');
  strip(29, color);
  strip(25, held ? '#fff9cc' : '#131835');
  strip(22, color);
  strip(15, '#ffffff78');
  strip(5, '#fff8dc');
  for (let j = 0; j < 8; j++) {
    const u = ((j + 16 + (reduced ? 0 : (t * 2.5) % 8)) / 8) % 1;
    const d = l === 1 ? (j % 2 ? 1 - u / 2 : u / 2) : l === 0 ? 1 - u : u;
    const p = a + (z - a) * d;
    for (const side of [-1, 1])
      for (let k = 0; k < 3; k++) {
        b.rect(
          center(l, p) + side * (6 + k * 4) * p - 2 * p,
          Y(p) + (l === 0 ? 1 : l === 2 ? -1 : 0) * k * 3 * p,
          5 * p,
          4 * p,
          '#fffce3',
        );
      }
  }
  if (dt > 0) {
    b.rect(center(l, z) - 32 * z, Y(z) - 6 * z, 64 * z, 12 * z, color);
    b.rect(center(l, z) - 28 * z, Y(z) - 3 * z, 56 * z, 6 * z, '#fff');
  }
  if (end <= 3)
    for (const i of [0, 6])
      b.rect(center(l, a) - 30 * a, Y(a) + i, 60 * a, 3, '#fff9da');
}
