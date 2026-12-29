const round = Math.round;
export class Brush {
  constructor(public c: CanvasRenderingContext2D) {}
  rect(x: number, y: number, w: number, h: number, col: string) {
    const c = this.c;
    c.fillStyle = col;
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  glow(x: number, y: number, r: number, col: string, strength: number) {
    const c = this.c;
    c.save();
    c.globalAlpha *= strength;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }
  path(points: number[][], fill: string, line?: string, w = 1) {
    const c = this.c;
    c.beginPath();
    points.forEach(([x, y], i) =>
      i ? c.lineTo(round(x), round(y)) : c.moveTo(round(x), round(y)),
    );
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w;
      c.stroke();
    }
  }
}
