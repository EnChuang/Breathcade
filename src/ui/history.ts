import { back } from './widgets';
import { log } from './storage';
export function historyView() {
  return back('home', '最近練習') + '<article class="log"></article>';
}
