#!/usr/bin/env python3
"""First Touch Football -- the goalkeepers, drawn from the artist's players (v394).

A keeper is one of the artist's men in big gloves: the artist's five heads, bodies, run and walk, and the moves a keeper needs
that the artist hasn't drawn, put together here a dot at a time in the same way (their heads and colours, a black line round the
body, two tones a colour).

    run, walk     THE ARTIST'S OWN DRAWINGS, every dot as drawn, with a glove put on each hand (HANDS: where each hand is, frame
                  by frame, read off the drawings). Austin: "for running, just use the sprites from the artist and add the
                  gloves to them". Nothing else of them is touched: check() says so if it ever is.
    the rest      set, side-step, dives (up or down the screen, low or high), landing, lying, getting up, a cross caught or
                  punched, down big, throw, kick, the ball held. His arms and legs are never longer than the artist's at full
                  stretch (ARM, LEG): he gets to a ball by moving his whole body, not by growing.

He's drawn facing right (E, SE, NE), at you (S) and away (N); the game turns him over for the left. The colours are the player
parts' drawn palette (player_parts_artist.json), so the keeper's top, his shorts, skin, hair, eyes and boots swap as every man's
do; the gloves, the badge and the ball are colours of their own that nothing swaps.

    python3 tools/sprites/make_keeper_moves.py                  # assets/sprites/keeper_moves_<head>.png, keeper_moves.json, a preview
    python3 tools/sprites/make_keeper_moves.py --embed-classic  # ...and puts them in classic.html (KEEPER_ART, KEEPER_AT)

A picture a head, its drawings trimmed and packed; keeper_moves.json has, by head and drawing, [x, y, w, h, ox, oy]: where it
is in the picture, and its top left corner from the ground between his feet. Needs numpy and Pillow (dev only).
"""
import base64
import json
import math
import os
import sys
from functools import lru_cache

import numpy as np
from PIL import Image

import add_artist_moves as AM

ART, SPR, ROOT = AM.ART, AM.SPR, AM.ROOT
DRAWN = json.load(open(os.path.join(SPR, 'player_parts_artist.json')))['drawn']
ANC = json.load(open(os.path.join(ART, 'anchors.json')))['cells']
VIEWS = ['S', 'SE', 'E', 'NE', 'N']
C, OX, OY = 72, 36, 50                          # a drawing's canvas, and the ground between his feet on it

# what a dot is made of. B/n the top (light, shade), D/d shorts, W badge, S/s/r skin, g/k boots, w/v/q a glove (light, shade,
# edge), c its cuff, O/o/p the ball, # the line. (Colours of the gloves, the badge and the ball are in none of the drawn ramps.)
ramp = lambda m, i: AM.hex_rgb(DRAWN[m][i])
PAL = {'#': (0, 0, 0), 'B': ramp('shirt', 2), 'n': ramp('shirt', 1), 'D': ramp('shorts', 2), 'd': ramp('shorts', 1), 'W': (0xfd, 0xfd, 0xfd),
       'S': ramp('skin', 3), 's': ramp('skin', 2), 'r': ramp('skin', 0), 'g': ramp('boots', 2), 'k': ramp('boots', 1),
       'w': (0xfe, 0xfe, 0xfe), 'v': (0xc3, 0xcb, 0xdc), 'q': (0x5d, 0x65, 0x79), 'c': (0xff, 0x8a, 0x1c),
       'O': (0xf8, 0xf8, 0xf4), 'o': (0xa8, 0xb0, 0xc4), 'p': (0x2c, 0x2c, 0x3c)}

GLOVE = ['.###..', '#ww##.', '#wwww#', '#wwwv#', '#cwvv#', '.####.']
FIST = ['.####.', '#wwww#', '#wwww#', '#wwwv#', '#cvvc#', '.####.']
BALL = ['..#####..', '.#OOOoO#.', '#OOppOOo#', '#OppppOo#', '#OppppOo#', '#OOppOoo#', '#oOOOopp#', '.#oooop#.', '..#####..']
ARM, LEG = 6.41, 5.7                            # the artist's arms and legs at full stretch, in dots: his are never longer
LONGEST = {'arm': 0.0, 'leg': 0.0}

# ---------------------------------------------------------------------------------------------------------------- the heads
EYE = {ramp('lid', 0), AM.hex_rgb(AM.EYE_WHITE)}


def head(name, view):
    """a head in the drawn palette, facing right, on a 64x64 canvas with its chin at 32,32"""
    r = VIEWS.index(view)
    im = AM.load_rgba(os.path.join(ART, dict(AM.HEADS)[name]))[r * 32:r * 32 + 32, :32]
    im, (ax, ay) = AM.recolour_head(im, DRAWN), ANC['walk']['%d,0' % r]
    if view in ('SE', 'E', 'NE'):
        im, ax = im[:, ::-1], 31 - ax
    big = np.zeros((64, 64, 4), np.uint8)
    big[32 - ay:64 - ay, 32 - ax:64 - ax] = im
    return big


def scale2x(k):
    p = np.pad(k, 1, mode='edge')
    P, a, b, c, d = p[1:-1, 1:-1], p[:-2, 1:-1], p[1:-1, 2:], p[1:-1, :-2], p[2:, 1:-1]
    o = np.zeros((k.shape[0] * 2, k.shape[1] * 2), np.int64)
    o[::2, ::2] = np.where((c == a) & (c != d) & (a != b), a, P)
    o[::2, 1::2] = np.where((a == b) & (a != c) & (b != d), b, P)
    o[1::2, ::2] = np.where((d == c) & (d != b) & (c != a), c, P)
    o[1::2, 1::2] = np.where((b == d) & (b != a) & (d != c), d, P)
    return o


def turn(im, deg):
    """turned clockwise about the chin in whole dots: grown 8 times by scale2x, turned, one dot in 8 taken"""
    k = im.astype(np.int64)
    k = (k[..., 0] << 24) | (k[..., 1] << 16) | (k[..., 2] << 8) | k[..., 3]
    for _ in range(3):
        k = scale2x(k)
    n, t = im.shape[0], math.radians(deg)
    c, s, out = math.cos(t), math.sin(t), np.zeros(im.shape[:2], np.int64)
    for y in range(n):
        for x in range(n):
            X, Y = [int(round((v + 32.5) * 8 - 0.5)) for v in (c * (x - 32) + s * (y - 32), -s * (x - 32) + c * (y - 32))]
            if 0 <= X < n * 8 and 0 <= Y < n * 8:
                out[y, x] = k[Y, X]
    return np.stack([(out >> 24) & 255, (out >> 16) & 255, (out >> 8) & 255, out & 255], 2).astype(np.uint8)


@lru_cache(None)
def headpix(name, view, deg):
    im = head(name, view)
    if deg % 360 == 0:
        return im
    t = turn(im, deg)                                        # the eye's few dots get lost in the turn: put back one by one
    col = lambda a, x, y: tuple(int(v) for v in a[y, x, :3])
    dark = {(0, 0, 0), ramp('iris', 0), ramp('hair', 1), ramp('hair', 2)}
    eye = {(x, y) for y, x in zip(*np.nonzero(im[..., 3])) if col(im, x, y) in EYE}
    full = eye | {(x + dx, y) for x, y in eye for dx in (-1, 1) if im[y, x + dx, 3] and y > 24 and col(im, x + dx, y) in dark}
    T = math.radians(deg)
    F = lambda x, y: (int(round(32 + math.cos(T) * (x - 32) - math.sin(T) * (y - 32))), int(round(32 + math.sin(T) * (x - 32) + math.cos(T) * (y - 32))))
    for x, y in full:
        X, Y = F(x, y)
        for a, b in ((X, Y), (X + 1, Y), (X, Y + 1), (X - 1, Y), (X, Y - 1)):
            if t[b, a, 3] and col(t, a, b) in EYE | dark and all(t[b + j, a + i, 3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                t[b, a] = (*ramp('skin', 3), 255)
    for x, y in sorted(full, key=lambda q: col(im, *q) == (0, 0, 0)):
        X, Y = F(x, y)
        t[Y, X] = im[y, x]
    return t


# ------------------------------------------------------------------------------------------------- a body, put together a dot at a time
# (0,0) is the ground between the feet; x to the right, y down (the feet's last row is -1)
def within(a, b, n):
    """b brought in to no further than n from a"""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d, q = math.hypot(dx, dy), b
    k = d
    while math.hypot(q[0] - a[0], q[1] - a[1]) > n:
        k -= .1
        q = (round(a[0] + dx * k / d), round(a[1] + dy * k / d))
    return q


def line(a, b, w=2):
    (x0, y0), (x1, y1) = a, b
    n, steep, out = max(abs(x1 - x0), abs(y1 - y0), 1), abs(y1 - y0) >= abs(x1 - x0), []
    for i in range(int(n) + 1):
        u = i / n
        x, y = round(x0 + (x1 - x0) * u), round(y0 + (y1 - y0) * u)
        out += [((x + j, y) if steep else (x, y + j), u, j == w - 1) for j in range(w)]
    return out


TORSO = {                                       # upright, from the artist's own standing men, their arms off: (x, y, rows) from the chin
    'S': (-4, -2, ['.n.....n.', 'nB.....Bn', '.BBBBBWB.', '.nBBBBBB.', '.nBBBBBn.', '.DDDdDDD.', '.dDDdDDd.']),
    'SE': (-4, -2, ['.BnnB...', 'nBBBBWn.', '.BBBBBBn', '.nBBBBB.', '.nnBBBn.', '.DDDdDD.', '.dDDddD.']),
    'E': (-3, -1, ['..BBBB.', '.nBBBW.', '.nBBBB.', '.nnBBn.', '.dDDDd.', '.dDDDd.']),
    'NE': (-4, -2, ['.nBBBBn.', 'nBBBBBB.', 'nBBBBBn.', '.BBBBn..', '.nBBBn..', '.DDDdD..', '.dDDDd..']),
    'N': (-4, -2, ['nB.....Bn', 'BBBnnnBBB', '.BBBBBBB.', '.nBBBBBn.', '.nBBBBBn.', '.DDDDDDD.', '.dDDdDDd.']),
}


class Man:
    def __init__(self):
        self.p, self.h = {}, None

    def head(self, view, x, y, deg=0):          # everything put on so far is behind his head
        self.h, self.p = (view, x, y, deg, dict(self.p)), {}

    def grid(self, x, y, rows, flip=False):
        for j, r in enumerate(rows):
            for i, c in enumerate(r[::-1] if flip else r):
                if c != '.':
                    self.p[(x + i, y + j)] = c

    def ring(self, pts, over=True):             # the black line round what's about to be drawn: over what's under it, or only where there's nothing
        P = set(pts)
        for x, y in pts:
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q not in P and (over or q not in self.p):
                    self.p[q] = '#'

    def trunk(self, v, x, cy):
        ox, oy, g = TORSO[v]
        self.grid(x + ox, cy + oy + 1, g)

    def sleeve(self, a, b, joint=0.3):
        L = line(a, b)
        self.ring([q for q, u, _ in L if u > joint])
        for q, _, dark in L:
            self.p[q] = 'n' if dark else 'B'

    def glove(self, x, y, flip=False, fist=False):
        self.grid(x - 3, y - 3, FIST if fist else GLOVE, flip)

    def reach(self, a, b, flip=False, fist=False):           # from the shoulder to the middle of the glove
        b = within(a, b, ARM)
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        LONGEST['arm'] = max(LONGEST['arm'], d)
        self.sleeve(a, (round(b[0] - (b[0] - a[0]) / (d or 1) * 1.6), round(b[1] - (b[1] - a[1]) / (d or 1) * 1.6)), 0.2)
        self.glove(b[0], b[1], flip, fist)

    def leg(self, hip, foot, toe=1, short=0.42, over=True, boot=3):        # the shorts' leg, the bare knee, the boot
        foot = within(hip, foot, LEG)
        LONGEST['leg'] = max(LONGEST['leg'], math.hypot(foot[0] - hip[0], foot[1] - hip[1]))
        L = line(hip, foot)
        self.ring([q for q, u, _ in L if u > 0.25], over)
        for q, u, dark in L:
            self.p[q] = ('d' if dark else 'D') if u < short else ('s' if dark else 'S')
        fx, fy = foot
        if abs(foot[1] - hip[1]) >= abs(foot[0] - hip[0]):
            xs = [fx, fx + 1] + ([] if boot < 3 else [fx + 2] if toe > 0 else [fx - 1])
            b, heel = [(x, fy) for x in xs], [(xs[0] if toe > 0 else max(xs), fy)]
            self.ring(b)
        else:                                                # stretched out: the boot stands up at its end
            d = 1 if fx > hip[0] else -1
            b, heel = [(fx, fy + j) for j in (-1, 0, 1)] + [(fx + d, fy + j) for j in (0, 1)], [(fx, fy + 1), (fx + d, fy + 1)]
            self.ring(b, over)
        for q in b:
            self.p[q] = 'g'
        for q in heel:
            self.p[q] = 'k'

    def ball(self, x, y):
        self.grid(x - 4, y - 4, BALL)

    def slab(self, a, b, w0, w1, split=0.62):   # the trunk leaning any way, a the neck and b the seat: shirt then shorts, shaded underneath
        (ax, ay), (bx, by) = a, b
        L = math.hypot(bx - ax, by - ay) or 1
        ux, uy, P = (bx - ax) / L, (by - ay) / L, {}
        for y in range(int(min(ay, by) - w0 - 2), int(max(ay, by) + w0 + 3)):
            for x in range(int(min(ax, bx) - w0 - 2), int(max(ax, bx) + w0 + 3)):
                dx, dy = x - ax, y - ay
                t, s = (dx * ux + dy * uy) / L, -dx * uy + dy * ux
                if -0.06 <= t <= 1.06 and abs(s) <= (w0 + (w1 - w0) * max(0, min(1, t))) / 2:
                    low = dy * ux * ux - dx * ux * uy > w0 * 0.17
                    P[(x, y)] = ('d' if low else 'D') if t > split else ('n' if low else 'B')
        self.ring(list(P))
        self.p.update(P)


def render(m, name):
    """a man -> his drawing, with this head"""
    im = np.zeros((C, C, 4), np.uint8)
    near = lambda x, y: ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
    inside = lambda X, Y: 0 <= X < C and 0 <= Y < C

    def lay(P):
        for (x, y), c in P.items():
            assert inside(x + OX, y + OY), 'off the canvas'
            im[y + OY, x + OX] = (*PAL[c], 255)

    def edge(P):                                             # the line round the body where it meets nothing (a glove has its own)
        E = {q: '#' for (x, y), c in P.items() if c in 'BnDdSsgkW' for q in near(x, y) if q not in P}
        return {**E, **P}
    view, x, y, deg, back = m.h
    lay(back if m.drawn else edge(back))
    t = headpix(name, view, deg)
    for Y, X in zip(*np.nonzero(t[..., 3])):
        a, b = X - 32 + x + OX, Y - 32 + y + OY
        assert inside(a, b), 'off the canvas'
        im[b, a] = t[Y, X]
    lay(m.p)
    if not m.drawn:
        for (x, y), c in m.p.items():
            if c in 'BnDdSsgkW':
                for a, b in near(x, y):
                    if (a, b) not in m.p and not im[b + OY, a + OX, 3]:
                        im[b + OY, a + OX] = (0, 0, 0, 255)
    return im


def man(fn, drawn=False):
    m = Man()
    m.drawn = drawn                                          # (the artist's own, lines and all: none added)
    fn(m)
    return m


# ------------------------------------------------------------------------------------------- the artist's run and walk, in gloves
# where each hand is: the top left of its two dots by two. FAR: the hand on his far side, its glove under his body. 0: as frame 0
FAR = 1
HANDS = {
    'run': {'S': [[(-6, -6), (5, -6)], [(-4, -5), (8, -10)], 0, [(3, -5), (-9, -10)]],
            'SE': [[(-8, -6), (3, -7, FAR)], [(-9, -8), (2, -6)], 0, [(-3, -6)]],
            'E': [[(-2, -4)], [(-7, -8, FAR), (2, -6)], 0, [(3, -8, FAR), (-7, -6)]],
            'NE': [[(-8, -7, FAR), (2, -6)], [(3, -10, FAR), (-6, -6)], 0, [(-8, -8), (3, -8)]],
            'N': [[(-7, -7), (6, -7)], [(6, -11, FAR), (-6, -5)], 0, [(-7, -11, FAR), (5, -5)]]},
    'walk': {'S': [[(-7, -7), (6, -7)], [(-6, -7), (6, -10)], 0, [(5, -7), (-7, -10)]],
             'SE': [[(4, -8, FAR), (-5, -6)], [(3, -8, FAR), (-2, -6)], 0, [(3, -7, FAR), (-6, -7)]],
             'E': [[(-1, -5)], [(0, -6)], 0, [(-3, -6)]],
             'NE': [[(-6, -8, FAR), (3, -7)], [(-7, -8, FAR), (4, -8)], 0, [(-1, -7)]],
             'N': [[(-7, -7), (6, -7)], [(-6, -7), (6, -9)], 0, [(5, -7), (-7, -9)]]}}
CHARS = {(0, 0, 0): '#', AM.NAVY_DARK: 'n', AM.NAVY: 'B', (0x26, 0x26, 0x26): 'k', (0x45, 0x45, 0x45): 'g',
         (0x78, 0x40, 0x40): 'r', (0xde, 0xa4, 0x7b): 's', (0xff, 0xd5, 0xbd): 'S'}


def artist(move, view, f):
    """one of the artist's bodies as dots, facing right, and the chin's row"""
    r = VIEWS.index(view)
    im = AM.load_rgba(os.path.join(ART, move + '_body.png'))[r * 32:r * 32 + 32, f * 32:f * 32 + 32]
    ax, ay = ANC[move]['%d,%d' % (r, f)]
    if view in ('SE', 'E', 'NE'):
        im, ax = im[:, ::-1], 31 - ax
    out = {}
    for y, x in zip(*np.nonzero(im[..., 3])):
        c = CHARS.get(tuple(int(v) for v in im[y, x, :3]), 'W')
        if y >= ay + AM.WAIST[move][r] and c in 'nB':
            c = 'd' if c == 'n' else 'D'
        out[(int(x) - ax, int(y) - 30)] = c
    return out, ay - 30


def gloves(move, view, f):
    """his gloves: [the dots of one, whether it's the far one]"""
    L = HANDS[move][view]
    return [({(h[0] - 2 + i, h[1] - 2 + j): c for j, r in enumerate(GLOVE) for i, c in enumerate(r if h[0] >= 0 else r[::-1]) if c != '.'}, len(h) > 2)
            for h in L[f] or L[0]]


def gloved(move, view, f):
    def fn(m):
        body, cy = artist(move, view, f)
        G = gloves(move, view, f)
        for g, _ in G:                                       # the hand in it goes; an arm above it stays
            by = {(x + i, y + j) for x, y in g for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))}
            body = {q: c for q, c in body.items() if not (q in g and c in 'Ssr' or q in by and c == 'r')}
        near = {}
        for g, far in G:
            if far:
                body = {**g, **body}
            else:
                near.update(g)
        # his head over his body, as on the field men; then a near glove over both (seen from behind, his head's over them too)
        behind = view in ('NE', 'N')
        m.p.update({**body, **near} if behind else body)
        m.head(view, 0, cy)
        if not behind:
            m.p.update(near)
    return man(fn, drawn=True)


def check():
    """the run and the walk are the artist's: outside the gloves and the hands in them, every dot as drawn"""
    n = 0
    for move in HANDS:
        for view in VIEWS:
            for f in range(4):
                body, _ = artist(move, view, f)
                m = gloved(move, view, f)
                now, g = {**m.h[4], **m.p}, {q for d, _ in gloves(move, view, f) for q in d}
                for q, c in body.items():
                    n += 1
                    assert q in g or now.get(q) == c or c == 'r', (move, view, f, q, c, now.get(q))
                assert all(q in body or q in g for q in now), (move, view, f)
    return n


# ---------------------------------------------------------------------------------------------------------------- the keeper's own moves
def ready(v, f):                                # set: knees bent, gloves out, waiting for it (f: a breath)
    cy, h = -8 + f % 2, 0 if f % 2 else -1

    def fn(m):
        feet(m, v, cy, h, [(-5, -1), (4, -1)] if v != 'E' else [(-4, -1), (3, -1)])
    return man(fn)


def step(v, f):                                 # side-stepping, still watching the ball: feet apart, together, apart, together
    cy, h = -8 - f % 2, -(f % 4 == 0)
    L = {0: [(-5, -1), (4, -1)], 1: [(-3, -2), (2, -1)], 2: [(-4, -1), (4, -2)], 3: [(-3, -1), (3, -2)]}[f % 4]

    def fn(m):
        feet(m, v, cy, h, L, 2)
    return man(fn)


def feet(m, v, cy, h, L, boot=3):               # him upright, his gloves out, his feet where L says
    a, b = L
    legs = lambda x0, x1, t: (m.leg((x0, cy + 4), a, t, boot=boot), m.leg((x1, cy + 4), b, 1, boot=boot))
    if v in ('S', 'N'):
        m.head(v, 0, cy)
        legs(-3, 2, -1)
        m.trunk(v, 0, cy)
        m.reach((-4, cy + 1), (-9, cy + 1 + h), True)
        m.reach((4, cy + 1), (9, cy + 1 + h))
    elif v == 'SE':
        m.reach((4, cy + 1), (9, cy + 1 + h))
        m.head(v, 1, cy)
        legs(-2, 2, -1)
        m.trunk(v, 0, cy)
        m.reach((-3, cy + 1), (-6, cy + 4 + h), True)
    elif v == 'E':
        m.reach((2, cy + 1), (8, cy + h))
        m.head(v, 1, cy)
        legs(-1, 1, 1)
        m.trunk(v, 0, cy)
        m.reach((0, cy + 2), (5, cy + 4 + h))
    else:
        m.reach((-3, cy + 1), (-7, cy + 2 + h), True)
        m.reach((3, cy + 1), (9, cy + h))
        m.head(v, 1, cy)
        legs(-2, 2, -1)
        m.trunk(v, 0, cy)


def out_at(a, d, n, p=0):
    return (round(a[0] + d[0] * n - d[1] * p), round(a[1] + d[1] * n + d[0] * p))


def unit(deg):
    return (math.cos(math.radians(deg)), math.sin(math.radians(deg)))


def load(up):                                   # down on his haunches, leaning the way he'll go
    def fn(m):
        cy = -6
        if up:
            m.head('NE', 2, cy, 12)
            m.leg((-1, cy + 3), (-5, -1), -1)
            m.leg((1, cy + 3), (3, -1))
            m.trunk('NE', 1, cy - 1)
            m.reach((-2, cy + 1), (-6, cy + 3), True)
            m.reach((4, cy + 1), (8, cy + 2))
        else:
            m.reach((4, cy + 1), (9, cy + 2))
            m.leg((-2, cy + 3), (-5, -2), -1)
            m.head('SE', 3, cy, 14)
            m.leg((2, cy + 3), (4, 0))
            m.trunk('SE', 2, cy - 1)
            m.reach((0, cy + 1), (1, cy + 5))
    return man(fn)


#        his lean and his height off the ground (high, low), his head's lean, his two arms; up the screen, then down it
DIVE = {(1, 'off'): ((-52, -40), (-7, -5), 4, (-46, -2)), (1, 'full'): ((-46, -32), (-12, -7), 12, (-44, -6)),
        (1, 'land'): ((-26, -26), (-4, -4), 26, (-24, 10)), (1, 'lie'): ((-6, -6), (-3, -3), 38, (-8, 16)),
        (0, 'off'): ((44, 32), (-7, -5), 24, (16, 48)), (0, 'full'): ((48, 36), (-12, -7), 38, (24, 56)),
        (0, 'land'): ((24, 24), (-4, -4), 44, (4, 44)), (0, 'lie'): ((6, 6), (-3, -3), 54, (-2, 26))}


def dive(up, k, high=True, ball=False):         # the whole of him goes, his arms and legs no longer than ever
    lean, z, tilt, (a1, a2) = DIVE[(int(up), k)]
    d, z = unit(lean[0 if high else 1]), z[0 if high else 1]
    neck, seat = out_at((0, z), d, 3), out_at((0, z), d, -4)
    s1, s2 = ((neck[0] + 4, neck[1]), (neck[0] + 3, neck[1] + 2)) if up else (out_at(neck, d, 1, -2), out_at(neck, d, 0, 1))
    if ball:
        a1, a2 = a1 - (8 if up else 4), a2 + 4
    h1, h2 = out_at(s1, unit(a1), 6), out_at(s2, unit(a2), 6)
    at = out_at(((h1[0] + h2[0]) / 2, (h1[1] + h2[1]) / 2), unit((a1 + a2) / 2), 3)

    def fn(m):
        def legs():
            f1, f2 = (out_at(seat, d, -4, -3), out_at(seat, d, -5, 2)) if k in ('off', 'full') else (out_at(seat, d, -5, -2), out_at(seat, d, -5, 1))
            m.leg(out_at(seat, d, 0, -1), f1, 1, 0.35)
            m.leg(out_at(seat, d, 0, 1), f2, 1, 0.35)
        if up:
            m.head('NE', neck[0], neck[1], tilt)
            legs()
            m.slab(neck, seat, 7, 6)
            m.reach(s1, h1)
            if ball:
                m.ball(*at)
                m.glove(*h1)
        else:
            legs()
            m.reach(s1, h1)
            if ball and k != 'full':
                m.ball(*at)
            m.head('SE', neck[0], neck[1], tilt)
            m.slab(neck, seat, 7, 6)
            if ball:
                m.ball(*at)
        m.reach(s2, h2)
    return man(fn)


def rise(up, k, ball=False):                    # getting up: a knee and a hand, then on his haunches
    v, cy = 'NE' if up else 'SE', -6

    def fn(m):
        if k == 0:
            if not ball:
                m.reach((3, cy + 1), (8, -2))
            m.head(v, 3, cy, 24 if up else 34)
            m.leg((-3, cy + 3), (-7, -2), -1)
            m.leg((-1, cy + 3), (-4, -1))
            m.slab((2, cy + 1), (-3, cy + 3), 6, 6)
            if ball:
                m.ball(8, -5)
                m.reach((1, cy + 2), (5, -2))
            elif not up:
                m.reach((1, cy + 2), (3, -1))
        else:
            m.reach((3, cy + 1), (7, cy + 3))
            m.head(v, 1, cy, 8)
            m.leg((-2, cy + 3), (-4, -1), -1)
            m.leg((1, cy + 3), (3, -1))
            m.trunk(v, 0, cy - 1)
            m.reach((-3, cy + 1), (-6, cy + 3), True)
            if ball:
                m.ball(3, cy + 2)
                m.glove(0, cy + 4)
                m.glove(6, cy + 4)
    return man(fn)


def claim(v, k):                                # a high one: down to jump, off the ground, and taken in front of his face
    z = [0, -7, -13][k]
    cy = (-6 if k == 0 else -9) + z

    def fn(m):
        h1, h2 = [((8, cy + 2), (5, cy + 4)), ((8, cy - 1), (5, cy + 1)), ((8, cy - 3), (6, cy - 1))][k]
        m.reach((3, cy + 1), h1)
        if k == 2:
            m.ball(11, cy - 6)
            if v == 'NE':
                m.glove(*h1)
        m.head(v, 0, cy, [4, -4, -8][k])
        a, b, y = [((-4, -1), (3, -1), 3), ((-3, z - 1), (2, z - 2), 4), ((-4, z - 1), (4, z - 3), 4)][k]
        m.leg((-2, cy + y), a, -1 if k == 0 else 1)
        m.leg((1, cy + y), b)
        m.trunk(v, 0, cy - (k == 0))
        m.reach((1, cy + 2), h2)
    return man(fn)


def punch(v, k):                                # a fist through it: up at it, and through
    z = [-8, -9][k]
    cy = -8 + z

    def fn(m):
        far = (8, cy - 3) if k == 0 else (9, cy)
        if v == 'NE':
            m.reach((3, cy + 1), far, fist=True)
        m.head(v, 0, cy, [4, 10][k])
        m.leg((-2, cy + 4), (-4, z - 1))
        m.leg((1, cy + 4), (3, z - [3, 2][k]))
        m.trunk(v, 0, cy)
        m.reach((-2, cy + 2), (-6, cy + 4 + k), True)
        if v != 'NE':
            m.reach((3, cy + 1), far, fist=True)
    return man(fn)


def hold(v, f):                                 # the ball in his arms, standing or walking (f)
    cy, x, behind = -9 - f % 2 + (v == 'S'), {'S': 0, 'SE': 3, 'E': 5, 'NE': 5, 'N': 0}[v], v in ('NE', 'N')
    by = cy + 3

    def fn(m):
        def hug():
            m.ball(x, by)
            if v == 'S':
                m.reach((-4, cy + 1), (-5, by + 1), True)
                m.reach((4, cy + 1), (5, by + 1))
            elif not behind:
                m.reach((-1 if v == 'E' else -3, cy + 2), (x - 1, by + 2))
        if behind:
            hug()
            if v == 'NE':
                m.glove(x + 2, by - 1)
        m.head(v, 0, cy)
        a, b = [((-1, -1), (2, -1)), ((-3, -1), (3, -2)), ((-1, -1), (2, -1)), ((-3, -2), (3, -1))][f % 4]
        if v in ('S', 'N'):
            a, b = (-3, -1 - (f % 4 == 1)), (3, -1 - (f % 4 == 3))
        w = 2 if v in ('S', 'N') else 3
        m.leg((-2, cy + 4), a, -1 if v == 'S' else 1, boot=w)
        m.leg((1, cy + 4), b, boot=w)
        m.trunk(v, 0, cy)
        if v == 'NE':
            m.sleeve((2, cy + 1), (5, cy + 3))
        elif v == 'N':
            m.sleeve((-4, cy + 1), (-5, cy + 3))
            m.sleeve((4, cy + 1), (5, cy + 3))
        else:
            hug()
    return man(fn)


def throw(v, k):                                # slings it out: his arm back with it, his arm over as it goes, and through
    cy = [-9, -9, -8][k]

    def fn(m):
        hand, off, s = [(-6, cy), (8, cy - 2), (5, cy + 5)][k], [(7, cy), (-5, cy + 3), (-6, cy + 2)][k], [(-1, cy + 2), (2, cy + 1), (1, cy + 2)][k]
        if k == 0:
            m.reach((2, cy + 1), off)
        if v == 'NE' and k:
            m.reach(s, hand)
        m.head(v, [-1, 1, 2][k], cy, [-8, 4, 12][k])
        a, b = [((-4, -1), (4, -2)), ((-5, -1), (5, -1)), ((-6, -2), (4, -1))][k]
        m.leg((-1, cy + 4), a)
        m.leg((1, cy + 4), b)
        m.trunk(v, 0, cy)
        if k:
            m.reach((-1, cy + 2), off, True)
        else:
            m.ball(-9, cy - 2)
        if v != 'NE' or not k:
            m.reach(s, hand, k == 0)
    return man(fn)


def kick(v, k):                                 # out of his hands: held out to drop, his leg through it, and following on
    cy = [-9, -10, -11][k]

    def fn(m):
        far, near = [((7, cy + 3), (5, cy + 5)), ((7, cy + 1), (-6, cy + 2)), ((6, cy + 3), (-6, cy + 1))][k]
        m.reach((2, cy + 1), far)
        if k == 0:
            m.ball(9, cy + 4)
        m.head(v, [1, -1, -1][k], cy, [6, -8, -10][k])
        a, b = [((-2, -1), (2, -1)), ((-1, -2), (6, -5)), ((-1, -3), (6, -9))][k]
        m.leg((-1 if k else 0, cy + 4), a)
        m.trunk(v, 0, cy)
        m.leg((1, cy + 4), b, 1, 0.35)
        m.reach((-1, cy + 2), near, near[0] < 0)
    return man(fn)


def big(k):                                     # down big in front of a man, chest to him: dropping, arms and legs out, as wide as he goes
    cy = [-7, -6, -6][k]

    def fn(m):
        m.reach((4, cy + 1), [(8, cy + 2), (9, cy), (9, cy - 1)][k])
        m.head('SE' if k == 0 else 'E', 1, cy, [2, 4, 6][k])
        m.leg((-2, cy + 4), [(-4, -1), (-7, -1), (-7, 0)][k], -1, 0.35)
        m.leg((2, cy + 4), [(4, -1), (6, 0), (7, 1)][k], 1, 0.35)
        m.trunk('SE', 0, cy)
        m.reach((-3, cy + 1), [(-6, cy + 4), (-9, cy + 1), (-9, cy - 1)][k], True)
    return man(fn)


def drawings():
    F = {}
    for v in VIEWS:
        F.update({'set.%s.%d' % (v, f): ready(v, f) for f in (0, 1)})
        for f in range(4):
            F['step.%s.%d' % (v, f)], F['hold.%s.%d' % (v, f)] = step(v, f), hold(v, f)
            F['run.%s.%d' % (v, f)], F['walk.%s.%d' % (v, f)] = gloved('run', v, f), gloved('walk', v, f)
    for up, n in ((1, 'up'), (0, 'dn')):
        F['load.' + n] = load(up)
        for h, high in (('hi', True), ('lo', False)):
            F['off.%s.%s' % (n, h)], F['full.%s.%s' % (n, h)] = dive(up, 'off', high), dive(up, 'full', high)
            F['fullb.%s.%s' % (n, h)] = dive(up, 'full', high, True)
        for b in (0, 1):
            t = 'b.' if b else '.'
            F['land' + t + n], F['lie' + t + n] = dive(up, 'land', ball=b), dive(up, 'lie', ball=b)
            F['rise0' + t + n], F['rise1' + t + n] = rise(up, 0, b), rise(up, 1, b)
    for v in ('SE', 'E', 'NE'):
        for k in range(3):
            F['claim.%s.%d' % (v, k)], F['throw.%s.%d' % (v, k)], F['kick.%s.%d' % (v, k)] = claim(v, k), throw(v, k), kick(v, k)
        for k in range(2):
            F['punch.%s.%d' % (v, k)] = punch(v, k)
    for k in range(3):
        F['big.%d' % k] = big(k)
    return F


def pack(cells, width=512):
    """{name: canvas} -> one picture, and {name: [x, y, w, h, ox, oy]}"""
    items, J, seen, place, x, y, h = [], {}, {}, [], 0, 0, 0
    for n, c in cells.items():
        ys, xs = np.nonzero(c[..., 3])
        items.append((n, c[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min()) - OX, int(ys.min()) - OY))
    for n, c, ox, oy in sorted(items, key=lambda t: -t[1].shape[0]):
        k = (c.shape, c.tobytes())
        if k not in seen:
            if x + c.shape[1] > width:
                x, y, h = 0, y + h, 0
            seen[k] = [x, y, c.shape[1], c.shape[0]]
            place.append((c, x, y))
            x, h = x + c.shape[1], max(h, c.shape[0])
        J[n] = seen[k] + [ox, oy]
    out = np.zeros((y + h, width, 4), np.uint8)
    for c, x, y in place:
        out[y:y + c.shape[0], x:x + c.shape[1]] = c
    return out, {n: J[n] for n in cells}


def preview(sheets, at, path, z=3):
    """a band a head, each in a keeper's top, hair and skin of its own"""
    import colorsys

    def ramp4(h):
        r, g, b = [v / 255 for v in AM.hex_rgb(h)]
        a, l, s = colorsys.rgb_to_hls(r, g, b)
        return [tuple(round(255 * v) for v in colorsys.hls_to_rgb(a, min(1, max(0, q)), s)) for q in (l - .3, l - .14, l, l + .15)]
    looks = [('#f2e14c', '#6c462e'), ('#3fbf6a', '#2a2426'), ('#ff8a3c', '#dcbc70'), ('#58c8e8', '#2a2426'), ('#e87ab8', '#b8522a')]
    names = [n for n in at['one'] if n not in ('step.S.0',)]
    cols, w, h = 20, 46, 44
    img = Image.new('RGBA', (cols * w, len(sheets) * -(-len(names) // cols) * h), (92, 188, 124, 255))
    for i, (name, sheet) in enumerate(sheets.items()):
        s = sheet.copy()
        for mat, to in (('shirt', looks[i][0]), ('shorts', '#2c2e34'), ('hair', looks[i][1])):
            for a, b in zip(DRAWN[mat], ramp4(to)):
                s[np.all(sheet[..., :3] == AM.hex_rgb(a), axis=2) & (sheet[..., 3] > 0), :3] = b
        im = Image.fromarray(s)
        for j, n in enumerate(names):
            x, y, a, b, _, oy = at[name][n]
            img.alpha_composite(im.crop((x, y, x + a, y + b)), (j % cols * w + (w - a) // 2, (i * -(-len(names) // cols) + j // cols) * h + max(0, min(h - b, 38 + oy))))
    img.resize((img.width * z, img.height * z), Image.NEAREST).save(path)


def embed_classic(html_path, paths, at):
    src = open(html_path, encoding='utf-8').read()
    urls = {n: 'data:image/png;base64,' + base64.b64encode(open(p, 'rb').read()).decode() for n, p in paths.items()}
    want = {'const KEEPER_ART = ': 'const KEEPER_ART = ' + json.dumps(urls, separators=(',', ':')) + ';',
            'const KEEPER_AT = ': 'const KEEPER_AT = ' + json.dumps(at, separators=(',', ':')) + ';'}
    lines, hits = src.split('\n'), set()
    for i, l in enumerate(lines):
        for k, v in want.items():
            if l.lstrip().startswith(k):
                lines[i] = l[:len(l) - len(l.lstrip())] + v
                hits.add(k)
    assert len(hits) == len(want), 'KEEPER_ART / KEEPER_AT lines not found in ' + html_path
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    print('embedded the keepers ->', html_path)


if __name__ == '__main__':
    same, F, sheets, at, paths = check(), drawings(), {}, {}, {}
    for name, _ in AM.HEADS:
        sheets[name], at[name] = pack({n: render(m, name) for n, m in F.items()})
        paths[name] = os.path.join(SPR, 'keeper_moves_%s.png' % name)
        AM.save_indexed(sheets[name], paths[name])
    with open(os.path.join(SPR, 'keeper_moves.json'), 'w') as f:
        json.dump(at, f, separators=(',', ':'))
        f.write('\n')
    preview(sheets, at, os.path.join(SPR, 'keeper_moves_preview.png'))
    assert LONGEST['arm'] <= ARM and LONGEST['leg'] <= LEG
    print(len(F), 'drawings a head;', same, 'dots of the artist\'s run and walk checked; longest arm %.1f, leg %.1f' % (LONGEST['arm'], LONGEST['leg']),
          '|', [os.path.getsize(p) for p in paths.values()])
    if '--embed-classic' in sys.argv:
        embed_classic(os.path.join(ROOT, 'classic.html'), paths, at)
