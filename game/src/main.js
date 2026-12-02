// Boot and the one loop: input is read every frame, the renderer paints what is
// there. The game moves between five screens: title, play, night lit, night failed
// and all lanterns lit (win).
//
// ?seed=N fixes the night's grid. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame } from './state.js';
import { createRenderer, SCREEN_TITLE, SCREEN_NIGHT, SCREEN_FAIL, SCREEN_WIN, SCREEN_PLAY } from './render.js';
import { ACTION_CONFIRM, ACTION_SUBMIT, ACTION_CLEAR, createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const api = createGame(createRandom(seed));
const game = api.game;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

const renderer = createRenderer(document, {
  onTile(index) {
    if (game.screen !== SCREEN_PLAY) return;
    api.selectTile(index);
    renderer.render(game, api.selectedWord(), best);
    status.textContent = api.selectedWord() || game.message;
  },
});

let best = readBest();

function runShot(name) {
  const scene = stageShot(name, api);
  best = scene.best;
  let painted = 0;
  function paint() {
    renderer.render(game, api.selectedWord(), best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(document, {});
  api.startNight(1);
  game.screen = SCREEN_TITLE;
  renderer.render(game, '', best);
  status.textContent = 'Lantern Lexicon. Press Enter to start.';

  function confirm() {
    if (game.screen === SCREEN_TITLE) {
      api.restart();
    } else if (game.screen === SCREEN_NIGHT) {
      api.nextNight();
    } else if (game.screen === SCREEN_FAIL) {
      api.retryNight();
    } else if (game.screen === SCREEN_WIN) {
      if (game.score > best) { best = game.score; saveBest(best); }
      api.restart();
    }
    renderer.render(game, api.selectedWord(), best);
  }

  function frame() {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      if (game.screen !== SCREEN_PLAY) confirm();
      else if (actions & ACTION_SUBMIT) {
        api.submitWord();
        if (game.screen === SCREEN_WIN && game.score > best) { best = game.score; saveBest(best); }
      }
    } else if (game.screen === SCREEN_PLAY) {
      if (actions & ACTION_SUBMIT) {
        api.submitWord();
        if (game.screen === SCREEN_WIN && game.score > best) { best = game.score; saveBest(best); }
      } else if (actions & ACTION_CLEAR) {
        api.clearSelection();
      }
    }
    if (actions) {
      renderer.render(game, api.selectedWord(), best);
      status.textContent = game.message || api.selectedWord();
    }
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
