// Every tuning number in one place: 7 nights, 3 words a night, 21 words to win.
export const NIGHTS = 7;
export const WORDS_PER_NIGHT = 3;
export const GRID_SIZE = 5;
export const MIN_WORD = 3;
export const OIL_PER_NIGHT = 12;
export const RARE_BONUS = { J: 20, Q: 20, X: 20, Z: 20, K: 10 };
export const RARE_LETTERS = new Set(Object.keys(RARE_BONUS));

/** The three words each night's grid is built around — the grid always holds them. */
export const NIGHT_TARGETS = [
  ['LAMP', 'MOON', 'STAR'],
  ['EMBER', 'FLAME', 'WICK'],
  ['GLOW', 'SPARK', 'LANTERN'],
  ['SHADOW', 'MOTH', 'INK'],
  ['BRAVE', 'QUEST', 'RIDDLE'],
  ['WHISPER', 'SECRET', 'CIPHER'],
  ['MIDNIGHT', 'AURORA', 'ECLIPSE'],
];

/** The three cursed letters of each night — using one costs 1 extra oil. */
export const NIGHT_CURSES = [
  ['S', 'T', 'R'],
  ['E', 'A', 'M'],
  ['L', 'O', 'W'],
  ['H', 'D', 'O'],
  ['E', 'R', 'A'],
  ['S', 'E', 'T'],
  ['I', 'N', 'G'],
];

/** Weighted filler letters, roughly English frequency. */
export const FILLER_LETTERS = 'EEEEAAAAOOIINNRRTTLLSSUUDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export const PALETTE = {
  backdrop: '#14102a',
  panel: '#1d1540',
  amber: '#f2b544',
  light: '#ffd76a',
  mint: '#8ef0c8',
  danger: '#ff9d9d',
};

export const BEST_KEY = 'lantern-lexicon.best';
