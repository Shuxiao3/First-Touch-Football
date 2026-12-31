#!/usr/bin/env python3
"""Football Classic -- who stands on a terrace (v396): the supporters behind the goals (PITCH_ART_SIDE, from
tools/clips/make_stand_layers.py), dressed for the wall, and the flags over them.

The same 64 people as in the seats, turned to the pitch, each with his shirt in the club's colours, a scarf, some with a
woolly hat, two in three with their hands up, and a third holding a scarf up between them. The arms are drawn here, the
length of the artist's: nothing on them is stretched. Then sixteen flags on poles, four patterns, each at its own point
in the wind.

Both are drawn in yellow and black, three tones of each (YEL, BLK), and nothing else in them is any of those six: the
game swaps them for the home club's two colours (see clubArt in classic.html).

    assets/sprites/terrace_fans.png     64 cells of 19 x 18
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
CW, CH = 19, 18                                          # a man's cell, with room for his arms and what he holds up
FW, FH = 35, 40                                          # a flag's
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
OUT = h('3c3946'); YEL = [h('ffe773'), h('fbc91b'), h('c9930f')]; BLK = [h('5c5a68'), h('3a3844'), h('26242e')]
lum = lambda c: c[0] * .3 + c[1] * .59 + c[2] * .11


def man(c, k):
    """one of them (his cell of the seated sheet, and which he is), dressed for the terrace"""
    face = {c.getpixel((x, y)) for y in range(10) for x in range(W)}; neck = c.getpixel((7, 10))
    shirt = sorted({c.getpixel((x, y)) for y in (10, 11, 12) for x in range(W) if c.getpixel((x, y))[3] > 127} - face - {OUT, neck}, key=lum, reverse=True)
    ramp = BLK if k % 11 == 3 else YEL; m = {q: ramp[min(2, i if len(shirt) > 2 else i + 1)] for i, q in enumerate(shirt)}
    o = Image.new('RGBA', (CW, CH))
    for y in range(H):
        for x in range(W):
            q = c.getpixel((x, y)); o.putpixel((x + 2, y + CH - H), m.get(q, q) if y >= 10 else q)
    for x in range(6, 13): o.putpixel((x, CH - 3), [YEL[0], YEL[1], BLK[1]][x % 3])      # the scarf: bars of the two colours, an end hanging
    for y in (CH - 2, CH - 1): o.putpixel((11, y), [BLK[1], YEL[1]][y % 2])
    if k % 5 in (1, 3, 4) or k % 7 == 0:                 # a woolly hat in the two colours
        a, b = (YEL, BLK) if k % 9 else (BLK, YEL); top = min(y for y in range(CH) if any(o.getpixel((x, y))[3] > 127 for x in range(CW)))
        for y in range(top + 1, top + 6):
            for x in range(CW):
                q = o.getpixel((x, y))
                if q[3] > 127 and q != OUT and lum(q) > 18: o.putpixel((x, y), (b if y == top + 4 else a)[0 if x < 8 and y < top + 4 else 1 if x < 13 else 2])
        for x in (9, 10): o.putpixel((x, max(0, top - 1)), b[1])
    skin = None
    if k % 3 != 2:                                       # his hands up
        skin = max((q for q in face if q != OUT and q[3] > 127 and q[0] > q[2] + 20 and lum(q) > 70),
                   key=lambda q: sum(1 for y in range(6, 10) for x in range(6, 12) if c.getpixel((x, y)) == q), default=h('e0b08c'))
        for x in list(range(0, 5)) + list(range(14, 19)):
            for y in (CH - 2, CH - 1): o.putpixel((x, y), (0, 0, 0, 0))
        for a, b in ((1, 2), (16, 17)):
            for x in range(a - 1, b + 2):
                for y in range(7, CH - 2):
                    if o.getpixel((x, y))[3] < 128 or x in (a, b): o.putpixel((x, y), OUT)
            for x in (a, b):
                for y in range(8, CH - 2): o.putpixel((x, y), skin if y < 10 else ramp[1 if x == b else 0])
        for x in range(3, 16):
            if o.getpixel((x, CH - 1))[3] < 128: o.putpixel((x, CH - 1), OUT)
    if k % 3 == 0:                                       # a scarf held up between them, over his hair
        for x in range(CW):
            for y in range(2, 8): o.putpixel((x, y), OUT if y == 7 or x in (0, CW - 1) else (BLK if (x + k) % 9 < 2 else YEL)[0 if y < 5 else 1])
        for x in (1, 2, 16, 17): o.putpixel((x, 7), skin); o.putpixel((x, 8), skin)
    return o


def flag(k):
    """one flag: hoops, checks, a diagonal or halves, on its pole"""
    c = Image.new('RGBA', (FW, FH)); px, fw, fh = 17, 16, 13
    for y in range(2, FH - 6): c.putpixel((px, y), h('d8d2c4')); c.putpixel((px - 1, y), OUT)
    for i in range(fw):
        dy = round(1.3 * math.sin(i / 2.6 + k * 1.7))
        for j in range(-1, fh + 1):
            if j in (-1, fh) or i == fw - 1: q = OUT
            else:
                on = ((j * 3 // fh) % 2 == 0, (i + j) // 5 % 2 == 0, (i // 4 + j // 4) % 2 == 0, i < fw // 2)[k % 4]
                q = (YEL if on else BLK)[1 if math.cos(i / 2.6 + k * 1.7) > -.3 else 2]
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
