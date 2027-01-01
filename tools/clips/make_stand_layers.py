#!/usr/bin/env python3
"""Football Classic -- the far stands in layers, so a match can fill them to the crowd that came (v186), and the
supporters in them drawn pixel by pixel (v187).

For each of the five grounds, and the versions its parts make (v390: see LEVELS there), this draws the stand with tools/sprites/make_pitch_art.py's own code -- its old little
two-pixel fans left out -- at twice the size, and seats it at that size: rows of steps, and on them supporters seen from
the chest up, the front row up against the wall, men and women with the players' skin tones and hair, quieter in colour
than the men on the pitch and the back rows a touch dimmer, a few with their arms up. Then:

    the stand with every seat taken      -> PITCH_ART
    the stand with nobody in it          -> PITCH_ART_EMPTY
    whose pixel is whose                 -> PITCH_ART_FANS   (a fan's number in the red and green of each of his pixels, and
                                            (v396) in the blue which of them are his shirt, so a match can put the home
                                            club's on him: 32 times its tone, 1 dark to 3 light, and how dim his row is)

    supporters turned to the right      -> PITCH_ART_SIDE   (v390: SIDE_N of them in a row, for the stands behind the goals, and
                                            (v395) the same people facing you in a second row, for the corners;
                                            (v396) and which pixels of both are shirt, in two more: 80, 160, 240 by tone;
                                            the right-hand one has them the other way round. Their stands are drawn by the
                                            game itself, in perspective: see THE ENDS in classic.html)

and writes them into classic.html, and "px":2 into PITCH_ART_META (the strips' pixels to one of the stand's: its
panels and boards are still given in the stand's own). The game keeps as many fans as the gate brought and paints the
empty stand over the rest (see composeFor in classic.html).

    python3 tools/clips/make_stand_layers.py            # embeds into classic.html
    python3 tools/clips/make_stand_layers.py --check    # draws them, embeds nothing
    python3 tools/clips/make_stand_layers.py --sheet out.png   # the five, full and half full, to look at

Needs numpy and Pillow (dev only)."""
import base64, io, json, os, random, re, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'sprites'))
import make_pitch_art as P

Z = 2                                   # the strips' pixels to one of the stand's

# ---------------------------------------------------------------------------------------------- the supporters
def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def ramp_of(hexc, floor=0.0):
    """the game's rampOf: one picked colour -> [line, shadow, base, light] in its own hue"""
    r, g, b = [v / 255 for v in hexrgb(hexc)]
    mx, mn = max(r, g, b), min(r, g, b); d = mx - mn; h = s = 0.0
    if d:
        s = d / (1 - abs(mx + mn - 1))
        h = ((g - b) / d + (6 if g < b else 0) if mx == r else (b - r) / d + 2 if mx == g else (r - g) / d + 4) / 6
    l = max((mx + mn) / 2, floor)
    def ch(p, q, t):
        t = t % 1
        return p + (q - p) * 6 * t if t < 1 / 6 else q if t < 1 / 2 else p + (q - p) * (2 / 3 - t) * 6 if t < 2 / 3 else p
    def at(L):
        L = min(1, max(0, L)); q = L * (1 + s) if L < 0.5 else L + s - L * s; p = 2 * L - q
        return tuple(int(round(255 * (ch(p, q, t) if s else L))) for t in (h + 1 / 3, h, h - 1 / 3))
    return [at(l - 0.3), at(l - 0.14), at(l), at(l + 0.15)]

SKIN = [['#7c4a48', '#c8907a', '#ecc2a6', '#fde6d8'], ['#784040', '#b87050', '#e0a078', '#f8d0b8'], ['#6c3a2e', '#a86a44', '#cf9666', '#ebbc90'],
        ['#5c3222', '#916036', '#b88252', '#d6a472'], ['#4a2618', '#7a4a2c', '#9c683e', '#bc8858'], ['#38190e', '#5e3620', '#7c4c30', '#9a6844'],
        ['#28110a', '#472618', '#603824', '#7e5034']]                  # the players' skin tones (SKIN_TONES in classic.html)
HAIR = dict(black='#2a2426', darkbrown='#4a3022', brown='#6c462e', chestnut='#8a5432', lightbrown='#a07848', dirtyblonde='#b89458',
            blonde='#dcbc70', ginger='#c0602e', grey='#9a9694')
SHIRTS = ['#d4202a', '#c83838', '#f0f0f0', '#e0e0e4', '#2c3e6b', '#3a7a4a', '#d8b848', '#7a7f8c', '#b06038', '#5a3a7a',
          '#30343c', '#5890c0', '#609bd8', '#d86860']                 # all sorts, a few more reds than anything
OUT = (46, 42, 58)                     # their outline: soft, not the players' black
FACE = ['....aaaaa....', '...aaaaaaa...', '..aaaaaaaaa..', '..aaaaaaaab..', '..aaaaaaaab..', '..aapaaapab..', '..aapaaapab..', '..baaaaaaab..', '...baaaaab...']
HAIRS = {
    'crop':  {1: '....11122....', 2: '...1112222...', 3: '..111222223..', 4: '..222222233..', 5: '..3b.....b3..'},
    'mop':   {0: '.....111.....', 1: '...11112222..', 2: '..111122222..', 3: '..111222223..', 4: '..222222233..', 5: '..223232233..', 6: '..3.......3..'},
    'spiky': {0: '...1..1..2...', 1: '...11112222..', 2: '..111122222..', 3: '..112222223..', 4: '..222222233..', 5: '..3b.....b3..'},
    'afro':  {0: '....22222....', 1: '..212222223..', 2: '.21222222233.', 3: '.12222222333.', 4: '.22222223333.', 5: '.23b.....b33.', 6: '.3.........3.'},
    'bald':  {},
    'flong': {0: '.....111.....', 1: '...11112222..', 2: '..111122222..', 3: '..111222223..', 4: '..222222233..', 5: '..22b...b33..', 6: '..2.......3..', 7: '..2.......3..', 8: '..2.......3..', 9: '..23.....33..'},
    'fbob':  {0: '.....111.....', 1: '...11112222..', 2: '..111122222..', 3: '..111222223..', 4: '..222222233..', 5: '..223232233..', 6: '..2.......3..', 7: '..2.......3..', 8: '..3.......3..'},
    'fpony': {1: '....11122....', 2: '...1112222...', 3: '..1112222232.', 4: '..2222222333.', 5: '..3b.....b33.', 6: '...........3.'},
}
# turned to his left, the pitch on our right as he sits behind the goal: his eyes over to that side, his hair down the back
FACE_T = ['....aaaaa....', '...aaaaaaa...', '..aaaaaaaaa..', '..aaaaaaaab..', '..aaaaaaaab..', '..bbaaapaap..', '..bbaaapaap..', '..bbaaaaaab..', '...bbaaab....']
HAIRS_T = {
    'crop':  {1: '....11122....', 2: '...1112222...', 3: '..111222222..', 4: '..222222223..', 5: '..3223.......', 6: '..322........', 7: '..33.........'},
    'mop':   {0: '.....111.....', 1: '...11112222..', 2: '..111122222..', 3: '..111222222..', 4: '..222222223..', 5: '..22223...3..', 6: '..3222.......', 7: '..333........'},
    'spiky': {0: '...1..1..2...', 1: '...11112222..', 2: '..111122222..', 3: '..112222223..', 4: '..222222223..', 5: '..3222.......', 6: '..322........'},
    'afro':  {0: '....22222....', 1: '..212222223..', 2: '.21222222233.', 3: '.12222222333.', 4: '.2222222333..', 5: '.222223......', 6: '.32223.......', 7: '..3333.......'},
    'bald':  {},
    'flong': {0: '.....111.....', 1: '...11112222..', 2: '..111122222..', 3: '..111222223..', 4: '..222222223..', 5: '..22223......', 6: '..22223......', 7: '..22223......', 8: '..22233......', 9: '..2233.......'},
    'fbob':  {0: '.....111.....', 1: '...11112222..', 2: '..111122222..', 3: '..111222223..', 4: '..222222223..', 5: '..22223...3..', 6: '..22223......', 7: '..22233......', 8: '..3333.......'},
    'fpony': {1: '....11122....', 2: '...1112222...', 3: '.2111222223..', 4: '22222222223..', 5: '33.3223......', 6: '33.33........', 7: '3............'},
}
SIDE_N = 64
BODY = ['....snnns....', '.Vv.SSssz.Vv.', '.AA.ssszz.AA.']           # his shoulders and his hands on the seat in front
BODY_UP = ['.Vv.snnns.Vv.', '....SSssz....', '....ssszz....']        # arms up: his hands beside his head
FAN_H, FAN_W = 13, 15

SHIRT = {'S': 3, 'V': 3, 's': 2, 'v': 2, 'z': 1}                     # a shirt's pixels: how light each is
def small_fan(R, dim=1.0, turned=False, shirt=None):
    """one supporter, 13 rows by 15: a head in the players' colouring, his shoulders, his hands (turned: to the right).
    shirt: an array to be given his shirt's pixels, by tone"""
    woman = R.random() < 0.42
    style = R.choice(['flong', 'fbob', 'fpony', 'flong'] if woman else ['crop', 'crop', 'mop', 'spiky', 'afro', 'bald', 'mop'])
    tone = min(6, int(R.random() * R.random() * 7.6 + R.random() * 1.4))
    hair = R.choice(['black', 'black', 'darkbrown'] if tone >= 4 else ['darkbrown', 'brown', 'chestnut', 'lightbrown', 'dirtyblonde', 'blonde', 'black', 'ginger', 'grey'])
    sk = [hexrgb(h) for h in SKIN[tone]]; hr = ramp_of(HAIR[hair], 0.12); sh = ramp_of(R.choice(SHIRTS), 0.16)
    up = R.random() < 0.12
    g = [list('.' * 13) for _ in range(FAN_H)]
    for j, row in enumerate(FACE_T if turned else FACE):
        for i, ch in enumerate(row):
            if ch != '.': g[1 + j][i] = ch
    for j, row in (HAIRS_T if turned else HAIRS)[style].items():
        for i, ch in enumerate(row):
            if ch != '.': g[j][i] = ch
    for j, row in enumerate(BODY_UP if up else BODY):
        for i, ch in enumerate(row):
            if ch != '.': g[10 + j][i] = ch
    if up:
        for (x, y) in ((1, 7), (1, 8), (2, 8), (11, 7), (11, 8), (10, 8)):
            if g[y][x] == '.': g[y][x] = 'A'
    col = {'a': sk[3], 'b': sk[2], 'n': sk[1], 'A': sk[3], 'p': (58, 40, 38), '1': hr[3], '2': hr[2], '3': hr[1],
           'S': sh[3], 's': sh[2], 'z': sh[1], 'V': sh[3], 'v': sh[2]}
    img = np.zeros((FAN_H, FAN_W, 4), np.uint8)
    for y in range(FAN_H):
        for x in range(13):
            if g[y][x] != '.': img[y, x + 1] = (*col[g[y][x]], 255)
            if shirt is not None: shirt[y, x + 1] = SHIRT.get(g[y][x], 0)
    a = img[:, :, 3] > 0
    for y in range(FAN_H):                               # the outline round him
        for x in range(FAN_W):
            if a[y, x]: continue
            if any(0 <= y + dy < FAN_H and 0 <= x + dx < FAN_W and a[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                img[y, x] = (*OUT, 255)
    f = img.astype(float); grey = np.array([150, 150, 150.0])
    f[:, :, :3] = (f[:, :, :3] * 0.86 + grey * 0.14) * dim     # quieter than the players
    return f.astype(np.uint8)

# (v397) further up a big stand they're smaller: the middle tier's (9 by 10, drawn as the ones below it are) and the upper's (7 by 8)
SMALL = {2: dict(face=['...aaaa..', '..aaaaaa.', '.aaaaaaa.', '.aaaaaab.', '.aapapab.', '.aaaaaab.', '..aaaab..', '..SnnsZ..', '.SSssszZ.', '.SSssszZ.'],
                 hair={'crop': {0: '...112...', 1: '..11223..', 2: '.1222223.', 3: '.2.....3.'}, 'mop': {0: '...112...', 1: '..11223..', 2: '.1222223.', 3: '.2222233.', 4: '.2.....3.'}, 'bald': {},
                       'long': {0: '...112...', 1: '..11223..', 2: '.1222223.', 3: '.22...33.', 4: '.2.....3.', 5: '.2.....3.', 6: '.22...33.'}}),
         3: dict(face=['..aaa..', '.aaaaa.', '.aaaab.', '.apapb.', '.aaaab.', '..SsZ..', '.SSssZ.', '.SSssZ.'],
                 hair={'crop': {0: '..112..', 1: '.11223.'}, 'mop': {0: '..112..', 1: '.11223.', 2: '.2...3.'}, 'bald': {}, 'long': {0: '..112..', 1: '.11223.', 2: '.2...3.', 3: '.2...3.', 4: '.2...3.'}})}
def tier_fan(R, tier, dim, shirt):
    """one supporter of a tier further up, as small_fan: his cell, and his shirt's pixels by tone"""
    woman = R.random() < 0.42; style = 'long' if woman else R.choice(['crop', 'crop', 'mop', 'mop', 'bald'])
    tone = min(6, int(R.random() * R.random() * 7.6 + R.random() * 1.4)); T = SMALL[tier]
    hair = R.choice(['black', 'black', 'darkbrown'] if tone >= 4 else ['darkbrown', 'brown', 'chestnut', 'lightbrown', 'dirtyblonde', 'blonde', 'black', 'ginger', 'grey'])
    sk = [hexrgb(h) for h in SKIN[tone]]; hr = ramp_of(HAIR[hair], 0.12); sh = ramp_of(R.choice(SHIRTS), 0.16)
    g = [list(r) for r in T['face']]; fh, fw = len(g), len(g[0])
    for j, row in T['hair'][style].items():
        for i, ch in enumerate(row):
            if ch != '.': g[j][i] = ch
    col = {'a': sk[3], 'b': sk[2], 'n': sk[1], 'p': (58, 40, 38), '1': hr[3], '2': hr[2], '3': hr[1], 'S': sh[3], 's': sh[2], 'Z': sh[1], 'z': sh[1]}
    img = np.zeros((fh + 1, fw + 2, 4), np.uint8); a = np.zeros((fh + 1, fw + 2), bool)
    for y in range(fh):
        for x in range(fw):
            if g[y][x] != '.': img[y + 1, x + 1] = (*col[g[y][x]], 255); a[y + 1, x + 1] = True; shirt[y + 1, x + 1] = {'S': 3, 's': 2, 'z': 1, 'Z': 1}.get(g[y][x], 0)
    for y in range(fh + 1):
        for x in range(fw + 2):
            if not a[y, x] and any(0 <= y + dy <= fh and 0 <= x + dx < fw + 2 and a[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): img[y, x] = (*OUT, 255)
    f = img.astype(float); grey = np.array([150, 150, 150.0]); f[:, :, :3] = (f[:, :, :3] * 0.86 + grey * 0.14) * dim
    return f.astype(np.uint8)

# ---------------------------------------------------------------------------------------------- the stands
STEPS = {'timber': ((214, 200, 168), (196, 182, 150), (160, 146, 120)), 'metal': ((204, 210, 220), (176, 184, 198), (120, 128, 146)),
         'conc': ((200, 200, 204), (180, 180, 186), (134, 134, 146))}

EXTRA = 2000
class Stand:
    """the doubled strip twice over -- full and empty -- and whose each pixel is"""
    def __init__(self, base):
        self.full, self.empty = base.copy(), base.copy()
        self.ids = np.zeros((base.size[1], base.size[0]), np.int32); self.n = 0; self.m = EXTRA
        self.shirt = np.zeros_like(self.ids)
    def rect(self, box, fill):                          # something in front of the crowd (a wall, a post): on both, nobody's
        for im in (self.full, self.empty): ImageDraw.Draw(im).rectangle(box, fill=fill)
        x0, y0, x1, y1 = box; self.ids[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = 0; self.shirt[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = 0
    def line(self, xy, fill):
        for im in (self.full, self.empty): ImageDraw.Draw(im).line(xy, fill=fill)
    def fan(self, R, dim, x, y, extra=False, tier=1):              # (extra: in a part some grounds have and some don't, numbered from EXTRA)
        if extra: self.m += 1; n = self.m
        else: self.n += 1; n = self.n
        h, w = (FAN_H, FAN_W) if tier < 2 else (len(SMALL[tier]['face']) + 1, len(SMALL[tier]['face'][0]) + 2)
        tone = np.zeros((h, w), np.int32); spr = small_fan(R, dim, shirt=tone) if tier < 2 else tier_fan(R, tier, dim, tone)
        self.full.alpha_composite(Image.fromarray(spr, 'RGBA'), (x, y))
        a = spr[:, :, 3] > 0; H, W = self.ids.shape
        ys, xs = np.nonzero(a); ys, xs = ys + y, xs + x; k = (xs >= 0) & (xs < W) & (ys >= 0) & (ys < H)
        self.ids[ys[k], xs[k]] = n                       # (a fan in front over the one behind)
        t = tone[a][k]; self.shirt[ys[k], xs[k]] = np.where(t > 0, t * 32 + round((dim - 0.8) * 100), 0)

def rows_into(st, R, x0, x1, y0, n, pitch, kind, wall=None, ext=0, tier=1, dims=(.86, 1.0), R2=None):
    """n rows of steps between x0 and x1 (tier: how big its supporters are, and dims how dim its back row and its front one: v399), the back row's top at y0, a supporter in every seat (the back rows first, so the
    rows in front sit over them), each seen head and shoulders; then a wall along the front, if there is one. ext: how much
    further it runs either side (1x, 4c): the middle's supporters are the same ones, in the same seats, as without it"""
    pal = STEPS[kind]; R2 = R2 or random.Random(99); m0, m1 = x0, x1; x0 -= ext; x1 += ext; g, h, fw = (14, FAN_H, FAN_W) if tier < 2 else (12, 11, 10)
    for k in range(n):
        top = y0 + k * pitch
        st.rect([x0, top, x1 - 1, top + pitch - 1], pal[1] if k % 2 else pal[0]); st.line([(x0, top), (x1 - 1, top)], pal[2])
    for k in range(n):
        top = y0 + k * pitch; dim = dims[0] + (dims[1] - dims[0]) * (k + 1) / n
        x = m0 + 2 + (g // 2 if k % 2 else 0); e = x - g
        while x < m1 - fw:
            st.fan(R, dim, x, top + pitch - h, tier=tier)
            x += g + R.choice([0, 0, 1])
        while ext and x < x1 - fw:
            st.fan(R2, dim, x, top + pitch - h, True, tier); x += g + R2.choice([0, 0, 1])
        while ext and e > x0:
            st.fan(R2, dim, e, top + pitch - h, True, tier); e -= g + R2.choice([0, 0, 1])
    if wall:
        y, h, c1, c2 = wall
        st.rect([x0, y, x1 - 1, y + h - 1], c1); st.line([(x0, y), (x1 - 1, y)], c2); st.line([(x0, y + h - 1), (x1 - 1, y + h - 1)], (49, 56, 82))

def tier_into(st, R, y0, n, pitch, tier, dims, ways=False):
    """(v397) a tier of the grand stadium, as rows_into, all the way along: its blocks divided by stairways, nobody on those
    (ways: a way in at the foot of every other one)"""
    W = P.SW * Z; pal = STEPS['conc']; gap = P.STAIR * Z; sw = 8; w, h = {1: (14, 13), 2: (12, 11), 3: (9, 9)}[tier]; mid = W // 2
    stairs = [x for x in range(mid % gap - gap // 2, W + gap, gap)]
    for k in range(n):
        top = y0 + k * pitch
        st.rect([0, top, W - 1, top + pitch - 1], pal[1] if k % 2 else pal[0]); st.line([(0, top), (W - 1, top)], pal[2])
    for i, x in enumerate(stairs):
        st.rect([x - sw // 2, y0, x + sw // 2 - 1, y0 + n * pitch - 1], pal[2])
        for y in range(y0, y0 + n * pitch, 4): st.rect([x - sw // 2 + 1, y, x + sw // 2 - 2, y + 1], pal[0])
    for k in range(n):
        base = y0 + (k + 1) * pitch; dim = dims[0] + (dims[1] - dims[0]) * k / max(1, n - 1)
        for i in range(len(stairs) - 1):
            a, b = stairs[i] + sw // 2, stairs[i + 1] - sw // 2; m = int((b - a - 2 - (w // 2 if k % 2 else 0)) // w); x = a + ((b - a) - m * w) // 2 + (w // 4 if k % 2 else -(w // 4)) - 1
            for j in range(m): st.fan(R, dim, x + j * w, base - h, tier=tier)
    if ways:
        for x in stairs[::2]: st.rect([x - 9, y0 + n * pitch - 13, x + 8, y0 + n * pitch - 1], (240, 240, 244)); st.rect([x - 7, y0 + n * pitch - 11, x + 6, y0 + n * pitch - 1], (49, 56, 82))

def base(level):
    """the stand as make_pitch_art draws it, its own little fans left out, doubled"""
    fan = P.fan; P.fan = lambda *a, **k: None
    try:
        cv = P.Canvas(P.SW, P.SH + P.LIFT.get(level, 0)); P.DRAW[level](cv, random.Random(11 + int(level[0])))
    finally:
        P.fan = fan
    for x in range(P.SW):                                # its last row: clear (the game draws the boards and their shadow)
        cv.px[x, cv.h - 1] = (0, 0, 0, 0)
    return cv.im.convert('RGBA').resize((P.SW * Z, cv.h * Z), Image.NEAREST)

def two_into(st, R, a, b, lv, kind, ext=0):
    """(v399) the two tiers of levels 3 and 4: three rows in the roof's shade, smaller for being further up, then three more under
    the upper one's front wall"""
    R2 = random.Random(99)
    rows_into(st, R, a, b, P.UP2[lv] * Z, 3, 10, kind, ext=ext, tier=2, dims=(.80, .89), R2=R2)
    rows_into(st, R, a, b, P.LOW2[lv] * Z, 3, 13, kind, ext=ext, R2=R2)

def layers(level):
    """(full strip, empty strip, fan map, how many fans) for one ground, all doubled"""
    if level == '0': return base(level), None, None, 0   # (v395: only the trees)
    st, R = Stand(base(level)), random.Random(5 + int(level[0]))
    sx = lambda wx: round(P.sx(wx)) * Z
    white = (70, 6, (240, 240, 244), (255, 255, 255))
    M = P.FW / 2; a, b = sx(M - P.HALF), sx(M + P.HALF)
    if level[0] == '1':
        rows_into(st, R, sx(M - 520), sx(M + 520), 37, 3, 11, 'metal', wall=white, ext=sx(M + 760) - sx(M + 520) if level == '1x' else 0)
    elif level[0] == '2':
        rows_into(st, R, a, b, *((15, 5) if level == '2x' else (26, 4)), 11, 'metal', wall=white)
    elif level == '3':
        two_into(st, R, a, b, '3', 'conc')
        x = float(a)                                     # the roof's posts, in front of the crowd
        while x < b:
            st.rect([round(x), 26, round(x) + 3, P.LOW2['3'] * Z - 11], (120, 128, 146)); x += 12 * 25 * P.K * Z
    elif level[0] == '4':
        two_into(st, R, a, b, '4', 'timber', ext=sx(M + P.HALF_C) - b if level == '4c' else 0)
    else:
        tier_into(st, R, P.UPPER[0] * Z, 4, 8, 3, (.80, .84))              # (v397) the upper tier, in the roof's shade
        tier_into(st, R, P.MIDDLE[0] * Z, 3, 10, 2, (.86, .91), True)       # the middle one
        tier_into(st, R, P.LOWER[0] * Z, 3, 12, 1, (.94, 1.0))              # and the lower
    m = np.zeros((st.ids.shape[0], st.ids.shape[1], 4), np.uint8)
    on = st.ids > 0
    m[on, 0] = st.ids[on] >> 8; m[on, 1] = st.ids[on] & 255; m[on, 2] = st.shirt[on]; m[on, 3] = 255
    return st.full, st.empty, Image.fromarray(m, 'RGBA'), int(len(np.unique(st.ids[on])))

def side_fans():
    """SIDE_N supporters turned to the right, in a row, and the same ones facing you in the next; then their shirts"""
    out = Image.new('RGBA', (SIDE_N * FAN_W, FAN_H * 4))
    for row, turned in enumerate((True, False)):
        R = random.Random(23)
        for i in range(SIDE_N):
            tone = np.zeros((FAN_H, FAN_W), np.int32); out.paste(Image.fromarray(small_fan(R, 1.0, turned, tone), 'RGBA'), (i * FAN_W, row * FAN_H))
            m = np.zeros((FAN_H, FAN_W, 4), np.uint8); m[:, :, 0] = tone * 80; m[tone > 0, 3] = 255
            out.paste(Image.fromarray(m, 'RGBA'), (i * FAN_W, (row + 2) * FAN_H))
    return out

def data_url(im):
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def embed(html_path, art):
    src = open(html_path, encoding='utf-8').read()
    lines, hits = src.split('\n'), set()
    for i, line in enumerate(lines):
        lead = line[:len(line) - len(line.lstrip())]
        for k in art:
            if line.lstrip().startswith('const %s = ' % k):
                v = art[k]
                if k == 'PITCH_ART_META':                # (the meta as it was, with the strips' scale in it)
                    v = json.loads(re.match(r'\s*const PITCH_ART_META = (\{.*\});\s*$', line).group(1)); v['px'] = Z
                    v['boards'] = P.meta({})['boards']; v['side'] = [SIDE_N, FAN_W, FAN_H]; v['lift'] = P.LIFT; v['panels']['5']['y'] = P.BOXES[0] + 1
                lines[i] = lead + 'const %s = %s;' % (k, json.dumps(v, separators=(',', ':')))
                hits.add(k)
    assert hits == set(art), 'not found in %s: %s' % (html_path, sorted(set(art) - hits))
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))

def sheet(all_layers, path):
    """the five, every seat taken over half of them taken, to look at"""
    rows = []
    for lv, (full, empty, fans, n) in all_layers.items():
        if not n: continue
        half = np.array(full).copy(); e = np.array(empty); ids = np.array(fans)
        fid = ids[:, :, 0].astype(int) << 8 | ids[:, :, 1]; gone = (ids[:, :, 3] > 0) & ((fid * 2654435761 % 4294967296) / 4294967296 >= 0.5)
        half[gone] = e[gone]
        for im in (np.array(full), half): rows.append(im)
    W = rows[0].shape[1]; mid = W // 2; w = 900; gap = 6
    out = np.zeros((sum(r.shape[0] + gap for r in rows), w, 4), np.uint8); out[:, :] = (24, 40, 30, 255)
    y = 0
    for r in rows:
        crop = r[:, mid - w // 2: mid + w // 2].astype(float); a = crop[:, :, 3:4] / 255.0
        bg = np.zeros_like(crop); bg[:, :] = (88, 170, 104, 255)
        out[y:y + r.shape[0]] = (crop * a + bg * (1 - a)).astype(np.uint8); y += r.shape[0] + gap
    Image.fromarray(out, 'RGBA').resize((w * 2, out.shape[0] * 2), Image.NEAREST).save(path)

if __name__ == '__main__':
    art = {'PITCH_ART': {}, 'PITCH_ART_EMPTY': {}, 'PITCH_ART_FANS': {}, 'PITCH_ART_META': None, 'PITCH_ART_SIDE': data_url(side_fans())}
    got = {}
    for lv in P.LEVELS:
        full, empty, fans, n = got[lv] = layers(lv)
        art['PITCH_ART'][str(lv)] = data_url(full)
        if n: art['PITCH_ART_EMPTY'][str(lv)], art['PITCH_ART_FANS'][str(lv)] = data_url(empty), data_url(fans)
        print('level', lv, 'fans', n, 'strip', full.size)
    if '--sheet' in sys.argv:
        sheet(got, sys.argv[sys.argv.index('--sheet') + 1]); print('wrote', sys.argv[sys.argv.index('--sheet') + 1])
    elif '--check' not in sys.argv:
        embed(os.path.join(ROOT, 'classic.html'), art)
        print('embedded ->', os.path.join(ROOT, 'classic.html'), sum(len(v) for d in art.values() if isinstance(d, dict) for v in d.values()), 'base64 chars')
