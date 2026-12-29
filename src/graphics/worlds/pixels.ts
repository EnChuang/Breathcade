export const W = 180,
  H = 320;
export const fract = (v: number) => v - Math.floor(v);
export const hash = (v: number) =>
  fract(Math.sin(v * 127.1 + 311.7) * 43758.5453);
export function noise(x: number, y: number) {
  const a = Math.floor(x) + Math.floor(y) * 411;
  const u = fract(x),
    v = fract(y);
  return (
    (hash(a) * (1 - u) + hash(a + 1) * u) * (1 - v) +
    (hash(a + 411) * (1 - u) + hash(a + 412) * u) * v
  );
}
export function pick(p: string[], v: number) {
  return p[Math.max(0, Math.min(p.length - 1, Math.floor(v * p.length)))];
}
export class Pixels {
  c: CanvasRenderingContext2D;
  constructor(w = W, h = H) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    this.c = canvas.getContext('2d')!;
    this.c.imageSmoothingEnabled = false;
  }
  box(x: number, y: number, w: number, h: number, col: string) {
    this.c.fillStyle = col;
    this.c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  disc(x: number, y: number, r: number, col: string) {
    for (let j = -Math.floor(r); j <= r; j++) {
      const d = Math.floor(Math.sqrt(r * r - j * j));
      this.box(x - d, y + j, 2 * d + 1, 1, col);
    }
  }
  blit(layer: Pixels, x = 0, y = 0, scale = 1) {
    const img = layer.c.canvas;
    this.c.drawImage(
      img,
      Math.round(x),
      Math.round(y),
      Math.round(img.width * scale),
      Math.round(img.height * scale),
    );
  }
}
export type Scene = (b: Pixels, t: number) => void;
