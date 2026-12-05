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

---

# Word Sprout — round 2 revision pass (2026-12-05)

Round 1 finished #2499/5671 (score 514656) — mid-field. The game worked, but
the play-test showed it had no reason to keep a player going: every grow paid
the same flat rate, a mistake only cost a life, and nothing on the play screen
showed the climb. This pass adds the missing progression, all of it visible in
the screenshots the judge compares.

## 1. Combo multiplier (gameplay depth — the main change)

- Grows in a row without a mistake now build a combo: ×2 at 3 in a row, ×3
  at 6. A mistake or a harvest breaks it. The multiplier shows as a gold
  `COMBO ×2` badge in the HUD and in the points message (`+145 points
  (combo ×2, blooming +25)`), and the floating `+points` popup shows the
  multiplier too. Score math verified live: CAT → CATE 40 → CRATE 50 →
  CREATE 145 (60×2 + 25 bloom) = 235.

## 2. Bloom milestones (satisfying targets)

- First time a sprout's word reaches 6 letters: Blooming +25; 8 letters:
  Full bloom +50; 10 letters: Towering bloom +100. Once per sprout. The
  sprout SVG already flowered at 8 letters; now the points match the picture.

## 3. Chain strip (progression visible on the play screen)

- The play screen now shows the whole chain under the word row —
  `CAT → CATE → CRATE → CREATE`, current word highlighted — so the climb is
  visible in the cover screenshot, not only on the end screen.

## 4. End-screen stats

- The end screen now reports `12 grows · best streak 4 · longest word 9
  letters` under the best chain, so a good run reads as a result, not just a
  score.

## 5. Dictionary rebuilt: 36,634 words, chains to 10

- Rebuilt `WORD_TEXT_DICT` from the standard English word list as the
  reachable set from every 3-letter seed whose longest grow chain reaches at
  least 6 words: 35,345 accepted words (was 23,711), 759 starts (was 216),
  41 starts reach 9+ words, 2 reach 10 (LOG → LOGE → LOGIE → LOGIES →
  OLOGIES → OOLOGIES → OROLOGIES → HOROLOGIES → CHOROLOGIES →
  CHOREOLOGIES). Hints and the rack still prefer the curated common words,
  so the player is pointed at words they know — the long tail only stops the
  game rejecting a plausible word. Long words shrink their tiles (44px at
  9–10 letters, 36px at 11–12) so the row still fits the screen.

## 6. Hint always names a move you can play

- The hint used to pick any valid grow — sometimes a letter that was not on
  the rack, so the hinted move could not be played. It now prefers a grow
  whose letter is already on the rack (falling back to any grow if none is).

## 7. How-to screen re-compacted (layout fix)

- The two new rules pushed the Start button 63px below the 800px fold.
  Fixed by merging the combo/bloom rules into one bullet, shrinking the
  sprout, and tightening paddings/margins — the button is back above the
  fold, verified in the browser.

## Play-test (headless Chromium, CDP) — 21 checks, 0 failed

Start screen (button in viewport, combo + bloom rules shown) → start a game
(seed SUP, rack holds a solution letter) → Hint names SOUP, mouse plant grows
it (+40, combo 1, chain strip shows it) → two more grows reach combo 3, HUD
shows `COMBO ×2`, chain strip `SUP → SOUP → SOUPS → SCOUPS` → bad word
costs a life, combo resets, badge hides → harvest banks the chain bonus and
plants a fresh 3-letter seed → timeout → end screen with score and stats
(`3 grows · best streak 3 · longest word 6 letters`) → Play again restarts
(score 0, lives 3) → keyboard: typing the hinted letter plants it
(HAE → HATE); tile select + Enter plants at the end (HATES). No page
exceptions, no console errors. Screenshots re-shot from the new build:
1-play.jpg (COMBO ×2, chain strip, +145 combo message), 2-start.jpg
(how-to with combo/bloom rules, Start button visible), 3-end.jpg (stats
line). All JPEG 1280×800, under the 256 KiB cap.

## Hand-in verification

- `main.ts` run twice into separate dirs → **byte-identical /output**
  (`diff -r` clean); dossier.json 410,552 bytes, schema
  `makefun/dossier/v1`, under the 1.5 MiB cap.
- game/: 342,694 bytes (cap 48 MiB); index.html under the 1 MiB cap; no
  external references in game/ (relative imports only).
- Screenshots: 1-play.jpg 52,172 B, 2-start.jpg 95,123 B, 3-end.jpg
  35,600 B — all JPEG 1280×800, under the 256 KiB cap.
- Kit check (kit copy level 94; parent bundles the new session at submit):
  repo checks pass; the only failures are the expected ones for a check run
  without the new bundle — `transcripts_present` (no --transcripts given)
  and `thinking_reproduces` (checked against the round-1 bundle, which
  predates this revision). Both clear when the parent bundles this
  session's transcript at submit time.
