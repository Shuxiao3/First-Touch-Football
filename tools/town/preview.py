#!/usr/bin/env python3
"""Puts the town together the way the game does (TOWN.draw), to look at: a new club, a club with everything, every
level of every building side by side.

    python3 -I tools/town/preview.py <assets/town dir> <out dir>
"""
import json
import os
import sys

from PIL import Image, ImageDraw

D = sys.argv[1]
OUT = sys.argv[2]
M = json.load(open(os.path.join(D, 'town_meta.json')))
G = Image.open(os.path.join(D, 'town_ground.png')).convert('RGBA')
F = Image.open(os.path.join(D, 'town_front.png')).convert('RGBA')
S = Image.open(os.path.join(D, 'town_sprites.png')).convert('RGBA')
LS = Image.open(os.path.join(D, 'town_lights.png')).convert('RGBA')
C1, C2 = (214, 52, 52), (246, 246, 246)


def recolour(im):
    """the keys' every shade to the club's colours at that shade (as TOWN.recolour does)"""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a:
                continue
            if g == 0 and r > 0 and abs(b - r * 200 / 255) <= 2:
                k, c = r / 255, C1
            elif r == 0 and g > 0 and abs(b - g * 210 / 255) <= 2:
                k, c = g / 255, C2
            else:
                continue
            px[x, y] = tuple(min(255, round(v * k)) for v in c) + (a,)
    return im


S = recolour(S)


def piece(img, key, night=False, dx=0, dy=0):
    e = M['pieces'][key]
    x, y, w, h = e['s']
    img.alpha_composite(S.crop((x, y, x + w, y + h)), (e['at'][0] + dx, e['at'][1] + dy))
    if night and 'ls' in e:
        x, y, w, h = e['ls']
        img.alpha_composite(LS.crop((x, y, x + w, y + h)), (e['lat'][0] + dx, e['lat'][1] + dy))


def stadium_keys(lvl, got):
    """the stadium's pieces in drawing order"""
    def stage(side):
        s = 0
        for k in range(1, lvl + 1):
            if k == 1 and side in 'EW':
                continue
            pid = side + str(k)
            if side == 'N' or (side == 'S' and k in (2, 4, 5)) or (side in 'EW' and k in (4, 5)) or pid in got:
                s = k
        return s
    ks = ['sb%d' % lvl]
    if lvl >= 3:
        ks.append('mb%d' % lvl)
    cs = 5 if lvl >= 5 else 4
    corner = lambda cn: (cn + str(cs)) if lvl >= 4 and (cn + '4') in got else None
    order = [corner('NE'), 'N', 'E', corner('NW'), corner('SE'), 'S', 'W', corner('SW')]
    for o in order:
        if o is None:
            continue
        if len(o) == 1:
            st = stage(o)
            if st:
                ks.append(o + str(st))
        else:
            ks.append(o)
    if lvl >= 3:
        ks.append('mf%d' % lvl)
    ks.append('sg%d' % lvl)
    return ks


def town(lv, got, decos=(), night=False):
    img = G.copy()
    order = []
    def add(key_list, plot):
        gx, gy, w, d = plot
        order.append((gx + gy + w + d, key_list))
    add(stadium_keys(lv['stadium'], got), M['plots']['stadium'])
    add(['club%d' % lv['club']], M['plots']['club'])
    add(['train%d' % lv['train']], M['plots']['train'])
    add(['market%d' % lv['market']], M['plots']['market'])
    for b in ('physio', 'scouting', 'academy'):
        L = lv.get(b, 0)
        add([b + str(L) if L else ('plot_' + b if lv['club'] >= {'physio': 2, 'scouting': 2, 'academy': 3}[b] else 'lock_' + b)], M['plots'][b])
    for (k, gx, gy) in decos:
        e = M['deco'][k]
        order.append((gx + gy + e['fp'][0] + e['fp'][1], [('d', k, gx, gy)]))
    order.sort(key=lambda t: t[0])
    for _, ks in order:
        for k in ks:
            if isinstance(k, tuple):
                _, kk, gx, gy = k
                e = M['deco'][kk]
                x0 = M['ox'] + (gx - gy) * 8 + e['at'][0]
                y0 = M['oy'] + (gx + gy) * 4 + e['at'][1]
                x, y, w, h = e['s']
                img.alpha_composite(S.crop((x, y, x + w, y + h)), (round(x0), round(y0)))
            else:
                piece(img, k, night)
    img.alpha_composite(F, tuple(M['front']))
    if night:
        dark = Image.new('RGBA', img.size, (12, 18, 50, 150))
        img = Image.alpha_composite(img, dark)
        # lights again over the dark
        for _, ks in order:
            for k in ks:
                if not isinstance(k, tuple) and 'ls' in M['pieces'][k]:
                    e = M['pieces'][k]
                    x, y, w, h = e['ls']
                    img.alpha_composite(LS.crop((x, y, x + w, y + h)), tuple(e['lat']))
    return img


os.makedirs(OUT, exist_ok=True)
start = town({'stadium': 1, 'club': 1, 'train': 1, 'market': 0}, set())
start.resize((start.width * 2, start.height * 2), Image.NEAREST).save(os.path.join(OUT, 'town_start.png'))
got = {'S1', 'E2', 'W2', 'S3', 'E3', 'W3', 'NE4', 'NW4', 'SE4', 'SW4'}
decos = [('oak', 3, 26), ('bigoak', 6, 26), ('lamp', 15.5, 19), ('lamp', 15.5, 22), ('bench', 14, 25.5), ('statue', 18.6, 18.6), ('bus', 24, 26),
         ('bed', 10, 26), ('sunflowers', 20, 26), ('pine', 1, 4), ('willow', 9, 2), ('hive', 28, 26)]
full = town({'stadium': 5, 'club': 4, 'train': 4, 'market': 1, 'physio': 4, 'scouting': 3, 'academy': 3}, got, decos)
full.resize((full.width * 2, full.height * 2), Image.NEAREST).save(os.path.join(OUT, 'town_full.png'))
mid = town({'stadium': 3, 'club': 3, 'train': 3, 'market': 1, 'physio': 2, 'scouting': 2, 'academy': 0}, {'S1', 'E2', 'W2', 'S3', 'E3'}, decos[:5])
mid.resize((mid.width * 2, mid.height * 2), Image.NEAREST).save(os.path.join(OUT, 'town_mid.png'))
nt = town({'stadium': 4, 'club': 3, 'train': 4, 'market': 1, 'physio': 2, 'scouting': 1, 'academy': 1}, {'S1', 'E2', 'W2', 'S3', 'E3', 'W3', 'NE4'}, decos, night=True)
nt.resize((nt.width * 2, nt.height * 2), Image.NEAREST).save(os.path.join(OUT, 'town_night.png'))
print('ok')
