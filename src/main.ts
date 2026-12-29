import { worldPicker } from './ui/worlds';
import { homeView } from './ui/home';
import { selectView } from './ui/select';
import { setupView } from './ui/setup';
import { settingsView } from './ui/settings';
import { helpView } from './ui/help';
import { historyView } from './ui/history';
import { playView } from './ui/play';
import { resultView } from './ui/result';
import { update } from './ui/hud';
import { prefs, entries, persist } from './ui/storage';
import './style.css';
import { Game } from './game';
import { Renderer } from './render';
import { attachInput } from './input';
import { stages } from './level';
const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML =
  '<main><canvas aria-label="像素肺部與三條呼吸軌道"></canvas><section></section></main>';
const canvas = document.querySelector('canvas')!,
  ui = document.querySelector('section')!;
const game = new Game(),
  r = new Renderer(canvas);
attachInput(game, canvas);
type Screen =
  | 'home'
  | 'select'
  | 'setup'
  | 'worlds'
  | 'settings'
  | 'help'
  | 'history'
  | 'play'
  | 'result';
let screen: Screen = 'home',
  stage = 0,
  count = 10,
  speed = 1,
  challenge = false;
function save() {
  r.reduced = prefs.reduce;
  r.world = prefs.world;
  r.shake = prefs.shake;
  r.flash = !prefs.noFlash && !prefs.reduce;
  game.audio.volume = prefs.mute ? 0 : prefs.volume / 100;
  if (!game.audio.volume) game.audio.stopAll();
  app.classList.toggle('still', prefs.reduce);
  persist();
}
save();
function show(page: Screen) {
  screen = page;
  ui.className = page;
  let html = '';
  switch (page) {
    case 'home':
      game.reset(0, 1, 1, 'guide');
      html = homeView();
      break;
    case 'select':
      game.audio.stopAll();
      html = selectView();
      break;
    case 'setup':
      game.reset(stage, count, speed, challenge ? 'challenge' : 'guide');
      html = setupView(stage, count, speed, challenge, game);
      break;
    case 'worlds':
      html = worldPicker(r.world);
      break;
    case 'settings':
      html = settingsView(returnTo);
      break;
    case 'help':
      html = helpView();
      break;
    case 'history':
      html = historyView();
      break;
    case 'play':
      html = playView(stage);
      break;
    case 'result':
      html = resultView(stage, count, challenge, game);
      break;
  }
  const history = entries();
  ui.innerHTML = html;
  if (page === 'history')
    for (const row of history.length
      ? history
      : ['完成第一場練習後，紀錄會出現在這裡。']) {
      const p = document.createElement('p');
      p.textContent = row;
      ui.querySelector('article')!.append(p);
    }
  if (page === 'play') update(ui, game);
}
let returnTo: Screen = 'home',
  pending = false;
async function start(reset: boolean) {
  if (pending) return;
  if (reset) game.reset(stage, count, speed, challenge ? 'challenge' : 'guide');
  pending = true;
  try {
    await game.start();
    if (game.status === 'running') {
      show('play');
      if (document.hidden) game.pause();
    }
  } catch {
    alert('音訊尚未啟動，請再點一次開始。');
  } finally {
    pending = false;
  }
}
ui.oninput = (e) => {
  const input = e.target as HTMLInputElement;
  const key = input.name === 'shake' ? 'shake' : 'volume';
  prefs[key] = input.valueAsNumber;
  input.closest('label')!.querySelector('output')!.textContent =
    prefs[key] + '%';
  save();
};
ui.onchange = (e) => {
  if ((e.target as HTMLInputElement).name === 'shake') r.previewShake();
};
ui.onclick = (e) => {
  const id = (e.target as Element).closest('button')?.dataset.id;
  if (!id || pending) return;
  if (id.startsWith('stage')) {
    stage = Number(id.slice(-1));
    count = stages[stage].cycles;
    speed = 1;
    show('setup');
    return;
  }
  switch (id) {
    case 'worlds':
      returnTo = screen;
      show('worlds');
      break;
    case 'prevWorld':
    case 'nextWorld':
      r.world = (r.world + (id === 'nextWorld' ? 1 : 2)) % 3;
      show('worlds');
      break;
    case 'applyWorld':
      prefs.world = r.world;
      save();
      show(returnTo);
      break;
    case 'cancelWorld':
      r.world = prefs.world;
      show(returnTo);
      break;
    case 'previewShake':
      r.previewShake();
      break;
    case 'options':
    case 'settings':
      returnTo = screen;
      show('settings');
      break;
    case 'mute':
    case 'reduce':
    case 'noFlash':
      prefs[id] = !prefs[id];
      save();
      show(screen);
      break;
    case 'guide':
    case 'challenge':
      challenge = id === 'challenge';
      show('setup');
      break;
    case 'fast':
    case 'normal':
      speed = id === 'fast' ? 0.75 : 1;
      show('setup');
      break;
    case 'plus':
    case 'minus':
      count = Math.min(
        stages[stage].cycles,
        Math.max(1, count + (id === 'plus' ? 1 : -1)),
      );
      show('setup');
      break;
    case 'restart':
    case 'start':
      void start(true);
      break;
    case 'resume':
      void start(false);
      break;
    case 'resumeSkip':
      void start(false).then(() => game.skip());
      break;
    case 'skip':
      game.skip();
      break;
    case 'pause':
      game.pause();
      break;
    default:
      show(id as Screen);
  }
};
function frame(ms: number) {
  if (screen === 'play') {
    game.tick();
    if (game.status === 'complete') show('result');
    else update(ui, game);
  }
  r.draw(game, screen, ms / 1000);
  requestAnimationFrame(frame);
}
show('home');
requestAnimationFrame(frame);
