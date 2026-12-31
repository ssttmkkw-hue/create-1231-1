"""Render every track and chart from source, then write the measurement report.

Usage: python3 tools/music/build_all.py [level ...]   (needs numpy, scipy, pyloudnorm and ffmpeg)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import conservatory
import estuary
import archive
import starlight
import jasmine
import sleighbell
import analyze

if __name__ == '__main__':
    import hashlib
    import json

    root = os.path.join(os.path.dirname(__file__), '..', '..')
    stats_path = os.path.join(root, 'docs', 'music', 'render-stats.json')
    only = sys.argv[1:]
    # building a subset keeps the figures of the levels that were not rebuilt
    render = json.load(open(stats_path, encoding='utf8')) if only else {}
    for mod in (conservatory, estuary, archive, starlight, jasmine, sleighbell):
        if only and mod.__name__ not in only:
            continue
        stats = dict(mod.main())
        lid = mod.__name__
        # hashes make it easy to confirm that a rebuild reproduces the shipped files
        for ext in ('m4a', 'mp3'):
            with open(os.path.join(root, 'public', 'levels', lid, f'track.{ext}'), 'rb') as f:
                stats[f'{ext}Sha256'] = hashlib.sha256(f.read()).hexdigest()
        render[lid] = stats
    with open(os.path.join(root, 'docs', 'music', 'render-stats.json'), 'w', encoding='utf8') as f:
        json.dump(render, f, indent=1)
    analyze.main()
