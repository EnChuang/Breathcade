import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
const { outputFiles } = await build({
  stdin: {
    contents: "export * from './src/game';export * from './src/level'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const { Game, breath, stages } = await import(
  'data:text/javascript;base64,' +
    Buffer.from(outputFiles[0].text).toString('base64')
);
async function setup(stage, mode = 'challenge', cycles = 1) {
  const g = new Game(),
    tones = [];
  let now = 0;
  Object.defineProperties(g.audio, {
    now: { get: () => now },
    state: { get: () => 'running' },
  });
  g.audio.unlock = async () => {};
  g.audio.tone = (...args) => tones.push(args);
  g.audio.stopAll = () => (tones.length = 0);
  g.reset(stage, cycles, 1, mode);
  await g.start();
  return {
    g,
    tones,
    at(t) {
      now = t + 3;
      g.tick();
    },
  };
}
test('four guides run hands free, including final hold and no-hold cycles', async () => {
  for (const [i, duration] of [60, 60, 64, 76].entries()) {
    const { g, at, tones } = await setup(i, 'guide', stages[i].cycles);
    assert.equal(tones[0][1], 'count');
    assert.equal(g.level.length, duration);
    for (let t = 0; t < duration; t += 0.25) {
      at(t);
      assert.ok(g.current());
    }
    at(duration + 0.7);
    assert.equal(g.status, 'complete');
    assert.equal(g.points, 0);
  }
});
test('box breathing holds at opposite volumes and a single finger can score 100', async () => {
  const { g, at } = await setup(2);
  for (const [i, lane] of [0, 1, 2, 1].entries()) {
    at(i * 4);
    g.press('finger', lane);
    at(i * 4 + 2);
    assert.equal(breath(g.current(), g.time), [0.5, 1, 0.5, 0][i]);
  }
  at(16);
  g.press('finger', null);
  at(16.7);
  assert.equal(g.score, 100);
  assert.equal(g.best, 4);
});
test('early release, overlapping inputs and missed segment', async () => {
  const { g, at } = await setup(3);
  at(0);
  g.press('a', 0);
  at(2);
  g.press('b', 0);
  at(3.6);
  g.press('a', null);
  g.press('b', null);
  at(4.3);
  assert.equal(g.score, 75);
  at(11.4);
  assert.equal(g.combo, 0);
  assert.equal(g.hits, 1);
});
test('skip re-times future cues, excludes the hold and cancels scheduled sound', async () => {
  const { g, at, tones } = await setup(3);
  at(0);
  g.press('finger', 0);
  at(4);
  g.press('finger', null);
  at(6);
  g.skip();
  assert.equal(g.current().phase, 2);
  assert.equal(g.level.length, 14);
  assert.equal(tones.length, 1);
  assert.equal(tones[0][1], 2);
  g.press('finger', 2);
  at(14);
  g.press('finger', null);
  at(15);
  assert.equal(g.score, 100);
});
test('pause freezes clock and clears pressed keys, restart clears previous score and notes', async () => {
  const { g, at, tones } = await setup(0);
  at(0);
  g.press('a', 0);
  at(1.9);
  g.pause();
  at(200);
  assert.ok(Math.abs(g.time - 1.9) < 1e-6);
  assert.equal(g.held(0), false);
  assert.equal(tones.length, 0);
  await g.start();
  at(200.5);
  assert.ok(Math.abs(g.time - 2.4) < 1e-6);
  g.reset(3, 1, 0.75, 'guide');
  assert.equal(g.level.length, 14.25);
  assert.equal(g.score, 0);
  assert.equal(g.time, -3);
  assert.equal(tones.length, 0);
});
