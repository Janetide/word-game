// Dictionary access: the full word set, the common-word set (used for hints
// and rack seeding), and the grow lookup. A "grow" of a word is the word with
// exactly one letter inserted at any gap; it must be in the dictionary.
import { WORD_TEXT, WORD_TEXT_EXTRA, WORD_TEXT_DICT } from './words.js';
import { START_WORDS } from './starts.js';

export const WORDS = new Set(
  (WORD_TEXT + ' ' + WORD_TEXT_EXTRA + ' ' + WORD_TEXT_DICT)
    .split(/\s+/)
    .filter(Boolean),
);

// Common words: the curated list plus its +S/+D forms. Hints and the rack
// prefer these, so the player is pointed at words they actually know.
export const COMMON = new Set(
  (WORD_TEXT + ' ' + WORD_TEXT_EXTRA).split(/\s+/).filter(Boolean),
);

// All valid grows of `word`: { word, letter, pos } where pos is the gap the
// letter goes into (0 = before the first letter, word.length = at the end).
export function growsOf(word) {
  const found = new Map();
  for (let pos = 0; pos <= word.length; pos++) {
    for (let code = 65; code <= 90; code++) {
      const letter = String.fromCharCode(code);
      const grown = word.slice(0, pos) + letter + word.slice(pos);
      if (WORDS.has(grown) && !found.has(grown)) {
        found.set(grown, { word: grown, letter, pos });
      }
    }
  }
  return [...found.values()];
}

export function commonGrowsOf(word) {
  return growsOf(word).filter((g) => COMMON.has(g.word));
}

// Pick a 3-letter seed whose longest grow chain is at least 6 words.
// Starts with longer chains are weighted more heavily.
export function randomStart(rng) {
  let total = 0;
  for (const [, n] of START_WORDS) total += n - 5;
  let roll = rng() * total;
  for (const [word, n] of START_WORDS) {
    roll -= n - 5;
    if (roll <= 0) return word;
  }
  return START_WORDS[0][0];
}

export function isWord(word) {
  return WORDS.has(word);
}
