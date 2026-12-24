"""Turns the start page pictures made by build.cjs into home/*.webp: python tools/brand/webp.py WORK"""
import sys
from pathlib import Path
from PIL import Image
root, work = Path(__file__).parents[2], Path(sys.argv[1])
for n in ('eco', 'cases', 'report'):
    Image.open(work/f'{n}.png').convert('RGB').resize((640, 360), Image.LANCZOS).save(root/'home'/f'{n}.webp', quality=80, method=6)
s = root/'home/share.png'; Image.open(s).convert('RGB').save(root/'home/share.jpg', quality=86, optimize=True); s.unlink()
