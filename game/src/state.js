// Letter Orbit — game state: rounds, tiles, scoring, lives, decay.
// Pure logic: no DOM here, so the rules can be tested on their own.
import { ROUNDS, TILE_COUNT, DECAY_SECONDS, MAX_LIVES, pickWord, randomFiller } from './words.js';
import { makeOrbit, leastUsedRing } from './orbits.js';
import { shuffle } from './rng.js';

export function newRun(rand) {
  return {
    phase: 'start',           // start | play | end
    round: 0,                 // 0-based index into ROUNDS
    target: '',
    progress: 0,              // letters of target locked in so far
    tiles: [],                // {id, letter, orbit, decay, locked}
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: MAX_LIVES,
    timeLeft: 0,
    usedWords: new Set(),
    completed: [],            // {word, points} per finished round
    won: false,
    reason: '',
    rand,
    nextTileId: 1,
  };
}

function lettersStillNeeded(state) {
  const need = [];
  const onField = new Set(state.tiles.filter((t) => !t.locked).map((t) => t.letter));
  for (let i = state.progress; i < state.target.length; i++) {
    const ch = state.target[i];
    if (!onField.has(ch) && !need.includes(ch)) need.push(ch);
  }
  return need;
}

function spawnTile(state, letter) {
  const orbit = makeOrbit(leastUsedRing(state.tiles.map((t) => t.orbit)), state.rand, ROUNDS[state.round].speed);
  return { id: state.nextTileId++, letter, orbit, decay: DECAY_SECONDS, locked: false };
}

export function startRound(state) {
  const plan = ROUNDS[state.round];
  state.target = pickWord(plan.length, state.usedWords, state.rand);
  state.usedWords.add(state.target);
  state.progress = 0;
  state.combo = 0;
  state.timeLeft = plan.time;
  state.tiles = [];
  const letters = shuffle([...state.target.split(''), ...Array.from({ length: TILE_COUNT - plan.length }, () => randomFiller(state.rand))], state.rand);
  for (const letter of letters) state.tiles.push(spawnTile(state, letter));
  state.phase = 'play';
}

export function startRun(state) {
  state.round = 0;
  state.score = 0;
  state.bestCombo = 0;
  state.lives = MAX_LIVES;
  state.completed = [];
  state.won = false;
  state.reason = '';
  startRound(state);
}

/** Respawn one burned tile: prefer a letter the player still needs. */
function respawnTile(state, tile) {
  const need = lettersStillNeeded(state);
  const letter = need.length > 0 && state.rand() < 0.6
    ? need[Math.floor(state.rand() * need.length)]
    : randomFiller(state.rand);
  const fresh = spawnTile(state, letter);
  tile.letter = fresh.letter;
  tile.orbit = fresh.orbit;
  tile.decay = DECAY_SECONDS;
  tile.locked = false;
}

/**
 * Try to grab a tile. Returns {ok, message, kind} for the feedback line.
 * kind: 'good' | 'bad' | 'info'.
 */
export function grabTile(state, tileId) {
  if (state.phase !== 'play') return { ok: false, message: '', kind: 'info' };
  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile || tile.locked) return { ok: false, message: '', kind: 'info' };
  const wanted = state.target[state.progress];
  if (tile.letter === wanted) {
    tile.locked = true;
    state.progress++;
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const points = 100 + 25 * (state.combo - 1);
    state.score += points;
    if (state.progress >= state.target.length) {
      const bonus = 200 + Math.round(state.timeLeft) * 10;
      state.score += bonus;
      state.completed.push({ word: state.target, points: points + bonus });
      return { ok: true, message: `Word complete! ${state.target} — +${bonus} time bonus.`, kind: 'good', roundDone: true, bonus };
    }
    return { ok: true, message: `${wanted} locked in! +${points} — next: ${state.target[state.progress]}`, kind: 'good' };
  }
  state.combo = 0;
  state.lives--;
  if (state.lives <= 0) {
    state.phase = 'end';
    state.won = false;
    state.reason = 'Out of lives — three wrong letters.';
    return { ok: false, message: `Wrong — that was not ${wanted}. No lives left!`, kind: 'bad', gameOver: true };
  }
  return { ok: false, message: `Wrong letter — you needed ${wanted}. ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left.`, kind: 'bad' };
}

/** Advance timers by dt seconds. Returns an event for the UI, or null. */
export function tick(state, dt) {
  if (state.phase !== 'play') return null;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.phase = 'end';
    state.won = false;
    state.reason = 'Time ran out in this round.';
    return { type: 'timeout' };
  }
  for (const tile of state.tiles) {
    if (tile.locked) continue;
    tile.decay -= dt;
    if (tile.decay <= 0) respawnTile(state, tile);
  }
  return null;
}

/** Move to the next round, or finish the run. Returns 'next' | 'won'. */
export function advanceRound(state) {
  if (state.round + 1 >= ROUNDS.length) {
    state.phase = 'end';
    state.won = true;
    state.reason = 'All five words spelled.';
    return 'won';
  }
  state.round++;
  startRound(state);
  return 'next';
}

export function nextLetter(state) {
  return state.progress < state.target.length ? state.target[state.progress] : '';
}

export function roundCount() { return ROUNDS.length; }
