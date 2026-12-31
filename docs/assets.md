# Assets and originality

Everything shipped in this game was written for this project and is generated from source in this
repository. There are no downloaded models, textures, fonts, samples, loops or sound libraries, and
no generative-AI services were called to produce any asset.

| Asset | How it is made | Source |
|---|---|---|
| Six music tracks (stereo, 44.1 kHz, AAC + MP3 fallback) | Composed as text scores, rendered offline by a small synthesiser written for this project (band-limited wavetable oscillators, modal and plucked-string voices, filtered-noise percussion, algorithmic reverb and delay), then mixed (bus EQ, stereo width, fader rides), limited and loudness-normalised | `tools/music/synth.py`, `score.py`, `conservatory.py`, `estuary.py`, `archive.py`, `starlight.py`, `jasmine.py`, `sleighbell.py` |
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

## Traditional melodies (worlds 4–6)

Worlds 1–3 use original themes. Worlds 4–6 use melodies that are in the public domain because of
their age. Only the bare tune is used: written out as a text score in this repository, harmonised
and arranged for this project, and synthesised by the same scripts. No recording, printed edition,
modern arrangement, lyrics or existing game chart was used.

| World | Melody | Age | Reference |
|---|---|---|---|
| 纸月星河 Paper Moon Sky | 小星星, “Ah! vous dirai-je, maman” | tune printed in Paris in 1761, author unknown | [Wikipedia](https://en.wikipedia.org/wiki/Ah!_vous_dirai-je,_maman), [Mutopia](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2236) |
| 茉莉水巷 Jasmine Waterway | 茉莉花 (Mo Li Hua) | Qing-dynasty folk song; a Western notation was printed by John Barrow in 1804 | [Wikipedia](https://en.wikipedia.org/wiki/Mo_Li_Hua), [IMSLP](https://imslp.org/wiki/Jasmine_Flower_(Folk_Songs,_Chinese)) |
| 雪谷铃程 Sleighbell Valley | 铃儿响叮当, “Jingle Bells” (J. L. Pierpont) | copyrighted 1857 as “One Horse Open Sleigh” | [Wikipedia](https://en.wikipedia.org/wiki/Jingle_Bells), [IMSLP](https://imslp.org/wiki/The_One_Horse_Open_Sleigh_(Pierpont,_James)) |

Two notes for the careful. The chorus of “Jingle Bells” sung today differs from the one printed in
1857; the later form is anonymous, and its exact date was not checked against a printed source.
The tunes were written down from common knowledge, not copied from an edition; modern collected
versions of 茉莉花 (with words) exist, and none of their text or arrangement is used.
This is a description of sources, not legal advice.

## Relationship to existing games

The one-touch "tap to turn ninety degrees on the beat" mechanic is a genre convention. This project
shares only that mechanic. Its name, worlds, music, charts, route shapes, ribbon avatar, models,
interface, text and visual identity are new; nothing was traced, sampled, transcribed or adapted
from any existing game or recording.

## Size

See “Build” in [`qa-report.md`](qa-report.md); every figure there is measured from `dist/`.
