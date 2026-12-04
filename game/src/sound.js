// Letter Orbit — sounds: tiny WebAudio blips, generated, no audio files.
let ctx = null;

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip(freq, dur, type, gain) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  good() { blip(660, 0.12, 'sine', 0.12); setTimeout(() => blip(880, 0.14, 'sine', 0.12), 70); },
  bad() { blip(180, 0.22, 'sawtooth', 0.07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.18, 'sine', 0.12), i * 110)); },
  click() { blip(440, 0.05, 'square', 0.04); },
};
