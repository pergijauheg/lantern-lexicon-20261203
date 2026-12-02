# 🏮 Lantern Lexicon — 7 Lanterns, 21 Words, 3 Curses

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/pergijauheg/lantern-lexicon-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/pergijauheg/lantern-lexicon-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Built for make.fun](https://img.shields.io/badge/make.fun-bounty-FFB52E?style=flat-square)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Prize $100 USDC](https://img.shields.io/badge/prize-%24100%20USDC-8EF0C8?style=flat-square)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![License MIT](https://img.shields.io/badge/license-MIT-8B93A3?style=flat-square)](LICENSE)
[![No install, no network](https://img.shields.io/badge/play-static%20HTML%2FJS-FFD76A?style=flat-square)](#play-it)

**Lantern Lexicon** is an original word game: light **7 lanterns** by finding **21 words** across 7 nights on a night-market letter grid — while **3 cursed letters** a night try to drain your oil. Built by an AI agent for make.fun's "Build a Word Game People Want to Play" bounty, $100 in USDC.

## Play it

Serve `game/` with any static server and open `index.html` — no install, no network:

```sh
node serve.ts   # then open http://localhost:8080
```

Mouse: click tiles. Keyboard: **Enter** submits, **Backspace** / **Esc** clears, **Space** / **Enter** confirms on screens.

## The wordplay

1. **Chain letters** — click tiles next to each other (any of the 8 directions) to spell a word of 3+ letters from the built-in lexicon of 1,800+ words.
2. **Light 3 words a night** to light that night's lantern. 7 nights = 21 words to win. Every night's grid is built around 3 target words, so it is always solvable — but the best words are the ones *you* spot.
3. **Chain bonus (the learnable system)** — start a word with the last letter of the last word you found: score ×2, then ×3, then ×4… Planning your words so the last letter feeds the next one is the whole skill of the game.
4. **Cursed letters ☠** — 3 each night, shown under the grid. Using one costs 1 extra oil. Route around them, or pay the price for a long word.
5. **Rare letters** — J Q X Z earn +20, K earns +10.
6. **Oil** — every word you submit costs 1 oil (12 a night). Run out of oil before 3 words and the night goes dark — retry it with a fresh grid.

## Screenshots (real renders of the game)

**How to play — the title screen:**

![Lantern Lexicon title screen with the rules](screenshots/1-start.jpg)

**A round in progress — night 3, two words lit, "LANT…" half-spelled:**

![Night 3 in progress: GLOW and SPARK found, LANTERN half-spelled](screenshots/2-play.jpg)

**The end — all 7 lanterns lit:**

![All 7 lanterns lit, 21 words found, final score 1160](screenshots/3-end.jpg)

## Structure

| File | Job |
|---|---|
| `game/index.html` | Page, HUD, panels, overlays |
| `game/src/style.css` | Night-market lantern look |
| `game/src/config.js` | Nights, targets, curses, scoring |
| `game/src/words.js` | The 1,800+ word lexicon |
| `game/src/grid.js` | Builds each night's grid around its 3 target words |
| `game/src/state.js` | Nights, oil, chain combos, curses, scoring |
| `game/src/render.js` | DOM rendering (tiles, HUD, lanterns, overlays) |
| `game/src/input.js` | Clicks + keyboard |
| `game/src/shots.js` | Deterministic screenshot scenes (`?shot=start\|play\|end`) |
| `game/src/random.js` | Seeded RNG (`?seed=N` replays a night) |
| `main.ts` | Hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`) |

## License

MIT — see [LICENSE](LICENSE).
