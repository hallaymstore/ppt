"""Pack a generated 5x4 transparent pose sheet without changing the character art.
Usage: python tools/build-motion-atlases.py CHARACTER INPUT.png
Rows: walk, climb, descend, pull. Output is a single lazily loaded WebP.
"""
import sys
from pathlib import Path
from PIL import Image

name, source = sys.argv[1:]
im = Image.open(source).convert('RGBA')
frames = []
for row in range(4):
    for col in range(5):
        cell = im.crop((round(col*im.width/5), round(row*im.height/4),
                        round((col+1)*im.width/5), round((row+1)*im.height/4)))
        box = cell.getchannel('A').point(lambda p: 255 if p > 32 else 0).getbbox()
        if not box: raise ValueError(f'Empty frame {row}:{col}')
        frames.append(cell.crop(box))
# One scale for every frame, so bent knees do not enlarge the head/body.
scale = min(176 / max(f.width for f in frames), 260 / max(f.height for f in frames))
atlas = Image.new('RGBA', (192*5, 280*4))
for index, frame in enumerate(frames):
    frame = frame.resize((round(frame.width*scale), round(frame.height*scale)), Image.Resampling.LANCZOS)
    x = (index % 5)*192 + (192-frame.width)//2
    y = (index // 5)*280 + 272-frame.height
    atlas.alpha_composite(frame, (x,y))
out = Path('public/assets/motion-v3') / f'{name.lower()}.webp'
atlas.save(out, quality=88, method=6)
print(out, out.stat().st_size)
