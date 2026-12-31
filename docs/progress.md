# Progress, decisions and limitations

Status: all four milestones of `docs/development-prompt.md` are implemented on the branch
`claude/resonant-atlas`. Three worlds are playable end to end. What was and was not verified is in
[`qa-report.md`](qa-report.md); the open limitations are listed at the bottom of this file.

## Milestones

| Milestone | Content | State |
|---|---|---|
| A — core | Chart format v1 + validator, tempo/speed maps, route geometry with real corridor polygons, fixed-step swept-collision simulation, scoring, energy, save with migration, state machine, input de-duplication, perfect-replay tooling, first original track | done |
| B — first playable | Web Audio transport, renderer, camera, ribbon, bilingual UI, calibration, Dewglass Conservatory | done |
| C — content | Clockwork Estuary and Aurora Archive (tracks, charts, worlds, hazards) | done |
| D — hardening | Browser end-to-end suite, level design sheets, docs, CI and Pages workflows, fixes from QA | done |

## Key decisions

**One clock.** Song time is the position in the audio file, read from `AudioContext.currentTime`
against the start time of an `AudioBufferSourceNode`. Pause and resume recreate the source at the
stored offset. Nothing in the game integrates its own time: the simulation, the camera, every
scenery animation and the HUD are functions of song time.

**Deterministic simulation.** The simulation advances in fixed 1/120 s steps and derives the head
position from the absolute distance travelled, so the result is bit-identical at 30, 60 and 120 fps
and across stalls. Taps carry the timestamp of their input event, converted to the audio clock, and are
applied at that song time rather than at the frame that noticed them (an event that arrives after the
simulation has already passed its time is applied at once; nothing is rewound). Rendering interpolates.

**Timing errors are spatial.** A tap that is early or late turns the ribbon early or late, which
shifts it sideways inside the corridor; the corridor half-width is `speed × tolerance`. The offset
persists, so sloppy timing accumulates until the ribbon leaves the path. There are no hit windows
with invisible snapping and no invisible walls: support is an exact swept test of the head circle
against the corridor polygons, and obstacles are the circles and boxes you can see.

**Geometry comes from the music.** Each track is written as a text score in Python. Notes marked
as turn onsets become the chart's turns; the same script renders the audio and writes the chart,
so they cannot disagree. A cue instrument doubles every turn onset in the mix. An offline check
measures each cue's attack against its charted time (worst case 1.3 ms).

**Worlds are functions of song time.** Scenery never keeps per-frame state. Plants grow, lamps
light, gears turn, the tide falls and terraces assemble in vertex shaders from one `uSong` uniform
and per-instance start times, so pause, retry and practice checkpoints need no rewinding logic and
tens of thousands of instances cost nothing on the CPU.

**Fair hazards only.** World 2's gates open on a downbeat with a sound, a lamp and a door
animation, 1.55 s before an on-time ribbon arrives. Its bollards are static, on the lip of the
deck, with a visible footprint. Nothing is random.

**Energy.** Ten charges; a charge is taken only when a real run actually starts (after the audio
is ready), restored one per three minutes using wall-clock time, and never taken by practice,
pause/resume, loading errors or a double click. A free-play switch removes the cost.

**Assisted results are separate.** Practice runs and developer autoplay never write a clear, a
score or a record; practice keeps its own best-progress figure.

**Test switches are opt-in.** Autoplay, the click track, the forced render tier and the stall
bypass work only with the explicit `?dev` flag.

**Adaptive rendering.** Four steps (pixel ratio → bloom → shadows → pixel ratio) are shed when the
average frame time stays high, and one immediately on a stall. A frame gap over 250 ms during play
pauses the run rather than letting the player fail blind.

**No paid services.** Music synthesis, textures, models and tests all run locally; no AI or other
paid API was used in development or testing, and the game makes no network requests beyond its own
static files.

## Problems found and fixed during QA

- Ground and water were invisible in the first world (triangles wound face-down); fixed in the shared strip builder.
- The follow camera's spring diverged below about 10 fps and drifted off the path; replaced by a closed-form critically damped step, with a regression test at 4–120 fps.
- A software-GPU stall at the start of a run paused the game immediately; adaptive quality now starts before play and sheds one step on every stall.
- Music renders were not reproducible between runs (process-randomised string hash used as a seed); now a CRC seed, and two builds give identical files.
- A bollard placed on a corner made a perfect run fail; hazards are now only placed mid-straight and a fairness test covers every obstacle.
- Primary buttons were squashed in stacked sheets and wrapped in landscape cards; fixed in CSS.
- Autoplay could be enabled without the developer flag; now gated.

## Known limitations

- **No real-device testing.** Everything was run in desktop Chromium, headless, on a software
  rasteriser. Frame rate, thermal behaviour, touch latency, Bluetooth audio delay and Safari/iOS
  audio-session behaviour (silent switch, interruptions by calls) are untested. The code handles
  `visibilitychange`, `AudioContext` state changes and offers calibration, but treat phone
  behaviour as unverified until someone plays it on phones.
- **No one has listened to the music.** The tracks were composed and mixed by script and checked
  with meters (loudness, true peak, band energy, stereo correlation, onset alignment). Musical
  quality and mix balance have not been judged by ear, and synthesised timbres are simpler than
  recorded instruments.
- **Latency is not measured.** The game reads the browser's reported output latency and lets the
  player calibrate; no hardware loopback measurement was made, so no end-to-end latency figure is
  claimed.
- **Difficulty has not been play-tested by people.** Windows and densities follow the brief
  (±150 ms easing to ±92 ms) and are verified to be consistent, but whether the curve feels right
  needs human players.
- Three worlds only; no cloud saves, accounts or level editor (by design: no backend).
- The main JavaScript bundle is 663 kB (174 kB gzipped), almost all of it three.js.
