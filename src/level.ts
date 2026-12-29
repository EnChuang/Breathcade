export type Lane = 0 | 1 | 2;
export type Mode = 'guide' | 'challenge';
export const colors = ['#42edff', '#bf91ff', '#ffc05a'];
export const names = ['吸氣', '吸後停留', '吐氣', '吐後停留'];
export const stages = [
  {
    title: '運動恢復',
    en: 'Recovery',
    method: '噘嘴呼吸',
    hint: '鼻子吸氣，微噘嘴唇慢慢吐氣。',
    beats: [2, 0, 4, 0],
    cycles: 10,
    color: '#55ffca',
  },
  {
    title: '平穩呼吸',
    en: 'Calm',
    method: '等時呼吸',
    hint: '放鬆肩膀，輕柔地吸氣與吐氣。',
    beats: [5, 0, 5, 0],
    cycles: 6,
    color: '#60daff',
  },
  {
    title: '專注節奏',
    en: 'Focus',
    method: '方形呼吸',
    hint: '四段等長。吸後與吐後各停留一次。',
    beats: [4, 4, 4, 4],
    cycles: 4,
    color: '#c093ff',
  },
  {
    title: '睡前放鬆',
    en: 'Dream',
    method: '4-7-8 呼吸',
    hint: '鼻吸四拍、停七拍，緩緩吐八拍。',
    beats: [4, 7, 8, 0],
    cycles: 4,
    color: '#ffc86b',
  },
];
export interface Note {
  id: number;
  phase: number;
  lane: Lane;
  hitTime: number;
  duration: number;
  cycle: number;
}
export function makeLevel(stage: number, cycles: number, speed: number) {
  const events: Note[] = [];
  let length = 0;
  for (let cycle = 1; cycle <= cycles; cycle++)
    stages[stage].beats.forEach((beats, phase) => {
      if (!beats) return;
      const duration = beats * speed;
      events.push({
        id: events.length,
        phase,
        lane: phase === 3 ? 1 : (phase as Lane),
        hitTime: length,
        duration,
        cycle,
      });
      length += duration;
    });
  return { events, length, cycles, stage, speed };
}
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export function breath(n: Note | undefined, time: number) {
  if (!n) return 0;
  const f = clamp((time - n.hitTime) / n.duration);
  return [f * f * (3 - 2 * f), 1, 1 - f * f * (3 - 2 * f), 0][n.phase];
}
