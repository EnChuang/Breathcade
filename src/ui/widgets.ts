import { btn } from './button';
import { prefs } from './storage';
import { stages, colors } from '../level';
export const back = (id: string, title: string) =>
  '<header>' + btn(id, '‹ 返回') + '<strong>' + title + '</strong></header>';
export const time = (t: number) => Number(t.toFixed(2)) + ' 秒';
export const toggles = () =>
  [
    ['mute', '靜音'],
    ['reduce', '減少動態'],
    ['noFlash', '關閉閃光'],
  ]
    .map(([key, label]) =>
      btn(
        key,
        label +
          '<b>' +
          (prefs[key as keyof typeof prefs] ? '開' : '關') +
          '</b>',
        'row',
      ),
    )
    .join('');
export const rhythm = (i: number, s = 1) =>
  stages[i].beats
    .map((v, j) =>
      v
        ? '<span style="color:' +
          colors[j === 3 ? 1 : j] +
          '">' +
          ['吸', '停', '吐', '停'][j] +
          v * s +
          '</span>'
        : '',
    )
    .join(' ');
export const symbols = ['↗', '≈', '◇', '☾'];
