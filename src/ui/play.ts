import { stages } from '../level';
import { prefs } from './storage';
import { btn } from './button';
export function playView(stage: number) {
  const st = stages[stage];
  return (
    '<div class="bar">' +
    btn('pause', 'Ⅱ 暫停') +
    '<b>' +
    st.title +
    '</b>' +
    btn('mute', prefs.mute ? '音效關' : '音效開') +
    '</div><div class="meter"><div></div></div><div class="cue"></div><div class="judge"></div><div class="keys"><b>吸氣</b><b>停留</b><b>吐氣</b></div><div class="modal" hidden></div>'
  );
}
