import { symbols } from './widgets';
import { back } from './widgets';
import { rhythm } from './widgets';
import { stages } from '../level';
import { btn } from './button';
export function selectView() {
  return (
    back('home', '選擇呼吸關卡') +
    '<div class="cards">' +
    stages
      .map((s, i) =>
        btn(
          'stage' + i,
          '<i style="color:' +
            s.color +
            '">' +
            symbols[i] +
            '</i><div><strong>' +
            s.title +
            '</strong>　<small>' +
            s.en +
            '</small><p>' +
            s.method +
            '　' +
            rhythm(i) +
            '</p></div><b>›</b>',
          'card',
        ),
      )
      .join('') +
    '</div><small>數字為每段拍數，可在下一步調整。</small>'
  );
}
