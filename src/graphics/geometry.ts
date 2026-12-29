import type { Lane } from '../level';
export const lanes: Lane[] = [0, 1, 2];
export const target = 541;
export const center = (l: Lane, p = 1) => 180 + (l - 1) * 112 * p;
export const Y = (p: number) => target + (p - 1) * 250;
export function band(
  l: Lane,
  a: number,
  b: number,
  left: number,
  right: number,
) {
  return [
    [center(l, a) + left * a, Y(a)],
    [center(l, a) + right * a, Y(a)],
    [center(l, b) + right * b, Y(b)],
    [center(l, b) + left * b, Y(b)],
  ];
}
