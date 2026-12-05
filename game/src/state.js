// Game state and transitions for Word Sprout. Pure state changes only; the
// caller re-renders and plays sounds from the returned events.
import { CONFIG } from './config.js';
import { growsOf, commonGrowsOf, randomStart } from './wordlist.js';
import { makeRng, pick, shuffle, randomLetter } from './random.js';

export function createGame(seed) {
  const rng = makeRng(
    seed === undefined ? (Math.random() * 0x7fffffff) | 0 : seed,
  );
  return {
    rng,
    screen: 'howto', // 'howto' | 'play' | 'end'
    score: 0,
    lives: CONFIG.lives,
    timeLeft: CONFIG.startTime,
    word: '',
    chain: [], // words grown in the current sprout, seed first
    bestChain: [], // longest chain of the game, seed first
    rack: [],
    selected: -1, // index of the selected rack tile, -1 = none
    cursor: -1, // gap the letter will go into, -1 = none
    hintGrow: null, // grow the hint is pointing at, if any
    message: '',
    messageKind: 'info', // 'info' | 'good' | 'bad'
    growsCount: 0,
    over: false,
    overReason: '',
    scorePop: null, // { text } shown floating over the word
    combo: 0, // grows in a row without a mistake (drives the multiplier)
    bestCombo: 0, // longest mistake-free streak this game
    totalGrows: 0, // successful grows this game
    longestWord: 3, // longest word reached this game
    milestones: new Set(), // word lengths already bloomed this sprout
  };
}

function freshRack(state) {
  const rack = [];
  const grows = commonGrowsOf(state.word);
  const pool = grows.length ? grows : growsOf(state.word);
  if (pool.length) rack.push(pick(state.rng, pool).letter);
  while (rack.length < CONFIG.rackSize) {
    const letter = randomLetter(state.rng);
    if (rack.filter((l) => l === letter).length >= 2) continue;
    rack.push(letter);
  }
  state.rack = shuffle(state.rng, rack);
}

function refillRack(state, usedLetter) {
  const at = state.rack.indexOf(usedLetter);
  if (at >= 0) state.rack.splice(at, 1);
  // Make sure the rack still holds a letter that can grow the new word.
  const grows = commonGrowsOf(state.word);
  const pool = grows.length ? grows : growsOf(state.word);
  let solution = null;
  if (pool.length) {
    const letters = new Set(pool.map((g) => g.letter));
    if (!state.rack.some((l) => letters.has(l))) {
      solution = pick(state.rng, pool).letter;
    }
  }
  while (state.rack.length < CONFIG.rackSize) {
    const letter = solution !== null ? solution : randomLetter(state.rng);
    if (state.rack.filter((l) => l === letter).length >= 2) {
      if (solution !== null) solution = null;
      continue;
    }
    solution = null;
    state.rack.push(letter);
  }
  state.rack = shuffle(state.rng, state.rack);
}

function refreshGrows(state) {
  state.growsCount = growsOf(state.word).length;
}

function plantSeed(state) {
  state.word = randomStart(state.rng);
  state.chain = [state.word];
  state.selected = -1;
  state.cursor = -1;
  state.hintGrow = null;
  state.combo = 0; // a fresh sprout breaks the combo
  state.milestones = new Set();
  freshRack(state);
  refreshGrows(state);
}

export function startGame(state) {
  state.screen = 'play';
  state.score = 0;
  state.lives = CONFIG.lives;
  state.timeLeft = CONFIG.startTime;
  state.bestChain = [];
  state.bestCombo = 0;
  state.totalGrows = 0;
  state.longestWord = 3;
  state.over = false;
  state.overReason = '';
  state.message = 'Plant a letter to grow your word!';
  state.messageKind = 'info';
  state.scorePop = null;
  plantSeed(state);
}

function endGame(state, reason) {
  if (state.chain.length > state.bestChain.length) {
    state.bestChain = state.chain.slice();
  }
  state.over = true;
  state.overReason = reason;
  state.screen = 'end';
  state.message = '';
}

// Grow the word by inserting `letter` at gap `pos`. Returns 'ok' | 'bad'.
export function tryGrow(state, letter, pos) {
  if (state.screen !== 'play' || state.over) return 'no';
  if (pos < 0 || pos > state.word.length) return 'no';
  const grown = state.word.slice(0, pos) + letter + state.word.slice(pos);
  if (!growsOf(state.word).some((g) => g.word === grown)) {
    state.lives -= 1;
    state.combo = 0; // a mistake breaks the combo
    state.message = grown + ' is not a word — a life lost!';
    state.messageKind = 'bad';
    state.selected = -1;
    state.cursor = -1;
    state.scorePop = null;
    if (state.lives <= 0) endGame(state, 'out of lives');
    return 'bad';
  }
  // Combo multiplier: every comboStep grows in a row raises it by one.
  state.combo += 1;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  const mult = Math.min(
    CONFIG.maxMultiplier,
    1 + Math.floor(state.combo / CONFIG.comboStep),
  );
  let points = (grown.length * 10 + (CONFIG.letterBonus[letter] || 0)) * mult;
  // Bloom milestone: first time this sprout reaches 6 / 8 / 10 letters.
  let bloomText = '';
  const milestone = CONFIG.milestones[grown.length];
  if (milestone !== undefined && !state.milestones.has(grown.length)) {
    state.milestones.add(grown.length);
    points += milestone;
    bloomText =
      ' ' + CONFIG.milestoneLabel[grown.length] + '! +' + milestone;
  }
  state.score += points;
  state.totalGrows += 1;
  if (grown.length > state.longestWord) state.longestWord = grown.length;
  state.timeLeft = Math.min(CONFIG.maxTime, state.timeLeft + CONFIG.timeBonus);
  state.word = grown;
  state.chain.push(grown);
  if (state.chain.length > state.bestChain.length) {
    state.bestChain = state.chain.slice();
  }
  state.scorePop = { text: '+' + points + (mult > 1 ? ' ×' + mult : '') };
  state.message =
    grown +
    ' — nice grow! +' +
    points +
    ' points' +
    (mult > 1 ? ' (combo ×' + mult + ')' : '') +
    bloomText +
    ', +5s';
  state.messageKind = 'good';
  state.selected = -1;
  state.cursor = -1;
  state.hintGrow = null;
  refillRack(state, letter);
  refreshGrows(state);
  if (state.growsCount === 0) {
    state.message = grown + ' cannot grow any further — harvest it!';
  }
  return 'ok';
}

// Bank the chain and plant a fresh seed. Free, always available.
export function harvest(state) {
  if (state.screen !== 'play' || state.over) return;
  const bonus = state.chain.length * CONFIG.harvestBonusPerWord;
  state.score += bonus;
  if (state.chain.length > state.bestChain.length) {
    state.bestChain = state.chain.slice();
  }
  state.message =
    'Harvested a ' + state.chain.length + '-word chain: +' + bonus + ' points!';
  state.messageKind = 'good';
  state.scorePop = { text: '+' + bonus };
  plantSeed(state);
}

// Reveal one possible next word. Costs points, never below zero.
// Prefers a grow whose letter is already on the rack, so the hinted move
// is one the player can actually play right away.
export function hint(state) {
  if (state.screen !== 'play' || state.over) return null;
  const grows = commonGrowsOf(state.word);
  const pool = grows.length ? grows : growsOf(state.word);
  if (!pool.length) {
    state.message = 'This word cannot grow — harvest it for a new seed!';
    state.messageKind = 'info';
    return null;
  }
  const inRack = pool.filter((g) => state.rack.includes(g.letter));
  const pickPool = inRack.length ? inRack : pool;
  state.score = Math.max(0, state.score - CONFIG.hintCost);
  const grow = pick(state.rng, pickPool);
  state.hintGrow = grow;
  const where =
    grow.pos === 0
      ? 'at the start'
      : grow.pos === state.word.length
        ? 'at the end'
        : 'after \u201C' + state.word[grow.pos - 1] + '\u201D';
  state.message =
    'Hint: ' + grow.word + ' — add ' + grow.letter + ' ' + where +
    ' (-' + CONFIG.hintCost + ' points)';
  state.messageKind = 'info';
  return grow;
}

export function tick(state, dt) {
  if (state.screen !== 'play' || state.over) return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    endGame(state, 'time up');
  }
}
