import { Brush } from './brush';
const round = Math.round;
import lungUrl from '../lungs.png';
import { clamp } from '../level';
export class Lungs extends Brush {
  reduced = false;
  pixels: { x: number; y: number; color: string; branch: boolean }[] = [];
  constructor(c: CanvasRenderingContext2D) {
    super(c);
    const img = new Image();
    img.onload = () => {
      const temp = document.createElement('canvas').getContext('2d')!;
      temp.drawImage(img, 0, 0);
      const data = temp.getImageData(0, 0, 60, 60).data;
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b, a] = data.subarray(i, i + 4);
        // 254 marks pixels sampled from the lit bronchial branches.
        if (a)
          this.pixels.push({
            x: (i / 4) % 60,
            y: Math.floor(i / 240),
            color: 'rgb(' + [r, g, b].join(',') + ')',
            branch: a === 254 || (g > 165 && b > 120),
          });
      }
    };
    img.src = lungUrl;
  }
  lung(
    y: number,
    size: number,
    f: number,
    col: string,
    phase: number,
    p: number,
    t: number,
    boost: boolean,
  ) {
    const c = this.c,
      z = this.reduced ? 0 : f;
    const pulse = phase === 3 ? 0.28 : 0.72 + 0.09 * Math.sin(t * 4);
    this.glow(180, y, size * 0.88, col, 0.16 * pulse);
    this.glow(180, y + size * 0.2, size * 0.6, '#fa415c', 0.22);
    const x0 = 180 - size / 2,
      y0 = y - size / 2;
    // Shared cell boundaries keep the pixel grid watertight. Anchor the trachea.
    const X = (x: number) =>
      round(
        x0 +
          (size *
            (x -
              7 +
              Math.sign(x - 30) *
                Math.max(0, Math.abs(x - 30) - 4) *
                0.145 *
                z)) /
            46,
      );
    const Y = (v: number) =>
      round(y0 + (size * (v - 7 + Math.max(0, v - 26) * 0.102 * z)) / 46);
    const xs = Array.from({ length: 61 }, (_, i) => X(i)),
      ys = xs.map((_, i) => Y(i));
    for (const a of this.pixels) {
      const { x, y: v } = a,
        l = xs[x],
        b = ys[v],
        w = xs[x + 1] - l,
        h = ys[v + 1] - b;
      this.rect(l, b, w, h, a.color);
      if (a.branch) {
        const d = clamp((v - 7 + Math.abs(x - 30) * 0.68) / 46);
        const flow = phase === 0 ? p : phase === 2 ? 1 - p : 1;
        c.globalAlpha = boost
          ? 1
          : phase === -1
            ? 0.13
            : clamp((flow - d) * 6 + 0.3) * pulse;
        this.rect(l, b, w, h, boost ? '#fff' : col);
        c.globalAlpha = 1;
      } else if (v > 35) {
        c.globalAlpha = (v - 35) * 0.012 * pulse;
        this.rect(l, b, w, h, col);
        c.globalAlpha = 1;
      }
    }
    for (const side of [-1, 1])
      this.glow(
        180 + side * size * 0.42,
        y + size * 0.38,
        size * 0.24,
        col,
        0.25 * pulse,
      );
  }
}
