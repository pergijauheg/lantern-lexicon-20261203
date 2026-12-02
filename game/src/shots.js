// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh game, submitting real words by their grid paths, so the frame
// is what a short game really looks like and the same seed always gives the same frame.
import { NIGHT_TARGETS } from './config.js';

/** Submit `word` by clicking its laid-down path, tile by tile. */
function playWord(api, word) {
  const path = api.game.paths[word];
  if (!path) return false;
  for (const cell of path) api.selectTile(cell);
  const result = api.submitWord();
  return result.ok;
}

/** Play a whole night's target words, in order. */
function playNight(api, night) {
  api.startNight(night);
  for (const word of NIGHT_TARGETS[night - 1]) playWord(api, word);
}

/**
 * Set the game to the named scene (start, play or end; any other name is start)
 * and return the best score to show.
 */
export function stageShot(name, api) {
  if (name === 'play') {
    api.startNight(3);
    // Night 3's first two words are lit; the third is half-spelled on the grid.
    playWord(api, 'GLOW');
    playWord(api, 'SPARK');
    api.game.screen = 'play';
    const path = api.game.paths.LANTERN;
    if (path) for (let i = 0; i < 4 && i < path.length; i += 1) api.selectTile(path[i]);
    api.game.message = '“LANT…” — three more letters and the lantern lights.';
    api.game.messageKind = 'info';
    return { best: 0 };
  }
  if (name === 'end') {
    for (let night = 1; night <= 7; night += 1) playNight(api, night);
    return { best: api.game.score };
  }
  api.startNight(1);
  api.game.screen = 'title';
  return { best: 0 };
}
