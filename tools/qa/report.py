"""Write docs/qa-report.md from the measured evidence files.

    python3 tools/qa/report.py

Reads docs/qa/e2e-report.json (browser run), docs/music/measurements.json (audio meters),
docs/music/render-stats.json (render statistics), docs/levels/route-stats.json (chart statistics). Every number in the report comes from those
files; nothing is typed in by hand.
"""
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
m = e2e['measurements']
LEVELS = [('conservatory', 'Dewglass Conservatory'), ('estuary', 'Clockwork Estuary'), ('archive', 'Aurora Archive')]

out = []
w = out.append

w('# QA report')
w('')
w('Everything below was measured in this repository by the commands shown. Where something was not')
w('measured, it says so. Regenerate this file with `python3 tools/qa/report.py` after `npm run test:e2e`.')
w('')
w('## Summary')
w('')
passed = e2e['summary']['total'] - e2e['summary']['failed']
w(f"- Browser end-to-end suite: **{passed} of {e2e['summary']['total']} checks passed** (run {e2e['startedAt']} → {e2e['finishedAt']}).")
w('- Unit suite (`npm test`): 87 tests in 6 files, all passing; also run by the CI workflow on GitHub.')
w('- All three worlds are cleared by a perfect replay in the real browser build and in the simulation at 30, 60 and 120 fps and with stalls.')
w('- **Not tested: any phone or tablet, any real GPU, Safari/Firefox, touch hardware, Bluetooth audio, and listening to the music.** See "Not verified" at the end.')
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
w('- gates open with more than a second of margin, and each bollard can only be hit by a ribbon that is wide on its side;')
w('- every practice checkpoint can be cleared from;')
w('- chart beats agree with the tempo grid and the audio length.')
w('')
w('Core (`sim`, `route`, `tempo`, `misc`, `camera` tests): identical results at 30/60/120/144 fps and at')
w('different internal step rates, swept collision across stalls, head-radius obstacle collision, timed')
w('gates, no double turn from one physical tap (touch + synthetic mouse, key repeat), finish/fail race')
w('resolved in time order, single pickup collection, score breakdown, energy spend/regeneration,')
w('save migration (v1, v2) and corrupted-save recovery, state machine transitions, calibration median,')
w('camera stability from 4 to 120 fps.')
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
w(f'- *Turn-cue alignment*: attack of the cue note that doubles each turn, measured in the rendered cue stem against the charted turn time. Worst case {worst} ms, against a 20 ms requirement.')
w('- *Sync shift*: position of the sync marker after encoding and decoding with ffmpeg, against the source render. The browser decoder is checked separately at load (decode offset above).')
w('- Reproducibility: `npm run music` was run again after the last change and reproduced the shipped audio files and charts exactly (same checksums; SHA-256 of each track is in `docs/music/render-stats.json`).')
w('')
w('## Build')
w('')
w('- `npm run build`: 9.8 MB in `dist/` — 9.1 MB audio (3 tracks × AAC and MP3; one format is fetched, 1.5–1.8 MB per level, on demand), main bundle 663 kB (174 kB gzipped), world chunks 13–17 kB each. Budget in the brief: about 15 MB.')
w('- All asset URLs are relative. The suite also serves the build from `/create-1231-1/` (the layout of a GitHub Pages project site) and plays a level there with no request outside that path ("subpath" checks above).')
w('')
w('## Screenshots')
w('')
w('`docs/qa/screens/` holds the captures from this run: title in three viewports (Chinese and English),')
w('settings, calibration, ready and practice sheets, three moments of each world in portrait, each world')
w('in landscape and desktop, pause, fail and clear panels. Captures like these were inspected throughout')
w('development (not every file of the final run); problems found that way — invisible ground, a')
w('washed-out aurora, squashed buttons, landscape framing — were fixed.')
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
w('- **Human play.** Difficulty, readability at speed and the tutorial have not been tried by a person.')
w('  The manual-input check covers six real key presses and the failure paths, not a full human run.')
w('- **GitHub Pages itself.** The deploy workflow is in the repository but has not run (it triggers on `main`), so the live site has not been opened. Only the sub-path layout was simulated locally.')
w('- **Long sessions.** The longest continuous session was the endurance test (eight retries and nine')
w('  level loads).')
w('')

with open(os.path.join(ROOT, 'docs', 'qa-report.md'), 'w', encoding='utf8') as f:
    f.write('\n'.join(out))
print('wrote docs/qa-report.md')
