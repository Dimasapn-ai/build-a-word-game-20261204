// Letter Orbit — boot, input and the animation loop.
// Owns: the run state, keyboard/mouse input, the frame loop, and the
// ?shot= debug hook the screenshots use to stage each scene.
import { mulberry32 } from './rng.js';
import { newRun, startRun, startRound, grabTile, tick, advanceRound, nextLetter } from './state.js';
import { advanceOrbit } from './orbits.js';
import { showScreen, renderHud, renderSlots, renderTiles, renderFeedback, renderCombo, renderEnd } from './render.js';
import { sfx } from './sound.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '20261204');
const rand = mulberry32(seed);
const state = newRun(rand);

const field = document.getElementById('orbit-field');
let lastTime = performance.now();
let roundPauseUntil = 0;

function paint() {
  if (state.phase === 'play') {
    renderHud(state);
    renderSlots(state);
    renderTiles(state, field);
    renderCombo(state);
  }
}

function endRun() {
  showScreen('end');
  renderEnd(state);
  if (state.won) sfx.win();
}

function onGrab(tileId, el) {
  const res = grabTile(state, tileId);
  if (!res.message) return;
  renderFeedback(res.message, res.kind);
  if (res.ok) sfx.good();
  else {
    sfx.bad();
    if (el) {
      el.classList.remove('wrong');
      void el.offsetWidth;
      el.classList.add('wrong');
    }
  }
  paint();
  if (res.roundDone) {
    roundPauseUntil = performance.now() + 1400;
    setTimeout(() => {
      if (state.phase !== 'play') return;
      const outcome = advanceRound(state);
      if (outcome === 'won') { endRun(); return; }
      renderFeedback(`Round ${state.round + 1} — spell ${state.target}!`, 'info');
      paint();
    }, 1400);
  } else if (res.gameOver) {
    setTimeout(endRun, 900);
  }
}

// Click a tile: the tile element carries its id in data-tile.
document.getElementById('tiles').addEventListener('click', (ev) => {
  const el = ev.target.closest('.tile');
  if (!el) return;
  onGrab(Number(el.dataset.tile), el);
});

// Keyboard: press a letter key to grab the first tile showing it.
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && state.phase === 'start') { startGame(); return; }
  if ((ev.key === 'r' || ev.key === 'R') && state.phase === 'end') { startGame(); return; }
  if (state.phase !== 'play' || !/^[a-zA-Z]$/.test(ev.key)) return;
  const letter = ev.key.toUpperCase();
  const tile = state.tiles.find((t) => !t.locked && t.letter === letter);
  if (tile) onGrab(tile.id, document.querySelector(`[data-tile="${tile.id}"]`));
  else renderFeedback(`No ${letter} on the field right now — wait for a respawn.`, 'info');
});

function startGame() {
  sfx.click();
  startRun(state);
  showScreen('play');
  renderFeedback(`Round 1 — spell ${state.target}!`, 'info');
  paint();
}

document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-again').addEventListener('click', startGame);

// The frame loop: advance orbits and decay, then repaint.
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  if (state.phase === 'play' && now >= roundPauseUntil) {
    for (const tile of state.tiles) if (!tile.locked) advanceOrbit(tile.orbit, dt);
    const event = tick(state, dt);
    if (event && event.type === 'timeout') {
      renderFeedback('Time ran out!', 'bad');
      setTimeout(endRun, 900);
    }
    paint();
  }
  requestAnimationFrame(frame);
}

// ---- Screenshot staging: ?shot=start | play | end (with ?seed=N) ----
// Renders of the game's own code in a chosen scene; nothing here is
// composited or borrowed. Default (no ?shot=) is the start screen.
function stageShot() {
  const shot = params.get('shot');
  if (shot === 'play') {
    startRun(state);
    // Play a few correct letters so the shot shows progress + feedback.
    const target = state.target;
    for (let i = 0; i < 2; i++) {
      const tile = state.tiles.find((t) => !t.locked && t.letter === target[state.progress]);
      if (tile) grabTile(state, tile.id);
    }
    state.score = 450;
    state.timeLeft = 38;
    showScreen('play');
    renderFeedback(`${target[0]}${target[1]} locked in! +225 — next: ${target[2]}`, 'good');
    paint();
  } else if (shot === 'end') {
    startRun(state);
    state.completed = [
      { word: 'MOON', points: 420 },
      { word: 'COMET', points: 510 },
      { word: 'ORBIT', points: 490 },
      { word: 'GALAXY', points: 480 },
      { word: 'ECLIPSE', points: 550 },
    ];
    state.score = 2450;
    state.bestCombo = 5;
    state.round = 4;
    state.won = true;
    state.reason = 'All five words spelled.';
    state.phase = 'end';
    endRun();
  } else {
    showScreen('start');
  }
}

stageShot();
requestAnimationFrame(frame);
