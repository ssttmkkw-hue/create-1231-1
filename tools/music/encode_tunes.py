"""Encodes build/tunes/*.wav (npm run tunes:render) to MP3 for listening and download: build/tunes/mp3."""
import json
import os
import subprocess

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'build', 'tunes')
OUT = os.path.join(SRC, 'mp3')


def main():
    os.makedirs(OUT, exist_ok=True)
    index = json.load(open(os.path.join(ROOT, 'public', 'tunes', 'index.json')))
    for i, t in enumerate(index, 1):
        dst = os.path.join(OUT, f"{i:02d}-{t['zh']}.mp3")
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(SRC, f"{t['id']}.wav"), '-codec:a', 'libmp3lame', '-q:a', '3',
                        '-metadata', f"title={t['zh']} / {t['en']}", '-metadata', 'artist=Resonant Atlas (candidate tune, synthesised)', dst], check=True)
        print(dst, os.path.getsize(dst) // 1024, 'kB')


if __name__ == '__main__':
    main()
