// DOM rendering for Word Sprout. Each function updates one part of the page;
// main.js decides which ones to call after each state change.
import { CONFIG } from './config.js';

const HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

// A sprout that grows with the word: the stem gets taller, a leaf appears per
// grow, and a flower blooms once the word reaches 8 letters.
export function sproutSvg(wordLen, grows) {
  const stemH = 20 + Math.max(0, wordLen - 3) * 12;
  const top = 128 - stemH;
  const leaves = Math.min(grows, 8);
  let leafSvg = '';
  for (let i = 0; i < leaves; i++) {
    const y = 118 - i * 11;
    const left = i % 2 === 0;
    const x = left ? 46 : 74;
    const rot = left ? -35 : 35;
    leafSvg +=
      '<ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="6" fill="' +
      (i % 2 ? '#6db85e' : '#58a34c') +
      '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>';
  }
  const flower =
    wordLen >= 8
      ? '<g>' +
        [0, 72, 144, 216, 288]
          .map(
            (a) =>
              '<ellipse cx="60" cy="' + (top - 12) + '" rx="5" ry="8" fill="#f2b8c6" transform="rotate(' + a + ' 60 ' + (top - 8) + ')"/>',
          )
          .join('') +
        '<circle cx="60" cy="' + (top - 8) + '" r="5" fill="#f5c542"/></g>'
      : '';
  return (
    '<svg viewBox="0 0 120 160" width="120" height="160" aria-label="sprout">' +
    '<path d="M52 132 L68 132 L64 156 L56 156 Z" fill="#c96f4a"/>' +
    '<rect x="57" y="' + top + '" width="6" height="' + stemH + '" rx="3" fill="#3f7d3a"/>' +
    leafSvg +
    flower +
    '</svg>'
  );
}

export function showScreen(state) {
  for (const name of ['howto', 'play', 'end']) {
    const el = document.getElementById('screen-' + name);
    if (el) el.hidden = state.screen !== name;
  }
}

export function renderHud(state) {
  const score = document.getElementById('hud-score');
  if (score) score.textContent = state.score;
  const lives = document.getElementById('hud-lives');
  if (lives) {
    let html = '';
    for (let i = 0; i < CONFIG.lives; i++) {
      const filled = i < state.lives;
      html +=
        '<svg viewBox="0 0 24 24" width="22" height="22"><path d="' +
        HEART +
        '" fill="' +
        (filled ? '#e05252' : 'none') +
        '" stroke="#e05252" stroke-width="1.5"/></svg>';
    }
    lives.innerHTML = html;
  }
  const combo = document.getElementById('hud-combo');
  if (combo) {
    const mult = Math.min(
      CONFIG.maxMultiplier,
      1 + Math.floor(state.combo / CONFIG.comboStep),
    );
    if (state.combo >= CONFIG.comboStep) {
      combo.hidden = false;
      combo.textContent = 'COMBO ×' + mult;
    } else {
      combo.hidden = true;
    }
  }
  const fill = document.getElementById('hud-time-fill');
  const text = document.getElementById('hud-time-text');
  if (fill) {
    const pct = Math.max(0, (state.timeLeft / CONFIG.maxTime) * 100);
    fill.style.width = pct + '%';
    fill.className =
      'time-fill ' +
      (state.timeLeft <= 10 ? 'low' : state.timeLeft <= 30 ? 'warn' : '');
  }
  if (text) text.textContent = Math.ceil(state.timeLeft) + 's';
}

export function renderWord(state) {
  const row = document.getElementById('word-row');
  if (!row) return;
  // Long words shrink their tiles so the row still fits the screen.
  row.className =
    state.word.length >= 11 ? 'len-11' : state.word.length >= 9 ? 'len-9' : '';
  row.innerHTML = '';
  const word = state.word;
  for (let pos = 0; pos <= word.length; pos++) {
    const gap = document.createElement('div');
    gap.className = 'gap';
    gap.dataset.pos = String(pos);
    if (state.cursor === pos) gap.classList.add('cursor');
    if (state.hintGrow && state.hintGrow.pos === pos) {
      gap.classList.add('hint');
    }
    gap.innerHTML = '<span>+</span>';
    row.appendChild(gap);
    if (pos < word.length) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.textContent = word[pos];
      row.appendChild(tile);
    }
  }
  const grows = document.getElementById('grows-line');
  if (grows) {
    grows.textContent =
      state.growsCount > 0
        ? state.growsCount + (state.growsCount === 1 ? ' way' : ' ways') + ' to grow'
        : 'No more grows — harvest this sprout!';
  }
  // Chain strip: every word grown in this sprout, so the climb is visible.
  const strip = document.getElementById('chain-strip');
  if (strip) {
    strip.innerHTML = '';
    state.chain.forEach((word, i) => {
      if (i > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'chain-arrow-sm';
        arrow.textContent = '→';
        strip.appendChild(arrow);
      }
      const chip = document.createElement('span');
      chip.className =
        'chain-chip' + (i === state.chain.length - 1 ? ' current' : '');
      chip.textContent = word;
      strip.appendChild(chip);
    });
  }
  const sprout = document.getElementById('sprout');
  if (sprout) {
    sprout.innerHTML = sproutSvg(word.length, state.chain.length - 1);
  }
  if (state.scorePop) {
    const pop = document.createElement('div');
    pop.className = 'score-pop';
    pop.textContent = state.scorePop.text;
    const wrap = document.getElementById('word-wrap');
    if (wrap) wrap.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
    state.scorePop = null;
  }
}

export function renderRack(state) {
  const rack = document.getElementById('rack');
  if (!rack) return;
  rack.innerHTML = '';
  state.rack.forEach((letter, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'rack-tile';
    tile.dataset.index = String(i);
    tile.textContent = letter;
    if (state.selected === i) tile.classList.add('selected');
    if (
      state.hintGrow &&
      state.hintGrow.letter === letter &&
      state.selected !== i
    ) {
      tile.classList.add('hint');
    }
    rack.appendChild(tile);
  });
}

export function renderMessage(state) {
  const el = document.getElementById('message');
  if (!el) return;
  el.textContent = state.message;
  el.className = 'message ' + state.messageKind;
}

export function renderEnd(state) {
  const score = document.getElementById('end-score');
  if (score) score.textContent = state.score;
  const reason = document.getElementById('end-reason');
  if (reason) {
    reason.textContent =
      state.overReason === 'out of lives'
        ? 'Out of lives!'
        : "Time's up!";
  }
  const chain = document.getElementById('end-chain');
  if (chain) {
    chain.innerHTML = '';
    state.bestChain.forEach((word, i) => {
      if (i > 0) {
        const arrow = document.createElement('span');
        arrow.className = 'chain-arrow';
        arrow.textContent = '→';
        chain.appendChild(arrow);
      }
      const w = document.createElement('span');
      w.className = 'chain-word';
      w.textContent = word;
      chain.appendChild(w);
    });
    const label = document.getElementById('end-chain-label');
    if (label) {
      label.textContent =
        'Best chain: ' + state.bestChain.length + ' words';
    }
  }
  const stats = document.getElementById('end-stats');
  if (stats) {
    stats.textContent =
      state.totalGrows +
      ' grows · best streak ' +
      state.bestCombo +
      ' · longest word ' +
      state.longestWord +
      ' letters';
  }
}

export function renderAll(state) {
  showScreen(state);
  if (state.screen === 'play') {
    renderHud(state);
    renderWord(state);
    renderRack(state);
    renderMessage(state);
  } else if (state.screen === 'end') {
    renderHud(state);
    renderEnd(state);
  }
}
