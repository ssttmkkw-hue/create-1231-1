# Assets and originality

Everything shipped in this game was written for this project and is generated from source in this
repository. There are no downloaded models, textures, fonts, samples, loops or sound libraries, and
no generative-AI services were called to produce any asset.

| Asset | How it is made | Source |
|---|---|---|
| Three music tracks (stereo, 44.1 kHz, AAC + MP3 fallback) | Composed as text scores, rendered offline by a small synthesiser written for this project (band-limited wavetable oscillators, modal and plucked-string voices, filtered-noise percussion, algorithmic reverb and delay), then mixed (bus EQ, stereo width, fader rides), limited and loudness-normalised | `tools/music/synth.py`, `score.py`, `conservatory.py`, `estuary.py`, `archive.py` |
| Score exports | Written by the same scripts (notes, chords, sections, turn onsets) | `music/scores/*.score.json` |
| Charts (turns, pickups, obstacles, cues, tolerance, phrases) | Exported from the same score objects, so chart and audio cannot drift apart | `public/levels/*/chart.json` |
| 3D models | Built in code from primitives, lathes, extrusions and custom mesh builders; instanced | `src/worlds/*.ts`, `src/render/geo.ts`, `src/worlds/kit.ts` |
| Textures (mosaic, planks, plate, glass, brick, water normals, star charts, shelf lights) | Painted to canvas at load time | `src/render/textures.ts`, `src/worlds/*.ts` |
| Skies, aurora, water caustics, ribbon, glow | Shaders written for this project | `src/render/stage.ts`, `src/worlds/archive.ts`, `src/worlds/kit.ts`, `src/render/ribbon.ts` |
| Level-card illustrations | Inline SVG drawn in code | `src/ui/thumbs.ts` |
| Sound effects (turn tick, crystal, fail, clear, UI) | Synthesised live with Web Audio, tuned to each track's key | `src/audio/sfx.ts` |
| Fonts | System font stack only; no font files are shipped | `src/ui/style.css` |

Third-party code at runtime: [three.js](https://threejs.org) (MIT), bundled into the build. Build
and test tooling (Vite, TypeScript, Vitest, Playwright; numpy, scipy, pyloudnorm and ffmpeg for the
music build) is not shipped.

## Relationship to existing games

The one-touch "tap to turn ninety degrees on the beat" mechanic is a genre convention. This project
shares only that mechanic. Its name, worlds, music, charts, route shapes, ribbon avatar, models,
interface, text and visual identity are new; nothing was traced, sampled, transcribed or adapted
from any existing game or recording.

## Size

Production build: 9.8 MB in total — 9.1 MB of audio (three tracks × two formats; a browser
downloads one format, 1.5–1.8 MB per level, only when that level is opened), 0.7 MB of JavaScript
and CSS (177 kB gzipped for the main bundle; each world is a separate 13–17 kB chunk).
