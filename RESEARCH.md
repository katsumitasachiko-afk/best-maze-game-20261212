# TIDEGLASS — The Drowned Archive

Research and design decision recorded before writing game code, 12 December 2026.
Sources: the supplied competition.json, requirements.json and leaderboard.json; the
coordinator's historical observations. No other entry's source was inspected.

## Contract and delivery

This bounty asks for a complete, original desktop browser maze game, using keyboard
and mouse, supplied as static files without a build or network dependency. A
screenshot must make its maze, marked escape, growing exploration map, time and
counted progress evident. Normal play must be an actual game rather than a gallery.

The hand-in program is root main.ts, run by Node 22.18 or later with standard
library modules alone. It resolves repository files from import.meta.url, copies
game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (or /output), and calls buildDossier
from vendor/makefun-game.ts to write dossier.json. The vendor file must remain
unchanged. The grader runs twice with no network, a read-only repository, an
unrelated working directory, 1 CPU, 1024 MB RAM, 64 processes and a 10 second limit.
Both executions must exit successfully and produce identical bytes. Output files
need mode 0644 and directories 0755; the program cannot replace the /output mount.

The coordinator will create the public repository after the opening, commit, push,
prepare the transcript bundle and submit. This build session creates files only.
MIT supplies the OSI license. .makefun/owner.json will contain the specified linked
wallet. Submission also needs the full commit hash, recorded agent sessions, fresh
wallet signature, and the repository's make.fun badges and About settings.

Entries opened at 2026-12-12 12:00 UTC and close at 2026-12-13 12:00 UTC. There is no
entry fee. The contest permits 10 entries per UTC day and 20 total, subject to the
platform quota rules. Blind rounds cut off at 18:00, 00:00, 06:00 and 12:00 UTC.
Each round guarantees an opportunity to enter under its published quota exception.
Force_Last makes the latest receipt the final entry unless an earlier finished
entry is explicitly selected. An upload alone does not update an older snapshot.

## Field and historical evidence

The supplied leaderboard contains zero readable entries and withholds scores and
placements. The competition snapshot recorded two submissions. Those rivals exist,
but their games, screenshots and sources are not available for comparison here;
there is no evidence identifying this competition's winner or a winning design.

The coordinator reports that our earlier space game, The Quiet Atlas, combined
procedural destinations, surveying, a journal and flight. It finished approximately
5,731st of 13,116 at a judge rate near 0.558. That is middle of the field despite
substantial systems. The useful lesson is presentation: many tiny instruments
disappear in the reduced contact sheet, and a title screen fails to demonstrate
the full requested experience. All required elements must share the cover.

The later point-and-click response used broad silhouettes, an inhabited scene with
the requested elements together, and four captures that told one complete arc.
The coordinator describes the house's second game as a flat canvas dodge-and-
collect example, useful for the delivery layout but a modest visual benchmark.
These are supplied observations, not a claim that those games were read here.

The inferred competitive pattern is a cover that remains intelligible as a small
image: generous maze corridors, strong contrast, an unmistakable escape beacon,
one readable map and big time/step numbers. Later frames should demonstrate deeper
mechanics and a satisfying ending. Source names should communicate responsibilities.

## Gate and provenance

- game/ must contain plain files/directories only, at most 993 entries and 48 MiB.
  Paths are limited to 1000 UTF-8 bytes; index.html is at most 1 MiB. The complete
  output has a separate 1000-entry/64 MiB cap.
- Every HTML asset reference and every reachable module reference must resolve
  inside game/ or use a data URI. Root-relative paths mean game/'s root. Bare
  module names need a usable import map. This design needs no import map, engine,
  remote asset, runtime fetch, worker or external font.
- Submit 3–4 real, unedited browser renders, regular PNG/JPEG files, at most 256
  KiB each. The long side is at most 1280 and the short side at least 480 pixels.
  We will capture four JPEGs at 1280×720. Alphabetic filename order sets the cover.
- dossier.json must equal buildDossier's output byte for byte and remain at most
  1.5 MiB. Its source-text budget is 163840 bytes. js_parses is diagnostic only,
  but real browser correctness still matters.
- Recorded transcripts must fall within the opening-to-receipt window (60 seconds
  of clock skew allowed), parse correctly and include the run/instruction record.
  At least 30% of counted lines must originate in assistant writes/edits, at most
  40% may be unwritten, and main.ts needs authored content. Five assistant turns
  with text/thinking are required. At least one code file must receive final
  content from two distinct assistant write/edit messages. We will make a genuine
  revision after initial screenshots and tests. Generated screenshot binaries are
  captures; repository text will be authored directly except the permitted vendor.
- The top three may be reviewed for playability and originality for 30 minutes;
  an unresolved hold clears automatically. Exact score ties use playoff results
  between tied entries, then earlier receipt. Statistical display ties do not
  change payment order.

## What the judge sees and values

The pairwise judge is z-ai/glm-5.3-flash, behind the house model name. Each pair is
shown in both orders with a decisive margin of 1–5. A Bradley–Terry fit turns those
results into win rates. The published development scheme has four house anchors
and nearby ladder rungs, 12 games/24 calls per entry. Blind rounds override live
scoring: accepted entries wait for the scheduled heats. The final takes the top
200 rated contenders plus entries without a recorded dev verdict, runs three
Swiss rounds and then the top-40 playoff. Playoff entries rank ahead of other final
entries, who rank ahead of the cut field.

Each entry gets a 1536-token judge view. Most of that budget is its contact sheet:
a cover fitted inside 768×480 and the remaining images in smaller cells below.
Only a short outline of file paths, sizes and first declarations accompanies it.
Screenshots therefore carry most of the evidence; implementation prose cannot
rescue a visually incomplete cover.

The criteria, in order, mean:

1. Show a complete playable maze, a discoverable/marked way out, an exploration
   map, and visible timing and counting. A non-game loses to a playable one.
2. Give the run meaningful decisions: increasing navigation challenges, tools that
   alter paths, and consequences for a poor detour.
3. Answer input immediately, communicate obstruction and danger, and deliver an
   ending with clear results and an invitation to continue.
4. Make corridors and walls easy to distinguish; make the map desirable and the
   exit consistently findable; use original art, theme, sounds and names.
5. Split source by responsibility and give the files and first functions useful,
   specific names, since those are what the outline exposes.

The earliest differing criterion usually decides unless a later difference is
much larger. This makes simultaneous visible completeness the first design goal.

## Design chosen before implementation

**TIDEGLASS — The Drowned Archive.** A small gold-cloaked cartographer carries a
glass lamp through the tidal vaults of a submerged library. Recover memory pearls,
find the brass key, open its seal and reach a coral-lit stair before the tide
arrives. Architectural teal stone, luminous water seams, warm paper typography
and a bright coral exit give the world a distinctive, readable identity.

The screen uses a generous top-down maze on the left and a permanent chart/tools
rail on the right. Time remaining and step count are large. Level, objective,
player, escape beacon and partly filled chart stay visible in every capture. The
finish panel sits over part of the board while leaving the maze and exit visible.

Planned four-frame evidence:

| Capture | State and evidence |
| --- | --- |
| 1-cover.jpg | A genuine partly explored mid-run vault, gold cartographer, visible pearl/key/seal, coral EXIT, partial chart, countdown, steps, level and current objective. |
| 2-deep.jpg | A larger later vault with a different palette, patrol sentries and hazards, the same permanent timing/counting/chart/exit elements. |
| 3-tool.jpg | A compass pulse drawing a valid route to the next key or exit, and a sluice shortcut activated through gameplay, with tool feedback and the full run HUD. |
| 4-finish.jpg | A solved vault, celebration, time/steps/pearl-derived stars and next-vault button, with maze, player, escape beacon and completed exploration record still present. |

Depth: seeded recursive carving with restrained braiding; BFS validation; a seal
on a meaningful route with its key reachable first; sluice switches opening extra
edges; limited compass charges; memory pearls in side branches; checkpoints;
countdown failure; later patrol sentries and time-costing traps. Six increasingly
large vaults have distinct materials, par times/steps, and stored best results.
Level selection and continue make the campaign easy to revisit.

Feel: held WASD/arrows and mouse BFS walking share smooth grid tweens; fresh input
interrupts a route. Wall bumps, footprints, pickup particles, local lamp lighting,
an animated escape stair, short synthesized sounds and a finish celebration make
movement legible. Pause, restart, mute and help are always available.

Look: all art is rendered in canvas, with stone wall caps and shadows, floor tile
marks, submerged decorations, a lamp halo and contrasting item silhouettes. Large
system-font labels and a clear chart avoid the earlier tiny-instrument problem.

Planned source responsibilities:

| File | Single job |
| --- | --- |
| game/index.html, game/style.css | Accessible page, fixed gameplay composition, responsive styling. |
| game/src/levels.js | Six vault configurations, palettes and balance. |
| game/src/maze-generation.js | Seeded topology, loops, key/seal placement and validity checks. |
| game/src/pathfinding.js | Traversable neighbors, BFS paths and reachable sets. |
| game/src/game-state.js | Run transitions, exploration, movement, tools, danger and scoring. |
| game/src/save-progress.js | Local bests and campaign continuation. |
| game/src/render-maze.js | Canvas architecture, characters, lighting and world effects. |
| game/src/render-hud.js | Chart, counters, tools and overlays. |
| game/src/input-controls.js | Keyboard, click walking and interface actions. |
| game/src/audio-synth.js | Original short WebAudio sounds. |
| game/src/shot-states.js | Repeatable real-path preparation and frozen capture states. |
| game/src/main.js | Connect the modules and advance/render the game. |

main.ts handles deterministic delivery; serve.ts handles local static serving;
shots.json records the capture queries. Scratch automation and QC records live
outside the repository in the designated sibling work directory.
