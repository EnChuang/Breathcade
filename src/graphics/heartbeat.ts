import type { Game } from '../game';
import { clamp } from '../level';

// One two-part impulse per beat. All envelopes are evaluated from the audio clock.
export function heartbeat(
  game: Game,
  t: number,
  reduced: boolean,
  amount = 100,
  previewAge?: number,
) {
  const demo = previewAge !== undefined;
  const soft = !demo && (game.level.stage === 1 || game.level.stage === 3);
  const n = game.current(t);
  const age = previewAge ?? t - game.flash.time;
  const success = game.flash.text === 'Good' || game.flash.text === 'Perfect';
  const impact = (demo || success) && age >= 0 ? clamp(1 - age / 0.36) : 0;
  const dt = previewAge ?? (n ? t - n.hitTime : Infinity);
  const beat = previewAge ?? (n ? dt % game.level.speed : Infinity);
  const thump = (time: number) => (time >= 0 ? clamp(1 - time / 0.14) ** 2 : 0);
  const pulse = thump(beat) + 0.64 * thump(beat - 0.185);
  const strength =
    soft || reduced || (!demo && game.status !== 'running')
      ? 0
      : Math.max(0, Math.min(150, amount)) / 100;
  const kick = (a: number) =>
    a >= 0 && a < 0.16 ? Math.sin(a * 66) * Math.pow(1 - a / 0.16, 2) : 0;
  const wave = kick(beat) + 0.64 * kick(beat - 0.185);
  const punch = impact ? kick(age) : 0;
  const weight = dt < 0.4 ? 5 : 3;
  return {
    soft,
    impact,
    pulse: reduced ? 0 : pulse * (soft ? 0.3 : 1),
    dx: strength * Math.round(4 * punch + wave * 1.4),
    dy: strength * Math.round(-weight * wave - 3 * punch),
    zoom: strength * (pulse * 0.011 + impact * 0.009),
  };
}
