import type { Brush } from './brush';
import { spark } from './particles';
import { clamp } from '../level';
// A paired cutaway of muscle strands and branching conductors beside the lungs.
export function fibers(
  b: Brush,
  time: number,
  phase: number,
  progress: number,
  color: string,
  pulse: number,
  quiet: boolean,
) {
  const t = quiet ? 0 : time;
  const hold = phase === 1 || phase === 3;
  const direction = phase === 2 ? -1 : 1;
  const fill =
    phase === 0 ? progress : phase === 2 ? 1 - progress : phase === 1 ? 1 : 0;
  const travel = quiet
    ? 0.5
    : hold
      ? 0.52 + 0.25 * Math.sin(t * 3)
      : direction === 1
        ? progress
        : 1 - progress;
  const c = b.c;
  c.save();
  for (const side of [-1, 1]) {
    c.save();
    if (side === 1) {
      c.translate(360, 0);
      c.scale(-1, 1);
    }
    b.glow(12, 154, 92, '#ff5830', 0.38 + pulse * 0.18);
    const edge = (u: number) =>
      18 +
      Math.round(30 * Math.pow(2 * u - 1, 2) + 5 * Math.sin(6 * u) + 6 * fill);
    for (let i = 0; i < 70; i++) {
      const u = i / 69,
        y = 57 + i * 3;
      const x = edge(u);
      c.globalAlpha = 0.35 * Math.min(1, Math.sin(Math.PI * u) * 2.2);
      for (let j = 0; j < 6; j++) {
        const w = x + j * 7 - 27 + Math.round(3 * Math.sin(u * 12 + j));
        b.rect(w, y, 7, 3, '#431632');
        b.rect(w + 1, y, 5, 3, (i + j) % 6 === 0 ? '#933241' : '#bf4141');
        b.rect(w + 2, y, 2, 3, (i + 2 * j) % 5 === 0 ? '#ffae6d' : '#ee694b');
        if (Math.abs(u - travel) < 0.055) b.rect(w + 1, y, 4, 3, '#ffd483');
      }
    }
    c.globalAlpha = 0.35;
    // Dark insulated paths with a moving cyan leading edge and hot afterglow.
    for (const sign of [-1, 1]) {
      for (let branch = 0; branch < 3; branch++) {
        const end = [48, 31, 20][branch];
        for (let i = 0; i <= end; i++) {
          const u = i / end;
          const y = 158 + sign * (i * 2 + branch * 11);
          const x = Math.round(
            edge((y - 57) / 210) +
              9 +
              branch * 6 +
              u * (branch * 8) +
              Math.sin(i * 0.24 + branch) * 4,
          );
          const d = (u + branch * 0.09) / 1.18;
          const light = clamp(1 - Math.abs(d - travel) * 7);
          b.rect(x - 2, y - 2, 7, 6, '#091d43');
          b.rect(
            x,
            y,
            3,
            2,
            light > 0.55 ? '#cfffff' : light > 0.12 ? color : '#2485bb',
          );
          if (light > 0.91 && !quiet) {
            b.glow(x, y, 11, color, 0.7);
            spark(b, x, y, 2, '#fffac0', true);
          }
        }
      }
    }
    if (!quiet)
      for (let i = 0; i < 15; i++) {
        const u = (i * 0.37 + t * 0.48) % 1,
          y = 80 + ((i * 47) % 153);
        const x = edge((y - 57) / 210) + 10 + u * 40;
        c.globalAlpha = 1 - u;
        b.rect(
          x,
          y - 18 * u,
          2 + (i % 3),
          2 + (i % 3),
          i % 3 ? '#ffab62' : color,
        );
      }
    c.restore();
  }
  c.restore();
}
export function demoStrip(b: Brush, pulse: number) {
  b.glow(134, 112, 76, '#ff6743', 0.5 + pulse * 0.35);
  let previousY = 112;
  for (let i = 0; i < 104; i++) {
    const x = 20 + i * 2,
      d = Math.abs(i - 53);
    const y =
      112 +
      (d < 8 ? Math.round(Math.sin((i - 53) * 0.8) * 27 * (1 - d / 9)) : 0);
    b.rect(
      x,
      Math.min(y, previousY),
      3,
      Math.abs(y - previousY) + 3,
      d < 9 ? '#ffe8ac' : '#45eaff',
    );
    previousY = y;
  }
  const rows = [
    '01100110',
    '11111111',
    '11111111',
    '11111111',
    '01111110',
    '00111100',
    '00011000',
  ];
  rows.forEach((row, j) =>
    [...row].forEach((v, i) => {
      if (v === '1')
        b.rect(
          49 + i * 5,
          95 + j * 5,
          5,
          5,
          j === 1 && i === 1 ? '#fff4bf' : j < 4 ? '#ff7861' : '#d43652',
        );
    }),
  );
}
