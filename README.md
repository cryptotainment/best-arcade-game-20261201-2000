[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/cryptotainment/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/cryptotainment/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# Ember Keeper — a last-light arcade game

The last ember burns at the centre of a dark arena, and the ash is coming to snuff
it out. You are the Warden: an orb of light circling the ember. Aim with the mouse,
shoot sparks, catch kindling for combos, and keep the light alive through the waves.

## How to play

- **Mouse** aims the warden around the ember · **click or hold Space** to shoot sparks
- **← →** (or A / D) orbit the ember without the mouse
- Enemies that reach the ember cost one of its **3 hearts** — shown top left
- **Score** sits at the top centre, the **wave** number top right
- Destroyed enemies sometimes drop **kindling**: collect it for bonus points and to
  build a combo multiplier (up to x5)
- Waves grow faster and tougher; a Cinder Hulk arrives from wave 5
- **P** pauses, **M** mutes, **R** rekindles after game over

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files. `main.ts` hands the game
in (`MAKEFUN_OUTPUT_DIR=out node main.ts`).

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/*.js`)
- `game/src/` — one job per file: `config` (tuning), `random` (seeded RNG),
  `audio` (procedural WebAudio), `input` (keyboard + mouse), `entities`
  (enemies, sparks, kindling, particles), `world` (rules, waves, scoring),
  `render` (every pixel), `shots` (deterministic screenshot scenes),
  `main` (boot + frame loop)
- `screenshots/` — real renders of the game's own code
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
