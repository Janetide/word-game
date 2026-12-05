// Bootstrap for Word Sprout: builds the state, wires input to state
// transitions, runs the clock, and honours ?shot= for screenshot states.
import { createGame, startGame, tryGrow, harvest, hint, tick } from './state.js';
import { renderAll, renderHud, renderWord, renderRack, renderMessage, sproutSvg } from './render.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || 'howto';
const seed = params.get('seed') ? Number(params.get('seed')) : undefined;

const state = createGame(seed);

// Debug handle for play-testing (read state, set the clock): window.__ws.
window.__ws = state;

// Decorative sprout on the how-to screen.
const howtoSprout = document.getElementById('sprout-howto');
if (howtoSprout) howtoSprout.innerHTML = sproutSvg(6, 3);

function afterChange(sound, result) {
  if (result === 'bad') {
    const wrap = document.getElementById('word-wrap');
    if (wrap) {
      wrap.classList.remove('shake');
      void wrap.offsetWidth; // restart the animation
      wrap.classList.add('shake');
      setTimeout(() => wrap.classList.remove('shake'), 450);
    }
  }
  if (state.screen === 'end') {
    renderAll(state);
    sfx.over();
    return;
  }
  renderAll(state);
  if (sound) sound();
}

const handlers = {
  onStart() {
    startGame(state);
    afterChange(null);
  },
  onHowto() {
    state.screen = 'howto';
    renderAll(state);
  },
  onRackTile(index) {
    if (state.screen !== 'play' || state.over) return;
    if (state.selected === index) {
      state.selected = -1;
      renderRack(state);
      return;
    }
    state.selected = index;
    sfx.select();
    if (state.cursor >= 0) {
      const letter = state.rack[index];
      const result = tryGrow(state, letter, state.cursor);
      afterChange(result === 'ok' ? sfx.grow : result === 'bad' ? sfx.bad : null, result);
    } else {
      renderRack(state);
    }
  },
  onGap(pos) {
    if (state.screen !== 'play' || state.over) return;
    if (state.selected >= 0) {
      const letter = state.rack[state.selected];
      const result = tryGrow(state, letter, pos);
      afterChange(result === 'ok' ? sfx.grow : result === 'bad' ? sfx.bad : null, result);
    } else {
      state.cursor = state.cursor === pos ? -1 : pos;
      sfx.select();
      renderWord(state);
    }
  },
  onLetter(letter) {
    if (state.screen !== 'play' || state.over) return;
    const index = state.rack.indexOf(letter);
    if (index < 0) return;
    state.selected = index;
    sfx.select();
    if (state.cursor >= 0) {
      const result = tryGrow(state, letter, state.cursor);
      afterChange(result === 'ok' ? sfx.grow : result === 'bad' ? sfx.bad : null, result);
    } else {
      renderRack(state);
    }
  },
  onArrow(dir) {
    if (state.screen !== 'play' || state.over) return;
    if (state.cursor < 0) {
      state.cursor = dir < 0 ? 0 : state.word.length;
    } else {
      state.cursor = Math.max(
        0,
        Math.min(state.word.length, state.cursor + dir),
      );
    }
    renderWord(state);
  },
  onEnter() {
    if (state.screen !== 'play' || state.over) return;
    if (state.selected < 0) return;
    const pos = state.cursor < 0 ? state.word.length : state.cursor;
    const letter = state.rack[state.selected];
    const result = tryGrow(state, letter, pos);
    afterChange(result === 'ok' ? sfx.grow : result === 'bad' ? sfx.bad : null, result);
  },
  onClear() {
    state.selected = -1;
    state.cursor = -1;
    state.hintGrow = null;
    renderWord(state);
    renderRack(state);
  },
  onHint() {
    if (state.screen !== 'play' || state.over) return;
    const grow = hint(state);
    if (grow) {
      state.cursor = grow.pos;
      sfx.hint();
    }
    renderAll(state);
  },
  onHarvest() {
    if (state.screen !== 'play' || state.over) return;
    harvest(state);
    afterChange(sfx.harvest);
  },
};

bindInput(state, handlers);

// Clock: ticks four times a second while playing.
let last = Date.now();
setInterval(() => {
  const now = Date.now();
  const dt = (now - last) / 1000;
  last = now;
  if (state.screen === 'play' && !state.over) {
    const wasOver = state.over;
    tick(state, dt);
    renderHud(state);
    if (state.over && !wasOver) {
      renderAll(state);
      sfx.over();
    }
  }
}, 250);

// Screenshot states (?shot=howto | play | end). These build a fixed, honest
// mid-game or end-game state so the game can be rendered for a screenshot.
if (shot === 'play') {
  startGame(state);
  // Script a short real game: CAT -> CATE -> CRATE -> CREATE. The third
  // grow hits combo 3 (×2) and the 6-letter bloom (+25): 40 + 50 + 145 = 235.
  state.word = 'CAT';
  state.chain = ['CAT'];
  state.rack = ['E', 'R', 'A', 'T', 'S', 'O', 'N'];
  tryGrow(state, 'E', 3); // CATE
  state.rack = ['R', 'E', 'A', 'T', 'S', 'O', 'N'];
  tryGrow(state, 'R', 1); // CRATE
  state.rack = ['E', 'S', 'A', 'T', 'R', 'O', 'N'];
  tryGrow(state, 'E', 2); // CREATE
  state.timeLeft = 62;
  state.rack = ['S', 'D', 'R', 'A', 'T', 'E', 'N'];
  state.selected = -1;
  state.cursor = 2;
  state.message = 'CREATE — nice grow! +145 points (combo ×2, blooming +25), +5s';
  state.messageKind = 'good';
  renderAll(state);
} else if (shot === 'end') {
  startGame(state);
  state.score = 420;
  state.totalGrows = 12;
  state.bestCombo = 4;
  state.longestWord = 9;
  state.bestChain = ['SUN', 'SUNG', 'SUING', 'SURING', 'SOURING', 'SCOURING', 'SCOURGING'];
  state.chain = state.bestChain.slice();
  state.word = 'SCOURGING';
  state.over = true;
  state.overReason = 'time up';
  state.screen = 'end';
  renderAll(state);
} else {
  renderAll(state);
}
