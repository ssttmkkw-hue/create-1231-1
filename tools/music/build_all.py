"""Build every chart and light score from source.

Usage: python3 tools/music/build_all.py [--mix] [level ...]

Default: writes public/levels/<id>/chart.json and score.json (fast; needs numpy and scipy only for
imports). The game renders the music from score.json in the browser.

--mix: additionally renders the earlier full studio mix of each level into build/mix/<id>/ for
reference (needs pyloudnorm and ffmpeg, takes minutes). Those files are not shipped.
"""
import importlib
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import score

LEVELS = ['conservatory', 'estuary', 'archive', 'starlight', 'jasmine', 'sleighbell', 'ode', 'farewell', 'elise', 'mountain', 'bazaar']

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    mix = '--mix' in sys.argv
    for lid in LEVELS:
        if args and lid not in args:
            continue
        mod = importlib.import_module(lid)
        score.set_dry(True)
        mod.main()
        if mix and hasattr(mod, 'build') and getattr(mod, 'HAS_MIX', True):
            score.set_dry(False)
            mod.main()
