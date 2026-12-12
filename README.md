# TIDEGLASS — The Drowned Archive

[![make.fun · Make the best maze game](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/katsumitasachiko-afk/best-maze-game-20261212/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/katsumitasachiko-afk/best-maze-game-20261212/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

The sea took the library. It left the lights on.

Carry a glass lamp into six drowned vaults, recover their scattered memories, and
draw a way back before the tide reaches you. A brass key opens the old seal. A
sluice wheel cuts a new passage through stone. Your compass can show the next
thread of the journey, but every charge is precious. And deeper in the archive,
the keepers have never stopped walking.

![A lamp-bearing cartographer charts the Verdigris Vault](screenshots/1-cover.jpg)

## Play

With Node.js 22.18 or later, run:

```sh
node serve.ts
```

Open **http://localhost:8080** in desktop Chrome. The first vault starts immediately.
The game uses only its local static files; it needs no install or internet access.
Any static server rooted at `game/` also works. Sound starts after your first input.

## Controls

| Input | Action |
| --- | --- |
| WASD or arrow keys | Move; hold to keep walking |
| Click a corridor | Walk a shortest currently accessible route |
| New direction or click | Interrupt the current route |
| Space / compass button | Spend a charge to reveal a route for five seconds |
| E / sluice button | Turn a nearby wheel and open or close its shortcut |
| P or Escape | Pause / resume |
| R | Restart the current vault |
| M | Mute / unmute |
| H | Open the field guide |
| L / Vaults button | Choose a vault or continue the last expedition |

Find the gold key, cross its seal, and reach the coral **EXIT**. Keys also establish
a checkpoint. Memory pearls invite detours; each vault awards one star for meeting
its time par, one for its step par, and one for recovering every pearl. The chart
brightens with exploration. A sinking tile takes six seconds. A keeper takes twelve
and returns you to the last lamp. Running out of time ends the expedition.

## Six pages beneath the sea

| Vault | Size | Character |
| --- | --- | --- |
| The Salt Vestibule | 10 × 6 | Teal stone, first key, a quiet introduction |
| The Kelp Scriptorium | 11 × 7 | Green passages and tempting side chambers |
| The Verdigris Vault | 13 × 7 | Patrolling archive keepers arrive |
| The Violet Observatory | 14 × 8 | Two keepers beneath violet masonry |
| The Amber Reliquary | 15 × 8 | Longer routes, more danger, fewer compass charges |
| The Heart of the Tide | 16 × 9 | Three keepers guarding the archive's last page |

## Built to explore

- Seeded procedural mazes with loops and a guaranteed key-before-seal solution,
  checked by breadth-first searches at generation time. The escape stair is a
  terminal chamber, so it never blocks a treasure detour.
- Switch-operated shortcuts that change the navigable graph, limited compass
  threads, detour treasures, checkpoints, traps and patrol routes.
- Smooth movement, persistent footsteps, wall feedback, lamp lighting, particles,
  animated escape stairs, and original synthesized WebAudio sounds.
- A permanent living chart, countdown, step count, objectives and par targets.
- Local best results and campaign continuation, stored in the browser. All six
  vaults can be selected directly.
- Original canvas art and system typography, with no third-party game engine,
  asset, font, audio file or remote request.

## Reproducible captures and delivery

`shots.json` records four capture URLs. Open `?shot=cover&seed=27183`, `?shot=deep&seed=27183`,
`?shot=tool&seed=27183` or `?shot=finish&seed=27183` to prepare a deterministic frozen
state. Those states walk real connected routes through the same exploration,
pickup, sluice and finish functions as normal play. They do not replace the game
with separate screenshot art. `window.__maze` exposes inspection and movement
helpers for browser automation.

```sh
MAKEFUN_OUTPUT_DIR=/absolute/path/to/an/empty-output node main.ts
```

The stdlib-only hand-in copies `game/` and the four browser captures, then writes
the exact dossier supplied by the unchanged make.fun vendor library. Paths resolve
from the entrypoint, so this also works from another working directory. Output
must be empty and outside the source game and screenshot trees.

The game modules are named for their jobs: maze generation, BFS routing, run state,
world drawing, interface drawing, controls, audio, progress storage and capture
preparation. `RESEARCH.md` records the competition contract and the design decisions
made before implementation. The source is licensed under MIT.
