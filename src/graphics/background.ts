import { Brush } from './brush';
const round = Math.round;
import { Pixels, type Scene } from './worlds/pixels';
import { cosmos } from './worlds/cosmos';
import { alpine } from './worlds/alpine';
import { highway } from './worlds/highway';
const glyphs: Record<string, number[]> = {
  B: [30, 17, 17, 30, 17, 17, 30],
  R: [30, 17, 17, 30, 20, 18, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  A: [14, 17, 17, 31, 17, 17, 17],
  T: [31, 4, 4, 4, 4, 4, 4],
  H: [17, 17, 17, 31, 17, 17, 17],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
};
export class Background extends Brush {
  logo() {
    for (const [i, ch] of [...'BREATHCADE'].entries())
      glyphs[ch].forEach((row, y) => {
        for (let x = 0; x < 5; x++)
          if (row & (16 >> x)) {
            const a = round(32.5 + i * 30 + x * 5),
              b = 61 + y * 5;
            this.rect(a - 2, b + 4, 9, 8, '#101337');
            this.rect(a, b + 4, 5, 5, '#1476aa');
          }
      });
    for (const [i, ch] of [...'BREATHCADE'].entries())
      glyphs[ch].forEach((row, y) => {
        for (let x = 0; x < 5; x++)
          if (row & (16 >> x))
            this.rect(
              33 + i * 30 + x * 5,
              61 + y * 5,
              5,
              5,
              y < 3 ? '#efffff' : y === 3 ? '#9cffff' : '#53e6fc',
            );
      });
  }

  private buffer = new Pixels();
  private scenes: Array<Scene | undefined> = [];
  sky(t: number, index: number, home: boolean) {
    const scene = (this.scenes[index] ??= (
      [cosmos, alpine, highway][index] ?? cosmos
    )());
    scene(this.buffer, t);
    this.c.imageSmoothingEnabled = false;
    this.c.drawImage(this.buffer.c.canvas, 0, 0, 360, 640);
    if (home) {
      this.rect(0, 45, 360, 100, '#06082260');
      this.logo();
    }
  }
}
