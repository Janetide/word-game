# Word Sprout — revision pass

Played the game end to end in headless Chromium (CDP) and fixed what the
play-test and the screenshots showed. Final play-test: **24 checks, 0 failed**
(run twice, after the last layout change).

## 1. The word list was too thin — chains died after 3 moves (gameplay fix)

- With only the curated 3,466-word list plus generated +S/+D forms (5,087
  words), the longest add-one-letter chain from a 3-letter start was **6
  words, and 149 of 308 starts died at 4** — a sprout would stall after
  three grows and the player would harvest constantly. Not a game.
- Fix: built the grow graph from a standard English word list (the `word-list`
  npm package, 274k words, used as data only) and kept the **reachable set**
  from the curated 3-letter starts: **21,336 words** (lengths 3–10). Now
  **216 starts reach a chain of 6+ words (61 reach 8, e.g. ACT → ACTS →
  FACTS → FRACTS → FRACTUS → FRACTURS → FRACTURES → FRACTURERS)**.
- The extended words live in `WORD_TEXT_DICT`; hints, the rack's solution
  letter and the start pool prefer the **common** words (`WORD_TEXT` +
  `WORD_TEXT_EXTRA`), so the player is pointed at words they know — the
  long tail only stops the game rejecting a plausible word.
- The +S/+D generation itself needed two passes: the first blind pass made
  junk (ACTEDS, ALONED, WROTED, YAMSS, ZOOMSS). Fixed with suffix rules
  (no +S after S/Y/LY/ED/ES/X/CH/SH/Z) plus stop lists, checked against the
  generated forms — **0 junk forms** in the final 1,621.

## 2. words.js was left syntactically broken by a bad append (fixed)

- The first append consumed `WORD_TEXT`'s closing backtick, leaving the
  template literal unclosed (the file only failed at import time). Rebuilt
  the file cleanly with a script (`/tmp/fix_words.py`): two clean exports,
  `node --check` passes, dictionary total 23,711 words.

## 3. How-to screen was cut off in the screenshot (layout fix)

- First screenshot: the Controls section and the Start button fell below the
  800px fold. Fixed by making the how-to card two columns (How to play /
  Controls side by side), shrinking the sprout and title, shortening the
  twist and the longest bullet, and tightening paddings. The final
  2-start.jpg shows everything, including the Start button.

## 4. Feedback and polish added during the pass

- Twist line added to the play screen ("plant one letter and the word grows
  one letter longer — CAT → CRATE → CREATE") so the twist is visible in the
  cover screenshot, not only on the title screen.
- Invalid word now shakes the word row (CSS shake animation) as well as
  costing a life and showing the red message.
- Tiles and rack tiles enlarged (56px / 60px) for readability at a glance;
  play screen given top padding, end screen pushed down so neither sits
  hard against the top edge.

## 5. Checklist corrected to the real design

- Harvest is **free** (banks a chain bonus); it is the wrong word that costs
  a life. The checklist said the opposite; fixed to match the game.

## 6. Tooling bugs fixed along the way

- `shots.mjs` wrote screenshots to the parent `make-fun/screenshots/`
  (wrong `..` in the path); fixed to `./screenshots/` and moved the files.
- `playtest.mjs` destructured the CDP evaluate result one level too deep,
  and picked a grow whose letter was not in the rack; both fixed.

## Play-test (CDP, real browser, seed 42) — all passed

Start screen → start a game (seed ION, 7 grows, rack holds a solution
letter) → mouse grow ION → ICON (+45: 4×10 + C rarity 5, +5s, chain 2) →
wrong word rejected, life 3→2, red message → hint −15 points, names a word
→ keyboard grow ICON → ICONS → harvest banks 3×15=45, fresh seed ANT, best
chain remembered → timeout → end screen with final score and best chain →
Play again restarts (score 0, lives 3). Score math verified at each step
(45 → 30 after hint → 80 → 125 after harvest).

## Hand-in verification

- `main.ts` run twice into separate dirs → **byte-identical /output**
  (`diff -r` clean); dossier.json 385,201 bytes, schema
  `makefun/dossier/v1`, under the 1.5 MiB cap.
- game/: 11 files, 245,392 bytes (cap 48 MiB); index.html 12,177 bytes
  (cap 1 MiB); no external references in game/ (relative imports only).
- Screenshots: 1-play.jpg 44,480 B, 2-start.jpg 87,683 B, 3-end.jpg
  31,743 B — all JPEG 1280×800, under the 256 KiB cap.
