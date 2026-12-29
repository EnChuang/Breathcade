import { Pixels, fract, hash, pick, type Scene } from './pixels';
const sky = [
  '#060820',
  '#100e34',
  '#21134e',
  '#36165d',
  '#591975',
  '#852578',
  '#c23487',
  '#fd577d',
  '#ff926b',
];
function city() {
  const b = new Pixels(210, 320);
  for (let y = 0; y < 320; y++) b.box(0, y, 210, 1, pick(sky, y / 146));
  for (let i = 0; i < 155; i++)
    b.box(
      hash(i) * 210,
      hash(i + 155) * 96,
      1,
      1,
      i % 4 ? '#9e95d1' : '#fbeeff',
    );
  for (let i = 0; i < 4; i++)
    b.disc(55, 63, 27 - i * 4, ['#472367', '#742967', '#e65880', '#ffbc95'][i]);
  b.disc(61, 58, 15, '#3f1b59');
  for (let i = 0; i < 27; i++)
    b.box(
      hash(i + 66) * 205,
      70 + hash(i + 99) * 43,
      7 + hash(i) * 34,
      1 + (i % 2),
      '#ff639466',
    );
  for (let k = 0; k < 3; k++) {
    for (let x = 0; x < 210;) {
      const seed = x + k * 13,
        w = 5 + Math.floor(hash(seed) * 10);
      const h = Math.floor(
        (10 + hash(seed + 233) * 54) *
          (0.48 + Math.abs(x - 105) / 142) *
          (1.13 - k * 0.21),
      );
      const y = 146 - h;
      const color = ['#652365', '#301852', '#130f36'][k];
      const neon = ['#ff608e', '#47d7f2', '#bd7afd', '#ffb175'][seed % 4];
      b.box(x, y, w, h, color);
      b.box(x + w - 3, y, 3, h, '#22103f');
      b.box(x + 2, y - 3, w - 5, 3, color);
      if (seed % 3 === 0) {
        b.box(x + 3, y - 10, 1, 10, color);
        b.box(x + 3, y - 10, 1, 1, '#ff8871');
      }
      if (k > 0 && seed % 2) b.box(x, y, 1, h * 0.72, neon);
      for (let j = y + 2; j < 145; j += 4)
        for (let u = x + 2; u < x + w - 2; u += 3)
          if (hash(j * 207 + u) > 0.54) b.box(u, j, 2, 1, neon);
      x += w;
    }
  }
  b.box(0, 145, 210, 175, '#120f2d');
  return b;
}
function lamp(b: Pixels, side: number, z: number) {
  const x = 90 + side * 108 * z,
    foot = 145 + 53 * z,
    top = 145 - 93 * z;
  const w = Math.max(1, Math.round(4 * z)),
    end = x - 24 * side * z;
  b.box(x - w / 2, top, w, foot - top, '#090922');
  b.box(x - (side * w) / 2, top, 1, foot - top, '#bc528e');
  b.box(Math.min(x, end), top, 24 * z, w, '#080b28');
  b.box(end - 8 * z, top, 16 * z, 4 * z, '#ffad69');
  b.box(end - 6 * z, top + 1, 12 * z, 2 * z, '#fff3b0');
  for (let i = 1; i < 8; i++) {
    b.box(
      end - (7 + i) * z,
      top + i * 2 * z,
      (14 + 2 * i) * z,
      2 * z,
      '#ffae601a',
    );
  }
  for (let i = 0; i < 13; i++) {
    const y = foot + z * (i * 3);
    b.box(
      end + side * i * z - 7 * z,
      y,
      (3 + hash(i) * 15) * z,
      z * 2,
      i % 3 ? '#ff58686b' : '#ffd273a6',
    );
  }
}
export function highway(): Scene {
  const layer = city();
  return (b, t) => {
    b.blit(layer, -15 + 6 * Math.sin(t * 0.13));
    for (let y = 145; y < 320; y++) {
      const d = y - 144;
      const w = 1.48 * d;
      const center = 90 + 4 * Math.sin(t * 0.28) * Math.min(1, d / 80);
      b.box(center - w, y, 2 * w, 1, d % 4 ? '#181436' : '#21173e');
      const row = fract(65 / d + t * 0.85);
      for (const side of [-1, 1]) {
        const x = center + side * w;
        b.box(x - d * 0.06, y, 0.12 * d + 1, 1, '#e84b9b');
        b.box(x, y, 1, 1, '#ffd18e');
        if (row < 0.46)
          b.box(
            center + side * d * 0.43,
            y,
            Math.max(1, d * 0.046),
            1,
            '#91e6ff',
          );
        if (d < 60) {
          b.box(90 + side * 1.86 * d - 3, y, 6, 1, '#08091d');
          b.box(90 + side * 1.86 * d, y, 2, 1, '#33dafa');
        }
        const grain = hash(y + Math.floor(t * 16) * 320);
        b.box(
          center + side * d * (0.5 + grain * 0.65),
          y,
          1 + grain * 7,
          1,
          side > 0 ? '#692471' : '#233769',
        );
      }
    }
    for (let i = 8; i >= 0; i--) {
      const z = 1 / (0.58 + i + 1 - fract(t * 0.82));
      for (const side of [-1, 1]) lamp(b, side, z);
    }
    for (let i = 0; i < 60; i++) {
      const u = fract(t * 0.49 + hash(i));
      b.box(
        90 + (hash(i + 68) - 0.5) * 370 * u,
        145 + u * (hash(i + 350) - 0.46) * 230,
        1,
        1 + u * 2,
        i % 4 ? '#ff66b2' : '#5df7ff',
      );
    }
  };
}
