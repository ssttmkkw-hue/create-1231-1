# Assets and originality

Everything shipped in this game was written for this project and is generated from source in this
repository. There are no downloaded models, textures, fonts, samples, loops or sound libraries, and
no generative-AI services were called to produce any asset.

| Asset | How it is made | Source |
|---|---|---|
| Music for nine levels | Tune and accompaniment are written as text scores and exported to a small note list per level (`score.json`, about 10 kB). The game renders it in the browser with its own synthesiser: every note is a handful of decaying sine partials (music box, celesta, glockenspiel, kalimba, marimba, glass, zither, harp, felt piano, soft bass), plus a small algorithmic room. No samples, no noise sources, no audio files | `tools/music/<level>.py`, `tools/music/light.py`, `src/audio/synth.ts`, `public/levels/*/score.json` |
| Tap notes | The tune notes that sit on turns are rendered once per pitch and played by the player's taps | `src/audio/music.ts` |
| Full-arrangement exports (rounds 1–3, not shipped as audio) | Written by the same scripts; the studio mixes can still be rendered for reference with `build_all.py --mix` | `music/scores/*.score.json`, `tools/music/synth.py` |
| Charts (turns, pickups, obstacles, cues, tolerance, phrases) | Exported from the same score objects, so chart and audio cannot drift apart | `public/levels/*/chart.json` |
| 3D models | Built in code from primitives, lathes, extrusions and custom mesh builders; instanced | `src/worlds/*.ts`, `src/render/geo.ts`, `src/worlds/kit.ts` |
| Textures (mosaic, planks, plate, glass, brick, water normals, star charts, shelf lights) | Painted to canvas at load time | `src/render/textures.ts`, `src/worlds/*.ts` |
| Skies, aurora, water caustics, ribbon, glow | Shaders written for this project | `src/render/stage.ts`, `src/worlds/archive.ts`, `src/worlds/kit.ts`, `src/render/ribbon.ts` |
| Level-card illustrations | Inline SVG drawn in code | `src/ui/thumbs.ts` |
| Sound effects (fail, UI, calibration click) | Synthesised live with Web Audio. Crystals and the clear flourish reuse the level's own tune notes, so they are always in key | `src/audio/sfx.ts`, `src/audio/music.ts` |
| Fonts | System font stack only; no font files are shipped | `src/ui/style.css` |

Third-party code at runtime: [three.js](https://threejs.org) (MIT), bundled into the build. Build
and test tooling (Vite, TypeScript, Vitest, Playwright; numpy and scipy for the score export and the
meters, pyloudnorm for the loudness meter) is not shipped.

## Public-domain melodies (worlds 4–9)

Worlds 1–3 use original themes. Worlds 4–9 use melodies that are in the public domain because of
their age. Only the tune is used (for Für Elise, the notes of the first section of the piece):
written out as a text score in this repository, set for this project's instruments, and synthesised
by this project's code. No recording, printed edition, modern arrangement, lyrics or existing game
chart was used.

| World | Melody | Age | Reference |
|---|---|---|---|
| 纸月星河 Paper Moon Sky | 小星星, “Ah! vous dirai-je, maman” | tune printed in Paris in 1761, author unknown | [Wikipedia](https://en.wikipedia.org/wiki/Ah!_vous_dirai-je,_maman), [Mutopia](https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2236) |
| 茉莉水巷 Jasmine Waterway | 茉莉花 (Mo Li Hua) | Qing-dynasty folk song; a Western notation was printed by John Barrow in 1804 | [Wikipedia](https://en.wikipedia.org/wiki/Mo_Li_Hua), [IMSLP](https://imslp.org/wiki/Jasmine_Flower_(Folk_Songs,_Chinese)) |
| 雪谷铃程 Sleighbell Valley | 铃儿响叮当, “Jingle Bells” (J. L. Pierpont) | copyrighted 1857 as “One Horse Open Sleigh” | [Wikipedia](https://en.wikipedia.org/wiki/Jingle_Bells), [IMSLP](https://imslp.org/wiki/The_One_Horse_Open_Sleigh_(Pierpont,_James)) |
| 晨歌原野 Morning Fields | 欢乐颂, the “Ode to Joy” theme of Symphony No. 9 (L. van Beethoven) | first performed 1824 | [Wikipedia](https://en.wikipedia.org/wiki/Symphony_No._9_(Beethoven)) |
| 长亭晚照 Pavilion at Dusk | 送别, the tune of “Dreaming of Home and Mother” (John P. Ordway) | published 1851 | [Wikipedia](https://en.wikipedia.org/wiki/Songbie) |
| 琴键回廊 Gallery of Keys | 致爱丽丝, “Für Elise”, Bagatelle in A minor WoO 59 (L. van Beethoven) | written about 1810, published 1867 | [Wikipedia](https://en.wikipedia.org/wiki/F%C3%BCr_Elise) |

Notes for the careful. The chorus of “Jingle Bells” sung today differs from the one printed in
1857; the later form is anonymous, and its exact date was not checked against a printed source.
送别 is known in China with words by Li Shutong (1915); only Ordway's tune is used here, no words.
All six tunes were written down from common knowledge and were not checked note by note against a
printed edition in this environment (the reference pages above were not opened from here either;
they are given for the reader). Modern collected versions of 茉莉花 (with words) exist, and none
of their text or arrangement is used. This is a description of sources, not legal advice.

## Relationship to existing games

The one-touch "tap to turn ninety degrees on the beat" mechanic is a genre convention. This project
shares only that mechanic. Its name, worlds, music, charts, route shapes, ribbon avatar, models,
interface, text and visual identity are new; nothing was traced, sampled, transcribed or adapted
from any existing game or recording.

## Size

See “Build” in [`qa-report.md`](qa-report.md); every figure there is measured from `dist/`.
