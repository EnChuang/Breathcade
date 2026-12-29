export const prefs = {
  volume: 65,
  world: 0,
  shake: 100,
  mute: false,
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  noFlash: false,
};
let history: string[] = [];
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('bc-settings') || '{}'));
  history = JSON.parse(localStorage.getItem('bc-log') || '[]');
} catch {}
export function log(entry: string) {
  history.unshift(entry);
  history = history.slice(0, 30);
  persist();
}
export function entries() {
  return history;
}
export function persist() {
  try {
    localStorage.setItem('bc-settings', JSON.stringify(prefs));
    localStorage.setItem('bc-log', JSON.stringify(history));
  } catch {}
}
