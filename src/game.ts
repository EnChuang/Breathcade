import { GameAudio } from './audio';
import { makeLevel, type Lane, type Mode, type Note, clamp } from './level';
type Press = { lane: Lane; start: number; end: number };
export class Game {
  audio = new GameAudio();
  mode: Mode = 'guide';
  level = makeLevel(0, 1, 1);
  status: 'ready' | 'running' | 'paused' | 'complete' = 'ready';
  private origin = 0;
  private frozen = -3;
  private ticket = 0;
  private scheduled = new Set<number>();
  private inputs = new Map<string, Press>();
  private spans: Press[] = [];
  private judged = 0;
  skipped = 0;
  points = 0;
  combo = 0;
  best = 0;
  hits = 0;
  flash = { text: '', time: -10, lane: 0 as Lane };
  get time() {
    return this.status === 'running'
      ? this.audio.now - this.origin
      : this.frozen;
  }
  get score() {
    return Math.round(this.points / Math.max(1, this.judged - this.skipped));
  }
  current(t = this.time) {
    return this.level.events.find(
      (n) => t >= n.hitTime && t < n.hitTime + n.duration,
    );
  }
  held(lane: Lane) {
    return [...this.inputs.values()].some((p) => p.lane === lane);
  }
  reset(stage: number, count: number, speed: number, mode: Mode) {
    this.ticket++;
    this.audio.stopAll();
    this.level = makeLevel(stage, count, speed);
    this.mode = mode;
    this.status = 'ready';
    this.frozen = -3;
    this.scheduled.clear();
    this.inputs.clear();
    this.spans = [];
    this.skipped =
      this.judged =
      this.points =
      this.combo =
      this.best =
      this.hits =
        0;
    this.flash.time = -10;
  }
  async start() {
    const token = ++this.ticket;
    await this.audio.unlock();
    if (token !== this.ticket) return;
    if (this.audio.state !== 'running') throw Error('audio');
    this.audio.onStateChange(() => {
      if (this.audio.state !== 'running') this.pause();
    });
    this.origin = this.audio.now - this.frozen;
    this.status = 'running';
    this.tick();
  }
  pause() {
    this.ticket++;
    if (this.status !== 'running') return;
    this.frozen = this.time;
    this.status = 'paused';
    for (const p of this.inputs.values()) p.end = this.frozen;
    this.inputs.clear();
    this.audio.stopAll();
    for (const n of this.level.events)
      if (n.hitTime > this.frozen) this.scheduled.delete(n.id);
    for (let i = -3; i < 0; i++) if (i > this.frozen) this.scheduled.delete(i);
  }
  press(key: string, lane: Lane | null) {
    const t = this.time;
    const old = this.inputs.get(key);
    if (old?.lane === lane) return;
    if (old) {
      old.end = t;
      this.inputs.delete(key);
    }
    if (
      this.status !== 'running' ||
      this.mode !== 'challenge' ||
      lane === null ||
      t < -0.25
    )
      return;
    const p = { lane, start: t, end: Infinity };
    this.inputs.set(key, p);
    this.spans.push(p);
    const note = this.level.events.find(
      (n) => n.lane === lane && Math.abs(n.hitTime - t) <= 0.24,
    );
    if (note) {
      this.flash = {
        text: Math.abs(note.hitTime - t) < 0.1 ? 'Perfect' : 'Good',
        lane,
        time: t,
      };
      this.audio.tone(this.audio.now, 'hit', 0.1);
    }
  }
  private judge(n: Note, t: number) {
    const a = n.hitTime,
      b = a + n.duration;
    let edge = a,
      total = 0,
      head = false,
      tail = false;
    for (const p of this.spans) {
      if (p.lane !== n.lane) continue;
      head ||= Math.abs(p.start - a) <= 0.24;
      tail ||= Math.abs(p.end - b) <= 0.24;
      total += Math.max(0, Math.min(b, p.end) - Math.max(edge, p.start));
      edge = Math.max(edge, p.end);
    }
    const points =
      (head ? 30 : 0) + 50 * clamp(total / n.duration) + (tail ? 20 : 0);
    this.points += points;
    if (points >= 70) {
      this.hits++;
      this.best = Math.max(this.best, ++this.combo);
    } else this.combo = 0;
    if (t - b < 0.5 && t - this.flash.time > 0.35)
      this.flash = {
        text: points >= 95 ? 'Perfect' : points >= 70 ? 'Good' : 'Miss',
        lane: n.lane,
        time: t,
      };
  }
  skip() {
    const t = this.time,
      n = this.current(t);
    if (!n || n.lane !== 1 || this.status !== 'running') return;
    this.settle(t, n.id);
    const cut = n.hitTime + n.duration - t;
    n.duration = t - n.hitTime;
    for (const next of this.level.events.slice(n.id + 1)) next.hitTime -= cut;
    this.level.length -= cut;
    this.skipped++;
    this.judged = n.id + 1;
    this.audio.stopAll();
    this.scheduled.clear();
    this.tick();
  }
  private settle(t: number, until: number) {
    while (this.judged < until) {
      const n = this.level.events[this.judged++];
      if (this.mode === 'challenge') this.judge(n, t);
    }
  }
  tick() {
    if (this.status !== 'running') return;
    const t = this.time;
    const cue = (id: number, at: number, lane: Lane | 'count') => {
      if (this.scheduled.has(id) || at < t - 0.045 || at > t + 0.16) return;
      this.scheduled.add(id);
      this.audio.tone(
        Math.max(this.audio.now, this.origin + at),
        lane,
        lane === 'count' ? 0.11 : 0.48,
      );
    };
    for (let k = -3; k < 0; k++) cue(k, k, 'count');
    for (const n of this.level.events) {
      cue(n.id, n.hitTime, n.lane);
      if (t >= n.hitTime + n.duration + 0.24) this.settle(t, n.id + 1);
    }
    if (t >= this.level.length + 0.65) {
      this.frozen = this.level.length;
      this.status = 'complete';
      this.inputs.clear();
      this.audio.stopAll();
      for (const delay of [0, 0.15, 0.3])
        this.audio.tone(
          this.audio.now + delay,
          delay === 0 ? 0 : delay === 0.15 ? 1 : 'finish',
          0.28,
        );
    }
  }
}
