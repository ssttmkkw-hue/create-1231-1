"""Reduce the vitest JSON report (build/unit-report.json) to a small summary kept with the QA evidence.

    python3 tools/qa/unit_summary.py
"""
import datetime
import json
import os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')

with open(os.path.join(ROOT, 'build', 'unit-report.json'), encoding='utf8') as f:
    raw = json.load(f)

files = []
for t in raw['testResults']:
    name = t['name'].replace('\\', '/')
    name = name[name.index('tests/'):] if 'tests/' in name else os.path.basename(name)
    a = t['assertionResults']
    files.append({'file': name, 'tests': len(a), 'passed': sum(1 for x in a if x['status'] == 'passed')})
files.sort(key=lambda x: x['file'])
out = {
    'startedAt': datetime.datetime.fromtimestamp(raw['startTime'] / 1000, datetime.timezone.utc).isoformat(timespec='seconds'),
    'total': raw['numTotalTests'],
    'passed': raw['numPassedTests'],
    'failed': raw['numFailedTests'],
    'files': files,
}
with open(os.path.join(ROOT, 'docs', 'qa', 'unit-report.json'), 'w', encoding='utf8') as f:
    json.dump(out, f, indent=1)
print('unit:', out['passed'], 'of', out['total'], 'passed in', len(files), 'files')
