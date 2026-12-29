import { btn } from './button';
export function homeView() {
  return (
    '<div class="subtitle">像素呼吸節奏練習</div><div class="homeNav">' +
    btn('select', '▶　開始遊戲', 'primary') +
    '<div class="group">' +
    btn('worlds', '背景') +
    btn('help', '玩法') +
    btn('history', '紀錄') +
    btn('settings', '設定') +
    '</div></div><small class="version">8-BIT BREATHING & RHYTHM　/　02</small>'
  );
}
