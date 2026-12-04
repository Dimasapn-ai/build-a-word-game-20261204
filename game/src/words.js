// Letter Orbit — word lists. Plain everyday words, grouped by length so
// rounds get longer as the orbits get faster. Every entry was counted by
// hand to match its list length. No borrowed word lists.
export const WORDS_BY_LENGTH = {
  4: ['MOON', 'STAR', 'NOVA', 'MARS', 'LUNA', 'DUSK', 'WIND', 'FIRE', 'LEAF', 'WAVE', 'SONG', 'JUMP', 'GLOW', 'MIST', 'ROCK', 'SAND', 'TIDE', 'WOLF', 'BEAM', 'HALO', 'AURA', 'ZEUS', 'LYRA', 'MIRA', 'VEGA', 'RHEA'],
  5: ['COMET', 'ORBIT', 'LUNAR', 'SOLAR', 'SPACE', 'ASTRO', 'BLAST', 'FLARE', 'PULSE', 'DRIFT', 'CLOUD', 'STORM', 'LIGHT', 'VENUS', 'PLUTO', 'ATLAS', 'ORION', 'HYDRA', 'MOONS', 'STARS', 'EARTH', 'TITAN'],
  6: ['GALAXY', 'PLANET', 'ROCKET', 'COSMOS', 'NEBULA', 'METEOR', 'QUASAR', 'PULSAR', 'SATURN', 'AURORA', 'ZENITH', 'COMETS', 'SOLARS', 'TITANS', 'COSMIC', 'ASTRAL'],
  7: ['ECLIPSE', 'METEORS', 'PLANETS', 'ROCKETS', 'QUASARS', 'PULSARS', 'NEBULAE', 'MOONLIT', 'STARLIT', 'JUPITER', 'MARTIAN', 'AURORAS', 'ORBITAL', 'STELLAR', 'GRAVITY', 'PERIGEE'],
};

// Round plan: word length and orbit speed per round.
export const ROUNDS = [
  { length: 4, speed: 0.35, time: 60 },
  { length: 5, speed: 0.45, time: 60 },
  { length: 5, speed: 0.55, time: 55 },
  { length: 6, speed: 0.65, time: 55 },
  { length: 7, speed: 0.8, time: 50 },
];

export const TILE_COUNT = 12;      // letter tiles on the field at once
export const DECAY_SECONDS = 14;   // a tile burns up after this long
export const MAX_LIVES = 3;

const FILLER_LETTERS = 'AEIOUBCDFGHJKLMNPRSTVWXZ';

/** Pick a target word for a round, avoiding repeats within a run. */
export function pickWord(length, used, rand) {
  const pool = WORDS_BY_LENGTH[length].filter((w) => !used.has(w));
  const list = pool.length > 0 ? pool : WORDS_BY_LENGTH[length];
  return list[Math.floor(rand() * list.length)];
}

/** A random filler letter for a distractor tile. */
export function randomFiller(rand) {
  return FILLER_LETTERS[Math.floor(rand() * FILLER_LETTERS.length)];
}
