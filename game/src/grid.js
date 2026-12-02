// The letter grid: each night's 3 target words are laid down as walks on the 5x5 grid
// (adjacent tiles, any of the 8 directions), so the night is always solvable; the rest
// of the grid is filled with weighted random letters.
import { GRID_SIZE, FILLER_LETTERS } from './config.js';
import { pick, shuffle } from './random.js';

const DIRS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

function neighbours(index) {
  const row = Math.floor(index / GRID_SIZE);
  const col = index % GRID_SIZE;
  const out = [];
  for (const [dr, dc] of DIRS) {
    const r = row + dr;
    const c = col + dc;
    if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) out.push(r * GRID_SIZE + c);
  }
  return out;
}

/** One random walk of `length` cells, or null when it gets stuck. */
function randomWalk(random, length, letters, word) {
  const starts = shuffle(random, [...Array(GRID_SIZE * GRID_SIZE).keys()])
    .filter((i) => letters[i] === null || letters[i] === word[0]);
  if (starts.length === 0) return null;
  const path = [starts[0]];
  const used = new Set([path[0]]);
  while (path.length < length) {
    const options = shuffle(random, neighbours(path[path.length - 1]))
      .filter((i) => !used.has(i) && (letters[i] === null || letters[i] === word[path.length]));
    if (options.length === 0) return null;
    const next = options[0];
    path.push(next);
    used.add(next);
  }
  return path;
}

/**
 * Lay `words` onto a fresh grid. Returns { letters, paths } where paths maps each
 * word to the cell indices spelling it. Retries whole grids until every word fits.
 */
export function buildGrid(random, words) {
  for (let attempt = 0; attempt < 400; attempt += 1) {
    const letters = new Array(GRID_SIZE * GRID_SIZE).fill(null);
    const paths = {};
    let ok = true;
    for (const word of words) {
      let path = null;
      for (let t = 0; t < 120 && path === null; t += 1) {
        path = randomWalk(random, word.length, letters, word);
      }
      if (path === null) { ok = false; break; }
      path.forEach((cell, i) => { letters[cell] = word[i]; });
      paths[word] = path;
    }
    if (!ok) continue;
    for (let i = 0; i < letters.length; i += 1) {
      if (letters[i] === null) letters[i] = pick(random, FILLER_LETTERS);
    }
    return { letters, paths };
  }
  // Fallback (practically unreachable): plain random grid.
  return {
    letters: Array.from({ length: GRID_SIZE * GRID_SIZE }, () => pick(random, FILLER_LETTERS)),
    paths: {},
  };
}

export function areAdjacent(a, b) {
  return neighbours(a).includes(b);
}
