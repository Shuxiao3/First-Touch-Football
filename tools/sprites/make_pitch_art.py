#!/usr/bin/env python3
"""Football Classic -- the far side of the pitch, as the match camera sees it: one strip for each level a ground
can be built to (see THE GROUND in classic.html).

Each is drawn at half size (the game doubles it, like the turf), in the style of the town's tiles (Ekat's GBA-era
look: navy outlines, tiled roofs, red-brown timber, cream planks, round trees lit from the top left with
dark-green outlines): sky with a cloud or two, trees where the stand doesn't reach, the stand, and a paved track
along the far touchline.
  1  a metal bleacher at halfway, a few fans on it, a white rail along the pitch; trees all round
  2  a longer, taller bleacher with a press box on the back of it, a lamp at each end
  3  a covered stand most of the way along, two tiers (v399) under its green roof on steel posts, floodlights
  4  the timber stand the full length, two tiers (v399) under its grey tiled roof, floodlights
  5  two tiers the full width, boxes between them, a white truss roof with the lights under its edge
and the ones a club's own parts make (v390): 1x, the bleacher with its extension; 2x, a row more on the bigger one;
4c, the timber stand on past both corners, for a ground that has filled them in (3 and 4 stop at the corner flags, so an
open corner shows the trees). The game takes each half from the one that corner needs. And 0 (v395), no stand at all: the
trees behind a filled corner, which the game draws itself, round a bend, over the end of 4c or 5.
The game pans the strip with the camera at the stand's own depth, so it moves a touch slower than the far
touchline (a little parallax). It draws the advertising boards along the front itself (the ground's own, or none),
and the stand's name on its panel -- each level's panel is in the meta.

    python3 tools/sprites/make_pitch_art.py                  # writes assets/sprites/pitch_far*.png
    python3 tools/sprites/make_pitch_art.py --embed-classic  # ...and embeds them in classic.html

Rows 0..41 are opaque; row 42 is left clear for the boards' shadow, so the game draws the turf first and the strip
over it. Needs Pillow (dev only).
"""
import json
import math
import os
import random
import sys

from PIL import Image, ImageDraw

FW = 2625                     # the pitch's length in game px (25 px a metre)
K = 0.262                     # strip px per game px (half size, at the stand's depth)
X0, X1 = -700, FW + 700       # the world x the strip spans (the camera never sees past these)
SW = round((X1 - X0) * K)
SH = 43                       # rows 0..41 opaque, row 42 the boards' shadow
# how many rows more a level has over the top of those: the second tier of the Park and the covered stands (v399: they'd
# shown one tier, half the height of the stands behind the goals), and the grand stadium's third tier and its roof (v397)
LIFT = {'3': 20, '4': 20, '4c': 20, '5': 29}
HALF = 1150                   # how far the stands of levels 2 to 4 run either side of halfway: to the corner flags (v390)
HALF_C = 1504                 # ...and the timber stand with its corners filled in, on behind the bends (the game cuts it where they start)
BOARDS = (130, FW - 130)      # where boards can go (the game puts them up): between the stands behind the goals
LEVELS = ('0', '1', '1x', '2', '2x', '3', '4', '4c', '5')


def hexc(h, a=255):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


C = {k: hexc(v) for k, v in {
    'sky': '#a8d8f0', 'skyL': '#d8f0f8', 'white': '#f8f8f8',
    'leafH': '#b8f888', 'leafL': '#80d060', 'leafM': '#389030', 'leafD': '#387018', 'leafK': '#385810',
    'pave': '#e2e2d3', 'paveM': '#c2c2ab', 'paveD': '#b0b090',
    'wood': '#a17873', 'woodM': '#875f63', 'woodD': '#794b4f', 'woodK': '#583840',
    'plank': '#f8e8c0', 'plankM': '#d8c8a8', 'plankD': '#b0a078',
    'navy': '#313852', 'roofL': '#9ca4b1', 'roof': '#81838c', 'roofD': '#60646e',
    'greyL': '#a8b8c8', 'greyD': '#505068', 'salmon': '#e88068', 'yellow': '#d8c870', 'groof': '#5b8575', 'redK': '#a82028',
    'alH': '#f0f4f8', 'alL': '#d4dce6', 'al': '#b0b8c8', 'alD': '#7c8498', 'steel': '#5c6478',
    'groofL': '#7aa592', 'groofD': '#466a5c', 'glass': '#3a4a6c', 'glassL': '#6a84b0', 'conc': '#c8c4b4', 'concD': '#a09c8c',
}.items()}

F3 = {  # 3x5 pixel font
    'A': '010 101 111 101 101', 'B': '110 101 110 101 110', 'C': '011 100 100 100 011', 'D': '110 101 101 101 110',
    'E': '111 100 110 100 111', 'F': '111 100 110 100 100', 'G': '011 100 101 101 011', 'H': '101 101 111 101 101',
    'I': '111 010 010 010 111', 'K': '101 101 110 101 101', 'L': '100 100 100 100 111', 'M': '101 111 111 101 101',
    'N': '110 101 101 101 101', 'O': '010 101 101 101 010', 'P': '110 101 110 100 100', 'R': '110 101 110 101 101',
    'S': '011 100 010 001 110', 'T': '111 010 010 010 010', 'U': '101 101 101 101 111', 'Y': '101 101 010 010 010',
    '!': '010 010 010 000 010', ' ': '000 000 000 000 000',
}


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()

    def ok(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if self.ok(x, y) and c is not None:
            self.px[x, y] = c

    def rect(self, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)):
                self.put(i, j, c)

    def hline(self, x0, x1, y, c):
        for x in range(int(min(x0, x1)), int(max(x0, x1)) + 1):
            self.put(x, y, c)

    def vline(self, x, y0, y1, c):
        for y in range(int(min(y0, y1)), int(max(y0, y1)) + 1):
            self.put(x, y, c)

    def blit(self, s, x, y):
        for j in range(s.h):
            for i in range(s.w):
                c = s.px[i, j]
                if c[3]:
                    self.put(x + i, y + j, c)


def shade(c, f):
    return (max(0, min(255, round(c[0] * f))), max(0, min(255, round(c[1] * f))), max(0, min(255, round(c[2] * f))), c[3])


class Low:
    """(v399) the same canvas, everything drawn so many rows further down: what's behind a taller stand, and its foot"""
    def __init__(self, cv, dy):
        self.cv, self.dy, self.w, self.h = cv, dy, cv.w, cv.h

    def put(self, x, y, c):
        self.cv.put(x, y + self.dy, c)

    def rect(self, x, y, w, h, c):
        self.cv.rect(x, y + self.dy, w, h, c)

    def hline(self, x0, x1, y, c):
        self.cv.hline(x0, x1, y + self.dy, c)

    def vline(self, x, y0, y1, c):
        self.cv.vline(x, y0 + self.dy, y1 + self.dy, c)

    def blit(self, s, x, y):
        self.cv.blit(s, x, y + self.dy)


def text(cv, x, y, s, c):
    for ch in s:
        for j, row in enumerate(F3.get(ch, F3[' ']).split()):
            for i, b in enumerate(row):
                if b == '1':
                    cv.put(x + i, y + j, c)
        x += 4


def text_w(s):
    return len(s) * 4 - 1


def sx(x):
    """strip column of a world x"""
    return (x - X0) * K


def canopy(lumps, w, h):
    """round lumps, each lit from the top left, tone edges in a checker, a dark-green outline"""
    s = Canvas(w, h)
    own = {}
    for li, (cx, cy, r) in enumerate(lumps):
        for y in range(max(0, int(cy - r - 1)), min(h, int(cy + r + 2))):
            for x in range(max(0, int(cx - r - 1)), min(w, int(cx + r + 2))):
                dx, dy = (x + 0.5 - cx) / r, (y + 0.5 - cy) / r
                if dx * dx + dy * dy <= 1.0:
                    own[(x, y)] = (li, dx, dy)
    tones = ('leafD', 'leafM', 'leafL', 'leafH')
    for (x, y), (li, dx, dy) in own.items():
        v = -(dx * 0.6 + dy * 0.8)
        edge = 1 - (dx * dx + dy * dy)
        t = v * 0.9 + 0.25 - (0.35 if edge < 0.12 and v < 0.2 else 0)
        cuts = (-0.32, 0.12, 0.5)
        k = sum(1 for c_ in cuts if t > c_)
        if min(abs(t - c_) for c_ in cuts) < 0.07 and (x + y) % 2 == 0 and k > 0:
            k -= 1
        up = own.get((x, y - 1))
        if up and up[0] > li:
            k = 0
        s.put(x, y, C[tones[k]])
    for (x, y) in list(own):
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + a, y + b)
            if q not in own and s.ok(*q) and not s.px[q][3]:
                s.put(q[0], q[1], C['leafK'])
    return s


SHIRTS = ['#d86860', '#d86860', '#d86860', '#f8f8f8', '#609bd8', '#d8c870', '#6ba475', '#f8f8f8', '#e88068']
SKINS = ['#f8d0b8', '#e0a078', '#b88252', '#7c4c30', '#ebbc90']
HAIRS = ['#3a2a20', '#6c462e', '#2a2426', '#c09050', '#843620']


def fan(cv, R, x, y, arms=0.08):
    """one fan sitting: hair, a face, a shirt (2 px wide, 4 tall from y)"""
    sh, sk, hr = hexc(R.choice(SHIRTS)), hexc(R.choice(SKINS)), hexc(R.choice(HAIRS))
    cv.rect(x, y + 2, 2, 2, sh); cv.put(x + 1, y + 3, shade(sh, 0.8))
    cv.put(x, y + 1, sk); cv.put(x + 1, y + 1, sk); cv.put(x, y, hr); cv.put(x + 1, y, hr)
    if R.random() < arms:
        cv.put(x - 1, y - 1, sk)


def sky(cv):
    cv.rect(0, 0, SW, 40, C['sky'])
    cloud = ['....wwww.......', '..wwwwwwww.www.', '.wwwwwwwwwwwwww', 'wwwwwwwwwwwwwwl', '.llllllllllll..']
    for cx in (sx(-560), sx(-330), sx(FW * 0.3), sx(FW * 0.62), sx(FW + 260), sx(FW + 480)):
        for j, row in enumerate(cloud):
            for i, ch in enumerate(row):
                if ch != '.':
                    cv.put(round(cx) + i, 3 + (round(cx) % 7) + j, C['white'] if ch == 'w' else C['skyL'])


def trees(cv, lo, hi, top=14):
    """two rows of round trees between strip columns lo and hi, the near row lower"""
    for i, x in enumerate(range(lo - 6, hi + 6, 11)):
        lumps = [(7, 13, 5), (13, 13, 5), (10, 9, 5), (10, 5, 3.5)] if i % 2 else [(6, 12, 4.5), (14, 12, 4.5), (10, 8, 5), (10, 4, 3)]
        cv.blit(canopy(lumps, 20, 19), x - 4, top + (i % 2) * 3)
    for i, x in enumerate(range(lo - 8, hi + 8, 14)):
        cv.blit(canopy([(7, 12, 6), (15, 12, 6), (11, 7, 6), (11, 3, 3)], 22, 19), x, top + 6 + (i % 2) * 2)


def lawn(cv, y0=30):
    """the grass bank behind the rail, where there's no stand"""
    for y in range(y0, 39):
        for x in range(SW):
            cv.put(x, y, C['leafL'] if (x * 7 + y * 3) % 11 else C['leafM'])


def track(cv):
    cv.rect(0, 39, SW, 3, C['pave']); cv.hline(0, SW - 1, 39, C['paveM']); cv.hline(0, SW - 1, 41, C['paveD'])


def rail(cv, a=0, b=None):
    """a white rail on posts along the pitch"""
    b = SW if b is None else b
    for x in range(a, b):
        cv.put(x, 35, C['white']); cv.put(x, 36, C['greyL'])
        if (x - a) % 6 == 0:
            for y in range(35, 39):
                cv.put(x, y, C['white'] if y < 37 else C['greyL'])
    cv.hline(a, b - 1, 34, None)


def floodlights(cv, xs, top=0, h=40):
    """a lamp bank on a lattice mast at each world x"""
    for wx in xs:
        fx = round(sx(wx))
        cv.rect(fx, top, 13, 7, C['navy']); cv.rect(fx + 1, top + 1, 11, 5, C['greyD'])
        for c_ in range(3):
            cv.rect(fx + 2 + c_ * 4, top + 2, 2, 3, C['skyL'])
        for j in range(top + 7, top + h):
            cv.put(fx + 6, j, C['navy']); cv.put(fx + 7, j, C['greyL'])


def bleacher(cv, R, a0, a1, rows, base=37, fill=0.4):
    """a metal bleacher between strip columns a0 and a1: rows of aluminium planks stepping up from base, a steel frame,
    a handrail along the top, fans here and there. Returns the top row."""
    top = base - rows * 3
    for r in range(rows):
        y = base - (r + 1) * 3
        for x in range(a0, a1):
            cv.put(x, y, C['alH']); cv.put(x, y + 1, C['al']); cv.put(x, y + 2, C['steel'])
    for x in range(a0, a1, 12):                       # the frame's uprights, in the gaps
        cv.vline(x, top, base, C['navy'])
    for r in range(rows - 1, -1, -1):                 # the fans, the back rows first: a near one sits in front
        y = base - (r + 1) * 3
        for x in range(a0 + 4 + (r % 2) * 2, a1 - 4, 3):
            if R.random() < fill:
                fan(cv, R, x, y - 2)
    for e, s_ in ((a0, -1), (a1 - 1, 1)):             # the ends: a stepped steel side frame
        for r in range(rows + 1):
            y = base - r * 3
            for k in range(0, 2 + r // 2):
                cv.put(e + s_ * k, y, C['navy'])
            cv.vline(e + s_ * (1 + r // 2), y, base, C['alD'])
    cv.hline(a0, a1 - 1, top - 3, C['alD'])            # the handrail
    for x in range(a0, a1, 8):
        cv.vline(x, top - 3, top, C['alD'])
    return top - 3


def panel(cv, x, y, w, h=7, fill='white', edge='navy'):
    """the stand's name panel (the game writes the name on it)"""
    cv.rect(x, y, w, h, C[fill]); cv.hline(x, x + w - 1, y, C[edge]); cv.hline(x, x + w - 1, y + h - 1, C[edge])
    cv.vline(x, y, y + h - 1, C[edge]); cv.vline(x + w - 1, y, y + h - 1, C[edge])
    return {'x': x + 1, 'y': y + 1, 'w': w - 2, 'h': h - 2, 'ink': '#313852' if fill == 'white' else '#f8f8f8', 'bg': C_HEX[fill]}


def level0(cv, R):
    """no stand: the trees behind a corner that's filled in"""
    sky(cv); trees(cv, 0, SW); track(cv)


def level1(cv, R, half=520):
    sky(cv); trees(cv, 0, SW); lawn(cv)
    a0, a1 = round(sx(FW / 2 - half)), round(sx(FW / 2 + half))
    top = bleacher(cv, R, a0, a1, 6, fill=0.36)
    mid = (a0 + a1) // 2
    cv.vline(mid - 30, top - 6, top, C['alD']); cv.vline(mid + 29, top - 6, top, C['alD'])
    pn = panel(cv, mid - 34, top - 12, 68)
    rail(cv); track(cv)
    return pn


def level2(cv, R, rows=8):
    sky(cv); trees(cv, 0, SW); lawn(cv)
    a0, a1 = round(sx(FW / 2 - HALF)), round(sx(FW / 2 + HALF))
    top = bleacher(cv, R, a0, a1, rows, fill=0.58)
    mid = (a0 + a1) // 2
    # the press box, sat on the back of the bleacher (its roof on row 0: the strip has no room above)
    bx0, bx1, by0 = mid - 32, mid + 32, max(1, top - 9)
    for x in (bx0 + 3, bx1 - 4):
        cv.vline(x, by0 + 12, top + 3, C['navy'])
    cv.rect(bx0, by0, bx1 - bx0, 12, C['white']); cv.hline(bx0, bx1 - 1, by0, C['navy']); cv.hline(bx0 - 1, bx1, by0 - 1, C['roofD'])
    cv.hline(bx0, bx1 - 1, by0 + 11, C['navy']); cv.vline(bx0, by0, by0 + 11, C['navy']); cv.vline(bx1 - 1, by0, by0 + 11, C['navy'])
    for x in range(bx0 + 3, bx1 - 4, 6):
        cv.rect(x, by0 + 7, 4, 3, C['glass']); cv.put(x, by0 + 7, C['glassL'])
    pn = {'x': bx0 + 2, 'y': by0 + 1, 'w': bx1 - bx0 - 4, 'h': 5, 'ink': '#313852', 'bg': '#f8f8f8'}
    for wx in (FW / 2 - 1250, FW / 2 + 1250):           # a lamp at each end
        fx = round(sx(wx)); cv.rect(fx - 3, 8, 8, 4, C['navy']); cv.rect(fx - 2, 9, 6, 2, C['skyL'])
        cv.vline(fx, 12, 38, C['navy']); cv.vline(fx + 1, 12, 38, C['greyL'])
    rail(cv); track(cv)
    return pn


# (v399) the two tiers of levels 3 and 4, in rows from the strip's top (UP2: the upper one's first row, LOW2 the lower one's; what's
# between them is the upper tier's front wall). tools/clips/make_stand_layers.py seats them, and the stands behind the goals in
# classic.html (TIER2) have the same two and meet them round a filled corner
UP2, LOW2 = {'3': 14, '4': 15}, {'3': 34, '4': 35}


def behind(cv, up):
    """the sky over a taller stand, and the canvas everything that stands on the ground is drawn on"""
    cv.rect(0, 0, SW, up, C['sky'])
    return Low(cv, up)


def two_tiers(cv, a0, a1, lv, front):
    """the concrete or the boards of both, and the upper one's front wall (front: its top edge, its face, its foot)"""
    y0, y1 = UP2[lv], LOW2[lv]
    cv.rect(a0, y0, a1 - a0, y1 - y0 + 20, C['plankM'])
    top, face, foot = front
    cv.rect(a0, y1 - 5, a1 - a0, 5, C[face]); cv.hline(a0, a1 - 1, y1 - 5, C[top]); cv.hline(a0, a1 - 1, y1 - 1, C[foot])


def sides(cv, a0, a1, top, light, dark):
    """the open sides of a stand that stops short of the corners: wider toward its foot"""
    for e, s_ in ((a0 - 1, -1), (a1, 1)):
        for k in range(top, cv.h - 4):
            w_ = 1 + (k - top) // 4
            for i in range(w_):
                cv.put(e + s_ * i, k, C[light] if k % 3 else C[dark])
            cv.put(e + s_ * w_, k, C['navy'])


def level3(cv, R):
    up = LIFT['3']; low = behind(cv, up)
    sky(low)
    a0, a1 = round(sx(FW / 2 - HALF)), round(sx(FW / 2 + HALF))
    trees(low, 0, a0 + 6); trees(low, a1 - 6, SW); lawn(low); low.rect(a0, 28, a1 - a0, 11, C['concD'])
    floodlights(cv, (FW / 2 - HALF - 190, FW / 2 + HALF + 140), 2, 38 + up)
    # the roof: green metal sheet, ribbed, a white fascia along its front edge, as tall as the name's letters
    for y in range(3, 8):
        for x in range(a0, a1):
            cv.put(x, y, C['groofL'] if y == 3 else (C['groofD'] if x % 4 == 0 else C['groof']))
    cv.hline(a0, a1 - 1, 2, C['navy'])
    cv.rect(a0, 8, a1 - a0, 5, C['white']); cv.hline(a0, a1 - 1, 13, C['navy'])
    two_tiers(cv, a0, a1, '3', ('white', 'conc', 'navy'))
    sides(cv, a0, a1, 10, 'conc', 'concD')
    low.rect(a0, 34, a1 - a0, 5, C['conc']); low.hline(a0, a1 - 1, 34, C['white']); low.hline(a0, a1 - 1, 38, C['navy'])
    track(low)
    mid = (a0 + a1) // 2
    return panel(cv, mid - 60, 7, 120, 7, fill='white')


def level4(cv, R, half=HALF):
    """the timber stand, to the corner flags (half: how far either side of halfway)"""
    up = LIFT['4']; low = behind(cv, up)
    sky(low)
    a0, a1 = round(sx(FW / 2 - half)), round(sx(FW / 2 + half))
    trees(low, 0, a0 + 6); trees(low, a1 - 6, SW)
    if half == HALF:
        floodlights(cv, (FW / 2 - HALF - 190, FW / 2 + HALF + 140), 2, 38 + up)
    for y in range(0, 9):
        row = y // 2
        base = C['roofL'] if row == 0 else C['roof'] if row < 3 else C['roofD']
        for x in range(a0, a1):
            cv.put(x, y, shade(base, 0.86) if y % 2 == 1 else (shade(base, 0.9) if (x + row) % 3 == 0 else base))
    cv.hline(a0, a1 - 1, 0, C['navy']); cv.hline(a0, a1 - 1, 9, C['navy'])
    cv.rect(a0, 10, a1 - a0, 4, C['woodM']); cv.hline(a0, a1 - 1, 10, C['wood']); cv.hline(a0, a1 - 1, 13, C['woodK'])
    post = 12 * 25 * K
    x = sx(FW / 2) - post * 20
    while x < a1:                                      # (the posts counted from halfway, so 4 and 4c have the same ones)
        X = round(x)
        for px_, c_ in ((X, 'woodD'), (X + 1, 'wood')):
            if a0 <= px_ < a1:
                cv.vline(px_, 10, 13, C[c_])
        for k in range(1, 4):
            for px_ in (X + 1 + k * 3, round(x + post) - 1 - k * 3):
                if a0 <= px_ < a1:
                    cv.put(px_, 10 + k - 1, C['woodK'])
        x += post
    cv.hline(a0, a1 - 1, 14, C['navy'])
    two_tiers(cv, a0, a1, '4', ('wood', 'woodM', 'woodK'))
    sides(cv, a0, a1, 0, 'pave', 'paveM')
    for x in range(a0, a1):
        k = (x - a0) % 3
        for y in range(35, 40):
            low.put(x, y, C['wood'] if k == 0 else C['woodM'] if k == 1 else C['woodD'])
        if k == 0:
            low.put(x, 34, C['wood'])
    low.hline(a0, a1 - 1, 39, C['navy'])
    track(low)
    mid = (a0 + a1) // 2
    return panel(cv, mid - 70, 1, 140, 7)


# (v397) the grand stadium's far side, in rows from its strip's top: its roof's edge, then its three tiers (from, to), the
# ribbon under the upper one, and the boxes under the middle one. tools/clips/make_stand_layers.py seats it, and the ends
# in classic.html (TIER5) meet it round the corners row by row
UPPER, RIBBON, MIDDLE, BOXES, LOWER, WALL = (6, 22), (22, 25), (25, 40), (40, 47), (47, 65), (65, 68)
STAIR = 62                     # a stairway up through a tier every so many, a way in at the foot of every other one in the middle tier


def level5(cv, R):
    """three tiers the full width and off the top of the screen: the upper under the roof's edge, a lit ribbon along its foot,
    the middle over a run of boxes, the lower down to the wall; stairways up through them, block by block"""
    cv.rect(0, 0, SW, 6, C['navy']); cv.rect(0, 0, SW, 4, C['alD']); cv.hline(0, SW - 1, 0, C['navy']); cv.hline(0, SW - 1, 1, C['white']); cv.hline(0, SW - 1, 3, C['white'])
    for x in range(6, SW, 18):                            # the lights under the roof
        cv.rect(x, 4, 5, 1, C['skyL'])
    for (y0, y1), c, d in ((UPPER, 'plankM', 'plankD'), (MIDDLE, 'plankM', 'plankD'), (LOWER, 'plankM', 'plankD')):
        cv.rect(0, y0, SW, y1 - y0, C[c])
    cv.rect(0, RIBBON[0], SW, 3, C['alD']); cv.hline(0, SW - 1, RIBBON[0], C['navy']); cv.hline(0, SW - 1, RIBBON[1] - 1, C['navy'])
    y = BOXES[0]; cv.rect(0, y, SW, 7, C['white']); cv.hline(0, SW - 1, y, C['navy']); cv.hline(0, SW - 1, y + 6, C['navy'])
    for x in range(2, SW - 6, 9):
        cv.rect(x, y + 2, 7, 3, C['glass']); cv.put(x, y + 2, C['glassL']); cv.put(x + 1, y + 2, C['glassL'])
    y = WALL[0]; cv.rect(0, y, SW, 3, C['greyD']); cv.hline(0, SW - 1, y, C['greyL']); cv.hline(0, SW - 1, y + 2, C['navy'])
    y = WALL[1]; cv.rect(0, y, SW, 3, C['pave']); cv.hline(0, SW - 1, y, C['paveM']); cv.hline(0, SW - 1, y + 2, C['paveD'])
    mid = SW // 2
    return panel(cv, mid - 80, BOXES[0], 160, 7, fill='white')


C_HEX = {'white': '#f8f8f8'}
DRAW = {'0': level0, '1': level1, '1x': lambda cv, R: level1(cv, R, 760), '2': level2, '2x': lambda cv, R: level2(cv, R, 10), '3': level3, '4': level4,
        '4c': lambda cv, R: level4(cv, R, HALF_C), '5': level5}


def build(level='4'):
    cv = Canvas(SW, SH + LIFT.get(level, 0))
    pn = DRAW[level](cv, random.Random(11 + int(level[0])))
    for x in range(SW):                                # its last row: clear (the game draws the boards and their shadow)
        cv.px[x, cv.h - 1] = (0, 0, 0, 0)
    return cv.im, pn


def preview(strip, path):
    """the strip at the game's size over a strip of turf, with the camera's two extremes marked"""
    big = strip.resize((strip.width * 2, strip.height * 2), Image.NEAREST)
    out = Image.new('RGBA', (big.width, big.height + 20), (112, 200, 139, 255))
    out.alpha_composite(big, (0, 0))
    d = ImageDraw.Draw(out)
    for wx in (0, FW):
        x = round(sx(wx) * 2)
        d.line([(x, big.height), (x, big.height + 19)], fill=(255, 255, 255, 255))
    out.save(path)


def meta(panels):
    """where the strips sit, where boards can go, and each level's name panel"""
    return {'x0': X0, 'k': K, 'w': SW, 'h': SH, 'opaque': SH - 1, 'lift': LIFT, 'boards': [round(sx(BOARDS[0]), 1), round(sx(BOARDS[1]), 1)],
            'board': round(200 * K, 2), 'panels': {k: v for k, v in panels.items() if len(k) == 1 and v}}


def embed(html_path, pngs, panels):
    """write the strips into classic.html: the PITCH_ART (one data URL a level) and PITCH_ART_META lines"""
    import base64
    src = open(html_path, encoding='utf-8').read()
    art = {str(k): 'data:image/png;base64,' + base64.b64encode(open(v, 'rb').read()).decode() for k, v in pngs.items()}
    want = {'const PITCH_ART = ': 'const PITCH_ART = ' + json.dumps(art, separators=(',', ':')) + ';',
            'const PITCH_ART_META = ': 'const PITCH_ART_META = ' + json.dumps(meta(panels), separators=(',', ':')) + ';'}
    lines, hits = src.split('\n'), set()
    for i, line in enumerate(lines):
        lead = line[:len(line) - len(line.lstrip())]
        for k, v in want.items():
            if line.lstrip().startswith(k):
                lines[i] = lead + v
                hits.add(k)
    assert len(hits) == len(want), 'PITCH_ART / PITCH_ART_META lines not found in ' + html_path
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    print('embedded', len(pngs), 'strips ->', html_path, '(%d base64 chars)' % sum(len(v) for v in art.values()))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    root = os.path.normpath(os.path.join(here, '..', '..'))
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    outdir = args[0] if args else os.path.join(root, 'assets', 'sprites')
    os.makedirs(outdir, exist_ok=True)
    pngs, panels, prevs = {}, {}, []
    for lv in LEVELS:
        strip, pn = build(lv)
        path = os.path.join(outdir, 'pitch_far_%s.png' % lv)
        strip.save(path, optimize=True)
        pngs[lv], panels[lv] = path, pn
        prevs.append(strip)
    # the preview: every level, one under the next, at the game's size over a strip of turf
    big = [st.resize((st.width * 2, st.height * 2), Image.NEAREST) for st in prevs]
    out = Image.new('RGBA', (big[0].width, sum(b.height + 20 for b in big)), (112, 200, 139, 255))
    y = 0
    for b in big:
        out.alpha_composite(b, (0, y)); y += b.height + 20
    out.save(os.path.join(outdir, 'pitch_far_preview.png'))
    print('wrote', outdir, len(pngs), 'strips', prevs[0].width, 'x', prevs[0].height)
    if '--embed-classic' in sys.argv:
        embed(os.path.join(root, 'classic.html'), pngs, panels)
