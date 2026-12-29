import { Pixels, hash, fract, noise, pick, type Scene } from './pixels';

// A warped dust lane between hot hydrogen filaments and cooler blue gas.
function clouds() {
  const b = new Pixels(234, 390);
  const hot = [
    '#060924',
    '#100f39',
    '#211958',
    '#372179',
    '#552590',
    '#903797',
    '#c049a7',
    '#ee729e',
    '#ffbba7',
    '#ffefd7',
  ];
  const cool = [
    '#060924',
    '#100f39',
    '#181e58',
    '#283686',
    '#3053b2',
    '#3a78cf',
    '#3aa6c9',
    '#67dddf',
    '#b2fcf0',
    '#e6ffff',
  ];
  for (let y = 0; y < 390; y++)
    for (let x = 0; x < 234; x++) {
      const warp = noise(x / 55, y / 48) * 66 + noise(x / 22, y / 25) * 24;
      const v = y + warp - x * 0.69;
      const dust =
        noise(x / 31, v / 21) * 0.48 +
        noise(x / 14, y / 10) * 0.26 +
        noise(x / 6, y / 5) * 0.16 +
        hash(x + y * 234) * 0.1;
      const dist = Math.min(Math.abs(v - 39), Math.abs(v - 224));
      const edge = Math.max(0, 1 - dist / 83);
      const density =
        (dust - 0.48) * 1.4 +
        edge * 0.79 -
        0.09 +
        Math.sin(x * 0.03 + y * 0.046) * 0.09;
      const shadow = Math.max(
        0,
        1 - Math.abs(dist - 20 + 16 * noise(x / 22, y / 14)) / 11,
      );
      b.box(x, y, 1, 1, pick(v < 125 ? hot : cool, density - shadow * 0.41));
    }
  return b;
}
function planet(r: number, rings: boolean) {
  const b = new Pixels(4 * r + 1, 4 * r + 1),
    mid = 2 * r;
  const palette = rings
    ? [
        '#221044',
        '#3e195e',
        '#70247b',
        '#a33488',
        '#e05793',
        '#ff907f',
        '#ffbf91',
        '#ffebb4',
      ]
    : ['#0d103a', '#1c275d', '#324997', '#4c83c7', '#6ccecf', '#dcffe6'];
  function ring(front: boolean) {
    for (let y = -r; y <= r; y++)
      for (let x = -2 * r; x <= 2 * r; x++) {
        const h = y + 0.37 * x;
        if (h > 0 !== front) continue;
        const d = Math.hypot(x - 0.3 * y, 4.9 * h) / r;
        if (d > 1.22 && d < 1.92 && (d < 1.62 || d > 1.73))
          b.box(
            mid + x,
            mid + y,
            1,
            1,
            d > 1.84
              ? '#ffd797'
              : d < 1.4
                ? '#a465bc'
                : front
                  ? '#ff9d89'
                  : '#8c609e',
          );
      }
  }
  if (rings) ring(false);
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const u = x / r,
        v = y / r,
        z = Math.sqrt(1 - u * u - v * v);
      if (!Number.isFinite(z)) continue;
      const band =
        v + 0.31 * u + 0.14 * z + 0.025 * Math.sin(x * 0.31 + y * 0.55);
      const light = 0.33 - 0.42 * u - 0.44 * v + 0.1 * z;
      const tint = rings
        ? 0.15 * Math.sin(31 * band) + 0.09 * Math.sin(76 * band)
        : 0.26 * noise(x / 4, y / 4);
      b.box(
        mid + x,
        mid + y,
        1,
        1,
        pick(
          palette,
          light + tint + hash(y * r * 2 + x) * 0.08 + (z < 0.31 ? 0.28 : 0),
        ),
      );
    }
  if (rings) ring(true);
  return b;
}
export function cosmos(): Scene {
  const sky = clouds(),
    saturn = planet(24, true),
    moon = planet(11, false);
  return (b, t) => {
    b.blit(sky, -27 + 19 * Math.sin(t * 0.07), -35 + 23 * Math.cos(t * 0.062));
    for (let i = 0; i < 225; i++) {
      const x = fract(hash(i) + t * 0.001) * 180,
        y = fract(hash(400 + i) - t * 0.0015) * 320;
      const star = i % 15 === 0 && Math.sin(t * 2 + i) > 0.12;
      if (star) {
        b.box(x - 2, y, 5, 1, '#ffddb8');
        b.box(x, y - 2, 1, 5, '#ffddb8');
      }
      b.box(x, y, 1, 1, star || i % 4 === 0 ? '#ffffff' : '#aca6ea');
    }
    const s = 1 + 0.18 * Math.sin(t * 0.18);
    b.blit(
      saturn,
      126 + 9 * Math.sin(t * 0.14) - 48 * s,
      82 - 48 * s + 16 * Math.cos(t * 0.19),
      s,
    );
    b.blit(
      moon,
      7 + 12 * Math.cos(t * 0.2),
      167 + 24 * Math.sin(t * 0.19),
      1.16,
    );
    // Project dust from a central vanishing point. Recycle beyond the viewport.
    for (let i = 0; i < 112; i++) {
      const a = hash(i + 400) * 6.283,
        depth = fract(hash(i + 550) + t * (0.15 + 0.12 * hash(i)));
      const z = 5 + 190 * depth ** 3,
        dx = Math.cos(a),
        dy = Math.sin(a);
      for (let k = 0; k <= Math.floor(depth ** 4 * 9); k++)
        b.box(
          90 + dx * (z - k),
          134 + dy * (z - k),
          1,
          1,
          k === 0 ? '#fffade' : i % 2 ? '#92c5ff' : '#fe9ce7',
        );
    }
  };
}
