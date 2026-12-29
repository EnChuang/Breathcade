import { Pixels, fract, hash, noise, pick, type Scene } from './pixels';
const skyColors = [
  '#245da0',
  '#3888bc',
  '#60accf',
  '#82c8dc',
  '#ace2de',
  '#f8e1ac',
  '#ffcc88',
  '#ffab73',
  '#ff9470',
];
const stone = [
  '#6376a0',
  '#888db0',
  '#baabb4',
  '#efb5a3',
  '#ffe0bd',
  '#fff3d2',
];
function dawn() {
  const b = new Pixels();
  for (let y = 0; y < 320; y++) {
    b.box(0, y, 180, 1, pick(skyColors, y / 126));
    if (y % 14 === 0)
      for (let x = 0; x < 180; x += 2)
        b.box(x, y, 1, 1, pick(skyColors, (y - 1) / 126));
  }
  for (let j = 0; j < 4; j++)
    b.disc(
      137,
      85,
      33 - j * 7,
      ['#ffcc88', '#ffdd93', '#ffeaa7', '#ffffd3'][j],
    );
  for (let i = 0; i < 34; i++) {
    const y = 68 + hash(i) * 38;
    b.box(
      137 + (hash(60 + i) - 0.5) * 115,
      y,
      2 + hash(50 + i) * 18,
      1,
      '#ffedac',
    );
  }
  return b;
}
function snow() {
  const b = new Pixels(232, 180);
  for (let x = 0; x < 232; x++) {
    const peak =
      115 -
      Math.max(
        ...[0, 36, 71, 98, 139, 176, 217].map(
          (cx, i) => [28, 43, 23, 34, 16, 24, 45][i] - Math.abs(cx - x) * 0.93,
        ),
      ) -
      10 * noise(x / 9, 2) -
      3 * hash(x);
    for (let y = Math.floor(peak); y < 145; y++) {
      const h = y - peak;
      const u = x + y * 0.72 + noise(x / 8, y / 5) * 6;
      const slope = noise(u / 11, y / 24);
      const snow = cliff(x, y, h);
      b.box(
        x,
        y,
        1,
        1,
        pick(stone, 0.04 + slope * 0.63 + snow + hash(x + y * 232) * 0.09),
      );
    }
  }
  return b;
  function cliff(x: number, y: number, h: number) {
    return h < 4 + noise(x / 6, y / 5) * 12 ? 0.34 : 0;
  }
}
const slopes = [
  ['#947596', '#bc93a0', '#e9b299', '#fed495'],
  ['#555788', '#797796', '#ad8596', '#ecad87'],
  ['#28456c', '#40647c', '#608580', '#94aa7c'],
  ['#122e4c', '#1e4a57', '#30675f', '#699469'],
  ['#0b1c37', '#113946', '#19544f', '#398465'],
];
// Build a long, broken ridgeline with directional facets and trees on its crest.
function ridge(seed: number, layer: number) {
  const b = new Pixels(400, 208),
    p = slopes[layer];
  const profile = (x: number) =>
    69 -
    36 * noise(x / 54, seed) -
    12 * noise(x / 19, seed) +
    9 * Math.sin(x / 32 + seed) -
    Math.min(24, Math.abs(x - 200) * 0.23) +
    noise(x / 4, seed) * 3;
  for (let x = 0; x < 400; x++) {
    const top = Math.floor(profile(x));
    const facing = profile(x + 7) - profile(x - 7);
    for (let y = top; y < 130; y++) {
      const d = y - top;
      const fold = noise((x + y * 0.91) / 21, y / 19 + seed);
      const lit =
        (facing > 0 ? 0.22 : 0) * Math.max(0, 1 - d / 18) +
        fold * 0.7 +
        hash(x + 400 * y) * 0.13 -
        d * 0.008;
      b.box(x, y, 1, 1, pick(p, lit));
    }
    b.box(x, 130, 1, 78, p[0]);
  }
  for (let x = 3; x < 397; x += 3) {
    const top = Math.floor(profile(x)) + 3;
    if (layer > 1 && hash(x * 39 + seed) > 0.18) {
      const h = 5 + Math.floor(hash(x + seed) * layer * 3.6);
      for (let j = 0; j < h; j++) {
        const w = Math.floor(j * 0.26 * (j % 3 === 0 ? 0.55 : 1));
        b.box(x - w, top - h + j, 2 * w + 1, 1, p[0]);
        if (w > 0) b.box(x + w, top - h + j, 1, 1, p[2]);
      }
    }
  }
  return b;
}
function birds(b: Pixels, t: number) {
  for (let i = 0; i < 4; i++) {
    const age = fract((t + 2) / 10) - i * 0.025;
    if (age < 0 || age > 0.81) continue;
    const z = 0.24 + age ** 3 * 5.8;
    const x =
      90 + ((i % 2 ? 1 : -1) * (15 + 10 * i) + Math.sin(t * 0.9) * 8) * z;
    const y = 78 - 15 * z + i * 6 + Math.sin(t * 1.9 + i) * 3;
    const lift = Math.sin(t * 6 + i * 2);
    for (const side of [-1, 1])
      for (let k = 0; k < 7; k++) {
        const wing = (Math.sin(k * 0.48) * -1.8 + k * 0.46 * lift) * z;
        b.box(
          x + side * k * z,
          y + wing,
          Math.ceil(z),
          Math.ceil(z * (1.3 - k * 0.14)),
          '#182441',
        );
      }
    b.box(x, y, Math.ceil(z * 2), Math.ceil(z * 2.3), '#202139');
  }
}
export function alpine(): Scene {
  const sky = dawn(),
    peaks = snow(),
    ridges = slopes.map((_, i) => ridge(i + 9, i));
  return (b, t) => {
    b.blit(sky);
    for (let i = 0; i < 24; i++) {
      const x = fract(hash(i) + t * (0.003 + (i % 4) * 0.002)) * 260 - 60,
        y = hash(200 + i) * 76;
      for (let k = 0; k < 8; k++)
        b.box(
          x + k * 4,
          y - Math.floor(hash(i * 8 + k) * 4),
          6 + hash(i + k) * 13,
          2 + hash(i * k) * 3,
          k % 2 ? '#ffeabe' : '#ffcfaa',
        );
    }
    b.blit(peaks, -26 + 9 * Math.sin(t * 0.088), 22);
    for (let i = 0; i < 5; i++) {
      const scale = 0.65 + i * 0.142;
      const y = [103, 133, 172, 225][i] + 3 * Math.sin(t * 0.35 + i);
      const x = 90 - 200 * scale + Math.sin(t * 0.22 + i * 0.36) * (6 + i * 5);
      b.blit(ridges[i], x, y, scale);
      if (i < 3)
        for (let k = 0; k < 27; k++) {
          const cx = fract(hash(23 * i + k) + t * 0.005 * (i + 1)) * 235 - 55;
          const cy = y + 35 + hash(11 * i + k) * 14;
          b.box(
            cx,
            cy,
            12 + hash(k) * 42,
            2 + hash(k + 2) * 4,
            i < 2 ? '#ffd9b79c' : '#98d4bf88',
          );
          b.box(cx + 4, cy, 9 + hash(k) * 19, 1, i < 2 ? '#fff2c7' : '#b8e6b5');
        }
    }
    // Near spurs spread and descend as the camera passes above each one.
    for (let j = 0; j < 3; j++) {
      const z = fract(t / 12 + j / 3);
      const scale = 0.52 + z * z * 1.48;
      const x = 90 - 200 * scale + Math.sin(j * 7 + t * 0.27) * 42 * scale;
      b.c.globalAlpha = Math.min(1, z * 5);
      b.blit(ridges[3 + (j % 2)], x, 176 + z * z * 210, scale);
      b.c.globalAlpha = 1;
    }
    birds(b, t);
    for (let i = 0; i < 45; i++) {
      const u = fract(hash(i) + t * 0.23);
      b.box(
        90 + (hash(i + 395) - 0.5) * u * 300,
        132 + u * 195,
        1 + Math.floor(u * 2),
        1,
        '#ffe895',
      );
    }
  };
}
