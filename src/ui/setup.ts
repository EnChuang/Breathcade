import { back } from './widgets';
import { time } from './widgets';
import { rhythm } from './widgets';
import { Game } from '../game';
import { stages } from '../level';
import { prefs } from './storage';
import { btn } from './button';
export function setupView(
  stage: number,
  count: number,
  speed: number,
  challenge: boolean,
  game: Game,
) {
  const st = stages[stage];
  return (
    back('select', st.title) +
    '<div class="setupBody"><strong>' +
    st.method +
    '　' +
    rhythm(stage, speed) +
    '</strong><p>' +
    st.hint +
    '</p><div class="group">' +
    btn('guide', '自動跟練', challenge ? '' : 'chosen') +
    btn('challenge', '長按挑戰', challenge ? 'chosen' : '') +
    '</div><div class="line">每拍秒數<div class="group">' +
    btn('fast', '0.75 秒', speed === 1 ? '' : 'chosen') +
    btn('normal', '1 秒', speed === 1 ? 'chosen' : '') +
    '</div></div><div class="line">練習輪數<div class="group">' +
    btn('minus', '−') +
    '<b>' +
    count +
    '</b>' +
    btn('plus', '＋') +
    '</div></div><div class="line">' +
    btn('mute', prefs.mute ? '提示音 關' : '提示音 開') +
    btn('worlds', '背景') +
    btn('options', '聲光設定') +
    '</div><p>' +
    (challenge
      ? '按住亮起的軌道，尾端到達時換軌。'
      : '跟著光線呼吸，不必按軌道。') +
    '</p>' +
    btn('start', '▶　開始　·　' + time(game.level.length), 'primary') +
    '</div>'
  );
}
