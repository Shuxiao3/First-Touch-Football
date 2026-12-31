#!/usr/bin/env python3
"""Football Classic -- who stands on a terrace (v396): the supporters behind the goals (PITCH_ART_SIDE, from
tools/clips/make_stand_layers.py), dressed for the wall, and the flags over them.

The same 64 people as in the seats, turned to the pitch, standing: a head and a chest, his shirt in the club's colours.
Nothing in their hands (v397: they'd scarves held up over their heads, woolly hats and their arms in the air, and at this
size a wall of them was a heap of boxes). Then sixteen flags on poles, four plain patterns, each at its own point in the
wind.

Both are drawn in yellow and black, three tones of each (YEL, BLK), and nothing else in them is any of those six: the
game swaps them for the home club's two colours (see clubArt in classic.html).

    assets/sprites/terrace_fans.png     64 cells of 15 x 16
    assets/sprites/terrace_flags.png    16 cells of 35 x 40
    classic.html: const TERRACE_ART = {fans, flags}

    python3 tools/sprites/make_terrace_art.py            # writes both, and into classic.html
    python3 tools/sprites/make_terrace_art.py --check    # writes the two pictures only

Needs numpy and Pillow (dev only)."""
import json, math, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'clips'))
import make_stand_layers as L

N, W, H = L.SIDE_N, L.FAN_W, L.FAN_H
CW, CH = 15, 16                                          # a man's cell: a head and a chest
FW, FH = 35, 40                                          # a flag's
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
OUT = h('3c3946'); YEL = [h('ffe773'), h('fbc91b'), h('c9930f')]; BLK = [h('5c5a68'), h('3a3844'), h('26242e')]
lum = lambda c: c[0] * .3 + c[1] * .59 + c[2] * .11


def man(c, k):
    """one of them (his cell of the seated sheet, and which he is), standing: the same man, his shirt in the club's colours
    and three more rows of it to see, his arms down"""
    face = {c.getpixel((x, y)) for y in range(10) for x in range(W)}; ramp = BLK if k % 13 == 5 else YEL
    o = Image.new('RGBA', (CW, CH))
    for y in range(10):
        for x in range(W):
            if not (y >= 6 and x in (0, 1, 2, 3, W - 1, W - 2, W - 3, W - 4) and c.getpixel((x, 12))[3] < 128): o.putpixel((x, y), c.getpixel((x, y)))
    for j, row in enumerate(BODY):
        for x, q in enumerate(row):
            if q == 'n': o.putpixel((x, 10 + j), c.getpixel((7, 10)))
            elif q != '.': o.putpixel((x, 10 + j), OUT if q == '#' else ramp['123'.index(q)])
    return o


BODY = ['...#11n2233#...', '..#112222233#..', '..#122222233#..', '..#122222233#..', '..#122222233#..', '..#122222233#..']


def flag(k):
    """one flag on its pole: two halves, three hoops, a band across, or all one colour with a border"""
    c = Image.new('RGBA', (FW, FH)); px, fw, fh = 17, 17, 13
    for y in range(2, FH - 4): c.putpixel((px, y), h('d8d2c4')); c.putpixel((px - 1, y), OUT)
    for i in range(fw):
        dy = round(1.3 * math.sin(i / 3.1 + k * 1.7))
        for j in range(-1, fh + 1):
            if j in (-1, fh) or i == fw - 1: q = OUT
            else:
                on = (j < 7, j < 4 or j > 8, i < 5 or i > 10, 1 < j < fh - 2 and 1 < i < fw - 3)[k % 4]
                q = (YEL if on else BLK)[1 if math.cos(i / 3.1 + k * 1.7) > -.45 else 2]
            c.putpixel((px + 1 + i, 3 + j + dy), q)
    return c


def main():
    side = L.side_fans(); fans = Image.new('RGBA', (N * CW, CH)); flags = Image.new('RGBA', (16 * FW, FH))
    for k in range(N): fans.paste(man(side.crop((k * W, 0, (k + 1) * W, H)), k), (k * CW, 0))
    for k in range(16): flags.paste(flag(k), (k * FW, 0))
    fans.save(os.path.join(ROOT, 'assets', 'sprites', 'terrace_fans.png'), optimize=True); flags.save(os.path.join(ROOT, 'assets', 'sprites', 'terrace_flags.png'), optimize=True)
    print('terrace_fans', fans.size, 'terrace_flags', flags.size)
    if '--check' in sys.argv: return
    path = os.path.join(ROOT, 'classic.html'); lines = open(path, encoding='utf-8').read().split('\n')
    at = [i for i, l in enumerate(lines) if l.lstrip().startswith('const TERRACE_ART = ')]; assert len(at) == 1, at
    lead = lines[at[0]][:len(lines[at[0]]) - len(lines[at[0]].lstrip())]
    lines[at[0]] = lead + 'const TERRACE_ART = %s;' % json.dumps({'fans': L.data_url(fans), 'flags': L.data_url(flags)}, separators=(',', ':'))
    with open(path, 'w', encoding='utf-8') as f: f.write('\n'.join(lines))
    print('embedded ->', path)


if __name__ == '__main__': main()
