// Input wiring: mouse clicks on rack tiles and gaps, plus keyboard play.
// All game decisions live in state.js; this module only translates events
// into handler calls supplied by main.js.
export function bindInput(state, handlers) {
  const rack = document.getElementById('rack');
  if (rack) {
    rack.addEventListener('click', (ev) => {
      const tile = ev.target.closest('.rack-tile');
      if (!tile) return;
      handlers.onRackTile(Number(tile.dataset.index));
    });
  }

  const row = document.getElementById('word-row');
  if (row) {
    row.addEventListener('click', (ev) => {
      const gap = ev.target.closest('.gap');
      if (!gap) return;
      handlers.onGap(Number(gap.dataset.pos));
    });
  }

  const hintBtn = document.getElementById('btn-hint');
  if (hintBtn) hintBtn.addEventListener('click', handlers.onHint);
  const harvestBtn = document.getElementById('btn-harvest');
  if (harvestBtn) harvestBtn.addEventListener('click', handlers.onHarvest);
  const startBtn = document.getElementById('btn-start');
  if (startBtn) startBtn.addEventListener('click', handlers.onStart);
  const againBtn = document.getElementById('btn-again');
  if (againBtn) againBtn.addEventListener('click', handlers.onStart);
  const howtoBtn = document.getElementById('btn-howto');
  if (howtoBtn) howtoBtn.addEventListener('click', handlers.onHowto);
  const howtoBtn2 = document.getElementById('btn-howto-2');
  if (howtoBtn2) howtoBtn2.addEventListener('click', handlers.onHowto);

  document.addEventListener('keydown', (ev) => {
    if (state.screen !== 'play' || state.over) {
      if ((ev.key === 'Enter' || ev.key === ' ') && state.screen !== 'play') {
        ev.preventDefault();
        handlers.onStart();
      }
      return;
    }
    const key = ev.key;
    if (/^[a-zA-Z]$/.test(key)) {
      handlers.onLetter(key.toUpperCase());
    } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      ev.preventDefault();
      handlers.onArrow(key === 'ArrowLeft' ? -1 : 1);
    } else if (key === 'Enter') {
      handlers.onEnter();
    } else if (key === 'Backspace' || key === 'Escape') {
      handlers.onClear();
    } else if (key === 'h' || key === 'H') {
      handlers.onHint();
    } else if (key === 'p' || key === 'P') {
      handlers.onHarvest();
    }
  });
}
