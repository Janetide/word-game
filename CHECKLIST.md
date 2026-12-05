# Word Sprout — judging-brief checklist

Competition: u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 ($100, top 10).
Judge: pairwise, z-ai/glm-5.3-flash, criteria in order. Screenshots are most of what the
judge sees (contact sheet: cover large on top, others small below; 1,536 input tokens/entry).

## Criterion 1 — Complete word game, shown in screenshots
- [x] One small, self-contained word game, browser page, static files under game/, no build
      step, no network at run time (all scripts local, relative imports only).
- [x] Playable start to finish: title/how-to screen → play → game-over screen with final
      chain, score, best chain, restart button.
- [x] Rules, controls AND the twist shown on screen (how-to panel on title screen; a
      one-line twist banner stays visible during play).
- [x] Screenshots show: how-to screen, a round in progress with the player's words and
      the game's feedback, the end of a round — each readable at a glance when shrunk.
- [x] Short game that works end to end (90 s run, win/lose states real).

## Criterion 2 — Fun and depth: fresh twist, readable feedback
- [x] Twist is a real mechanic, not a reskin: GROW THE WORD — start from a 3-letter word,
      each move inserts exactly ONE rack letter into any gap to make a new valid word, so
      the word grows one letter longer every move (CAT → CART → CRATE → CREATE…).
- [x] Real choice every move: which letter, which gap; rack management (7 tiles, refill on
      success, rack always holds a letter that can grow the word), harvest is free and
      banks a chain bonus, hint costs 15 points, a wrong word costs 1 life (3 lives).
- [x] Round 2 — combo multiplier: grows in a row without a mistake build a combo
      (×2 at 3, ×3 at 6), shown as a gold HUD badge and in the points message; a
      mistake or a harvest breaks it. Bloom milestones: first time a sprout reaches
      6 / 8 / 10 letters banks +25 / +50 / +100. Dictionary rebuilt to 35,345 words
      (759 starts, chains to 10 words); hints and rack still prefer common words.
- [x] Round 2 — hint always names a move you can play: it prefers a grow whose letter
      is already on the rack.
- [x] Readable feedback on every move: valid word sprouts a leaf + points popup + sound
      and +5s; invalid word shakes + red "not a word — a life lost" + a life lost; timer
      bar, score, chain length, lives always visible; the twist line stays visible
      during play ("plant one letter and the word grows one letter longer").
- [x] Round 2 — the whole chain is visible during play (chain strip under the word
      row, current word highlighted); the end screen reports grows, best streak and
      longest word; long words shrink their tiles so the row still fits.

## Criterion 3 — Feel and polish
- [x] Planting/watering equivalents are instant: click tile → click gap → word grows at once.
- [x] A round ends cleanly: timer hits 0 or lives run out → end screen with the full chain.
- [x] Growth visible between screenshots: chain vine grows a leaf per word; current word
      big in the centre; rack tiles large and clickable; keyboard fully supported.

## Criterion 4 — Look and originality
- [x] Own idea, own name (Word Sprout), own palette (leaf green / soil brown / cream),
      own word list; no copied commercial game, names, art or levels.
- [x] Letters, words and feedback readable at a glance: big tiles, high contrast, current
      word in large type, insertion gaps clearly marked.

## Criterion 5 — Structure
- [x] Source split into single-job files under game/src, named for what they do:
      config.js, words.js, wordlist.js, random.js, state.js, render.js, input.js,
      audio.js, main.js. main.ts at repo root, vendor/makefun-game.ts unchanged.

## Gate (must all pass — invalid entries are never judged)
- [x] game/ plain files only, ≤993 entries, ≤48 MiB; index.html ≤1 MiB, regular file.
- [x] Every reference a data: URI or a file inside game/ (relative module imports only).
- [x] 3–4 screenshots, each ≤256 KiB, long side ≤1280, short side ≥480, real renders.
- [x] dossier.json byte-for-byte what buildDossier writes, ≤1.5 MiB.
- [x] main.ts written from scratch (never the kit starter's main.ts); never deletes /output
      itself (only clears entries inside it); chmods previous output entries writable
      bottom-up before deleting (copied modes stay read-only → EACCES otherwise).
- [x] No process.env program paths (only string literals); no old build files read.
- [x] main.ts twice → byte-identical /output (deterministic dossier).
- [x] README has the 3 LIVE badges with slug + Janetide/word-game; MIT LICENSE at root.
