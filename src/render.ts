import { colors, breath } from './level';
import type { Game } from './game';
import { Brush } from './graphics/brush';
import { Background } from './graphics/background';
import { Lungs } from './graphics/lungs';
import { heartbeat } from './graphics/heartbeat';
import { tracks } from './graphics/tracks';
import { longNote } from './graphics/notes';
import { targets } from './graphics/targets';
import { aura } from './graphics/particles';
import { demoStrip, fibers } from './graphics/fibers';
export class Renderer extends Brush {
  reduced = false;
  world = 0;
  shake = 100;
  private demoStart = -Infinity;
  previewShake() {
    this.demoStart = performance.now() / 1000;
  }
  flash = true;
  private bg: Background;
  private lungs: Lungs;
  constructor(canvas: HTMLCanvasElement) {
    canvas.width = 360;
    canvas.height = 640;
    super(canvas.getContext('2d', { alpha: false })!);
    this.bg = new Background(this.c);
    this.lungs = new Lungs(this.c);
  }
  draw(g: Game, screen: string, now: number) {
    const play = screen === 'play',
      home = screen === 'home',
      preview = screen === 'setup';
    const t = play ? g.time : this.reduced ? 0 : now;
    const pt = preview ? t % (g.level.length / g.level.cycles) : t;
    const n = play || preview ? g.current(pt) : undefined;
    const f = n ? breath(n, pt) : home ? 0.46 - 0.44 * Math.cos(t * 1.45) : 0;
    const color = n ? colors[n.lane] : '#54ecff';
    const demo = screen === 'settings' && now - this.demoStart < 0.5;
    const beat = heartbeat(
      g,
      t,
      this.reduced || !(play || demo),
      this.shake,
      demo ? Math.max(0, now - this.demoStart) : undefined,
    );
    const c = this.c;
    c.save();
    // Overscan prevents exposed borders during impact. DOM controls stay stationary.
    if ((play || demo) && !this.reduced && !beat.soft && this.shake > 0) {
      c.translate(180 + beat.dx, 320 + beat.dy);
      const scale =
        1 +
        beat.zoom +
        Math.max(
          play ? 0.025 : 0,
          Math.abs(beat.dx) / 180,
          Math.abs(beat.dy) / 320,
        );
      c.scale(scale, scale);
      c.translate(-180, -320);
    }
    c.save();
    if (!this.reduced && (play || home)) {
      c.translate(180, 175);
      c.scale(1 + 0.023 * f, 1 + 0.023 * f);
      c.translate(-180, -175);
    }
    this.bg.sky(this.reduced ? 0 : play ? t + 3 : t, this.world, home);
    if (play) {
      this.rect(0, 0, 360, 640, '#060d263d');
      this.rect(0, 0, 360, 64, '#050b24a6');
    }
    if (screen === 'worlds') {
      c.restore();
      c.restore();
      return;
    }
    c.restore();
    if (screen === 'settings') demoStrip(this, demo ? beat.pulse : 0);
    if (play) {
      c.save();
      c.globalAlpha = 0.35;
      if (n && !beat.soft)
        fibers(
          this,
          t,
          n.phase,
          (t - n.hitTime) / n.duration,
          color,
          beat.pulse,
          this.reduced,
        );
      c.restore();
      this.glow(180, 175, 185, '#ff6c43', 0.18 + beat.pulse * 0.12);
      if (n && !this.reduced)
        aura(this, t, n.phase, f, color, beat.pulse, beat.soft);
    }
    this.lungs.reduced = this.reduced;
    if (play || home || preview)
      this.lungs.lung(
        home ? 264 : preview ? 132 : 154,
        home ? 196 : preview ? 90 : 158,
        f,
        color,
        n?.phase ?? -1,
        n ? (pt - n.hitTime) / n.duration : 0,
        t,
        play && this.flash && !beat.soft && beat.impact > 0.87,
      );
    if (play) {
      tracks(this, t, n?.lane ?? -1, beat.pulse, this.reduced);
      for (const note of g.level.events)
        longNote(this, note, t, g.held(note.lane), this.reduced);
      targets(this, g, t, beat, this.reduced, this.flash);
    }
    c.restore();
  }
}
