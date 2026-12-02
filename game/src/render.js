// Drawing only: the game state in, DOM out. Tiles, HUD, lanterns, found words,
// feedback and the overlay screens (title / night lit / night failed / all lit).
import { NIGHTS, WORDS_PER_NIGHT, RARE_LETTERS, MIN_WORD } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_NIGHT = 'night';
export const SCREEN_FAIL = 'fail';
export const SCREEN_WIN = 'win';

export function createRenderer(doc, hooks) {
  const $ = (id) => doc.getElementById(id);
  const gridEl = $('grid');
  const tiles = [];

  for (let i = 0; i < 25; i += 1) {
    const tile = doc.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    tile.dataset.index = String(i);
    tile.addEventListener('click', () => hooks.onTile(i));
    gridEl.appendChild(tile);
    tiles.push(tile);
  }

  function renderGrid(game) {
    for (let i = 0; i < 25; i += 1) {
      const tile = tiles[i];
      const letter = game.letters[i] ?? '';
      const cursed = game.curses.has(letter);
      const rare = RARE_LETTERS.has(letter);
      tile.textContent = letter;
      tile.classList.toggle('cursed', cursed);
      tile.classList.toggle('rare', rare);
      tile.classList.toggle('selected', game.selection.includes(i));
      tile.disabled = game.screen !== SCREEN_PLAY;
      const mark = tile.querySelector('.mark');
      if (mark) mark.remove();
      if (cursed || rare) {
        const m = doc.createElement('span');
        m.className = 'mark';
        m.textContent = cursed ? '☠' : '✦';
        tile.appendChild(m);
      }
      tile.setAttribute('aria-label', `Tile ${letter}${cursed ? ', cursed' : ''}${rare ? ', rare' : ''}`);
    }
  }

  function renderHud(game) {
    $('night').textContent = `${game.night} / ${NIGHTS}`;
    $('score').textContent = String(game.score);
    $('oil').textContent = String(Math.max(0, game.oil));
    $('chain').textContent = game.lastLetter === null
      ? '—'
      : game.combo > 1 ? `x${game.combo} · ${game.lastLetter}` : `next: ${game.lastLetter}`;
    const lanterns = $('lanterns');
    lanterns.innerHTML = '';
    for (let n = 0; n < NIGHTS; n += 1) {
      const lamp = doc.createElement('div');
      lamp.className = 'lantern' + (n < game.night - 1 || game.screen === SCREEN_WIN ? ' lit' : '');
      lamp.title = `Lantern ${n + 1}${n < game.night - 1 || game.screen === SCREEN_WIN ? ' — lit' : ''}`;
      lanterns.appendChild(lamp);
    }
  }

  function renderWordbar(game, currentWord) {
    const el = $('current-word');
    if (currentWord.length === 0) {
      el.textContent = 'Tap letters to spell a word…';
      el.classList.add('empty');
    } else {
      el.textContent = currentWord;
      el.classList.remove('empty');
    }
    const cursed = currentWord.split('').filter((ch) => game.curses.has(ch)).length;
    const chainNext = game.lastLetter !== null && currentWord.length > 0 && currentWord[0] === game.lastLetter;
    const bits = [];
    if (currentWord.length > 0 && currentWord.length < MIN_WORD) bits.push(`needs ${MIN_WORD - currentWord.length} more letter${MIN_WORD - currentWord.length > 1 ? 's' : ''}`);
    if (cursed > 0) bits.push(`${cursed} cursed letter${cursed > 1 ? 's' : ''} — costs ${cursed} extra oil`);
    if (chainNext) bits.push(`chain! x${game.combo + 1} score`);
    else if (game.lastLetter !== null && currentWord.length === 0) bits.push(`start with “${game.lastLetter}” for a chain bonus`);
    $('word-hint').textContent = bits.join(' · ');
    $('btn-submit').disabled = game.screen !== SCREEN_PLAY;
    $('btn-clear').disabled = game.screen !== SCREEN_PLAY;
  }

  function renderFound(game) {
    $('found-count').textContent = `${game.found.length} / ${WORDS_PER_NIGHT}`;
    const list = $('found-list');
    list.innerHTML = '';
    for (const entry of game.found) {
      const li = doc.createElement('li');
      li.textContent = entry.word;
      const pts = doc.createElement('span');
      pts.className = 'pts';
      pts.textContent = `+${entry.points}`;
      li.appendChild(pts);
      list.appendChild(li);
    }
    $('curse-letters').textContent = [...game.curses].join('  ');
  }

  function renderFeedback(game) {
    const el = $('feedback');
    el.textContent = game.message;
    el.className = game.messageKind;
  }

  function showOverlay(title, bodyHtml, prompt, buttonLabel) {
    $('overlay-title').textContent = title;
    $('overlay-body').innerHTML = bodyHtml;
    $('overlay-prompt').textContent = prompt;
    const btn = $('overlay-btn');
    btn.textContent = buttonLabel;
    $('overlay').classList.remove('hidden');
  }

  function hideOverlay() {
    $('overlay').classList.add('hidden');
  }

  function renderOverlay(game, best) {
    if (game.screen === SCREEN_TITLE) {
      showOverlay(
        '🏮 LANTERN LEXICON',
        `<span class="big">Light <b>7 lanterns</b> with <b>21 words</b> —<br>while <b>3 cursed letters</b> a night try to drain your oil.</span>
        <b>Chain letters</b> on the grid to spell words of 3+ letters. Find 3 words to light tonight's lantern.<br>
        <b>Chain bonus:</b> start a word with the last letter of your last word — score ×2, then ×3…<br>
        <b>Cursed letters ☠</b> cost 1 extra oil each. <b>Rare letters</b> J Q X Z earn +20, K earns +10.<br>
        Every word costs 1 oil. Run out of oil before 3 words and the night goes dark.`,
        'Click a tile, or press Enter to start. Best score: ' + best,
        'LIGHT THE FIRST LANTERN',
      );
      return;
    }
    if (game.screen === SCREEN_NIGHT) {
      const words = game.found.map((f) => f.word).join(', ');
      showOverlay(
        `🏮 LANTERN ${game.night} LIT!`,
        `<span class="big">Night ${game.night} is lit: <b>${words}</b></span>
        Score so far: <b>${game.score}</b> · Lanterns lit: <b>${game.night} / ${NIGHTS}</b><br>
        Next night brings 3 new cursed letters and a fresh grid. Keep the chain going — start the next word with “${game.lastLetter}” for ×${game.combo + 1}.`,
        'Press Enter or click to walk into the next night.',
        `ENTER NIGHT ${game.night + 1}`,
      );
      return;
    }
    if (game.screen === SCREEN_FAIL) {
      showOverlay(
        '🌑 THE NIGHT WENT DARK',
        `<span class="big">Out of oil with only <b>${game.found.length} / ${WORDS_PER_NIGHT}</b> words lit.</span>
        The lantern stays cold tonight — but the words you found are yours to keep in mind.<br>
        Tip: route around the ☠ cursed letters, and chain words — a ×2 word is worth two ordinary ones.<br>
        Score so far: <b>${game.score}</b>`,
        'Press Enter or click to try this night again with a fresh grid.',
        `RETRY NIGHT ${game.night}`,
      );
      return;
    }
    if (game.screen === SCREEN_WIN) {
      showOverlay(
        '🏮 ALL 7 LANTERNS LIT!',
        `<span class="big">21 words. 7 nights. The whole street glows.</span>
        Final score: <b>${game.score}</b> · Best: <b>${Math.max(best, game.score)}</b><br>
        Words found: <b>${game.used.size}</b> — every lantern you lit stays lit.<br>
        Play again for a higher score: new grids, new curses, same 21-word climb.`,
        'Press Enter or click to play again.',
        'PLAY AGAIN',
      );
      return;
    }
    hideOverlay();
  }

  function render(game, currentWord, best) {
    renderGrid(game);
    renderHud(game);
    renderWordbar(game, currentWord);
    renderFound(game);
    renderFeedback(game);
    renderOverlay(game, best);
  }

  return { render, showOverlay, hideOverlay };
}
