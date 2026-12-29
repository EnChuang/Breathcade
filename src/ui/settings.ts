import { back, toggles } from './widgets';
import { prefs } from './storage';
import './settings.css';

function slider(key: 'volume' | 'shake', label: string, max: number) {
  return `<label>${label}<output>${prefs[key]}%</output>
 <input name="${key}" aria-label="${label}" type="range" min="0" max="${max}" step="${key === 'shake' ? 5 : 1}" value="${prefs[key]}" ${key === 'shake' && prefs.reduce ? 'disabled' : ''}></label>`;
}
export function settingsView(returnTo: string) {
  return (
    back(returnTo, '聲光設定') +
    `
 <div class="demo"><button data-id="previewShake" ${prefs.reduce ? 'disabled' : ''}>試震</button></div>
 <article>
 ${slider('shake', '畫面震動', 150)}
 <small>${prefs.reduce ? '減少動態已開啟，震動已暫停。' : '0% 關閉　100% 標準　150% 強烈'}</small>
 ${slider('volume', '提示音量', 100)}
 ${toggles()}
 <p>平穩呼吸、睡前放鬆固定不震動。調整後會自動儲存。</p>
 </article>`
  );
}
