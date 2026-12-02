// The game state: nights, oil, chain combos, curses, scoring. No DOM here.
import {
  NIGHTS, WORDS_PER_NIGHT, MIN_WORD, OIL_PER_NIGHT,
  NIGHT_TARGETS, NIGHT_CURSES, RARE_BONUS,
} from './config.js';
import { isWord } from './words.js';
import { buildGrid, areAdjacent } from './grid.js';

export function createGame(random) {
  const game = {
    random,
    night: 1,
    score: 0,
    oil: OIL_PER_NIGHT,
    combo: 1,
    lastLetter: null,
    found: [],
    used: new Set(),
    letters: [],
    paths: {},
    curses: new Set(),
    selection: [],
    screen: 'title',
    message: '',
    messageKind: 'info',
  };

  function startNight(night) {
    game.night = night;
    game.oil = OIL_PER_NIGHT;
    game.found = [];
    game.selection = [];
    game.combo = 1;
    game.lastLetter = null;
    game.curses = new Set(NIGHT_CURSES[night - 1]);
    const grid = buildGrid(game.random, NIGHT_TARGETS[night - 1]);
    game.letters = grid.letters;
    game.paths = grid.paths;
    game.screen = 'play';
    game.message = `Night ${night}: find ${WORDS_PER_NIGHT} words to light the lantern.`;
    game.messageKind = 'info';
  }

  function selectedWord() {
    return game.selection.map((i) => game.letters[i]).join('');
  }

  function cursedIn(word) {
    let count = 0;
    for (const ch of word) if (game.curses.has(ch)) count += 1;
    return count;
  }

  function selectTile(index) {
    const pos = game.selection.indexOf(index);
    if (pos >= 0 && pos === game.selection.length - 1) {
      game.selection.pop();
      game.message = '';
      return true;
    }
    if (pos >= 0) return false;
    if (game.selection.length > 0 && !areAdjacent(game.selection[game.selection.length - 1], index)) {
      game.message = 'Tiles must touch — pick one next to the last letter.';
      game.messageKind = 'bad';
      return false;
    }
    game.selection.push(index);
    game.message = '';
    return true;
  }

  function clearSelection() {
    game.selection = [];
    game.message = '';
  }

  /**
   * Submit the selected word. Returns a result object the renderer announces.
   * Valid word: -1 oil, +1 per cursed letter used, points = (length*10 + rare) * combo.
   * Chain: a word starting with the previous word's last letter raises the combo.
   */
  function submitWord() {
    const word = selectedWord();
    if (word.length < MIN_WORD) {
      game.message = `Too short — words need at least ${MIN_WORD} letters.`;
      game.messageKind = 'bad';
      return { ok: false, word };
    }
    if (game.used.has(word)) {
      game.message = `"${word}" is already lit — find a new word.`;
      game.messageKind = 'bad';
      game.oil -= 1;
      return { ok: false, word, oilLost: 1 };
    }
    if (!isWord(word)) {
      game.message = `"${word}" is not in the lexicon. That costs 1 oil.`;
      game.messageKind = 'bad';
      game.oil -= 1;
      clearSelection();
      if (game.oil <= 0) game.screen = 'fail';
      return { ok: false, word, oilLost: 1 };
    }
    const cursed = cursedIn(word);
    const chained = game.lastLetter !== null && word[0] === game.lastLetter;
    if (chained) game.combo += 1;
    else game.combo = 1;
    let rare = 0;
    for (const ch of word) rare += RARE_BONUS[ch] ?? 0;
    const points = (word.length * 10 + rare) * game.combo;
    game.score += points;
    game.oil -= 1 + cursed;
    game.used.add(word);
    game.found.push({ word, points });
    game.lastLetter = word[word.length - 1];
    clearSelection();
    const chainText = game.combo > 1 ? ` Chain x${game.combo}!` : '';
    const curseText = cursed > 0 ? ` (cursed letters cost ${cursed} extra oil)` : '';
    game.message = `"${word}" lights up! +${points} points.${chainText}${curseText}`;
    game.messageKind = 'good';
    if (game.found.length >= WORDS_PER_NIGHT) {
      game.screen = game.night >= NIGHTS ? 'win' : 'night';
    } else if (game.oil <= 0) {
      game.screen = 'fail';
    }
    return { ok: true, word, points, cursed, combo: game.combo };
  }

  function nextNight() {
    startNight(game.night + 1);
  }

  function retryNight() {
    startNight(game.night);
  }

  function restart() {
    game.score = 0;
    game.used = new Set();
    startNight(1);
  }

  return { game, startNight, selectTile, clearSelection, submitWord, nextNight, retryNight, restart, selectedWord, cursedIn };
}
