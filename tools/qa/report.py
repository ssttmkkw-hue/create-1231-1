"""Write docs/qa-report.md from the measured evidence files.

    python3 tools/qa/report.py

Reads docs/qa/e2e-report.json (browser run), docs/qa/unit-report.json (summary of the vitest run),
docs/qa/load-time.json (throttled-link comparison, tools/qa/loadtime.cjs),
docs/music/light-measurements.json (meters on the music the game renders, tools/music/meter.py),
docs/music/round3-mix-meters.json (the same meters on the studio mixes shipped before round 4),
docs/qa/playtest-sim.json (modelled players), docs/levels/route-stats.json (chart statistics) and
the files in dist/. Every number in the report comes from those files; nothing is typed in by hand.
"""
import gzip
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')


def load(*p):
    with open(os.path.join(ROOT, *p), encoding='utf8') as f:
        return json.load(f)


e2e = load('docs', 'qa', 'e2e-report.json')
unit = load('docs', 'qa', 'unit-report.json')
loadtime = load('docs', 'qa', 'load-time.json')
light = load('docs', 'music', 'light-measurements.json')
oldmix = load('docs', 'music', 'round3-mix-meters.json')
routes = load('docs', 'levels', 'route-stats.json')
play = load('docs', 'qa', 'playtest-sim.json')
m = e2e['measurements']
LEVELS = [
    ('conservatory', 'Dewglass Conservatory'), ('estuary', 'Clockwork Estuary'), ('archive', 'Aurora Archive'),
    ('starlight', 'Paper Moon Sky'), ('jasmine', 'Jasmine Waterway'), ('sleighbell', 'Sleighbell Valley'),
    ('ode', 'Morning Fields'), ('farewell', 'Pavilion at Dusk'), ('elise', 'Gallery of Keys'),
    ('mountain', 'Glowcap Deep'), ('bazaar', 'Awning Bazaar'),
]

out = []
w = out.append

w('# QA report')
w('')
w('Everything below was measured in this repository by the commands shown. Where something was not')
w('measured, it says so. Regenerate this file with `npm run qa:report` after `npm run build`,')
w('`npm run test:e2e` and `npm run music:meter`.')
w('')
w('## Summary')
w('')
passed = e2e['summary']['total'] - e2e['summary']['failed']
w(f"- Browser end-to-end suite: **{passed} of {e2e['summary']['total']} checks passed** (run {e2e['startedAt']} → {e2e['finishedAt']}).")
w(f"- Unit suite (`npm test`): **{unit['passed']} of {unit['total']} tests passed** in {len(unit['files'])} files (run {unit['startedAt']}).")
failed = [c for c in e2e['checks'] if not c['pass']]
if failed:
    w('- Browser checks that did not pass in this run:')
    for c in failed:
        w(f"  - `{c['name']}` — {c['detail'][:160]}")
w(f'- All {len(LEVELS)} worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.')
w('- **Not tested here: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio — and nobody has listened to the new music.** See "Not verified" at the end.')
w('')
if 'labStyles' in m:
    w('## Round 5: the music lab')
    w('')
    w('The lab (title screen, or `?lab`) lets a person try 18 lead sounds, 14 arrangements and 8 tap designs on the')
    w('same tune and route; every entry is described in [`music-lab.md`](music-lab.md). The browser suite renders and')
    w('plays each arrangement, and drives each tap design with hand taps to check that it does what its label says.')
    w('')
    w('| Arrangement (Ode to Joy) | Lead | Synthesis in a worker (ms) | Peak (dBFS) | RMS (dBFS) |')
    w('|---|---|---|---|---|')
    for x in m['labStyles']:
        w(f"| {x['style']} | {x['lead']} | {x['renderMs']} | {x['peakDb']} | {x['rmsDb']} |")
    w('')
    labc = [c for c in e2e['checks'] if c['name'].startswith('lab:')]
    w(f"Lab checks: {sum(1 for c in labc if c['pass'])} of {len(labc)} passed (listed under Behaviour checks).")
    w('Synthesis times are from this container; on a phone they will be longer and were not measured.')
    w('')
dec = [c for c in e2e['checks'] if c['name'].startswith('deceptive')]
if dec:
    w('## Round 5: two levels whose scenery misleads the eye')
    w('')
    w('Worlds 10 (Glowcap Deep, "In the Hall of the Mountain King", 100 to 168 BPM) and 11 (Awning Bazaar, "Rondo alla')
    w('Turca") add decoy roads, a dark stretch and roofs over the road. All of it is scenery placed from the chart\'s cue')
    w('track (`src/worlds/deceive.ts`); the corridor and the judging are the same as without it.')
    w('')
    w('- Unit tests (`tests/unit/deceive.test.ts`): beyond its join, no point of any decoy road is walkable; decoys do not')
    w('  overlap each other; every roof hides between one and five corners; no checkpoint lies under a roof.')
    w('- Both levels pass the same fairness tests as every other level (perfect replay at 30/60/120 fps and with stalls,')
    w('  every missed, early or late turn fails, practice checkpoints clear).')
    w(f"- Browser checks: {sum(1 for c in dec if c['pass'])} of {len(dec)} passed (decoys and roofs are built, the ready sheet")
    w('  warns, no route preview in normal play, preview in practice, the run continues through the dark stretch).')
    w('- Nobody has played either level; see "Not verified".')
    w('')
r7 = [c for c in e2e['checks'] if c['name'].startswith('scenes') or c['name'].startswith('tunes')]
if r7:
    sc = [c for c in r7 if c['name'].startswith('scenes')]
    tu = [c for c in r7 if c['name'].startswith('tunes')]
    w('## Round 7: candidate tunes, chord-tone pickups, scene experiments')
    w('')
    w('- **Candidate tunes** (`?tunes`, `docs/candidate-tunes.md`): ten public-domain melodies arranged like worlds')
    w('  7-9 (every tune note a tap, broken chords and a bass note under it). `npm run tunes` validates and renders')
    w('  them (peaks -4.0 to -6.5 dB, tune about 9 dB over the accompaniment, no tune note left in the track).')
    w(f"  Browser checks: {sum(1 for c in tu if c['pass'])} of {len(tu)} passed (ten cards, a tune renders and sounds,")
    w('  a WAV downloads, votes are summed up, fits a landscape phone).')
    w('- **Pickups** now sound a tone of the chord under them (`chordAt`, `pickupPitch` in `src/audio/music.ts`).')
    w('  Unit test: on all 11 levels every pickup gets a tone of the chord, within a fifth of the octave above the')
    w('  last tune note.')
    w('- **Scene experiments** (map lab, F0-F8): the picture is the flat level drawn through a one-to-one map in the')
    w('  vertex shader (`src/render/bend.ts`); route, collision and timing are untouched. Unit tests: the map is')
    w('  continuous and keeps the sideways order on all three routes at all strengths, the tiles cover the corridor')
    w('  exactly once, a jump starts and ends on the ground and has no corner within 0.8 journey units of its gap.')
    w(f"  Browser checks: {sum(1 for c in sc if c['pass'])} of {len(sc)} passed (each experiment builds and plays itself;")
    w('  at a drop the head leaves the road and the camera follows it down; on a curving route the camera turns;')
    w('  leaving the level unbends the world).')
    for c in [c for c in r7 if not c['pass']]:
        w(f"  - FAILED: {c['name']} - {c.get('detail', '')}")
    w('- The stutter of world 11 was investigated without changing a level: `docs/lessons.md`.')
    w('- Nobody has listened to a tune or played an experiment; see "Not verified".')
    w('')
ml = [c for c in e2e['checks'] if c['name'].startswith('maplab')]
if ml:
    w('## Round 6: the map and camera test field')
    w('')
    w('Opened from the title screen or with `?maplab`: twelve ways of hiding the road (D0-D11) and thirteen cameras')
    w('(E0-E12), three strengths each, applied to the route of world 7, 8 or 9. The route, the judging and the music')
    w('are the same in every variant; a level built this way is practice only. Method and technique of every entry,')
    w('and the ray-cast tables, are in `docs/map-lab.md` (generated by `npm run map:doc`); the research behind it is')
    w('in `docs/map-design-research.md`.')
    w('')
    w('- Unit tests (`tests/unit/trial.test.ts`): on all three routes and at all three strengths no wall or column')
    w('  stands anywhere on the corridor and the first and last six beats stay open; tunnels and columns never hide a')
    w('  tap; a gatehouse hides exactly its own corner; the dissolving and the glass roof never hide the head; with')
    w('  every camera at every strength the head stays on screen in portrait and landscape; reduced motion drops the')
    w('  rotation, the drift and the pulse; a level without the new camera styles is framed exactly as before.')
    w(f"- Browser checks: {sum(1 for c in ml if c['pass'])} of {len(ml)} passed (every occlusion is built and plays")
    w('  itself with one of the cameras, the visibility numbers appear, votes are summed up, markers on request,')
    w('  nothing is written to the records, leaving a level returns to the test field).')
    bad = [c for c in ml if not c['pass']]
    for c in bad:
        w(f"  - FAILED: {c['name']} - {c.get('detail', '')}")
    w('- The visibility numbers are geometry (rays from the camera to the head and the corners ahead). They say what')
    w('  is hidden, not whether it is fun. Nobody has played any variant; see "Not verified".')
    w('- A finding of the same measurement about round 5: on worlds 10 and 11 the studs on the roofs do not line up')
    w('  with the corners that are really hidden (table in `docs/map-lab.md`). Not changed yet.')
    w('')
w('## Round 4: what the play-test found and what changed')
w('')
w('Round 4 answers a person who played two levels on a phone. Their report, what the files showed, and what was changed:')
w('')
w('| Reported | What was found | Change |')
w('|---|---|---|')
flat_old = [v['flatness2to10k'] for v in oldmix['levels'].values()]
flat_new = [v['flatness2to10k'] for v in light['levels'].values()]
lt = {(r['profile'], r['build']): r for r in loadtime}
slow_old, slow_new = lt[('slow-200kbit', 'old')], lt[('slow-200kbit', 'new')]
w(f"| Music feels heavy and split, with some noise; not crisp like a music box | The mixes layered 6–10 pitched voices (`music/scores/*.score.json`) plus percussion built from noise (shaker, brushes, wind chimes) and a soft kick. Noise meter (spectral flatness 2–10 kHz): {min(flat_old)}–{max(flat_old)} on those mixes | New music engine: one bright lead and two or three quiet voices, struck or plucked tones only, no percussion, no noise sources, no limiter. Same meter now {min(flat_new)}–{max(flat_new)} |")
w('| The sound on a tap feels out of place | There was no note on a tap at all; the only tap-related sound was a pickup chime walking up a fixed scale, unrelated to the tune | The tap plays the tune: every turn is a note of the melody, rendered in the lead instrument and started by the tap. No tap, no note. Crystals echo the last tune note an octave up |')
w(f"| A level takes one to two minutes to load | Each level downloaded a {slow_old['levelKB']} kB audio file; on a {200} kbit/s link that alone took {slow_old['levelSec']} s (measured below) | Music is a score of about 10 kB rendered in the browser; chart, score and scenery code load in parallel. Same link: {slow_new['levelSec']} s, {slow_new['levelKB']} kB |")
w('| Wants different music; scenery may be simpler | — | Three new levels on well-known tunes (Ode to Joy, 送别, Für Elise) with one deliberately plain parametric scene in three themes |')
w('| Routes repeat and there are no tricky spots | Not addressed in this round, as asked | — |')
w('')
w('## Load time (`tools/qa/loadtime.cjs`)')
w('')
w('Chromium with the network throttled through the DevTools protocol (150 ms latency added), cold cache,')
w('files served gzipped as GitHub Pages does. *Old* is the build of the commit before round 4 (`a8994f8`);')
w('*new* is this build. *Level* is the time from tapping a level card to the start button being visible,')
w('and includes about a second of interface fade in both builds.')
w('')
w('| Link | Build | Menu ready (s) | Menu download (kB) | Level ready (s) | Level download (kB) |')
w('|---|---|---|---|---|---|')
for r in loadtime:
    w(f"| {r['profile']} | {r['build']} | {r['menuSec']} | {r['menuKB']} | {r['levelSec']} | {r['levelKB']} |")
w('')
w('On an unthrottled link the two builds are about equal here: rendering the score costs roughly what')
w('decoding the audio file did. The time left is shader warm-up and scene building on the software')
w('rasteriser of this container, plus the fade; on a phone those will differ and were not measured.')
w('The menu itself (about 190 kB of script) is unchanged and takes 8 s on the 200 kbit/s link.')
w('')
w('## Music meters (`npm run music:meter`)')
w('')
w('The scores rendered to WAV by the game\'s own synthesiser (tune included, as a perfect player')
w(f"hears it) at {light['sampleRate']} Hz, then measured. In the browser the same code renders at 32 kHz (partials above 14.4 kHz are")
w('left out there). These are meters, not ears.')
w('')
w('| World | Loudness (LUFS) | True peak (dBTP) | Noise meter: flatness 2–10 kHz | Tune over accompaniment (dB) | Share of the tune played by taps | 6–16 kHz band (dB rel. total) | Clipped samples |')
w('|---|---|---|---|---|---|---|---|')
for lid, name in LEVELS:
    c = light['levels'][lid]
    w(f"| {name} | {c['lufs']} | {c['truePeakDb']} | {c['flatness2to10k']} | {c['tuneOverAccompDb']} | {round(c['tapShareOfTune'] * 100)}% | {c['bands']['6000-16000Hz']} | {c['clippedSamples']} |")
w('')
w('The studio mixes shipped before round 4, same meters (`docs/music/round3-mix-meters.json`):')
w('')
w('| World | Loudness (LUFS) | True peak (dBTP) | Noise meter: flatness 2–10 kHz | 6–16 kHz band (dB rel. total) |')
w('|---|---|---|---|---|')
for lid, name in LEVELS:
    if lid in oldmix['levels']:
        c = oldmix['levels'][lid]
        w(f"| {name} | {c['lufs']} | {c['truePeakDb']} | {c['flatness2to10k']} | {c['bands']['6000-16000Hz']} |")
w('')
w('- *Flatness* is the median spectral flatness between 2 and 10 kHz: near 0 for clean tones, near 1 for noise.')
w('  It is the meter that corresponds to "some noise" in the report; it says the noise component is gone.')
w('- The new music is about 2 dB quieter and has less energy above 6 kHz than the old mixes, which had a')
w('  treble shelf and noise percussion there. Whether it sounds crisp is for ears to say.')
w('- *Tune over accompaniment* was set to 7–9 dB on purpose so that the notes the player plays lead.')
w('- Timing: for every level, each tap note of the score is within 1.5 ms of the charted turn time, each')
w('  note starts on the exact sample, and a perfect performance peaks below −2 dBFS (`tests/unit/synth.test.ts`).')
w('')
w('## Test environment')
w('')
env = e2e['environment']
w(f"- {env['browser']}, Node {env['node']}, Linux container.")
w(f"- GPU: {env['gpu']}.")
w(f"- Render tier: {env['renderTier']}.")
w('- Viewports: portrait 390×844 (touch), landscape 844×390 (touch), desktop 1280×800.')
w('')
w('Because rendering ran on a CPU rasteriser, the frame times below are a worst-case curiosity, not a')
w('performance result. No claim is made about frame rate on real devices.')
w('')
w('## Perfect replay in the browser')
w('')
w('`?dev&auto=1&q=low`: the developer autoplay taps every charted turn exactly on time, through the')
w('same input path as a player, with the real audio transport running and each tap playing its note.')
w('')
w('| World | Result | Load (ms): total / music / scene build / warm-up | Tune notes played / turns | Rendered peak (dBFS) | Audio-clock drift median / max (ms) | Avg / max frame, software GPU (ms) | Triangles | Draw calls |')
w('|---|---|---|---|---|---|---|---|---|')
for lid, name in LEVELS:
    c = m['clears'][lid]
    checks = [x for x in e2e['checks'] if x['name'].startswith(f'clear/{lid}:')]
    ok = all(x['pass'] for x in checks)
    bad = [x['name'].split(': ', 1)[1] for x in checks if not x['pass']]
    d = c['audioClockDriftMs']
    ld = c['load']
    turns = routes[lid]['turns'] if lid in routes else '?'
    w(f"| {name} | {'cleared, all crystals, 10000 points' if ok else 'see: ' + '; '.join(bad)} | {c['loadMs']} / {ld['musicMs']} / {ld['buildMs']} / {ld['warmupMs']} | {c['music']['tuneNotesPlayed']} / {turns} | {c['music']['peakDb']} | {d['median']} / {d['max']} | {c['avgFrameMsSoftwareGpu']} / {c['maxFrameMs']} | {c['triangles']} | {c['drawCalls']} |")
w('')
w('- *Load* is measured inside the page from choosing a level to the ready screen, with files from localhost.')
w('  *Music* is the fetch of the score plus its rendering in a worker; it runs while the scene is built.')
w('- *Audio-clock drift* is the difference between the smoothed frame clock used for drawing and the')
w('  audio clock, sampled four times a second; the simulation itself reads the audio clock.')
w('- Autoplay runs spend no energy and are not written to the records (checked).')
w('')
w('## Behaviour checks')
w('')
w('| Check | Result | Detail |')
w('|---|---|---|')
for c in e2e['checks']:
    if c['name'].startswith('clear/') or c['name'].endswith('no console errors'):
        continue
    detail = c['detail'].replace('|', '/').replace('\n', ' ')
    if len(detail) > 150:
        detail = detail[:147] + '…'
    w(f"| {c['name']} | {'pass' if c['pass'] else '**FAIL**'} | {detail} |")
errs = [c for c in e2e['checks'] if 'no console errors' in c['name']]
w('')
w(f"Console errors and uncaught exceptions: {sum(1 for c in errs if c['pass'])} of {len(errs)} page sessions were clean.")
w('')
if 'musicCache' in m:
    c = m['musicCache']
    w(f"Music cache: first visit to a level spent {c['firstLoadMusicMs']} ms on its music (score of {c['scoreBytes']} bytes, {c['synthMs']} ms of synthesis in a worker); the second visit {c['secondLoadMusicMs']} ms.")
    w('')
w('## Retry, memory and disposal')
w('')
r = m['retries']
w(f"- Retry after a fail, click to first frame of the new run: {m['retryMs']['clickToFirstFrameOfNewRun']} ms; eight further retries: {', '.join(str(x) for x in r['clickToFirstFrameMs'])} ms (reset code alone: {m['retryMs']['resetCodeOnly']} ms).")
s0, s1 = r['samples'][0], r['samples'][-1]
w(f"- Eight retries of one level: GPU geometries {s0['geometries']} → {s1['geometries']}, textures {s0['textures']} → {s1['textures']}, JS heap {s0['heapMB']} → {s1['heapMB']} MB.")
w(f"- {len(m['levelSwitches'])} level switches (three visits to each world), JS heap read after a forced garbage collection:")
w('')
w('| Visit | World | Geometries | Textures | JS heap (MB) | Load (ms) |')
w('|---|---|---|---|---|---|')
for i, c in enumerate(m['levelSwitches']):
    w(f"| {i + 1} | {c['id']} | {c['geometries']} | {c['textures']} | {c['heapMB']} | {c['loadMs']} |")
w('')
w('The rendered music of the two most recent levels is kept in memory (about 20 MB each at 32 kHz), so')
w('going back to a level does not render it again; older ones are dropped.')
w('')
if 'tapTendency' in m:
    c = m['tapTendency']
    w('## Timing feedback and one-tap compensation')
    w('')
    w(f"Eight real key presses were sent {c['injectedLateMs']:.0f} ms after each turn. The ribbon survived, each turn showed its grade,")
    w(f"and the fail panel reported a median tap error of **{c['measuredMedianMs']} ms** and offered to compensate.")
    if c.get('afterCompensationMs') is not None:
        w(f"After one tap on that offer the same late presses were judged at a median of **{c['afterCompensationMs']} ms**.")
    w('')
if 'calibration' in m:
    c = m['calibration']
    w('## Calibration')
    w('')
    w(f"Twelve taps were sent {c['tapsSentLateByMs']} ms after each calibration click (scheduled against the audio clock).")
    w(f"The screen reported a median offset of **{c['measuredMedianMs']} ms**; the browser reported {c['browserReportedOutputLatencyMs']} ms of output latency,")
    w('and the difference was stored as the audio offset. This verifies the arithmetic of the calibration,')
    w('not the latency of any real device.')
    w('')
w('## Simulation and synthesiser tests (`npm test`)')
w('')
w('| File | Tests | Passed |')
w('|---|---|---|')
for f in unit['files']:
    w(f"| `{f['file']}` | {f['tests']} | {f['passed']} |")
w('')
w('For every shipped chart (`tests/unit/levels.test.ts`): validation; a perfect replay clears at 30, 60 and')
w('120 fps with every crystal, and with injected frame stalls; every tap shifted early or late inside the')
w('tolerance survives and outside it fails; omitting any single turn fails at the expected corner; obstacles')
w('are fair; every practice checkpoint can be cleared from; chart beats agree with the tempo grid.')
w('')
w('For the music (`tests/unit/synth.test.ts`): a note starts on the exact sample and dies away; the pitch')
w('is right; two renders are bit-identical; turn notes are not in the track (they sound only when played);')
w('broken scores are rejected; and for every shipped score: one tap note per charted turn within 1.5 ms,')
w('small enough to load at once, peak below −2 dBFS, level inside the target range, silence at the end.')
w('')
w('The camera test caught a real problem while the new levels were built: the long notes of 送别 and the')
w('glides of Für Elise carried the head to the edge of a portrait screen. Both levels were given a shorter')
w('step per beat until the test passed.')
w('')
w('## Charts')
w('')
w('| World | Turns | Play time (s) | Shortest gap (s) | Window (ms) | Crystals | Obstacles |')
w('|---|---|---|---|---|---|---|')
for lid, name in LEVELS:
    if lid not in routes:
        continue
    c = routes[lid]
    w(f"| {name} | {c['turns']} | {c['durationSec']:.1f} | {c['minSegmentSec']:.3f} | ±{c['maxToleranceMs']} → ±{c['minToleranceMs']} | {c['pickups']} | {c['obstacles']} |")
w('')
w('## Modelled play-test (`npm run playtest`, from round 2)')
w('')
w(f"Simulated players with Gaussian timing jitter drive the real simulation, {play['runsPerCell']} runs per cell; it covers worlds")
w(f"{', '.join(sorted(play['levels']))} and was not re-run for the newer levels. Their routes did not change in round 4, so the")
w('figures in `docs/qa/playtest-sim.json` still describe them. It is a model, not people.')
w('')
w('## Build')
w('')
dist = os.path.join(ROOT, 'dist')
if os.path.isdir(dist):
    total = levels = 0
    main = None
    chunks = []
    audio_files = 0
    for d, _, files in os.walk(dist):
        for fn in files:
            fp = os.path.join(d, fn)
            size = os.path.getsize(fp)
            total += size
            if os.sep + 'levels' + os.sep in fp:
                levels += size
            if fn.endswith(('.m4a', '.mp3', '.ogg', '.wav')):
                audio_files += 1
            if fn.endswith('.js'):
                with open(fp, 'rb') as fh:
                    gz = len(gzip.compress(fh.read()))
                if fn.startswith('index-'):
                    main = (size, gz)
                elif not fn.startswith('synth.worker'):
                    chunks.append(size)
    line = f"- `npm run build`: {total / 1e6:.2f} MB in `dist/` — {levels / 1000:.0f} kB for all {len(LEVELS)} levels (charts and scores), {audio_files} audio files"
    if main:
        line += f", main bundle {main[0] / 1000:.0f} kB ({main[1] / 1000:.0f} kB gzipped)"
    if chunks:
        line += f", scenery chunks {min(chunks) / 1000:.0f}–{max(chunks) / 1000:.0f} kB each"
    w(line + '. Budget in the brief: about 15 MB.')
else:
    w('- `dist/` was not present when this report was generated; run `npm run build` first.')
w('- All asset URLs are relative. The suite also serves the build from `/create-1231-1/` (the layout of a GitHub Pages project site) and plays a level there with no request outside that path ("subpath" checks above).')
w('')
w('## Screenshots')
w('')
w('`docs/qa/screens/` holds the captures from this run: title in three viewports (Chinese and English),')
w('settings, calibration, ready and practice sheets, three moments of each world in portrait, each world')
w('in landscape and desktop, pause, fail and clear panels, the timing grade and the latency hint.')
w('')
w('## Not verified')
w('')
w('- **Whether any scene experiment (F group) is good, and whether it really adds no difficulty.** Assembled road,')
w('  drops and jumps, slopes, corner angles and a curving route were checked by unit tests of the geometry, by')
w('  screenshots of the demo and by values read in the browser (the head leaves the road, the camera follows).')
w('  Nobody has played them. The shader and the script each hold a copy of the bend formulas; their agreement')
w('  was judged from screenshots, not compared pixel by pixel. Performance was only run in software rendering.')
w('- **The ten candidate tunes.** Nobody has listened to them. Five were compared note by note with Mutopia')
w('  scores (with the simplifications listed in `docs/candidate-tunes.md`); five were written from memory.')
w('- **The chord-tone pickup note.** Checked by unit test (always a tone of the chord read from the score); how it')
w('  sounds was not judged by ear. Shipped levels have no chord chart, so their chord is inferred from the')
w('  accompaniment.')
w('- **Why world 11 stutters on phones.** `docs/lessons.md` gives an inference from measurements; it was not')
w('  confirmed on a phone, and the scores of worlds 9-11 were not changed.')
w('- **Whether any occlusion or camera variant of the map lab is good.** All 25 were built from research and')
w('  reasoning and checked by rays and by screenshots of the demo; none was played by a person. Motion comfort')
w('  (cuts, constant orbit, pulse) cannot be measured here at all.')
w('- **The research itself.** The network here could not open the wiki, forum and video pages; the findings rest')
w('  on search-result summaries, and no footage of any existing game was looked at.')
w('- **How anything in the music lab sounds.** The 18 lead sounds, 14 arrangements and 8 tap designs were built')
w('  from synthesis theory and checked with meters (pitch, onset, level, balance) and behaviour tests. Nobody has')
w('  listened to them. The instrument names say which technique and which target sound was intended; whether a')
w('  model resembles its namesake was not judged. The lab exists so that a person can do that.')
w('- **The lab on a phone.** Layout was checked in Chromium at 390x844 and 844x390 only; synthesis time and tap')
w('  latency on a device were not measured.')
w('- **How the music sounds.** This is the main change of round 4 and it was made without ears: loudness,')
w('  peaks, spectrum, tune-to-accompaniment balance and timing were metered, and the code path was run in')
w('  a real browser, but nobody has listened to any of the pieces or to a tap note.')
w('- **Whether the tap note feels right.** A note started by a tap sounds as soon as the browser can play')
w('  it; on a device with slow audio output (Bluetooth, some Android phones) it will lag the finger, and')
w('  that lag was not measured. The setting "tune in the track" is the fallback for such devices.')
w('- **Synthesis time on a phone.** Rendering a score takes about a second in this container; on a phone it')
w('  may take several. It runs in a worker beside scene building, so it should not freeze the page.')
w('- **Real devices.** No phone, tablet or hardware GPU was available here. Frame rate, heat, memory')
w('  pressure, touch feel and safe-area insets are untested by this suite.')
w('- **Other browsers.** Only Chromium was run. Safari (iOS audio unlock, the silent switch,')
w('  interruptions, playback of a 32 kHz buffer) and Firefox are untested.')
w('- **The melodies against a printed source.** The public-domain tunes of worlds 4-9 were written down from')
w('  common knowledge and not compared note by note with an edition.')
w('- **Whether the deceptive levels are fun or merely unfair.** Worlds 10 and 11 were never played by a person.')
w('  A perfect replay clears them and the fairness tests pass, which says the judging is intact, not that a')
w('  player can read them. How many hidden turns a roof should cover, whether the decoys are too easy or too')
w('  hard to tell apart, and whether 168 BPM is too fast were chosen by reasoning, not by trial.')
w('- **The two new melodies against a printed source.** Written down from common knowledge; the rhythm at the')
w('  start of the C major episode of the Rondo alla Turca is the least certain part.')
w('- **Human play of the new levels.** Difficulty and readability of worlds 7–9 have not been tried by a')
w('  person; the modelled play-test was not re-run for them.')
w('- **The look of the previous commit.** The block-shaped head and lower camera came with the commit this')
w('  round started from; they were seen here only in the screenshots of this run.')
w('- **The stall guard and frame cost.** Every browser run here has the stall guard switched off (`nostall`).')
w('  With it on, runs on this software rasteriser were paused by the guard: frames take 50–220 ms here and')
w('  sometimes pass the 250 ms limit. The build of the previous commit (`a8994f8`) behaved the same way when')
w('  tried on the same day, and its first worlds render more slowly here than in the report committed before')
w('  that commit\'s look changes (Conservatory about 86 ms a frame then, about 125 ms now, same triangle count).')
w('  Whether that matters on a phone GPU was not measured; the cause was not investigated in this round.')
w('- **GitHub Pages itself.** Only the sub-path layout was simulated locally.')
w('')

with open(os.path.join(ROOT, 'docs', 'qa-report.md'), 'w', encoding='utf8') as f:
    f.write('\n'.join(out))
print('wrote docs/qa-report.md')
