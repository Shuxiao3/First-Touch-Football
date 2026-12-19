#!/usr/bin/env python3
"""Football Classic -- THE CLUB TOWN, the career's hub: the club's grounds from above at an angle, every building drawn
here in isometric pixel art (no tilesets), at every level it can be. The game puts it together: the ground (lawn,
paths, the forest round it), each building as the club has it, the decorations where the club put them, the trees
along the front over all of it.

The world is W x H pixels, the grounds a square of GN x GN tiles (a tile 16 x 8) with the grid's (0, 0) at (OX, OY).
Every building stands on its plot (PLOTS): one picture per level, put at the same place, so the game only picks which.
The stadium is its stands, one picture per side and stage, so a stand the club hasn't built isn't there.

    python3 -I tools/town/make_town.py [out dir] [--embed-classic]
      out dir: assets/town (the sheets, and town_start.png / town_full.png / town_levels.png to look at)
      --embed-classic writes TOWN_ART and TOWN_META into classic.html
"""
import base64
import io
import json
import os
import random
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from iso import Layer, OL, K1, K1D, K2, K2D, sh, rgba, mix  # noqa: E402

W, H = 620, 344
GN = 31
OX, OY = 310, 48

# where each building stands: (gx, gy, w, d) on the grid
PLOTS = {
    'stadium': (15, 2, 15.5, 12.5),
    'club': (8, 6.6, 7, 6),
    'market': (2.6, 7.6, 4, 4),
    'train': (1.4, 16.6, 10, 6),
    'physio': (12.4, 17.2, 4, 4),
    'scouting': (19, 18.2, 4, 4),
    'academy': (24.2, 17.8, 5.5, 5),
}
PITCH = (19, 5.6, 8, 5)          # the stadium's pitch: gx, gy, long along x, wide along y

GRASS = [(108, 184, 86), (100, 176, 80)]
OUT = [(64, 134, 68), (60, 126, 64)]
PATH, PATHD = (220, 196, 146), (186, 160, 112)
STONE, STONED = (204, 202, 210), (176, 174, 186)
GLASS, LIT = (150, 204, 244), (255, 222, 132)
WHITE = (244, 244, 248)
CONC = (198, 202, 214)
METAL = (150, 158, 176)
RED = (214, 72, 58)


def layer():
    return Layer(W, H, OX, OY)


def wl(L, lit, gx, gyf, ww, z0, wh, glass=GLASS, on=True):
    """a window on a left face, lit at night"""
    L.win_l(gx, gyf, ww, z0, wh, glass)
    if lit is not None and on:
        lit.win_l(gx, gyf, ww, z0, wh, LIT, frame=None)


def wr(L, lit, gxf, gy, ww, z0, wh, glass=GLASS, on=True):
    L.win_r(gxf, gy, ww, z0, wh, sh(glass, .82))
    if lit is not None and on:
        lit.win_r(gxf, gy, ww, z0, wh, sh(LIT, .9), frame=None)


# =========================================================================================== THE GROUND
def ground(trees_front):
    """the lawn, the paths and the plaza, the fence's back two sides, the forest behind; trees_front gets the forest in
    front and the fence's front sides"""
    L = Layer(W, H, OX, OY, bg=OUT[0])
    P = L.P
    for gx in range(-40, 60):
        for gy in range(-40, 60):
            L.tile(gx, gy, 1, 1, OUT[(gx + gy) % 2])
    for gx in range(GN):
        for gy in range(GN):
            L.tile(gx, gy, 1, 1, GRASS[(gx + gy) % 2])

    def path(gx, gy, w, d, c=PATH, cd=PATHD):
        L.tile(gx, gy, w, d, c)
        L.tile(gx, gy + d - .25, w, .25, cd)
        L.tile(gx + w - .25, gy, .25, d, sh(c, .92))
    # the paths: along the front of the back row, down to the gate, along the front row
    path(1, 13, 14.5, 1.4)          # along the back row
    path(16.4, 16.6, 1.8, GN - 16.6)  # from the plaza to the gate
    path(1.4, 23.2, 28.4, 1.4)      # along the front row
    path(4.2, 11.6, 1.2, 1.4)       # the transfer office's
    path(10.8, 12.6, 1.4, .4)       # the clubhouse's step
    path(13.8, 21.2, 1.2, 2)        # the physio's
    path(20.4, 22.2, 1.2, 1)        # the scouts'
    # the plaza before the stadium: stone flags
    L.tile(15, 14.2, GN - 15.6, 2.6, STONE)
    for k in range(1, int(GN - 15.6)):
        L.gline((15 + k, 14.2), (15 + k, 16.8), STONED)
    for k in (1, 2):
        L.gline((15, 14.2 + k * .87), (GN - .6, 14.2 + k * .87), STONED)
    L.tile(15, 16.6, GN - 15.6, .2, sh(STONE, .8))
    # flower beds along the plaza's foot
    for gx in (20.4, 25.6):
        L.tile(gx, 16.9, 2.5, .7, (124, 84, 52), ol=OL)
        for k in range(5):
            x, y = P(gx + .3 + k * .45, 17.2)
            L.rect(x - 1, y - 2, x, y - 1, ((240, 90, 90), (255, 214, 74), (250, 250, 250))[k % 3])
    # the forest round the grounds: behind (drawn here) and in front (trees_front)
    R = random.Random(5)
    spots = []
    for gx in range(-30, GN + 30):
        for gy in range(-30, GN + 30):
            if 0 <= gx < GN and 0 <= gy < GN:
                continue
            if R.random() < .62:
                spots.append((gx + R.random() * .7, gy + R.random() * .7, R.choice(('round', 'round', 'dark', 'dark', 'pine', 'light')), .85 + R.random() * .5, R.randint(0, 999)))
    spots.sort(key=lambda t: t[0] + t[1])
    for (gx, gy, k, s, sd) in spots:
        x, y = P(gx, gy)
        if not (-12 < x < W + 12 and -16 < y < H + 30):
            continue
        tgt = L if (gx < GN and gy < GN and (gx < 0 or gy < 0)) else trees_front
        tgt.tree(gx, gy, s, k, sd)
    # the fence: white rails on posts; the back two sides here, the front two over everything
    def fence(F, a, b, gate=None):
        n = int(round(max(abs(b[0] - a[0]), abs(b[1] - a[1]))))
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            g0 = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0)
            g1 = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
            if gate and gate[0] <= (g0[0] if a[1] == b[1] else g0[1]) < gate[1]:
                continue
            p0, p1 = F.P(*g0), F.P(*g1)
            F.line((p0[0], p0[1] - 4), (p1[0], p1[1] - 4), (246, 246, 250))
            F.line((p0[0], p0[1] - 2), (p1[0], p1[1] - 2), (220, 222, 230))
            F.line((p0[0], p0[1]), (p0[0], p0[1] - 5), OL)
    fence(L, (0, 0), (GN, 0))
    fence(L, (0, 0), (0, GN))
    fence(trees_front, (0, GN), (GN, GN), gate=(16.2, 18.4))
    fence(trees_front, (GN, 0), (GN, GN))
    # the gate: two brick pillars and the club's arch
    for gx in (16.2, 18.4):
        trees_front.mbox(gx - .35, GN - .35, .7, .7, 16, (176, 86, 64))
        trees_front.mbox(gx - .45, GN - .45, .9, .9, 2, (220, 220, 228), z=16)
    a, b = trees_front.P(16.2, GN, 20), trees_front.P(18.4, GN, 20)
    trees_front.poly([(a[0], a[1] - 4), (b[0], b[1] - 4), (b[0], b[1] + 1), (a[0], a[1] + 1)], K1)
    trees_front.line((a[0] + 1, a[1] - 2), (b[0] - 1, b[1] - 2), K2)
    return L


# =========================================================================================== THE STADIUM
def _stand_geom(side, stage):
    """where a side's stand stands, how deep, how high (px), seats' rows; the front sides lower, so the pitch shows"""
    gx0, gy0, pw, pd = PITCH
    depth = {1: 1.2, 2: 1.8, 3: 2.3, 4: 2.3, 5: 2.7}[stage]
    hgt = {1: 7, 2: 11, 3: 18, 4: 18, 5: 27}[stage]
    gap = .5
    if side in 'SW':
        hgt = round(hgt * .55)
    if side == 'N':
        return (gx0, gy0 - gap - depth, pw, depth), hgt
    if side == 'S':
        return (gx0, gy0 + pd + gap, pw, depth), hgt
    if side == 'E':
        return (gx0 - gap - depth, gy0, depth, pd), hgt
    return (gx0 + pw + gap, gy0, depth, pd), hgt


def stand(L, lit, side, stage, terr=False):
    """one side's stand at its stage: 1 a metal bleacher, 2 a stand, 3 two tiers, 4 two tiers under a roof, 5 a third
    tier and a bigger roof"""
    (gx, gy, w, d), h = _stand_geom(side, stage)
    P = L.P
    seat, seatd = (K1, K1D) if stage > 1 else ((176, 184, 200), (140, 148, 166))
    conc = CONC if stage > 1 else METAL
    zb = 2                                            # the low wall at the pitch's side
    if side == 'N':        # the rows rise away from the pitch, toward -y: we see them
        if stage == 1:
            for k in range(4):   # the frame underneath
                x0 = gx + .3 + k * (w - .6) / 3
                L.line(P(x0, gy + d, 0), P(x0, gy, h), (90, 96, 112))
                L.line(P(x0, gy, 0), P(x0, gy, h), (90, 96, 112))
        else:
            L.mbox(gx, gy, w, .35, h, conc)                    # the back wall
            L.poly([P(gx + w, gy + d, 0), P(gx + w, gy + d, zb), P(gx + w, gy, h), P(gx + w, gy, 0)], sh(conc, .72))   # the end
        L.poly([P(gx, gy + d, zb), P(gx + w, gy + d, zb), P(gx + w, gy, h), P(gx, gy, h)], seat)
        rows = max(3, round(h / 2.2))
        for r in range(1, rows):
            t = r / rows
            yy = gy + d - d * t
            L.line(P(gx + .1, yy, zb + (h - zb) * t), P(gx + w - .1, yy, zb + (h - zb) * t), seatd)
        if stage >= 3:   # the gangway between the tiers, and the upper tier's front
            t = .45
            yy = gy + d - d * t
            L.line(P(gx, yy, zb + (h - zb) * t), P(gx + w, yy, zb + (h - zb) * t), WHITE)
            L.line(P(gx, yy, zb + (h - zb) * t + 1), P(gx + w, yy, zb + (h - zb) * t + 1), CONC)
        if stage == 5:
            t = .75
            yy = gy + d - d * t
            L.line(P(gx, yy, zb + (h - zb) * t), P(gx + w, yy, zb + (h - zb) * t), WHITE)
        for k in range(1, 5):   # stairs up through it
            x0 = gx + k * w / 5
            L.line(P(x0, gy + d, zb), P(x0, gy, h), sh(conc, 1.02))
        L.poly([P(gx, gy + d, 0), P(gx + w, gy + d, 0), P(gx + w, gy + d, zb), P(gx, gy + d, zb)], sh(conc, .9))
        L.d.polygon([P(gx, gy + d, zb), P(gx + w, gy + d, zb), P(gx + w, gy, h), P(gx, gy, h)], outline=OL)
        if stage >= 4:
            _roof(L, gx - .1, gy - .25, w + .2, d * .62, h + 6, side)
    elif side == 'E':      # rows rise toward -x: we see them, darker (they face right)
        if stage == 1:
            for k in range(4):
                y0 = gy + .3 + k * (d - .6) / 3
                L.line(P(gx + w, y0, 0), P(gx, y0, h), (90, 96, 112))
                L.line(P(gx, y0, 0), P(gx, y0, h), (90, 96, 112))
        else:
            L.mbox(gx, gy, .35, d, h, conc)
            L.poly([P(gx + w, gy + d, 0), P(gx + w, gy + d, zb), P(gx, gy + d, h), P(gx, gy + d, 0)], sh(conc, .88))
        s1, s2 = sh(seat, .82), sh(seatd, .82)
        L.poly([P(gx + w, gy, zb), P(gx + w, gy + d, zb), P(gx, gy + d, h), P(gx, gy, h)], s1)
        rows = max(3, round(h / 2.2))
        for r in range(1, rows):
            t = r / rows
            xx = gx + w - w * t
            L.line(P(xx, gy + .1, zb + (h - zb) * t), P(xx, gy + d - .1, zb + (h - zb) * t), s2)
        if stage >= 3:
            t = .45
            xx = gx + w - w * t
            L.line(P(xx, gy, zb + (h - zb) * t), P(xx, gy + d, zb + (h - zb) * t), WHITE)
        if stage == 5:
            t = .75
            xx = gx + w - w * t
            L.line(P(xx, gy, zb + (h - zb) * t), P(xx, gy + d, zb + (h - zb) * t), WHITE)
        for k in range(1, 4):
            y0 = gy + k * d / 4
            L.line(P(gx + w, y0, zb), P(gx, y0, h), sh(conc, .86))
        L.poly([P(gx + w, gy, 0), P(gx + w, gy + d, 0), P(gx + w, gy + d, zb), P(gx + w, gy, zb)], sh(conc, .74))
        L.d.polygon([P(gx + w, gy, zb), P(gx + w, gy + d, zb), P(gx, gy + d, h), P(gx, gy, h)], outline=OL)
        if stage >= 4:
            _roof(L, gx - .25, gy - .1, w * .62, d + .2, h + 6, side)
    else:                  # S and W: we see their backs, the seats a sliver over them
        conc2 = conc
        if side == 'S':
            if stage == 1:
                L.poly([P(gx, gy, zb), P(gx + w, gy, zb), P(gx + w, gy + d, h), P(gx, gy + d, h)], seat)
                for k in range(4):
                    x0 = gx + .3 + k * (w - .6) / 3
                    L.line(P(x0, gy + d, 0), P(x0, gy + d, h), (90, 96, 112))
                L.line(P(gx, gy + d, h - 2), P(gx + w, gy + d, h - 2), (90, 96, 112))
            else:
                L.poly([P(gx, gy, zb), P(gx + w, gy, zb), P(gx + w, gy + d, h), P(gx, gy + d, h)], sh(seat, 1.05))
                L.mbox(gx, gy + d - .3, w, .3, h, conc2)
                for k in range(8):   # the back wall's windows / turnstile doors
                    x0 = gx + .35 + k * (w - .7) / 8
                    L.win_l(x0, gy + d, .35, 1, max(3, h // 3), (70, 78, 104))
                if stage >= 3:
                    L.line(P(gx, gy + d, h * .55), P(gx + w, gy + d, h * .55), sh(conc2, .8))
            if stage >= 4:
                _roof(L, gx - .1, gy + d * .3, w + .2, d * .8, h + 4, side)
        else:
            if stage == 1:
                L.poly([P(gx, gy, zb), P(gx, gy + d, zb), P(gx + w, gy + d, h), P(gx + w, gy, h)], seat)
            else:
                L.poly([P(gx, gy, zb), P(gx, gy + d, zb), P(gx + w, gy + d, h), P(gx + w, gy, h)], sh(seat, 1.05))
                L.mbox(gx + w - .3, gy, .3, d, h, conc2)
                for k in range(6):
                    y0 = gy + .35 + k * (d - .7) / 6
                    L.win_r(gx + w, y0, .35, 1, max(3, h // 3), (60, 66, 90))
                if stage >= 3:
                    L.line(P(gx + w, gy, h * .55), P(gx + w, gy + d, h * .55), sh(conc2, .6))
            if stage >= 4:
                _roof(L, gx + w * .3, gy - .1, w * .8, d + .2, h + 4, side)
    if lit is not None and stage >= 4:   # the concourse lights under the roof
        if side == 'N':
            for k in range(6):
                x, y = P(gx + .6 + k * (w - 1.2) / 5, gy + .3, h + 3)
                lit.rect(x - 1, y, x, y, (255, 240, 190))


def _roof(L, gx, gy, w, d, z, side):
    """a stand's roof: a flat white sheet on posts, its edge a darker strip"""
    P = L.P
    t = 2
    roof = (236, 238, 246)
    L.box(gx, gy, w, d, t, roof, sh(roof, .84), sh(roof, .7), z=z)
    # the posts at its front edge
    if side == 'N':
        for k in range(5):
            x = gx + .4 + k * (w - .8) / 4
            L.line(P(x, gy + d, z), P(x, gy + d, z - 6), (120, 126, 146))
    elif side == 'E':
        for k in range(4):
            y = gy + .4 + k * (d - .8) / 3
            L.line(P(gx + w, y, z), P(gx + w, y, z - 6), (120, 126, 146))


def corner(L, lit, cn, stage):
    """a corner filled in (level 4), and its top tier (5): a block of seats facing the pitch"""
    gx0, gy0, pw, pd = PITCH
    dep = {4: 2.3, 5: 2.7}[stage]
    gap = .5
    h = {4: 18, 5: 27}[stage]
    xs = {'NE': gx0 - gap - dep, 'SE': gx0 - gap - dep, 'NW': gx0 + pw + gap, 'SW': gx0 + pw + gap}[cn]
    ys = {'NE': gy0 - gap - dep, 'NW': gy0 - gap - dep, 'SE': gy0 + pd + gap, 'SW': gy0 + pd + gap}[cn]
    front = cn in ('SE', 'SW', 'NW')
    hh = round(h * .55) if cn == 'SW' else (round(h * .78) if front else h)
    P = L.P
    w = d = dep
    if cn == 'NE':
        L.mbox(xs, ys, w, d, hh, CONC, top=sh(K1, .95))
        for r in range(1, 6):
            L.gline((xs + r * w / 6, ys + .05), (xs + r * w / 6, ys + d), K1D, hh)
    else:
        L.mbox(xs, ys, w, d, hh, CONC, top=sh(K1, .95))
        if cn == 'NW':
            for k in range(3):
                L.win_r(xs + w, ys + .4 + k * .8, .4, 1, hh // 3, (60, 66, 90))
        if cn == 'SE':
            for k in range(3):
                L.win_l(xs + .4 + k * .8, ys + d, .4, 1, hh // 3, (70, 78, 104))
        if cn == 'SW':
            L.win_l(xs + .5, ys + d, .5, 1, max(3, hh // 3), (70, 78, 104))
            L.win_r(xs + w, ys + .5, .5, 1, max(3, hh // 3), (60, 66, 90))
    if stage == 5:
        L.box(xs - .1, ys - .1, w + .2, d + .2, 2, (236, 238, 246), z=hh + 5)


def stadium_base(L, lit, lvl):
    """the pitch, its apron and what's round it at a level: grass and a rail at 1 and 2, a concourse at 3 up"""
    gx0, gy0, pw, pd = PITCH
    P = L.P
    sx, sy, sw, sd = PLOTS['stadium']
    if lvl >= 3:
        L.tile(sx + .2, sy + .2, sw - .4, sd - .4, (188, 186, 196), ol=OL)
        for k in range(1, int(sw)):
            L.gline((sx + .2 + k, sy + .2), (sx + .2 + k, sy + sd - .2), (174, 172, 184))
    L.tile(gx0 - .5, gy0 - .5, pw + 1, pd + 1, (84, 162, 74), ol=OL)
    for i in range(int(pw)):
        L.tile(gx0 + i, gy0, 1, pd, (96, 180, 82) if i % 2 == 0 else (88, 168, 76))
    wht = (246, 248, 240)
    c = [(gx0 + .15, gy0 + .15), (gx0 + pw - .15, gy0 + .15), (gx0 + pw - .15, gy0 + pd - .15), (gx0 + .15, gy0 + pd - .15)]
    for i in range(4):
        L.gline(c[i], c[(i + 1) % 4], wht)
    L.gline((gx0 + pw / 2, gy0 + .15), (gx0 + pw / 2, gy0 + pd - .15), wht)
    cx, cy = P(gx0 + pw / 2, gy0 + pd / 2)
    L.d.ellipse([cx - 9, cy - 4, cx + 9, cy + 4], outline=rgba(wht))
    for (ax, s) in ((gx0 + .15, 1), (gx0 + pw - .15, -1)):   # the boxes and the goals
        a, b = gy0 + pd / 2 - 1.4, gy0 + pd / 2 + 1.4
        L.gline((ax, a), (ax + s * 1.2, a), wht)
        L.gline((ax + s * 1.2, a), (ax + s * 1.2, b), wht)
        L.gline((ax + s * 1.2, b), (ax, b), wht)
        g0, g1 = P(ax, gy0 + pd / 2 - .55), P(ax, gy0 + pd / 2 + .55)
        L.line(g0, (g0[0], g0[1] - 5), wht)
        L.line(g1, (g1[0], g1[1] - 5), wht)
        L.line((g0[0], g0[1] - 5), (g1[0], g1[1] - 5), wht)
    if lvl <= 2:   # a rail round it, and a ticket hut by the plaza
        for (a, b) in (((gx0 - .5, gy0 - .5), (gx0 + pw + .5, gy0 - .5)), ((gx0 - .5, gy0 - .5), (gx0 - .5, gy0 + pd + .5)),
                       ((gx0 - .5, gy0 + pd + .5), (gx0 + pw + .5, gy0 + pd + .5)), ((gx0 + pw + .5, gy0 - .5), (gx0 + pw + .5, gy0 + pd + .5))):
            p0, p1 = P(*a), P(*b)
            L.line((p0[0], p0[1] - 3), (p1[0], p1[1] - 3), (236, 238, 244))


def stadium_front(L, lit, lvl):
    """what stands in front of the stands: the entrance and its board (the game writes the ground's name on it), the
    floodlights at 3 up"""
    gx0, gy0, pw, pd = PITCH
    P = L.P
    if lvl >= 3:
        for (fx, fy) in ((gx0 + pw + 3.2, gy0 + pd + 2.9), (gx0 - 3.4, gy0 + pd + 2.9)):
            L.mast(fx, fy, {3: 40, 4: 50, 5: 60}[lvl], lit)
        if lit is not None:   # the pitch under the lights
            glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(glow).polygon([P(gx0, gy0), P(gx0 + pw, gy0), P(gx0 + pw, gy0 + pd), P(gx0, gy0 + pd)], fill=(150, 230, 120, 120))
            lit.im.alpha_composite(glow)


def stadium_back_masts(L, lit, lvl):
    gx0, gy0, pw, pd = PITCH
    if lvl >= 3:
        for (fx, fy) in ((gx0 - 3.4, gy0 - 3.2), (gx0 + pw + 3.2, gy0 - 3.2)):
            L.mast(fx, fy, {3: 40, 4: 50, 5: 60}[lvl], lit)


def stadium_gate(L, lit, lvl):
    """the entrance on the plaza: a turnstile block with the name board over it (bigger at each level)"""
    P = L.P
    gx, gy = 21.3, 15.2
    w = {1: 3.2, 2: 3.2, 3: 3.4, 4: 3.6, 5: 4}[lvl]
    h = {1: 7, 2: 8, 3: 10, 4: 11, 5: 13}[lvl]
    mat = (140, 96, 62) if lvl <= 2 else ((176, 86, 64) if lvl <= 3 else (214, 216, 226))
    L.mbox(gx, gy - .9, w, .9, h, mat)
    for k in range(3):
        L.win_l(gx + .35 + k * (w - .7) / 3, gy, (w - .7) / 3 - .25, 0, h - 3, (66, 70, 96))
    # where the game puts the board with the ground's name: over the block's middle
    x, y = P(gx + w / 2, gy - .45, h)
    return {'sign': [x, y - 1]}


# =========================================================================================== THE CLUBHOUSE
def clubhouse(L, lit, lvl):
    """1 the shed, 2 the cabin, 3 the clubhouse, 4 the hall; returns where the crest goes (the game paints it)"""
    gx, gy, w, d = PLOTS['club']
    P = L.P
    if lvl == 1:
        bx, by, bw, bd = gx + 2, gy + 1.8, 3, 2.4
        L.shadow(bx, by, bw, bd)
        wood = (130, 86, 56)
        L.mbox(bx, by, bw, bd, 11, wood)
        L.courses_l(bx, by + bd, bw, 0, 11, sh(wood, .8), 2)
        L.courses_r(bx + bw, by, bd, 0, 11, sh(wood, .6), 2)
        L.gable(bx, by, bw, bd, 11, 6, (88, 90, 104), sh(wood, .7))
        L.win_l(bx + 1.1, by + bd, .9, 0, 8, (92, 62, 40))     # the door
        L.line(P(bx + 1.55, by + bd, 0), P(bx + 1.55, by + bd, 8), OL)
        wr(L, lit, bx + bw, by + .7, .9, 4, 4)
        x, y = P(bx + 2.6, by + bd, 7)
        return {'crest': [x - 4, y - 6, 1]}
    if lvl == 2:
        bx, by, bw, bd = gx + 1.2, gy + 1.2, 4.6, 3.4
        L.shadow(bx, by, bw, bd)
        log = (164, 108, 64)
        L.mbox(bx, by, bw, bd, 13, log)
        L.courses_l(bx, by + bd, bw, 0, 13, sh(log, .72), 2)
        L.courses_r(bx + bw, by, bd, 0, 13, sh(log, .56), 2)
        # the porch along the front
        L.tile(bx - .2, by + bd, bw + .4, .9, (150, 104, 66), z=1, ol=OL)
        L.gable(bx, by, bw, bd, 13, 8, (120, 74, 52), sh(log, .76), over=.35)
        L.box(bx - .1, by + bd + .1, bw + .2, .9, 1, (112, 70, 48), z=12)
        for k in (0, 1, 2, 3):
            x0 = bx + .1 + k * (bw - .2) / 3
            L.line(P(x0, by + bd + .9, 1), P(x0, by + bd + .9, 12), (96, 62, 40))
        L.win_l(bx + 2, by + bd, .9, 1, 8, (96, 60, 38))
        wl(L, lit, bx + .6, by + bd, .9, 4, 5)
        wl(L, lit, bx + 3.2, by + bd, .9, 4, 5)
        wr(L, lit, bx + bw, by + 1.2, 1, 4, 5)
        # a chimney
        L.mbox(bx + .6, by + .6, .6, .6, 8, (150, 150, 160), z=16)
        x, y = P(bx + bw / 2, by + bd + .9, 24)
        return {'crest': [x - 4, y - 2, 1]}
    if lvl == 3:
        bx, by, bw, bd = gx + .6, gy + .8, 5.8, 4.2
        L.shadow(bx, by, bw, bd)
        brick = (184, 86, 62)
        L.mbox(bx, by, bw, bd, 22, brick)
        L.courses_l(bx, by + bd, bw, 0, 22, sh(brick, .86), 3)
        L.courses_r(bx + bw, by, bd, 0, 22, sh(brick, .62), 3)
        L.box(bx, by, bw, bd, 1, sh(WHITE, .95), z=10, ol=None)
        L.gable(bx, by, bw, bd, 22, 10, (74, 88, 122), sh(brick, .74), over=.3)
        for i in range(5):
            if i == 2:
                continue
            for z in (3, 13):
                wl(L, lit, bx + .4 + i * 1.08, by + bd, .7, z, 6)
        L.win_l(bx + 2.55, by + bd, .7, 0, 9, (70, 46, 34))
        L.tile(bx + 2.2, by + bd, 1.4, .5, (210, 210, 218), ol=OL)
        for k in range(3):
            for z in (3, 13):
                wr(L, lit, bx + bw, by + .5 + k * 1.3, .7, z, 6)
        # the club's flag on the roof
        x, y = P(bx + bw / 2 + .5, by + bd / 2, 32)
        L.flag(x, y, K1, K2, 14)
        x, y = P(bx + 2.9, by + bd, 20)
        return {'crest': [x - 4, y - 7, 1]}
    # 4: the hall: a long two-storey front, a porch of columns, a clock tower
    bx, by, bw, bd = gx, gy + .4, 7, 5
    L.shadow(bx, by, bw, bd)
    stone = (226, 214, 190)
    L.mbox(bx, by, bw, bd, 24, stone)
    L.courses_l(bx, by + bd, bw, 0, 24, sh(stone, .9), 4)
    L.courses_r(bx + bw, by, bd, 0, 24, sh(stone, .7), 4)
    L.hip(bx, by, bw, bd, 24, 10, (66, 80, 116), over=.3)
    for i in range(6):
        if i in (2, 3):
            continue
        for z in (4, 14):
            wl(L, lit, bx + .4 + i * 1.12, by + bd, .7, z, 7)
    for k in range(4):
        for z in (4, 14):
            wr(L, lit, bx + bw, by + .4 + k * 1.15, .7, z, 7)
    # the porch: steps, columns and a pediment
    px0 = bx + 2.2
    L.tile(px0 - .3, by + bd, 3.2, .9, (210, 206, 200), ol=OL)
    L.box(px0 - .2, by + bd, 2.8, .8, 2, (238, 234, 224), z=19)
    for k in range(4):
        x0 = px0 + k * .8
        L.box(x0, by + bd + .4, .25, .25, 19, (246, 242, 232), z=0)
    L.win_l(px0 + .9, by + bd, .8, 0, 10, (70, 46, 34))
    a, b, c = P(px0 - .2, by + bd + .8, 21), P(px0 + 2.6, by + bd + .8, 21), P(px0 + 1.2, by + bd + .8, 27)
    L.poly([a, b, c], (246, 242, 232))
    # the clock tower
    L.mbox(bx + 2.9, by + 1.6, 1.2, 1.2, 14, stone, z=30)
    L.hip(bx + 2.9, by + 1.6, 1.2, 1.2, 44, 9, (66, 80, 116), over=.15)
    x, y = P(bx + 3.5, by + 2.8, 38)
    L.d.ellipse([x - 3, y - 3, x + 3, y + 2], fill=(250, 248, 236, 255), outline=OL)
    L.px(x, y - 1, OL)
    L.px(x + 1, y - 1, OL)
    x, y = P(bx + 3.6, by + 2.2, 58)
    L.flag(x, y, K1, K2, 10)
    x, y = P(px0 + 1.2, by + bd + .8, 25)
    return {'crest': [x - 4, y - 6, 1]}


# =========================================================================================== TRAINING
def training(L, lit, lvl):
    """1 a rough pitch, 2 marked out with goals and a hut, 3 a fence, a dugout, 4 floodlights and a gym"""
    gx, gy, w, d = PLOTS['train']
    P = L.P
    fx, fy, fw, fd = gx + .3, gy + .5, 7.2, 4.8
    grass = (110, 172, 76) if lvl == 1 else (92, 172, 78)
    L.tile(fx - .2, fy - .2, fw + .4, fd + .4, sh(grass, .86), ol=OL)
    L.tile(fx, fy, fw, fd, grass)
    if lvl == 1:
        R = random.Random(3)
        for _ in range(14):
            gxx, gyy = fx + R.random() * fw, fy + R.random() * fd
            L.tile(gxx, gyy, .5, .4, (150, 140, 86))
    else:
        for i in range(0, int(fw), 2):
            L.tile(fx + i, fy, 1, fd, sh(grass, 1.08))
        c = [(fx + .2, fy + .2), (fx + fw - .2, fy + .2), (fx + fw - .2, fy + fd - .2), (fx + .2, fy + fd - .2)]
        for i in range(4):
            L.gline(c[i], c[(i + 1) % 4], WHITE)
        L.gline((fx + fw / 2, fy + .2), (fx + fw / 2, fy + fd - .2), WHITE)
    for (ax, s) in ((fx + .2, 1), (fx + fw - .2, -1)):
        g0, g1 = P(ax, fy + fd / 2 - .5), P(ax, fy + fd / 2 + .5)
        L.line(g0, (g0[0], g0[1] - 5), WHITE)
        L.line(g1, (g1[0], g1[1] - 5), WHITE)
        L.line((g0[0], g0[1] - 5), (g1[0], g1[1] - 5), WHITE)
    # cones, and men at it
    for k, (cx, cy) in enumerate(((fx + 1.6, fy + 1.2), (fx + 2.2, fy + 2), (fx + 2.8, fy + 2.8), (fx + 5.2, fy + 1.4), (fx + 5.6, fy + 3.6))):
        x, y = P(cx, cy)
        L.px(x, y, (255, 140, 40))
        L.px(x, y - 1, (255, 190, 90))
    for (px_, py_) in ((fx + 1.4, fy + 2.6), (fx + 3, fy + 1.6), (fx + 4.4, fy + 3.2), (fx + 5.2, fy + 2.2), (fx + 6.2, fy + 3)):
        L.person(px_, py_, K1)
    hx, hy = fx + fw + .4, fy + .3
    if lvl >= 2:   # the coaches' hut
        L.mbox(hx, hy, 1.8, 1.6, 9, (222, 214, 192))
        L.gable_y(hx, hy, 1.8, 1.6, 9, 4, (82, 96, 128), (204, 196, 172))
        L.win_l(hx + .5, hy + 1.6, .7, 0, 6, (96, 66, 44))
        wr(L, lit, hx + 1.8, hy + .5, .6, 3, 4)
    if lvl >= 3:   # a low fence round it, a dugout
        for (a, b) in (((fx - .4, fy + fd + .4), (fx + fw + .4, fy + fd + .4)), ((fx + fw + .4, fy + 2.2), (fx + fw + .4, fy + fd + .4))):
            p0, p1 = P(*a), P(*b)
            L.line((p0[0], p0[1] - 3), (p1[0], p1[1] - 3), (236, 238, 244))
            L.line((p0[0], p0[1] - 1), (p1[0], p1[1] - 1), (196, 200, 212))
        L.box(fx + 2.6, fy - .9, 2, .6, 5, (230, 232, 240))
        L.poly([P(fx + 2.6, fy - .3, 1), P(fx + 4.6, fy - .3, 1), P(fx + 4.6, fy - .3, 4), P(fx + 2.6, fy - .3, 4)], (60, 66, 96))
    if lvl >= 4:   # the gym: glass on a white frame, and floodlights
        L.mbox(hx, hy + 2.2, 2, 2.4, 13, (236, 238, 244))
        for k in range(2):
            wl(L, lit, hx + .25 + k * .9, hy + 4.6, .7, 2, 8)
        for k in range(2):
            wr(L, lit, hx + 2, hy + 2.5 + k * 1.05, .8, 2, 8)
        L.box(hx - .1, hy + 2.1, 2.2, 2.6, 1, (196, 200, 214), z=13)
        for (mx, my) in ((fx - .5, fy - .5), (fx + fw + .5, fy + fd + .5), (fx - .5, fy + fd + .5)):
            L.mast(mx, my, 30, lit)
    # (a mast at the back corner too, drawn first: see training_back)


# =========================================================================================== THE OTHER BUILDINGS
def physio(L, lit, lvl):
    """1 a white cabin with a red cross, 2 the clinic, 3 a wing and a pool, 4 a medical centre"""
    gx, gy, w, d = PLOTS['physio']
    P = L.P
    wh = (240, 242, 248)
    if lvl == 1:
        bx, by, bw, bd = gx + .8, gy + .9, 2.4, 2
        L.shadow(bx, by, bw, bd)
        L.mbox(bx, by, bw, bd, 10, wh)
        L.box(bx - .05, by - .05, bw + .1, bd + .1, 1, (190, 196, 210), z=10)
        L.win_l(bx + .3, by + bd, .7, 0, 7, (150, 156, 176))
        wl(L, lit, bx + 1.4, by + bd, .7, 3, 4)
        x, y = P(bx + bw, by + bd / 2, 6)
        _cross(L, x, y)
        return
    bx, by, bw, bd = gx + .3, gy + .4, 3.4, 3.2
    hgt = 12 if lvl == 2 else 13
    if lvl == 4:
        bx, by, bw, bd, hgt = gx, gy, 4, 3.8, 22
    L.shadow(bx, by, bw, bd)
    if lvl == 3:   # a glass wing on its left: the rehab gym
        L.mbox(bx - .2, by + 1.2, 1.4, bd - 1, 9, (236, 240, 246))
        wl(L, lit, bx - .05, by + bd + .2, 1.1, 1, 6)
        bx, bw = bx + 1.2, bw - .6
    L.mbox(bx, by, bw, bd, hgt, wh)
    L.box(bx - .05, by - .05, bw + .1, bd + .1, 2, (176, 186, 204), z=hgt)
    L.win_l(bx + .4, by + bd, 1.1, 0, 8, (120, 170, 210))
    L.line(P(bx + .95, by + bd, 0), P(bx + .95, by + bd, 8), OL)
    for k in range(2):
        wl(L, lit, bx + 1.9 + k * .8, by + bd, .55, 3, 5)
    for k in range(3):
        wr(L, lit, bx + bw, by + .4 + k * ((bd - .8) / 3 + .1), .6, 3, 5)
    if lvl == 4:
        for i in range(4):
            wl(L, lit, bx + .35 + i * .95, by + bd, .6, 12, 6)
        for k in range(3):
            wr(L, lit, bx + bw, by + .4 + k * 1.1, .7, 12, 6)
    x, y = P(bx + bw, by + bd / 2, hgt - 5)
    _cross(L, x, y)


def _cross(L, x, y):
    L.rect(x - 1, y - 3, x + 1, y + 3, RED)
    L.rect(x - 3, y - 1, x + 3, y + 1, RED)


def scouting(L, lit, lvl):
    """1 a timber hut, 2 a lookout on top, 3 an office with a dish"""
    gx, gy, w, d = PLOTS['scouting']
    P = L.P
    wood = (162, 112, 66)
    if lvl < 3:
        bx, by, bw, bd = gx + .6, gy + .7, 2.8, 2.4
        L.shadow(bx, by, bw, bd)
        L.mbox(bx, by, bw, bd, 10, wood)
        L.courses_l(bx, by + bd, bw, 0, 10, sh(wood, .78), 2)
        L.courses_r(bx + bw, by, bd, 0, 10, sh(wood, .58), 2)
        L.gable(bx, by, bw, bd, 10, 5, (96, 70, 50), sh(wood, .72))
        L.win_l(bx + .3, by + bd, .7, 0, 7, (96, 62, 40))
        wl(L, lit, bx + 1.5, by + bd, .8, 3, 4)
        wr(L, lit, bx + bw, by + .8, .8, 3, 4)
        if lvl == 2:   # the lookout
            L.mbox(bx + 1, by + .7, 1, 1, 7, sh(wood, .9), z=15)
            L.gable(bx + 1, by + .7, 1, 1, 22, 3, (96, 70, 50), sh(wood, .7), over=.2)
            x, y = P(bx + 2, by + 1.2, 19)
            L.rect(x - 4, y - 1, x - 1, y, (40, 44, 60))     # binoculars on the rail
        return
    bx, by, bw, bd = gx + .2, gy + .3, 3.6, 3.2
    L.shadow(bx, by, bw, bd)
    stone = (178, 172, 160)
    L.mbox(bx, by, bw, bd, 16, stone)
    L.courses_l(bx, by + bd, bw, 0, 16, sh(stone, .88), 3)
    L.gable(bx, by, bw, bd, 16, 6, (74, 88, 122), sh(stone, .76))
    L.win_l(bx + .3, by + bd, .7, 0, 8, (96, 62, 40))
    for k in range(2):
        wl(L, lit, bx + 1.4 + k * 1, by + bd, .6, 4, 6)
    for k in range(2):
        wr(L, lit, bx + bw, by + .5 + k * 1.3, .7, 4, 6)
    # the dish
    x, y = P(bx + 1, by + 1, 24)
    L.d.ellipse([x - 5, y - 4, x + 3, y + 2], fill=(236, 238, 244, 255), outline=OL)
    L.d.ellipse([x - 3, y - 2, x + 1, y], fill=(200, 204, 216, 255))
    L.line((x - 1, y + 2), (x + 1, y + 5), (90, 96, 112))


def academy(L, lit, lvl):
    """1 a portakabin and a little pitch, 2 a school, 3 a school with a wing and a bigger pitch"""
    gx, gy, w, d = PLOTS['academy']
    P = L.P
    # the little pitch in front
    pgx, pgy, pw, pd = gx + .3, gy + 2.6, (3.4 if lvl < 3 else 4.6), 2.2
    L.tile(pgx, pgy, pw, pd, (96, 176, 80), ol=OL)
    c = [(pgx + .15, pgy + .15), (pgx + pw - .15, pgy + .15), (pgx + pw - .15, pgy + pd - .15), (pgx + .15, pgy + pd - .15)]
    for i in range(4):
        L.gline(c[i], c[(i + 1) % 4], WHITE)
    L.gline((pgx + pw / 2, pgy + .15), (pgx + pw / 2, pgy + pd - .15), WHITE)
    for (px_, py_) in ((pgx + .9, pgy + 1), (pgx + 2.2, pgy + 1.4)):
        L.person(px_, py_, K2)
    if lvl == 1:
        bx, by, bw, bd = gx + .4, gy + .2, 3, 1.6
        L.mbox(bx, by, bw, bd, 8, (226, 222, 200))
        L.box(bx - .05, by - .05, bw + .1, bd + .1, 1, (170, 176, 190), z=8)
        L.win_l(bx + .3, by + bd, .6, 0, 6, (110, 90, 70))
        for k in range(2):
            wl(L, lit, bx + 1.2 + k * .8, by + bd, .55, 3, 3)
        return
    bx, by, bw, bd = gx + .3, gy, 3.4, 2.2
    brick = (196, 112, 76)
    if lvl == 3:
        bx, bw = gx, 5
    L.mbox(bx, by, bw, bd, 14, brick)
    L.courses_l(bx, by + bd, bw, 0, 14, sh(brick, .86), 3)
    L.courses_r(bx + bw, by, bd, 0, 14, sh(brick, .62), 3)
    L.gable(bx, by, bw, bd, 14, 6, (78, 108, 84), sh(brick, .74))
    L.win_l(bx + bw / 2 - .35, by + bd, .7, 0, 8, (90, 60, 40))
    for k in range(int(bw) - 1):
        if abs(bx + .4 + k * 1.0 + .3 - (bx + bw / 2)) < .6:
            continue
        wl(L, lit, bx + .4 + k * 1.0, by + bd, .55, 4, 6)
    wr(L, lit, bx + bw, by + .7, .8, 4, 6)
    x, y = P(bx + bw / 2, by + bd / 2, 22)
    L.flag(x, y, K2, K1, 9)


def market(L, lit, lvl):
    """the agents' office: glass and white, the club's sign; shut (lvl 0), its blinds down"""
    gx, gy, w, d = PLOTS['market']
    P = L.P
    bx, by, bw, bd = gx + .3, gy + .4, 3.2, 3
    L.shadow(bx, by, bw, bd)
    frame = (224, 228, 238)
    L.mbox(bx, by, bw, bd, 15, frame)
    gl = GLASS if lvl else (126, 134, 156)
    for i in range(3):
        L.win_l(bx + .25 + i * 1, by + bd, .8, 2, 11, gl)
        if lit is not None and lvl:
            lit.win_l(bx + .25 + i * 1, by + bd, .8, 2, 11, LIT, frame=None)
        if not lvl:
            for z in range(4, 13, 2):
                L.line(P(bx + .3 + i * 1, by + bd, z), P(bx + .95 + i * 1, by + bd, z), (104, 110, 132))
    for i in range(3):
        L.win_r(bx + bw, by + .2 + i * .95, .75, 2, 11, sh(gl, .82))
        if lit is not None and lvl:
            lit.win_r(bx + bw, by + .2 + i * .95, .75, 2, 11, sh(LIT, .9), frame=None)
    L.box(bx - .1, by - .1, bw + .2, bd + .2, 2, (150, 160, 184), z=15)
    # the sign on the roof: a $ on gold
    x, y = P(bx + bw / 2 + .4, by + bd / 2 - .3, 17)
    L.rect(x - 7, y - 9, x + 7, y, (255, 206, 64), OL)
    L.rect(x - 6, y - 8, x + 6, y - 7, (255, 232, 140))
    d = L.d
    for (a, b) in (((x - 2, y - 7), (x + 2, y - 7)), ((x - 2, y - 7), (x - 2, y - 5)), ((x - 2, y - 5), (x + 2, y - 5)), ((x + 2, y - 5), (x + 2, y - 3)), ((x - 2, y - 3), (x + 2, y - 3))):
        d.line([a, b], fill=OL)
    d.line([(x, y - 8), (x, y - 2)], fill=OL)


def plot(L, lit, bid, locked):
    """a building's plot before it's up: dug, with pegs and tape and a board (lvl 0); roped-off grass when the
    clubhouse isn't big enough yet"""
    gx, gy, w, d = PLOTS[bid]
    P = L.P
    if bid == 'train':
        return
    m = .4
    if not locked:
        L.tile(gx + m, gy + m, w - 2 * m, d - 2 * m, (176, 146, 102), ol=OL)
        R = random.Random(len(bid))
        for _ in range(int(w * d * 1.4)):
            L.tile(gx + m + R.random() * (w - 2 * m - .3), gy + m + R.random() * (d - 2 * m - .3), .3, .2, (156, 126, 86))
    corners = [(gx + m, gy + m), (gx + w - m, gy + m), (gx + w - m, gy + d - m), (gx + m, gy + d - m)]
    tape = (255, 206, 64) if not locked else (236, 236, 240)
    for i in range(4):
        a, b = P(*corners[i]), P(*corners[(i + 1) % 4])
        L.line((a[0], a[1] - 4), (b[0], b[1] - 4), tape)
    for c in corners:
        x, y = P(*c)
        L.line((x, y), (x, y - 5), (120, 86, 56))
    if not locked:   # the board: what it'll be
        x, y = P(gx + w / 2, gy + d - m)
        L.line((x - 4, y), (x - 4, y - 9), (110, 76, 48))
        L.line((x + 4, y), (x + 4, y - 9), (110, 76, 48))
        L.rect(x - 7, y - 15, x + 7, y - 8, (250, 250, 244), OL)
        L.rect(x - 5, y - 13, x + 5, y - 13, (210, 90, 70))
        L.rect(x - 5, y - 11, x + 2, y - 11, (150, 150, 160))


# =========================================================================================== DECORATIONS
DECOS = {   # k: (w, d) in tiles
    'oak': (1, 1), 'bigoak': (2, 2), 'maple': (1, 1), 'maple_gr': (1, 1), 'willow': (2, 2), 'pine': (1, 1), 'spruce': (1, 1),
    'round': (1, 1), 'autumn': (1, 1), 'cone': (1, 1), 'bush': (1, 1), 'fir': (1, 1), 'sapling': (1, 1),
    'sunflowers': (1, 1), 'yellow': (1, 1), 'blue': (1, 1), 'bed': (2, 1), 'pot': (1, 1), 'plant': (1, 1),
    'pumpkins': (1, 1), 'scarecrow': (1, 1), 'hay': (1, 1), 'hive': (1, 1),
    'lamp': (1, 1), 'bench': (1, 1), 'gbench': (1, 1), 'bin': (1, 1), 'bikes': (2, 1), 'statue': (2, 2), 'bus': (3, 1)}


def deco(L, lit, k, gx, gy):
    """one decoration on the tile(s) from (gx, gy)"""
    w, d = DECOS[k]
    P = L.P
    cx, cy = gx + w / 2, gy + d / 2
    dd = L.d
    if k in ('oak', 'round', 'maple', 'maple_gr', 'autumn', 'sapling', 'bigoak', 'willow', 'pine', 'spruce', 'fir', 'cone'):
        kind = {'oak': 'round', 'round': 'light', 'maple': 'maple', 'maple_gr': 'dark', 'autumn': 'autumn', 'sapling': 'light',
                'bigoak': 'dark', 'willow': 'light', 'pine': 'pine', 'spruce': 'pine', 'fir': 'pine', 'cone': 'pine'}[k]
        s = {'oak': 1.15, 'round': 1, 'maple': 1.1, 'maple_gr': 1.1, 'autumn': 1.05, 'sapling': .6, 'bigoak': 1.9, 'willow': 1.6,
             'pine': 1.2, 'spruce': 1.45, 'fir': .95, 'cone': .8}[k]
        if k == 'willow':
            x, y = P(cx, cy)
            dd.ellipse([x - 9, y - 3, x + 9, y + 3], fill=(20, 60, 34, 100))
            dd.rectangle([x - 1, y - 12, x + 1, y], fill=(110, 72, 44, 255))
            dd.ellipse([x - 12, y - 28, x + 12, y - 8], fill=(98, 168, 72, 255), outline=OL)
            for i in range(-10, 11, 3):
                dd.line([(x + i, y - 16), (x + i * 1.1, y - 4 + abs(i) // 3)], fill=(84, 150, 62, 255))
                dd.line([(x + i + 1, y - 18), (x + i * 1.1 + 1, y - 7 + abs(i) // 3)], fill=(140, 200, 104, 255))
            return
        if k == 'cone':
            x, y = P(cx, cy)
            dd.ellipse([x - 4, y - 2, x + 4, y + 2], fill=(20, 60, 34, 100))
            L.poly([(x - 4, y - 1), (x + 4, y - 1), (x, y - 16)], (44, 120, 70))
            dd.line([(x - 2, y - 3), (x - 1, y - 12)], fill=(80, 160, 100, 255))
            return
        L.tree(cx, cy, s, kind, seed=len(k))
        return
    if k == 'bush':
        L.bush(cx, cy, (60, 144, 66), 1.3)
        return
    if k in ('sunflowers', 'yellow', 'blue'):
        cols = {'sunflowers': ((255, 210, 40), (120, 80, 30)), 'yellow': ((255, 228, 80), (255, 250, 200)), 'blue': ((96, 140, 240), (200, 220, 255))}[k]
        L.tile(gx + .15, gy + .15, .7, .7, (110, 82, 52), ol=OL)
        R = random.Random(len(k))
        for i in range(7):
            x, y = P(gx + .25 + R.random() * .5, gy + .25 + R.random() * .5)
            hh = 6 if k == 'sunflowers' else 3
            dd.line([(x, y), (x, y - hh)], fill=(60, 130, 60, 255))
            dd.rectangle([x - 1, y - hh - 1, x + 1, y - hh + 1], fill=rgba(cols[0]))
            dd.point((x, y - hh), fill=rgba(cols[1]))
        return
    if k == 'bed':
        L.mbox(gx + .1, gy + .15, 1.8, .7, 3, (150, 110, 80))
        R = random.Random(9)
        for i in range(10):
            x, y = P(gx + .25 + R.random() * 1.5, gy + .3 + R.random() * .45, 3)
            dd.rectangle([x - 1, y - 2, x, y - 1], fill=rgba(((240, 80, 90), (255, 214, 74), (250, 250, 250), (200, 110, 220))[i % 4]))
        return
    if k in ('pot', 'plant'):
        s = 1.3 if k == 'pot' else .9
        x, y = P(cx, cy)
        r = round(3 * s)
        L.poly([(x - r, y - 2 * r), (x + r, y - 2 * r), (x + r - 1, y), (x - r + 1, y)], (196, 108, 70))
        L.line((x - r, y - 2 * r), (x + r, y - 2 * r), (226, 150, 110))
        dd.ellipse([x - r - 1, y - 2 * r - 2 * r - 2, x + r + 1, y - 2 * r + 1], fill=(64, 150, 70, 255), outline=OL)
        dd.ellipse([x - r + 1, y - 4 * r, x, y - 2 * r - 2], fill=(110, 190, 96, 255))
        return
    if k == 'pumpkins':
        for (ox_, oy_) in ((.3, .4), (.65, .55), (.45, .75)):
            x, y = P(gx + ox_, gy + oy_)
            dd.ellipse([x - 3, y - 4, x + 3, y], fill=(236, 128, 40, 255), outline=OL)
            dd.line([(x, y - 4), (x, y - 5)], fill=(70, 120, 50, 255))
        return
    if k == 'scarecrow':
        x, y = P(cx, cy)
        dd.line([(x, y), (x, y - 16)], fill=(110, 76, 48, 255))
        dd.line([(x - 6, y - 11), (x + 6, y - 11)], fill=(110, 76, 48, 255))
        dd.rectangle([x - 3, y - 12, x + 3, y - 6], fill=(70, 110, 180, 255), outline=OL)
        dd.ellipse([x - 3, y - 18, x + 3, y - 12], fill=(236, 210, 140, 255), outline=OL)
        dd.polygon([(x - 5, y - 17), (x + 5, y - 17), (x, y - 22)], fill=(150, 104, 60, 255), outline=OL)
        return
    if k == 'hay':
        x, y = P(cx, cy)
        dd.ellipse([x - 6, y - 9, x + 6, y + 1], fill=(232, 196, 92, 255), outline=OL)
        for i in (-3, 0, 3):
            dd.line([(x + i, y - 8), (x + i, y)], fill=(204, 164, 70, 255))
        return
    if k == 'hive':
        x, y = P(cx, cy)
        dd.line([(x - 3, y), (x - 3, y - 3)], fill=(110, 76, 48, 255))
        dd.line([(x + 3, y), (x + 3, y - 3)], fill=(110, 76, 48, 255))
        dd.ellipse([x - 5, y - 13, x + 5, y - 3], fill=(240, 196, 70, 255), outline=OL)
        for yy in (-10, -7):
            dd.line([(x - 4, y + yy), (x + 4, y + yy)], fill=(200, 150, 50, 255))
        dd.point((x, y - 5), fill=OL)
        return
    if k == 'lamp':
        x, y = P(cx, cy)
        dd.line([(x, y), (x, y - 18)], fill=(56, 60, 76, 255))
        dd.rectangle([x - 2, y - 22, x + 2, y - 18], fill=(250, 240, 200, 255), outline=OL)
        if lit is not None:
            lit.d.rectangle([x - 1, y - 21, x + 1, y - 19], fill=(255, 244, 180, 255))
            lit.d.ellipse([x - 10, y - 26, x + 10, y - 12], fill=(255, 236, 160, 50))
            lit.d.ellipse([x - 6, y - 2, x + 6, y + 3], fill=(255, 236, 160, 60))
        return
    if k in ('bench', 'gbench'):
        col = (150, 104, 64) if k == 'bench' else (70, 120, 80)
        L.box(gx + .2, gy + .4, .7, .25, 4, col)
        L.box(gx + .2, gy + .25, .7, .15, 7, sh(col, 1.1))
        for (ox_,) in ((.25,), (.85,)):
            L.line(P(gx + ox_, gy + .65), P(gx + ox_, gy + .65, 3), OL)
        return
    if k == 'bin':
        x, y = P(cx, cy)
        dd.rectangle([x - 2, y - 7, x + 2, y], fill=(70, 120, 90, 255), outline=OL)
        dd.line([(x - 3, y - 7), (x + 3, y - 7)], fill=OL)
        return
    if k == 'bikes':
        L.line(P(gx + .2, gy + .5, 4), P(gx + 1.8, gy + .5, 4), (150, 156, 170))
        for i in range(3):
            x, y = P(gx + .5 + i * .5, gy + .5)
            col = ((220, 70, 60), (60, 120, 220), (250, 200, 60))[i]
            dd.ellipse([x - 3, y - 4, x - 1, y - 2], outline=OL)
            dd.ellipse([x + 1, y - 4, x + 3, y - 2], outline=OL)
            dd.line([(x - 2, y - 3), (x + 2, y - 3)], fill=rgba(col))
            dd.line([(x, y - 3), (x + 1, y - 6)], fill=rgba(col))
        return
    if k == 'statue':
        L.mbox(gx + .4, gy + .4, 1.2, 1.2, 6, (200, 196, 186))
        L.mbox(gx + .7, gy + .7, .6, .6, 4, (220, 216, 206), z=6)
        x, y = P(gx + 1, gy + 1, 10)
        # the maple leaf in bronze
        leaf = [(0, -14), (2, -9), (5, -11), (4, -6), (8, -7), (5, -3), (6, -1), (1, -2), (1, 2), (-1, 2), (-1, -2), (-6, -1),
                (-5, -3), (-8, -7), (-4, -6), (-5, -11), (-2, -9)]
        L.poly([(x + a, y + b) for a, b in leaf], (196, 120, 52))
        dd.line([(x, y - 11), (x, y + 1)], fill=(150, 86, 36, 255))
        return
    if k == 'bus':
        bx, by = gx + .15, gy + .15
        L.mbox(bx, by, 2.7, .7, 10, K1)
        L.box(bx, by, 2.7, .7, 1, sh(K1, 1.2), z=10)
        for i in range(5):
            L.win_l(bx + .2 + i * .5, by + .7, .38, 4, 4, (60, 70, 100))
        L.win_r(bx + 2.7, by + .05, .6, 4, 4, (60, 70, 100))
        L.line(P(bx, by + .7, 2), P(bx + 2.7, by + .7, 2), K2)
        for wx in (.5, 2.2):
            x, y = P(bx + wx, by + .7)
            dd.ellipse([x - 2, y - 3, x + 2, y + 1], fill=(30, 32, 40, 255))
        return
    raise ValueError(k)


# =========================================================================================== PUTTING IT TOGETHER
def crop(im):
    b = im.getbbox()
    if not b:
        return None, (0, 0)
    return im.crop(b), (b[0], b[1])


class Sheet:
    """packs cut-out pictures into one sheet, rows of them as tall as their tallest"""

    def __init__(self, width=1024):
        self.width, self.items = width, []

    def add(self, key, im):
        self.items.append((key, im))

    def pack(self):
        x = y = rowh = 0
        pos = {}
        for key, im in sorted(self.items, key=lambda t: -t[1].height):
            if x + im.width > self.width:
                x, y, rowh = 0, y + rowh + 1, 0
            pos[key] = (x, y, im.width, im.height)
            x += im.width + 1
            rowh = max(rowh, im.height)
        out = Image.new('RGBA', (self.width, y + rowh), (0, 0, 0, 0))
        for key, im in self.items:
            out.alpha_composite(im, pos[key][:2])
        return out, pos


def sprite(draw, *a, lights=True):
    """draws one thing into an empty world and cuts it out, with what's lit on it at night"""
    L = layer()
    lit = layer() if lights else None
    extra = draw(L, lit, *a)
    im, at = crop(L.im)
    lim = None
    if lit is not None:
        b = lit.im.getbbox()
        if b:
            lim = lit.im.crop(b)
            lat = (b[0], b[1])
    return im, at, (lim, lat) if lim else None, extra


def build(outdir):
    os.makedirs(outdir, exist_ok=True)
    front = layer()
    grd = ground(front)
    meta = {'w': W, 'h': H, 'ox': OX, 'oy': OY, 'gn': GN, 'hw': 8, 'hh': 4, 'plots': PLOTS, 'pitch': PITCH, 'pieces': {}, 'deco': {}}
    sheet, lsheet = Sheet(), Sheet()
    pieces = {}

    def put(key, res):
        im, at, lt, extra = res
        if im is None:
            return
        sheet.add(key, im)
        e = {'at': list(at)}
        if lt:
            lsheet.add(key, lt[0])
            e['lat'] = list(lt[1])
        if extra:
            e.update(extra)
        pieces[key] = e
    # the stadium: each side at each stage, the corners, the base, the masts, the entrance
    for st in range(1, 6):
        put('N%d' % st, sprite(stand, 'N', st))
        put('S%d' % st, sprite(stand, 'S', st))
        if st >= 2:
            put('E%d' % st, sprite(stand, 'E', st))
            put('W%d' % st, sprite(stand, 'W', st))
    for st in (4, 5):
        for cn in ('NE', 'NW', 'SE', 'SW'):
            put(cn + str(st), sprite(corner, cn, st))
    for lv in range(1, 6):
        put('sb%d' % lv, sprite(stadium_base, lv))
        if lv >= 3:
            put('mb%d' % lv, sprite(stadium_back_masts, lv))
            put('mf%d' % lv, sprite(stadium_front, lv))
        put('sg%d' % lv, sprite(stadium_gate, lv))
    for lv in range(1, 5):
        put('club%d' % lv, sprite(clubhouse, lv))
        put('train%d' % lv, sprite(training, lv))
        put('physio%d' % lv, sprite(physio, lv))
    for lv in range(1, 4):
        put('scouting%d' % lv, sprite(scouting, lv))
        put('academy%d' % lv, sprite(academy, lv))
    put('market0', sprite(market, 0))
    put('market1', sprite(market, 1))
    for b in ('physio', 'scouting', 'academy'):
        put('plot_' + b, sprite(plot, b, False, lights=False))
        put('lock_' + b, sprite(plot, b, True, lights=False))
    # decorations: drawn with their first tile's top corner at (0, 0) of the grid
    for k in DECOS:
        L = layer()
        lit = layer()
        deco(L, lit, k, 0, 0)
        im, at = crop(L.im)
        sheet.add('d:' + k, im)
        e = {'at': [at[0] - OX, at[1] - OY], 'fp': list(DECOS[k])}
        b = lit.im.getbbox()
        if b:
            lsheet.add('d:' + k, lit.im.crop(b))
            e['lat'] = [b[0] - OX, b[1] - OY]
        meta['deco'][k] = e
    sp, pos = sheet.pack()
    lsp, lpos = lsheet.pack()
    for key, e in pieces.items():
        e['s'] = list(pos[key])
        if key in lpos:
            e['ls'] = list(lpos[key])
    for k, e in meta['deco'].items():
        e['s'] = list(pos['d:' + k])
        if 'd:' + k in lpos:
            e['ls'] = list(lpos['d:' + k])
    meta['pieces'] = pieces
    fim, fat = crop(front.im)
    meta['front'] = list(fat)
    grd.im.convert('RGB').save(os.path.join(outdir, 'town_ground.png'), optimize=True)
    fim.save(os.path.join(outdir, 'town_front.png'), optimize=True)
    sp.save(os.path.join(outdir, 'town_sprites.png'), optimize=True)
    lsp.save(os.path.join(outdir, 'town_lights.png'), optimize=True)
    with open(os.path.join(outdir, 'town_meta.json'), 'w') as f:
        json.dump(meta, f, separators=(',', ':'))
    return meta


def embed(outdir, html):
    """writes TOWN_ART (the four pictures as data URLs) and TOWN_META into the game, between its markers"""
    def url(n):
        return 'data:image/png;base64,' + base64.b64encode(open(os.path.join(outdir, n), 'rb').read()).decode()
    art = {'ground': url('town_ground.png'), 'front': url('town_front.png'), 'sprites': url('town_sprites.png'), 'lights': url('town_lights.png')}
    meta = json.load(open(os.path.join(outdir, 'town_meta.json')))
    src = open(html, encoding='utf-8').read()
    a, b = '  const TOWN_ART = ', '  const TOWN=(()=>{'
    i, j = src.index(a), src.index(b)
    block = a + json.dumps(art, separators=(',', ':')) + ';\n  const TOWN_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n'
    open(html, 'w', encoding='utf-8').write(src[:i] + block + src[j:])


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    here = os.path.dirname(os.path.abspath(__file__))
    out = args[0] if args else os.path.join(here, '..', '..', 'assets', 'town')
    build(out)
    if '--embed-classic' in sys.argv:
        embed(out, os.path.join(here, '..', '..', 'classic.html'))
    print('ok', out)
