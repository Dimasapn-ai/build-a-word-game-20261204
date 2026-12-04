[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dimasapn-ai/build-a-word-game-20261204/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dimasapn-ai/build-a-word-game-20261204/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Letter Orbit — a word game with gravity

Letters drift around a planet. Catch them in order, spell the word — before they burn up.

**The twist:** in most word games the letters sit still and wait. Here every letter
rides its own orbit and burns up after a few seconds. You can't just find the letters —
you have to chase them, in order, against a draining clock. A burned letter respawns
somewhere new, sometimes the very one you need.

## How a run plays

1. **Read the target word** in the tray (e.g. `COMET`).
2. **Click a letter tile** — or press its key — to lock in the *next* letter of the word.
   The next slot glows amber so you always know what you're hunting.
3. **Wrong letter?** You lose one of 3 lives. **Right letters in a row** build a combo
   that pays +25 per step.
4. **Beat the 60-second clock** each round. Finish the word for a time bonus
   (200 + 10 per second left).
5. **5 rounds**, words grow from 4 to 7 letters and the orbits speed up. Clear all five
   to become Orbit Master.

## Controls

- Mouse: click a letter tile
- Keyboard: press the letter key to grab the first tile showing it
- `Enter` to start, `R` to play again

## Run it

Static files, no build step, no network. Serve `game/` with any static server
(`python3 -m http.server` inside `game/`) and open `game/index.html` in desktop Chrome.

## Files

- `game/index.html` — page, screens, how-to-play panel
- `game/css/style.css` — the deep-space look
- `game/src/words.js` — word lists + round plan
- `game/src/rng.js` — seeded randomness
- `game/src/orbits.js` — orbit geometry and motion
- `game/src/state.js` — rounds, scoring, lives, decay (pure logic)
- `game/src/render.js` — all DOM painting
- `game/src/sound.js` — generated WebAudio blips (no audio files)
- `game/src/main.js` — boot, input, frame loop, `?shot=` staging
- `main.ts` — hands the game in: copies `game/` + `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

## Screenshots

`?shot=start` shows the how-to-play screen, `?shot=play` a round in progress,
`?shot=end` the final score screen (`?seed=` fixes the layout).

## License

MIT — see [LICENSE](LICENSE).
