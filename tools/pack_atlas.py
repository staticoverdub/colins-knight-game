"""Packs every sprite in assets/art into a few big atlas sheets so the game
loads ~6 files at startup instead of 1,000+. Re-run after adding or changing art:
    python3 tools/pack_atlas.py
"""
import json, os, glob
from PIL import Image
SIZE, PAD = 2048, 1
files = [f for f in sorted(glob.glob('assets/art/**/*.png', recursive=True))]
ims = []
for f in files:
    im = Image.open(f).convert('RGBA')
    if im.width > 512 or im.height > 512: continue        # big one-off images stay separate
    ims.append((f, im))
ims.sort(key=lambda t: (-t[1].height, -t[1].width))
sheets, index = [], {}
cur = None
def new_sheet():
    s = {'img': Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0)), 'x': 0, 'y': 0, 'row': 0}
    sheets.append(s); return s
cur = new_sheet()
for f, im in ims:
    w, h = im.width + PAD, im.height + PAD
    if cur['x'] + w > SIZE: cur['x'] = 0; cur['y'] += cur['row']; cur['row'] = 0
    if cur['y'] + h > SIZE: cur = new_sheet()
    cur['img'].paste(im, (cur['x'], cur['y']))
    index[f] = [len(sheets) - 1, cur['x'], cur['y'], im.width, im.height]
    cur['x'] += w; cur['row'] = max(cur['row'], h)
os.makedirs('assets/atlas', exist_ok=True)
for old in glob.glob('assets/atlas/atlas_*.png'): os.remove(old)
for i, s in enumerate(sheets):
    used = s['y'] + s['row']
    s['img'].crop((0, 0, SIZE, min(SIZE, used))).save(f'assets/atlas/atlas_{i}.png', optimize=True)
json.dump({'sheets': len(sheets), 'frames': index}, open('assets/atlas/atlas.json', 'w'), separators=(',', ':'))
print(len(index), 'sprites ->', len(sheets), 'sheets;', sum(os.path.getsize(f'assets/atlas/atlas_{i}.png') for i in range(len(sheets))) // 1024, 'KB')
