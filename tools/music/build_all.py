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
    for mod in (conservatory, estuary, archive):
        mod.main()
    analyze.main()
