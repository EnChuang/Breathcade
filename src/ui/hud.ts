import { btn } from './button';
import { names, colors, clamp } from '../level';
import type { Game } from '../game';
export function update(ui: HTMLElement, game: Game) {
  const count = game.level.cycles,
    challenge = game.mode === 'challenge';
  const t = game.time,
    n = game.current(t),
    next = game.level.events[n ? n.id + 1 : 0];
  const modal = ui.querySelector<HTMLElement>('.modal')!;
  if (game.status === 'paused') {
    if (modal.hidden) {
      modal.hidden = false;
      modal.innerHTML =
        '<article><h2>已暫停</h2><p>先自然呼吸，準備好再繼續。</p>' +
        btn('resume', '繼續', 'primary') +
        (n?.lane === 1 ? btn('resumeSkip', '跳過停留並繼續') : '') +
        btn('restart', '重新開始') +
        btn('select', '回選關') +
        btn('home', '回首頁') +
        '</article>';
    }
    return;
  }
  const cue = ui.querySelector<HTMLElement>('.cue')!;
  const label = n
    ? names[n.phase] + '　' + Math.ceil(n.hitTime + n.duration - t)
    : t < 0
      ? '準備　' + Math.ceil(-t)
      : '完成';
  const sub =
    (n?.cycle ?? (t < 0 ? 1 : count)) +
    ' / ' +
    count +
    ' 輪　' +
    (next && t < game.level.length ? '接著' + names[next.phase] : '最後一段');
  const signature = label + sub;
  if (cue.dataset.label !== signature) {
    cue.dataset.label = signature;
    cue.style.color = n ? colors[n.lane] : '#fff';
    if (!cue.firstChild)
      cue.innerHTML =
        '<strong></strong><small></small>' + btn('skip', '跳過停留');
    cue.querySelector('strong')!.textContent = label;
    cue.querySelector('small')!.textContent = sub;
    cue.querySelector('button')!.hidden = n?.lane !== 1;
  }
  ui.querySelector<HTMLElement>('.meter div')!.style.transform =
    'scaleX(' + clamp(t / game.level.length) + ')';
  const msg = challenge
    ? t - game.flash.time < 0.45
      ? game.flash.text
      : game.combo + ' 連擊'
    : '';
  const judge = ui.querySelector('.judge')!;
  if (judge.textContent !== msg) judge.textContent = msg;
}
import './hud.css';
