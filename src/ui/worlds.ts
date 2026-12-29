import { btn } from './button';
import './worlds.css';
const titles = ['星雲漫遊', '晨光越嶺', '午夜公路'];
export function worldPicker(index: number) {
  return `<header>${btn('cancelWorld', '‹ 返回')}<strong>動態背景</strong></header>
 <div class="worldChoice">
 <div>${btn('prevWorld', '‹')}<div aria-live="polite"><small>0${index + 1} / 03</small><h2>${titles[index]}</h2></div>${btn('nextWorld', '›')}</div>
 ${btn('applyWorld', '套用背景', 'primary')}</div>`;
}
