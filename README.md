# Twin Lanterns — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![live rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/seven07270/twin-lanterns-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![live reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/seven07270/twin-lanterns-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entered in [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

An original spot-the-difference game. Three hand-drawn night scenes are each
painted twice by the game's own canvas code, with a handful of small changes
hidden in the second copy: a moon that changes phase, a lantern that turns
teal, a cat that loses its bell. Click either picture where they disagree and
find them all before the lanterns burn down.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Any static file server pointed at `game/` works the same way. The game is
plain HTML, CSS and ES modules with no build step and no network requests;
every picture is drawn in code and every sound is synthesised.

## How it plays

- **Three scenes** of rising difficulty: Lantern Row (8 differences),
  Harbor Lights (9), Snowbound Observatory (10).
- **Three difficulties**: Relaxed (extra time, five hints, no penalty),
  Classic (three hints, a wrong tap costs five seconds), Expert (short clock,
  one hint, tight taps, double score).
- **Mouse or keyboard**: click either painting, or aim with the arrow keys
  (Shift for fine aim) and guess with Enter. Hovering mirrors a ring on both
  paintings so the same spot can be compared at a glance.
- **Combo scoring**: finds chained within nine seconds earn growing bonuses;
  hints pulse a teal ring around something still hiding; the clock bar turns
  coral under fifteen seconds. Win for up to three stars; lose and the dashed
  rings reveal what hid.
- `H` hint, `P` pause, `R` restart, `M` mute. Best scores are kept locally.

## Layout

- `game/index.html`, `game/styles.css` — page and styling
- `game/src/config.js` — panel geometry, palette, difficulties, scoring
- `game/src/levels.js` — the three scenes in play order
- `game/src/scene-*.js` — one painter per scene, with its difference list
- `game/src/draw-helpers.js` — shared canvas vocabulary (lanterns, windows…)
- `game/src/game-state.js` — the rules: guessing, combos, hints, the clock
- `game/src/render.js` — panels, markers, hint ring, mirrored cursor
- `game/src/input.js` — pointer and keyboard input
- `game/src/audio.js` — synthesised chimes, no audio files
- `game/src/shots.js` — screenshot scenes staged through the real rules
- `game/src/main.js` — menu, HUD, overlays, frame loop
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `vendor/makefun-game.ts`
- `tests/` — rule tests, run with `node --test 'tests/*.test.mjs'`

Screenshots in `screenshots/` are real renders of the game in a browser,
staged with `?shot=play|start|harbor|end` (see `shots.json`).
