// Tiny WebAudio sound effects. No audio files, no network. The context is
// created lazily on the first user gesture so autoplay rules never block it.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, gain, when) {
  const ac = audio();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain || 0.08, ac.currentTime + (when || 0));
  amp.gain.exponentialRampToValueAtTime(
    0.0001,
    ac.currentTime + (when || 0) + dur,
  );
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime + (when || 0));
  osc.stop(ac.currentTime + (when || 0) + dur + 0.02);
}

export const sfx = {
  select() {
    tone(520, 0.06, 'triangle', 0.05);
  },
  grow() {
    tone(523, 0.09, 'sine', 0.09);
    tone(659, 0.09, 'sine', 0.09, 0.07);
    tone(784, 0.14, 'sine', 0.09, 0.14);
  },
  bad() {
    tone(160, 0.18, 'sawtooth', 0.05);
    tone(120, 0.22, 'sawtooth', 0.05, 0.08);
  },
  harvest() {
    tone(392, 0.1, 'triangle', 0.08);
    tone(523, 0.1, 'triangle', 0.08, 0.08);
    tone(659, 0.16, 'triangle', 0.08, 0.16);
  },
  hint() {
    tone(880, 0.08, 'sine', 0.05);
  },
  over() {
    tone(392, 0.15, 'triangle', 0.08);
    tone(330, 0.15, 'triangle', 0.08, 0.14);
    tone(262, 0.3, 'triangle', 0.08, 0.28);
  },
};
