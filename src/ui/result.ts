import { time } from './widgets';
import { Game } from '../game';
import { stages } from '../level';
import { log } from './storage';
import { btn } from './button';
export function resultView(
  stage: number,
  count: number,
  challenge: boolean,
  game: Game,
) {
  const st = stages[stage];
  const result =
    st.title +
    ' · ' +
    count +
    ' 輪 · ' +
    time(game.level.length) +
    (challenge ? ' · ' + game.score + ' 分' : ' · 跟練');
  log(new Date().toLocaleDateString() + '　' + result);
  return (
    '<article><small>STAGE CLEAR</small><h1>練習完成</h1><p>' +
    result +
    '</p><p>' +
    (challenge
      ? '命中 ' +
        game.hits +
        ' 段　最高連擊 ' +
        game.best +
        '<br>成績僅反映點按時機。'
      : '回到自然呼吸。') +
    '</p>' +
    btn('restart', '再玩一次', 'primary') +
    btn('select', '選擇關卡') +
    btn('home', '回首頁') +
    '</article>'
  );
}
