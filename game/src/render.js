// Letter Orbit — rendering: every DOM update lives here, driven by state.
// main.js owns the loop and input; this module only paints what state says.
import { orbitPosition } from './orbits.js';
import { MAX_LIVES, ROUNDS, DECAY_SECONDS } from './words.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const s of ['start', 'play', 'end']) $(`screen-${s}`).hidden = s !== name;
  $('hud').hidden = name !== 'play';
}

export function renderHud(state) {
  $('hud-round').textContent = `${state.round + 1} / ${ROUNDS.length}`;
  $('hud-score').textContent = state.score.toLocaleString('en-US');
  const secs = Math.ceil(state.timeLeft);
  $('hud-time').textContent = secs;
  const fill = $('timer-fill');
  fill.style.width = `${Math.max(0, (state.timeLeft / ROUNDS[state.round].time) * 100)}%`;
  fill.classList.toggle('low', state.timeLeft <= 10);
  $('hud-lives').innerHTML = Array.from({ length: MAX_LIVES }, (_, i) =>
    `<span class="${i < state.lives ? '' : 'lost'}">&#9733;</span>`).join('');
}

export function renderSlots(state) {
  const box = $('word-slots');
  box.innerHTML = '';
  for (let i = 0; i < state.target.length; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot' + (i < state.progress ? ' filled' : i === state.progress ? ' next' : '');
    slot.textContent = i < state.progress ? state.target[i] : (i === state.progress ? '?' : '');
    box.appendChild(slot);
  }
  $('round-word-hint').textContent = `${state.target.length} letters · round ${state.round + 1} of ${ROUNDS.length}`;
}

export function renderTiles(state, field) {
  const box = $('tiles');
  const seen = new Set();
  for (const tile of state.tiles) {
    seen.add(tile.id);
    let el = box.querySelector(`[data-tile="${tile.id}"]`);
    if (!el) {
      el = document.createElement('div');
      el.className = 'tile';
      el.dataset.tile = tile.id;
      el.appendChild(document.createTextNode('')); // childNodes[0]: the letter
      const ring = document.createElement('span');
      ring.className = 'decay';                    // childNodes[1]: the burn ring
      el.appendChild(ring);
      box.appendChild(el);
    }
    const pos = orbitPosition(tile.orbit);
    el.style.left = `calc(50% + ${pos.x.toFixed(1)}px)`;
    el.style.top = `calc(50% + ${pos.y.toFixed(1)}px)`;
    el.childNodes[0].textContent = tile.letter;
    el.classList.toggle('locked', tile.locked);
    el.classList.toggle('needed', tile.letter === state.target[state.progress]);
    const pct = Math.max(0, Math.min(100, (tile.decay / DECAY_SECONDS) * 100));
    el.childNodes[1].style.setProperty('--d', pct.toFixed(0));
  }
  for (const el of [...box.children]) {
    if (!seen.has(Number(el.dataset.tile))) el.remove();
  }
}

export function renderFeedback(message, kind) {
  const el = $('feedback');
  el.textContent = message;
  el.className = kind === 'bad' ? 'bad' : kind === 'info' ? 'info' : '';
}

export function renderCombo(state) {
  $('combo-text').textContent = state.combo >= 2 ? `COMBO x${state.combo} — no misses!` : '';
  $('next-letter-hint').textContent = state.phase === 'play'
    ? `Next letter: ${state.target[state.progress] || '—'}`
    : '';
}

export function renderEnd(state) {
  $('end-kicker').textContent = state.won ? 'ALL 5 ROUNDS CLEAR' : 'RUN OVER';
  $('end-title').textContent = state.won ? 'ORBIT MASTER' : 'LOST IN SPACE';
  $('end-summary').textContent = state.won
    ? 'You spelled all five words — every round clear.'
    : `${state.reason} You reached round ${state.round + 1} of ${ROUNDS.length}.`;
  $('end-score').textContent = state.score.toLocaleString('en-US');
  $('end-words').textContent = `${state.completed.length} / ${ROUNDS.length}`;
  $('end-combo').textContent = `x${state.bestCombo}`;
  const list = $('end-word-list');
  list.innerHTML = '';
  for (const done of state.completed) {
    const li = document.createElement('li');
    li.innerHTML = `<b>${done.word}</b><span>+${done.points.toLocaleString('en-US')} pts</span>`;
    list.appendChild(li);
  }
  if (state.completed.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No word finished this run — the letters were faster than you.';
    list.appendChild(li);
  }
}
