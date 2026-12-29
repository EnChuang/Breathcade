import { back } from './widgets';
import { btn } from './button';
export function helpView() {
  return (
    back('home', '操作教學') +
    '<article><h2>跟著肺部慢慢呼吸</h2><p>青藍吸氣，紫色停留，琥珀吐氣。保持舒適，可隨時跳過停留或停止。</p><h2>長按挑戰</h2><p>光條碰到六角形時按住，雙線尾端抵達時放開，或直接滑到下一軌。</p><p>左、中、右軌對應 ←、↓、→。Esc 暫停。</p><p>開始 30 分、持續 50 分、放開 20 分。成績只反映手指操作。</p>' +
    btn('select', '選擇關卡', 'primary') +
    '</article>'
  );
}
