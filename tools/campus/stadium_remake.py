#!/usr/bin/env python3
"""The remade stadium: the generated pictures, cut to the campus's own sizes on a strict pixel grid.

    python3 -I tools/campus/stadium_remake.py [--embed-classic]

Reads sprite-sheets/remake/06-stadium/generated/:
    stadium-levels.jpg   the five levels stacked (1324 x 2000, a level every 400.5 rows), on magenta
    inside-pitch.jpg     the stadium's own pitch from above (2000 x 329)
    night-lights.jpg     the night lights they drew; not used: its lights aren't where the day pictures have them

Writes assets/campus/remade/:
    stadium_N.png        each level, 768 x 232 (the campus shows rows 96 to 232; the day's end all of it)
    lights_N.png         what's lit on it at night, built from the day picture so every light sits on its lamp or window
    inside.png           768 x 126
    stadium.json         where the ground's name goes on each: the blank board they drew (x, y, w, h), and its size;
                         and gt, the row the ground starts at down its sides (the day's end carries it on to the edges)

--embed-classic writes them into classic.html's CAMPUS_ART (in, s1..s5, l1..l5) and CAMPUS_META (stad.N.sign, gt),
leaving the lawn and the sprite sheet as they are, copies them over assets/campus/campus_inside/stadium_N/lights_N.png
and puts campus_start/full/levels.png together again. make_campus.py uses them too when it rebuilds the campus.

The pictures aren't drawn on a pixel grid (they're soft, about 1.72 of their pixels to one of ours), so each is
brought down to our size by giving every pixel the colour, out of a small palette taken from the picture, that covers
most of its patch; nothing in between. Magenta mixed into an edge is taken out of it first.
"""
import base64, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
GEN = os.path.join(ROOT, 'sprite-sheets', 'remake', '06-stadium', 'generated')
OUT = os.path.join(ROOT, 'assets', 'campus', 'remade')
W, SH, IH = 768, 232, 126
TOPS = [0, 400.9, 801.2, 1201.9, 1601.9]          # each level's top row in stadium-levels.jpg
COLOURS = 40                                      # the palette each level is brought down to

# the floodlights' lamp heads on each level (x0, y0, x1, y1): their light-grey lamps are what's lit
HEADS = {
    2: [(54, 37, 83, 69), (183, 10, 212, 29), (556, 10, 585, 32), (684, 37, 714, 69)],
    3: [(81, 29, 124, 67), (180, 9, 214, 31), (553, 9, 588, 31), (644, 29, 688, 67)],
    4: [(80, 16, 122, 55), (180, 3, 214, 27), (553, 3, 588, 27), (645, 16, 688, 55)],
}
# the windows (x0, y0, x1, y1, what's glass in them): 'dark' dark panes, 'darkany' a dark opening of any colour,
# 'glass' blue-grey glass, 'bowl' the inside of the grand stadium's roof, lit softly from its floodlights
WINDOWS = {
    1: [(280, 184, 301, 206, 'darkany')],
    2: [(301, 195, 316, 212, 'dark'), (452, 195, 469, 210, 'dark')],
    3: [(257, 157, 298, 173, 'dark'), (364, 157, 404, 173, 'dark'), (469, 157, 511, 173, 'dark'),
        (229, 193, 274, 205, 'dark'), (356, 193, 409, 206, 'dark'), (495, 193, 540, 205, 'dark')],
    4: [(216, 148, 237, 158, 'dark'), (244, 148, 265, 158, 'dark'), (503, 148, 524, 158, 'dark'),
        (530, 148, 551, 158, 'dark'), (26, 126, 40, 138, 'dark'), (44, 131, 58, 141, 'dark'),
        (709, 130, 724, 141, 'dark'), (726, 126, 741, 137, 'dark')],
    5: [(27, 110, 60, 155, 'glass'), (65, 120, 112, 162, 'glass'), (120, 125, 182, 171, 'glass'),
        (262, 132, 337, 177, 'glass'), (347, 132, 420, 177, 'glass'), (430, 132, 502, 177, 'glass'),
        (214, 127, 227, 190, 'glass'), (540, 127, 554, 190, 'glass'),
        (585, 125, 647, 171, 'glass'), (655, 120, 700, 162, 'glass'), (707, 110, 740, 155, 'glass'),
        (77, 172, 187, 205, 'dark'), (580, 172, 692, 205, 'dark'), (267, 185, 500, 205, 'dark'),
        (140, 8, 628, 54, 'bowl')],
}
INK = {1: '#3b2a1e', 2: '#3b2a1e', 3: '#262b3a', 4: '#262b3a', 5: '#262b3a'}


def snap(img, box, size, n, unmix):
    """img cut to box (x0, y0, x1, y1, fractions allowed) and brought down to size on the grid, as RGBA"""
    x0, y0, x1, y1 = box
    w, h = size
    sx, sy = (x1 - x0) / w, (y1 - y0) / h
    crop = img.crop((int(np.floor(x0)), int(np.floor(y0)), int(np.ceil(x1)), int(np.ceil(y1))))
    ox, oy = x0 - np.floor(x0), y0 - np.floor(y0)
    f = np.array(crop.convert('RGB')).astype(np.float32)
    bg = np.zeros(f.shape[:2], bool)
    if unmix:
        # how much of a pixel is the magenta behind it: taken out of it, and past half it's background
        al = np.clip((np.minimum(f[..., 0], f[..., 2]) - f[..., 1]) / 255.0, 0, 1)
        bg = al > 0.5
        m = (al > 0.03) & ~bg
        f[m] = np.clip((f[m] - al[m, None] * np.array([255, 0, 255], np.float32)) / (1 - al[m, None]), 0, 255)
    ca = f.round().astype(np.int32)
    art = ca[~bg].reshape(-1, 1, 3).astype(np.uint8)
    q = Image.fromarray(art).quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:n * 3]).reshape(-1, 3)
    n = len(pal)
    flat = ca.reshape(-1, 3)
    idx = np.empty(len(flat), np.int32)
    for i in range(0, len(flat), 65536):
        d = ((flat[i:i + 65536, None, :] - pal[None, :, :]) ** 2).sum(2)
        idx[i:i + 65536] = d.argmin(1)
    idx = idx.reshape(ca.shape[:2])
    idx[bg] = n
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        ya = int(round(oy + j * sy)); yb = max(ya + 1, int(round(oy + (j + 1) * sy)))
        for i in range(w):
            xa = int(round(ox + i * sx)); xb = max(xa + 1, int(round(ox + (i + 1) * sx)))
            blk = idx[ya:yb, xa:xb].ravel()
            if not len(blk):
                continue
            k = np.bincount(blk, minlength=n + 1).argmax()
            if k < n:
                out[j, i, :3] = pal[k]; out[j, i, 3] = 255
    return out


def save(arr, path):
    """as an indexed PNG (a palette and, where there's see-through, one entry for it): a quarter of the bytes"""
    a = arr if arr.shape[2] == 4 else np.concatenate([arr, np.full(arr.shape[:2] + (1,), 255, np.uint8)], 2)
    cols, inv = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    assert len(cols) <= 256, path
    im = Image.fromarray(inv.reshape(a.shape[:2]).astype(np.uint8), 'P')
    im.putpalette(cols[:, :3].astype(np.uint8).ravel().tolist())
    alpha = cols[:, 3].astype(np.uint8).tolist()
    if min(alpha) < 255:
        im.info['transparency'] = bytes(alpha)
        im.save(path, optimize=True, transparency=bytes(alpha))
    else:
        im.save(path, optimize=True)


def lights(day, lvl):
    """what's lit at night: the lamps white-gold with a ring of glow, the glass warm yellow"""
    rgb = day[..., :3].astype(int); L = rgb.mean(2); sat = rgb.max(2) - rgb.min(2); on = day[..., 3] > 0
    r, b = rgb[..., 0], rgb[..., 2]
    lamp = np.zeros(L.shape, bool)
    for x0, y0, x1, y1 in HEADS.get(lvl, []):
        lamp[y0:y1, x0:x1] |= (L[y0:y1, x0:x1] > 150) & (sat[y0:y1, x0:x1] < 70) & on[y0:y1, x0:x1]
    glass = np.zeros(L.shape, bool); bowl = np.zeros(L.shape, bool)
    for x0, y0, x1, y1, rule in WINDOWS.get(lvl, []):
        R, B, LL = r[y0:y1, x0:x1], b[y0:y1, x0:x1], L[y0:y1, x0:x1]
        if rule == 'dark':
            m = (LL < 112) & (B >= R - 4)
        elif rule == 'darkany':
            m = LL < 90
        elif rule == 'glass':
            m = (B - R > 6) & (LL > 55) & (LL < 200)
        else:
            m = LL < 150
        (bowl if rule == 'bowl' else glass)[y0:y1, x0:x1] |= m & on[y0:y1, x0:x1]
    out = np.zeros(day.shape, np.uint8)
    out[bowl & ~lamp] = (255, 226, 150, 110)
    gl = glass & ~lamp
    out[gl & (L <= 120)] = (250, 206, 110, 255)
    out[gl & (L > 120)] = (255, 226, 150, 255)
    out[lamp] = (255, 248, 214, 255)
    ring = np.zeros_like(lamp)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
        ring |= np.roll(np.roll(lamp, dy, 0), dx, 1)
    out[ring & ~lamp & ~gl] = (255, 196, 92, 150)
    return out


def board(day):
    """the blank board they drew for the ground's name: the longest run of cream across the middle, top to bottom"""
    rgb = day[..., :3].astype(int)
    light = (day[..., 3] > 0) & (rgb.min(2) > 180) & (rgb.max(2) - rgb.min(2) < 50)
    runs = []
    for y in range(SH):
        if not light[y, W // 2]:
            continue
        a = b = W // 2
        while a > 0 and light[y, a - 1]: a -= 1
        while b < W - 1 and light[y, b + 1]: b += 1
        runs.append((y, a, b))
    best, cur = [], []
    for run in runs:                              # the tallest stack of rows of about the same width
        if cur and run[0] == cur[-1][0] + 1 and abs((run[2] - run[1]) - (cur[0][2] - cur[0][1])) <= 8:
            cur.append(run)
        else:
            cur = [run]
        if len(cur) > len(best) and cur[0][2] - cur[0][1] > 60:
            best = list(cur)
    x0 = min(r[1] for r in best); x1 = max(r[2] for r in best) + 1
    return x0, best[0][0], x1 - x0, len(best)


def build():
    os.makedirs(OUT, exist_ok=True)
    lv = Image.open(os.path.join(GEN, 'stadium-levels.jpg')).convert('RGB')
    k = lv.width / W
    meta = {}
    for i, t in enumerate(TOPS):
        lvl = i + 1
        y1 = min(lv.height, t + k * SH)
        rows = int(round((y1 - t) / k))
        day = snap(lv, (0, t, lv.width, y1), (W, rows), COLOURS, True)
        if rows < SH:                             # (the last level runs a row or two off the foot of the picture)
            day = np.concatenate([day, np.repeat(day[-1:], SH - rows, 0)], 0)
        save(day, os.path.join(OUT, 'stadium_%d.png' % lvl))
        save(lights(day, lvl), os.path.join(OUT, 'lights_%d.png' % lvl))
        for y in range(SH - 2, 95, -1):           # the campus shows from row 96: no holes there, the row under fills them
            hole = day[y, :, 3] == 0
            day[y, hole] = day[y + 1, hole]
        edge = day[:, :6, 3].min(1) > 0           # the ground's top: from here down the sides are lawn, wall or paving
        gt = int(np.argmax(edge))
        x, y, w, h = board(day)
        meta[str(lvl)] = {'k': 'face', 'cx': x + w // 2, 'x': x, 'y': y, 'w': w, 'h': h, 'z': 2 if h >= 16 else 1,
                          'ink': INK[lvl], 'gt': gt}
        print('level', lvl, 'board', meta[str(lvl)])
    pi = Image.open(os.path.join(GEN, 'inside-pitch.jpg')).convert('RGB')
    ins = snap(pi, (0, 0, pi.width, pi.height), (W, IH), 24, False)
    save(ins[..., :3], os.path.join(OUT, 'inside.png'))
    json.dump(meta, open(os.path.join(OUT, 'stadium.json'), 'w'), indent=1)
    return meta


def pngs():
    p = {'in': os.path.join(OUT, 'inside.png')}
    for lvl in range(1, 6):
        p['s%d' % lvl] = os.path.join(OUT, 'stadium_%d.png' % lvl)
        p['l%d' % lvl] = os.path.join(OUT, 'lights_%d.png' % lvl)
    return p


def embed(html_path, meta):
    """only the stadium's pictures and its signs, in CAMPUS_ART and CAMPUS_META"""
    src = open(html_path, encoding='utf-8').read()
    lines = src.split('\n'); hits = 0
    for i, line in enumerate(lines):
        lead = line[:len(line) - len(line.lstrip())]
        s = line.lstrip()
        for key in ('const CAMPUS_ART = ', 'const CAMPUS_META = '):
            if s.startswith(key):
                obj = json.loads(s[len(key):].rstrip().rstrip(';'))
                if key == 'const CAMPUS_ART = ':
                    for k, v in pngs().items():
                        obj[k] = 'data:image/png;base64,' + base64.b64encode(open(v, 'rb').read()).decode()
                else:
                    for lvl, sg in meta.items():
                        sg = dict(sg); obj['stad'][lvl]['gt'] = sg.pop('gt')
                        obj['stad'][lvl]['sign'] = sg
                lines[i] = lead + key + json.dumps(obj, separators=(',', ':')) + ';'
                hits += 1
    assert hits == 2, 'CAMPUS_ART / CAMPUS_META lines not found in ' + html_path
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    print('embedded the stadium ->', html_path)


def previews(html_path):
    """assets/campus: the stadium's pieces under their old names, and campus_start/full/levels.png put together again
    from the sprite sheet and CAMPUS_META, as make_campus.py puts them together (it needs the tilesets; this doesn't)"""
    import re, shutil
    camp = os.path.join(ROOT, 'assets', 'campus')
    shutil.copy(os.path.join(OUT, 'inside.png'), os.path.join(camp, 'campus_inside.png'))
    for lvl in range(1, 6):
        shutil.copy(os.path.join(OUT, 'stadium_%d.png' % lvl), os.path.join(camp, 'campus_stadium_%d.png' % lvl))
        shutil.copy(os.path.join(OUT, 'lights_%d.png' % lvl), os.path.join(camp, 'campus_lights_%d.png' % lvl))
    src = open(html_path, encoding='utf-8').read()
    meta = json.loads(re.search(r'const CAMPUS_META = (\{.*?\});\n', src).group(1))
    sheet = Image.open(os.path.join(camp, 'campus_sprites.png')).convert('RGBA')
    lawn = Image.open(os.path.join(camp, 'campus_lawn.png')).convert('RGBA')
    ins = Image.open(os.path.join(OUT, 'inside.png')).convert('RGBA')
    stad = {l: Image.open(os.path.join(OUT, 'stadium_%d.png' % l)).convert('RGBA') for l in range(1, 6)}
    cut = lambda m: sheet.crop((m['s'][0], m['s'][1], m['s'][0] + m['s'][2], m['s'][1] + m['s'][3]))
    def compose(o):
        img = Image.new('RGBA', (meta['w'], meta['h']))
        for y in range(0, meta['h'], lawn.height):
            for x in range(0, meta['w'], lawn.width):
                img.alpha_composite(lawn, (x, y))
        img.alpha_composite(ins, (0, 0))
        top = stad[o['stad']].crop((0, -meta['oys'], W, SH))
        img.alpha_composite(top, (0, 0))
        ps = [meta['club'][str(o['club'])], meta['train'][str(o['train'])]]
        ps += [meta['bld'][b] for b in o['bld']] + [meta['plot'][b] for b in o['plots']]
        ps += [dict(meta['deco'][k], x=x, y=y) for k, x, y in o.get('deco', [])]
        for m in sorted(ps, key=lambda m: m['y'] + m['s'][3]):
            img.alpha_composite(cut(m), (m['x'], m['y']))
        return img.convert('RGB')
    compose({'stad': 1, 'club': 1, 'train': 1, 'bld': [], 'plots': ['physio']}).save(
        os.path.join(camp, 'campus_start.png'), optimize=True)
    deco = [['oak', 40, 300], ['maple', 236, 300], ['lamp', 262, 360], ['lamp', 496, 360], ['bench', 300, 384],
            ['bed', 420, 380], ['pine', 650, 160], ['sunflowers', 690, 330], ['statue', 362, 380], ['bus', 660, 400],
            ['willow', 0, 150], ['round', 470, 180], ['sapling', 270, 130]]
    compose({'stad': 5, 'club': 4, 'train': 4, 'bld': ['physio', 'scouting', 'academy'], 'plots': [],
             'deco': deco}).save(os.path.join(camp, 'campus_full.png'), optimize=True)
    prev = Image.new('RGB', (W, SH * 5 + 220 + 6 * 4), (18, 26, 51))
    for i in range(5):
        c = Image.new('RGBA', (W, SH), (150, 196, 232, 255)); c.alpha_composite(stad[i + 1])
        prev.paste(c.convert('RGB'), (0, i * (SH + 4)))
    cl = Image.new('RGBA', (W, 220), (101, 129, 94, 255)); x = 20
    for lvl in range(1, 5):
        s_ = cut(meta['club'][str(lvl)]); cl.alpha_composite(s_, (x, 210 - s_.height)); x += s_.width + 40
    prev.paste(cl.convert('RGB'), (0, 5 * (SH + 4)))
    prev.save(os.path.join(camp, 'campus_levels.png'), optimize=True)
    print('previews ->', camp)


if __name__ == '__main__':
    meta = build()
    for k, v in pngs().items():
        print(k, os.path.getsize(v), 'bytes')
    if '--embed-classic' in sys.argv:
        embed(os.path.join(ROOT, 'classic.html'), meta)
        previews(os.path.join(ROOT, 'classic.html'))
