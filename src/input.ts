import type { Game } from './game';
import type { Lane } from './level';
export function attachInput(game: Game, canvas: HTMLCanvasElement) {
  const keys: Record<string, Lane> = {
    ArrowLeft: 0,
    ArrowDown: 1,
    ArrowRight: 2,
  };
  const pointers = new Set<number>();
  function move(e: PointerEvent) {
    if (!pointers.has(e.pointerId)) return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    game.press('p' + e.pointerId, x < 0.34 ? 0 : x < 0.66 ? 1 : 2);
  }
  canvas.onpointerdown = (e) => {
    if (game.status !== 'running' || e.button !== 0) return;
    const r = canvas.getBoundingClientRect();
    if (e.clientY < r.top + r.height * 0.63) return;
    canvas.setPointerCapture(e.pointerId);
    pointers.add(e.pointerId);
    move(e);
  };
  canvas.onpointermove = move;
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        pointers.delete(e.pointerId);
        game.press('p' + e.pointerId, null);
      };
  window.addEventListener('keydown', (e) => {
    if (
      game.status !== 'running' ||
      e.repeat ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return;
    if (e.code === 'Escape') game.pause();
    if (Object.hasOwn(keys, e.code)) {
      e.preventDefault();
      game.press(e.code, keys[e.code]);
    }
  });
  window.addEventListener('keyup', (e) => game.press(e.code, null));
  const stop = () => {
    pointers.clear();
    game.pause();
  };
  window.addEventListener('blur', stop);
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
}
