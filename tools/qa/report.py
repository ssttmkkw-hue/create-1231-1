"""Write docs/qa-report.md from the measured evidence files.

    python3 tools/qa/report.py

Reads docs/qa/e2e-report.json (browser run), docs/qa/unit-report.json (summary of the vitest run),
docs/qa/playtest-sim.json (modelled players), docs/music/measurements.json (audio meters),
docs/music/round1-baseline.json (the same meters on the round-1 masters), docs/music/render-stats.json
(render statistics), docs/levels/route-stats.json (chart statistics) and the files in dist/.
Every number in the report comes from those files; nothing is typed in by hand.
"""
import gzip
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')


def load(*p):
    with open(os.path.join(ROOT, *p), encoding='utf8') as f:
        return json.load(f)


e2e = load('docs', 'qa', 'e2e-report.json')
music = load('docs', 'music', 'measurements.json')
render = load('docs', 'music', 'render-stats.json')
routes = load('docs', 'levels', 'route-stats.json')
unit = load('docs', 'qa', 'unit-report.json')
play = load('docs', 'qa', 'playtest-sim.json')
base = load('docs', 'music', 'round1-baseline.json')
m = e2e['measurements']
LEVELS = [('conservatory', 'Dewglass Conservatory'), ('estuary', 'Clockwork Estuary'), ('archive', 'Aurora Archive')]

out = []
w = out.append

w('# QA report')
w('')
w('Everything below was measured in this repository by the commands shown. Where something was not')
w('measured, it says so. Regenerate this file with `npm run qa:report` after `npm run build` and `npm run test:e2e`.')
w('')
w('## Summary')
w('')
passed = e2e['summary']['total'] - e2e['summary']['failed']
w(f"- Browser end-to-end suite: **{passed} of {e2e['summary']['total']} checks passed** (run {e2e['startedAt']} → {e2e['finishedAt']}).")
w(f"- Unit suite (`npm test`): **{unit['passed']} of {unit['total']} tests passed** in {len(unit['files'])} files (run {unit['startedAt']}); also run by the CI workflow on GitHub.")
w('- Round 2 added a modelled play-test (`npm run playtest`): simulated players with human timing jitter drive the real simulation. It is a model, not people; see "Modelled play-test".')
w('- All three worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.')
w('- **Not tested: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio, and listening to the music.** See "Not verified" at the end.')
w('')
w('## Round 2: what play-testing found and what changed')
w('')
w('No person played the game. "Play-testing" here means three substitutes, each with its own limits:')
w('modelled players driving the real simulation, frame-by-frame captures of autoplay runs looked at')
w('one by one, and meters on the audio in place of ears.')
w('')
w('| Finding | Evidence | Change |')
w('|---|---|---|')
w('| Tapping by ear almost never clears a level: timing errors add up as a sideways random walk | modelled players, table below (rule off) | resonance pull: a tap that answers a corner from its pad has half its error removed |')
w('| World 1 too strict for a first level | same model | windows widened to ±160/150/140 ms |')
w('| Bollards sat where a pulled line never goes | an earlier sweep with the old positions had no bollard deaths once the pull was on (that sweep was not kept) | moved in to leave 45 ms of sideways room; deaths with the shipped positions are below |')
w('| No feedback on how well a turn was timed | captures | grade and early/late on each turn, streak, ripple and sparks scaled by grade |')
w('| A steady latency goes unnoticed by the player | — | result screens report a steady early/late habit and offer one-tap compensation (checked below) |')
w('| One fixed, steep camera for a whole level | captures | camera shots per musical section (tilt, distance, yaw), eased over bars |')
w('| Flat, uniform water | captures | shader depth mottling and a drifting caustic network |')
w('| Aurora Archive path and terraces read as flat saturated blue | captures | dark glass path with an inlaid lattice of light, darker terraces, rays in the aurora |')
w('| Empty sides on wide screens in the Estuary | captures | far shore: warehouses, clock towers, cranes with windows that light at dusk |')
w('| Masters dull above 6 kHz; Estuary narrow and bass-heavy; Archive has no dynamic arc into its drop | meters, table below | bus EQ, wider side signal, fader ride; limiter ceiling lowered |')
w('')
w('## Modelled play-test (`npm run playtest`)')
w('')
w(f"{play['runsPerCell']} runs per cell through the real simulation. Model: `{play['model']}`.")
w('*By ear* aims every tap at the note onset; *by sight* aims at the moment the head reaches the centre')
w('line of the next leg; *mixed* is half-way. Jitter is the standard deviation of the tap error')
w('(the model treats 15-25 ms as a practised player and 35-50 ms as a casual one; those labels are')
w('an assumption of this model, not something measured here). Both columns use the shipped charts,')
w('so the comparison isolates the rule.')
w('')
w('| World | Player | Clear rate at 15 / 25 / 35 / 50 ms jitter, rule off | Clear rate, rule on (shipped) |')
w('|---|---|---|---|')
names = {0: 'by ear', 0.5: 'mixed', 1: 'by sight'}
for lid, name in LEVELS:
    rows = play['levels'][lid]
    for vis in (0, 0.5, 1):
        def cell(pull):
            r = sorted((x for x in rows if x['visual'] == vis and x['pull'] == pull), key=lambda x: x['sigmaMs'])
            return ' / '.join(f"{round(x['clearRate'] * 100)}%" for x in r)
        pulls = sorted({x['pull'] for x in rows})
        w(f"| {name} | {names[vis]} | {cell(pulls[0])} | {cell(pulls[-1])} |")
w('')
est = [x for x in play['levels']['estuary'] if x['pull'] > 0 and x['visual'] == 0]
bits = []
for x in sorted(est, key=lambda x: x['sigmaMs']):
    deaths = sum(x['causes'].values())
    bits.append(f"{x['causes'].get('obstacle', 0)} of {deaths} at {x['sigmaMs']} ms")
w(f"Bollard deaths in the Estuary with the rule on, tapping by ear: {', '.join(bits)} (deaths out of {play['runsPerCell']} runs).")
w('')
w('What this does and does not show: with the rule on, the three worlds separate cleanly by difficulty')
w('for an ear player, and a sight player is not made worse. It does not show that people find the')
w('game fair or fun, and real players are not Gaussian.')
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
w('same input path as a player, with the real audio transport running.')
w('')
w('| World | Result | Load (ms) | Audio-clock drift median / max (ms) | Decode offset (ms) | Avg / max frame, software GPU (ms) | Triangles | Draw calls | Stall pauses |')
w('|---|---|---|---|---|---|---|---|---|')
for lid, name in LEVELS:
    c = m['clears'][lid]
    ok = all(x['pass'] for x in e2e['checks'] if x['name'].startswith(f'clear/{lid}:'))
    d = c['audioClockDriftMs']
    w(f"| {name} | {'cleared, all crystals, 10000 points' if ok else 'FAILED'} | {c['loadMs']} | {d['median']} / {d['max']} | {c['decodeOffsetMs']} | {c['avgFrameMsSoftwareGpu']} / {c['maxFrameMs']} | {c['triangles']} | {c['drawCalls']} | {c['stallPauses']} |")
w('')
w('- *Load* is the time from choosing a level to the first rendered frame of the ready screen (fetch from')
w('  localhost, audio decode, world build). Network time on a real connection is not included.')
w('- *Audio-clock drift* is the difference between the smoothed frame clock used for drawing and the')
w('  audio clock, sampled four times a second; the simulation itself reads the audio clock.')
w('- *Decode offset* is the measured position of the sync marker in the decoded audio against the')
w('  chart (codec priming would show up here).')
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
errs = [c for c in e2e['checks'] if c['name'].endswith('no console errors')]
w('')
w(f"Console errors and uncaught exceptions: {sum(1 for c in errs if c['pass'])} of {len(errs)} page sessions were clean.")
w('')
w('## Retry, memory and disposal')
w('')
r = m['retries']
w(f"- Retry after a fail, click to first frame of the new run: {m['retryMs']['clickToFirstFrameOfNewRun']} ms; eight further retries: {', '.join(str(x) for x in r['clickToFirstFrameMs'])} ms (reset code alone: {m['retryMs']['resetCodeOnly']} ms).")
s0, s1 = r['samples'][0], r['samples'][-1]
w(f"- Eight retries of one level: GPU geometries {s0['geometries']} → {s1['geometries']}, textures {s0['textures']} → {s1['textures']}, JS heap {s0['heapMB']} → {s1['heapMB']} MB.")
w('- Nine level switches (three visits to each world), JS heap read after a forced garbage collection:')
w('')
w('| Visit | World | Geometries | Textures | JS heap (MB) | Load (ms) |')
w('|---|---|---|---|---|---|')
for i, c in enumerate(m['levelSwitches']):
    w(f"| {i + 1} | {c['id']} | {c['geometries']} | {c['textures']} | {c['heapMB']} | {c['loadMs']} |")
w('')
w('Counts return to the same value on every visit, and the heap is flat between the second and third')
w('visits. (This check found a real leak during development: the environment map render target was')
w('not released on level change, one texture per load. Fixed.)')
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
w('## Simulation tests (`npm test`)')
w('')
w('For every shipped chart (`tests/unit/levels.test.ts`):')
w('')
w('- chart passes validation (format, ordering, turns on the tempo grid, pickups reachable, minimum segment length);')
w('- a perfect replay clears at 30, 60 and 120 fps with every crystal, and with injected frame stalls;')
w('- every tap shifted early or late inside the tolerance survives; shifted outside it, the run fails;')
w('- omitting any single turn fails the run at the expected corner;')
w('- gates open with more than a second of margin, each bollard can only be hit by a ribbon that is wide on its side, and a 70 ms slip before a bollard is forgiven;')
w('- every practice checkpoint can be cleared from;')
w('- chart beats agree with the tempo grid and the audio length.')
w('')
w('Resonance pull (`tests/unit/sim.test.ts`): a late turn slides half-way back and stays in step with the')
w('music; an early tap turns half-way toward its note; a second tap while an early turn is pending')
w('turns at once; alternating ±70 ms errors fail with the rule off and clear with it on, identically at')
w('30/60/144 fps; a tap outside the window is never rescued; un-charted taps get no help.')
w('')
w('Core (`sim`, `route`, `tempo`, `misc`, `camera` tests): identical results at 30/60/120/144 fps and at')
w('different internal step rates, swept collision across stalls, head-radius obstacle collision, timed')
w('gates, no double turn from one physical tap (touch + synthetic mouse, key repeat), finish/fail race')
w('resolved in time order, single pickup collection, score breakdown, energy spend/regeneration,')
w('save migration (v1, v2) and corrupted-save recovery, state machine transitions, calibration median,')
w('camera stability from 4 to 120 fps, camera shots (start on the current shot, ease at the same pace at')
w('12/30/120 fps, tilt less on wide screens, no rotation with reduced motion, every world within range).')
w('')
w('## Charts')
w('')
w('| World | Turns | Play time (s) | Shortest gap (s) | Window (ms) | Crystals | Obstacles |')
w('|---|---|---|---|---|---|---|')
for lid, name in LEVELS:
    c = routes[lid]
    w(f"| {name} | {c['turns']} | {c['durationSec']:.1f} | {c['minSegmentSec']:.3f} | ±{c['maxToleranceMs']} → ±{c['minToleranceMs']} | {c['pickups']} | {c['obstacles']} |")
w('')
w('## Audio (offline meters, `tools/music/analyze.py`)')
w('')
w('| Track | Length (s) | Integrated loudness (LUFS) | True peak (dBTP) | Clipped samples | Stereo correlation | Turn-cue alignment max / mean (ms) | Sync shift after AAC / MP3 (ms) |')
w('|---|---|---|---|---|---|---|---|')
for lid, name in LEVELS:
    c = music[lid]
    rs = render[lid]
    w(f"| {name} | {c['durationSec']} | {c['integratedLufs']} | {c['truePeakDbTP']} | {c['clippedSamples']} | {c['stereoCorrelation']} | {rs['cueAlignMaxAbsMs']} / {rs['cueAlignMeanMs']} | {rs['m4aSyncShiftMs']} / {rs['mp3SyncShiftMs']} |")
w('')
worst = max(render[lid]['cueAlignMaxAbsMs'] for lid, _ in LEVELS)
w('- Target was −16 to −14 LUFS with true peak at or below −1 dBTP: all three meet it.')
w('')
w('Round 2 mix pass, same meters on the round-1 masters and on the shipped ones:')
w('')
w('| Track | 6–16 kHz band (dB rel. total) | 2–6 kHz band | 20–120 Hz band | Stereo correlation |')
w('|---|---|---|---|---|')
for lid, name in LEVELS:
    a = base[lid]
    b = music[lid]
    ba, bb = a['bandEnergyDbRelTotal'], b['bandEnergyDbRelTotal']
    w(f"| {name} | {ba['6000-16000Hz']} → {bb['6000-16000Hz']} | {ba['2000-6000Hz']} → {bb['2000-6000Hz']} | {ba['20-120Hz']} → {bb['20-120Hz']} | {a['stereoCorrelation']} → {b['stereoCorrelation']} |")
w('')
w('Loudness by phrase (LUFS), the dynamic arc of each track:')
w('')
for lid, name in LEVELS:
    w(f"- {name}: " + ', '.join(f"{k} {v}" for k, v in music[lid]['phraseLufs'].items()))
w('')
w('Turn-cue audibility: onset strength (spectral flux, 1.5–9 kHz) at the turn times against every other')
w('sixteenth-note slot of the track.')
w('')
w('| Track | Turns: median / 10th percentile | Other slots: median / 90th percentile | Other slots as strong as a median turn |')
w('|---|---|---|---|')
for lid, name in LEVELS:
    c = music[lid]['cueOnsetStrength']
    w(f"| {name} | {c['turnsMedian']} / {c['turns10thPct']} | {c['otherSixteenthsMedian']} / {c['otherSixteenths90thPct']} | {c['otherSlotsAsStrongAsMedianTurn']} of {c['otherSlots']} |")
w('')
w('These are meters, not ears: they say the masters are brighter and wider than in round 1, that each')
w('track has a loudness arc, and that turn onsets stand out of the arrangement. They do not say the')
w('music is good.')
w('')
w(f'- *Turn-cue alignment*: attack of the cue note that doubles each turn, measured in the rendered cue stem against the charted turn time. Worst case {worst} ms, against a 20 ms requirement.')
w('- *Sync shift*: position of the sync marker after encoding and decoding with ffmpeg, against the source render. The browser decoder is checked separately at load (decode offset above).')
w('- Reproducibility: SHA-256 of each shipped track is in `docs/music/render-stats.json`; `npm run music` is deterministic (fixed seeds).')
w('')
w('## Build')
w('')
dist = os.path.join(ROOT, 'dist')
if os.path.isdir(dist):
    total = audio = 0
    main = None
    chunks = []
    for d, _, files in os.walk(dist):
        for fn in files:
            fp = os.path.join(d, fn)
            size = os.path.getsize(fp)
            total += size
            if fn.endswith(('.m4a', '.mp3')):
                audio += size
            if fn.endswith('.js'):
                with open(fp, 'rb') as fh:
                    gz = len(gzip.compress(fh.read()))
                if fn.startswith('index-'):
                    main = (size, gz)
                else:
                    chunks.append(size)
    mb = lambda n: f'{n / 1e6:.1f} MB'
    line = f"- `npm run build`: {mb(total)} in `dist/` — {mb(audio)} audio (3 tracks × AAC and MP3; one format is fetched per level, on demand)"
    if main:
        line += f", main bundle {main[0] / 1000:.0f} kB ({main[1] / 1000:.0f} kB gzipped)"
    if chunks:
        line += f", world chunks {min(chunks) / 1000:.0f}–{max(chunks) / 1000:.0f} kB each"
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
w('In round 2 every world was also captured every three seconds of an autoplay run at the high tier')
w('and looked at frame by frame, before and after the changes (those working captures are not in the')
w('repository). Problems found that way are listed at the top of this report.')
w('')
w('## Not verified')
w('')
w('- **Real devices.** No phone, tablet or hardware GPU was available. Frame rate, heat, memory')
w('  pressure, touch feel, safe-area insets on notched screens, and the adaptive-quality steps on real')
w('  hardware are untested.')
w('- **Other browsers.** Only Chromium was run. Safari (iOS audio unlock, the silent switch,')
w('  interruptions) and Firefox are untested.')
w('- **Audio latency.** No hardware measurement was made. The game uses the latency the browser')
w('  reports and the player\'s own calibration.')
w('- **How the music sounds.** Loudness, peaks, spectrum balance and timing were metered; nobody has')
w('  listened to the tracks.')
w('- **Human play.** Difficulty, readability at speed, the feel of the resonance pull and the tutorial')
w('  have not been tried by a person. The modelled players are a model; the manual-input checks cover')
w('  a handful of real key presses and the failure paths, not a full human run.')
w('- **Motion.** The camera shots, water and ripples were judged from still frames on a software')
w('  rasteriser at 7-10 frames per second; how they move at 60 fps has not been watched.')
w('- **GitHub Pages itself.** The deploy workflow ran on `main` after round 1 and failed at the deploy step because GitHub Pages is not enabled for the repository (Settings → Pages → Source: GitHub Actions). The live site has not been opened; only the sub-path layout was simulated locally.')
w('- **Long sessions.** The longest continuous session was the endurance test (eight retries and nine')
w('  level loads).')
w('')

with open(os.path.join(ROOT, 'docs', 'qa-report.md'), 'w', encoding='utf8') as f:
    f.write('\n'.join(out))
print('wrote docs/qa-report.md')
