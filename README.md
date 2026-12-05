# Word Sprout

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Janetide/word-game/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Janetide/word-game/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game for the make.fun bounty
"Build a Word Game People Want to Play". Static files under `game/`, no build
step, no network at run time — serve `game/` and open `index.html`.

## The game

**Word Sprout** — your word is a sprout. You start with a 3-letter seed word
and 7 rack letters. Every move you plant **exactly one letter** from your rack
into any gap, and the word must stay a real word, so it **grows one letter
longer** each time: CAT → CATE → CRATE → CREATE… How tall can you grow it
before the 90 seconds run out?

- A valid grow scores **10 points per letter** (rare letters pay extra) and
  adds **+5 seconds**; the sprout grows a leaf.
- Grow **3 in a row** for a **×2 combo** (6 in a row for ×3) — a mistake or a
  harvest breaks it. First time a sprout reaches **6 letters it blooms
  (+25)**, 8 letters full bloom (+50), 10 letters towering bloom (+100).
- A word that is not real costs **1 life** (3 lives). The rack always holds
  at least one letter that can grow the current word.
- Stuck? **Harvest** the sprout to bank a chain bonus and plant a fresh seed.
- **Hint** shows one possible next word for 15 points — always a move you can
  actually play.
- The dictionary holds ~35,300 words; every game starts on a 3-letter seed
  whose longest grow chain reaches at least 6 words (up to 10 — LOG can grow
  all the way to CHOREOLOGIES), so a sprout can genuinely grow far.

## Controls

- **Mouse:** click a rack tile, then click a gap in the word (or a gap first,
  then a tile).
- **Keyboard:** type a letter to pick it, ← → to move the gap, Enter to
  plant, H hint, P harvest, Backspace clear.

## Files

- `game/index.html` — page, layout and styles
- `game/src/main.js` — bootstrap, wiring, clock, `?shot=` screenshot states
- `game/src/state.js` — game state and transitions (grow, harvest, hint, tick)
- `game/src/wordlist.js` — dictionary access and the grow lookup
- `game/src/words.js` — the word list (curated common words + derived forms +
  extended dictionary)
- `game/src/starts.js` — 3-letter seeds with their longest chain lengths
- `game/src/random.js` — deterministic RNG and letter drawing
- `game/src/render.js` — DOM rendering and the growing sprout SVG
- `game/src/input.js` — mouse and keyboard wiring
- `game/src/audio.js` — tiny WebAudio sound effects (no audio files)
- `game/src/config.js` — tuning constants
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output` and
  writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
