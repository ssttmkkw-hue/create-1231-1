"""Render every track and chart from source, then write the measurement report.

Usage: python3 tools/music/build_all.py   (needs numpy, scipy, pyloudnorm and ffmpeg)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import conservatory
import estuary
import archive
import analyze

if __name__ == '__main__':
    import hashlib
    import json

    root = os.path.join(os.path.dirname(__file__), '..', '..')
    render = {}
    for mod in (conservatory, estuary, archive):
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
