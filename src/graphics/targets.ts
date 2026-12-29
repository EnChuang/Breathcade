import type { Game } from '../game';
import { colors } from '../level';
import type { Brush } from './brush';
import { center, target, lanes } from './geometry';
import { burst, spark } from './particles';
import type { heartbeat } from './heartbeat';

export function targets(
  b: Brush,
  g: Game,
  t: number,
  beat: ReturnType<typeof heartbeat>,
  reduced: boolean,
  flash: boolean,
) {
  const n = g.current(t);
  for (const l of lanes) {
    const x = center(l),
      color = colors[l],
      on = n?.lane === l,
      held = g.held(l);
    const age = g.flash.lane === l && beat.impact ? t - g.flash.time : Infinity;
    const elapsed = Math.min(age, on ? t - n.hitTime : Infinity);
    const power = on ? beat.pulse : 0;
    const hex = (
      radius: number,
      fill: string,
      line: string,
      width: number,
      offset = 0,
    ) =>
      b.path(
        Array.from({ length: 6 }, (_, i) => [
          x + Math.cos((i * Math.PI) / 3) * radius,
          target + offset + Math.sin((i * Math.PI) / 3) * radius,
        ]),
        fill,
        line,
        width,
      );
    b.glow(x, target, 86, color, held ? 0.88 : on ? 0.6 + 0.22 * power : 0.36);
    hex(47, '#090c23', '#070b23', 5, 5);
    hex(45, '#1c1833', color, 3, 3);
    hex(45, '#080e2a', on ? '#ffda8b' : color, 2);
    hex(40, color + (held ? 'ee' : on ? '9c' : '42'), color, on ? 4 : 2);
    hex(
      32,
      flash && !beat.soft && age < 0.05 ? '#fff7cd' : '#080f32a8',
      on ? '#fff7ce' : color + 'cb',
      2,
    );
    b.glow(x, target, 31, color, on ? 0.66 : 0.25);
    // Separate silhouettes for inhale, hold and exhale.
    if (l === 1) {
      for (const d of [-10, 4]) {
        b.rect(x + d, target - 11, 7, 23, color);
        b.rect(x + d, target - 11, 5, 19, '#fff5dc');
      }
    } else
      for (const h of [-6, 6])
        for (let k = 0; k < 5; k++)
          for (const s of [-1, 1]) {
            b.rect(
              x + s * k * 4 - 2,
              target + h + (l === 0 ? 1 : -1) * (k * 3 - 7),
              5,
              5,
              h === -6 ? '#fff9df' : color,
            );
          }
    const progress = on ? (t - n.hitTime) / n.duration : 0;
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24 - Math.PI / 2,
        done = i / 48 < progress;
      const radius = 51 + power * 2;
      b.rect(
        x + Math.cos(a) * radius - 1,
        target + Math.sin(a) * radius - 1,
        done ? 4 : 3,
        done ? 4 : 3,
        done ? '#ffe294' : color + (on ? 'bb' : '55'),
      );
    }
    if (reduced) continue;
    if (elapsed < 0.35) {
      b.c.globalAlpha = 1 - elapsed / 0.35;
      hex(46 + elapsed * 95, 'transparent', '#ffcf7c', 3);
      b.c.globalAlpha = 1;
    }
    burst(b, x, target, elapsed, color, beat.soft);
    if (on)
      for (let i = 0; i < (beat.soft ? 7 : 18); i++) {
        const u = (i * 0.618 + t * (1 + (i % 3) * 0.22)) % 1;
        b.c.globalAlpha = 1 - u;
        spark(
          b,
          x + (i % 2 ? 1 : -1) * (35 + u * (10 + (i % 6) * 4)),
          target - 12 - u * (30 + (i % 5) * 12),
          (i % 3) + 1,
          i % 2 ? color : '#ffc057',
          i % 5 === 0,
        );
      }
    b.c.globalAlpha = 1;
  }
}
