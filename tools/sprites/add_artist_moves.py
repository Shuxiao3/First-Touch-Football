#!/usr/bin/env python3
"""First Touch Football -- the artist's moves, put into the player parts.

The artist draws in Aseprite: 32x32 cells, four frames across, rows facing S, SW, W, NW, N (E, SE and NE are those
mirrored), a body layer and a head layer, and one magenta pixel on the chin in every cell. assets/sprites/artist/
keeps the body layers (run_body.png, walk_body.png), the drawings whole as they came (run_drawn.png,
walk_drawn.png: for reference only) and the chin pixels (anchors.json). This puts them into the parts that
make_player_sheet.py writes, in the sheet's rows (snap8 order, E,SE,S,SW,W,NW,N,NE):

    run     rows  8-15   in place of the generated run
    stand   rows 40-47   the walk's first frame: how a man stands
    walk    rows 48-55   new

The generated standing rows (0-7) stay for the throw-in, which builds its arms from them, and shoot, pass and slide
stay generated until the artist draws them. The colours become the parts' drawn palette, so kits, skin and boots
swap as they always have: the navy is the shirt, the greys the boots, the skin the skin, and the chest's white
badge the trim. The artist drew the shorts in the shirt's navy, so here the navy below the waist (WAIST: rows
under the chin, by move and way) is made the shorts, until the art comes with shorts of its own.

One head for everyone (v335): the artist's own (walk_head.png, its first frame in each of the five ways; run_head.png
is the same drawing) goes on every cell of the sheet, generated rows too, its chin on the cell's chin: the artist's
chin pixel in the artist's rows, and in the generated ones where the hairstyles' box put it (7 right of the box and
14 down, 8 right when the head is turned to face right). Its hair, skin, eyelid and iris take the drawn ramps, so a
man's hair, skin and eyes still swap; the eye's white stays white (EYE_WHITE, in no ramp). The parts then put no
hairstyle on any cell (every 'at' is null, and 'oneHead' tells the game).

    python3 tools/sprites/make_player_sheet.py --parts        # the generated parts, first
    python3 tools/sprites/add_artist_moves.py                 # player_body_artist.png, player_parts_artist.json
    python3 tools/sprites/add_artist_moves.py --embed-classic # ...and puts them in classic.html

Needs numpy and Pillow (dev only).
"""
import base64
import json
import os
import sys

import numpy as np
from PIL import Image

CELL = 32
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SPR = os.path.join(ROOT, 'assets', 'sprites')
ART = os.path.join(SPR, 'artist')

GEN_ROWS = 40                                   # the generated parts: idle, run, shoot, pass, slide (8 rows each)
RUN_ROW, STAND_ROW, WALK_ROW = 8, 40, 48
# the shorts: the navy from this many rows under the chin down, by move and the artist's row (S, SW, W, NW, N),
# read off the drawings (the shorts' band of dark folds); the back shows more shirt, the run's body is shorter
WAIST = {'walk': [3, 4, 4, 5, 5], 'run': [3, 3, 3, 3, 4]}

# the game's row (snap8 order) <- (the artist's row: 0 S, 1 SW, 2 W, 3 NW, 4 N; turned over?; head view; head mirrored)
# head views: 0 S, 1 SE, 2 E, 3 NE, 4 N (the parts draw the right-facing ones; the left are those mirrored)
ROWS = [(2, True, 2, 0), (1, True, 1, 0), (0, False, 0, 0), (1, False, 1, 1),
        (2, False, 2, 1), (3, False, 3, 1), (4, False, 4, 0), (3, True, 3, 0)]

NAVY_DARK, NAVY = (0x0d, 0x27, 0x60), (0x20, 0x42, 0xa6)
ARTIST = {                                      # the artist's colour -> (material, its place in the drawn ramp)
    (0x26, 0x26, 0x26): ('boots', 1), (0x45, 0x45, 0x45): ('boots', 2),
    (0x78, 0x40, 0x40): ('skin', 0), (0xde, 0xa4, 0x7b): ('skin', 2), (0xff, 0xd5, 0xbd): ('skin', 3),
}
KEEP = {(0, 0, 0)}                              # the outline stays black
# the head (v335): its hair is the drawn hair ramp already; its lid, the eye's white and the iris (the hair's middle
# brown beside the lid or the white) are found by colour
HAIR = {(0x46, 0x2c, 0x24): 1, (0x6c, 0x46, 0x2e): 2, (0x9c, 0x68, 0x40): 3}
LID, WHITE = (0xc1, 0xc5, 0xe2), (0xff, 0xff, 0xff)
EYE_WHITE = '#fcfcfc'


def hex_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def load_rgba(path):
    return np.array(Image.open(path).convert('RGBA'))


def badge(c):                                   # the chest's badge: white, or the walk's near-whites
    return min(c) >= 0xe0


def recolour_cell(cell, waist_y, drawn):
    """the artist's colours -> the parts' drawn palette (the navy from the waist down as the shorts)"""
    out = cell.copy()
    for y in range(CELL):
        for x in range(CELL):
            if not cell[y, x, 3]:
                continue
            c = tuple(int(v) for v in cell[y, x, :3])
            if c in KEEP:
                continue
            if c in (NAVY_DARK, NAVY):
                mat = 'shorts' if y >= waist_y else 'shirt'
                to = drawn[mat][1 if c == NAVY_DARK else 2]
            elif c in ARTIST:
                mat, i = ARTIST[c]
                to = drawn[mat][i]
            elif badge(c):
                to = drawn['trim'][3]
            else:
                raise SystemExit('a colour the parts have no place for: #%02x%02x%02x at %d,%d' % (c + (x, y)))
            out[y, x, :3] = hex_rgb(to)
            out[y, x, 3] = 255
    return out


def recolour_head(cell, drawn):
    """the artist's head -> the drawn palette (hair, skin, lid, iris; the eye's white kept out of every ramp)"""
    out = cell.copy()
    col = lambda x, y: tuple(int(v) for v in cell[y, x, :3]) if 0 <= x < cell.shape[1] and cell[y, x, 3] else None
    for y in range(cell.shape[0]):
        for x in range(cell.shape[1]):
            c = col(x, y)
            if c is None or c in KEEP:
                continue
            if c in HAIR:
                eye = c == (0x6c, 0x46, 0x2e) and (col(x - 1, y) in (LID, WHITE) or col(x + 1, y) in (LID, WHITE))
                to = drawn['iris'][0] if eye else drawn['hair'][HAIR[c]]
            elif c in ARTIST:
                mat, i = ARTIST[c]
                to = drawn[mat][i]
            elif c == LID:
                to = drawn['lid'][0]
            elif c == WHITE:
                to = EYE_WHITE
            else:
                raise SystemExit('a head colour the parts have no place for: #%02x%02x%02x at %d,%d' % (c + (x, y)))
            out[y, x, :3] = hex_rgb(to)
    return out


def heads(drawn, anchors):
    """the artist's head in each of the five ways (S, SW, W, NW, N): [(pixels, its chin's x and y in them)]"""
    src = load_rgba(os.path.join(ART, 'walk_head.png'))
    out = []
    for ar in range(5):
        cell = src[ar * CELL:(ar + 1) * CELL, 0:CELL]
        ax, ay = anchors['walk']['%d,0' % ar]
        ys, xs = np.nonzero(cell[:, :, 3])
        y0, x0 = ys.min(), xs.min()
        out.append((recolour_head(cell[y0:ys.max() + 1, x0:xs.max() + 1], drawn), (ax - x0, ay - y0)))
    return out


def put_head(sheet, r, f, head, flip, cx, cy):
    """a head onto the cell at row r, frame f, its chin on (cx, cy) in the cell (turned over to face right)"""
    pix, (hx, hy) = head
    if flip:
        pix, hx = pix[:, ::-1], pix.shape[1] - 1 - hx
    for y in range(pix.shape[0]):
        for x in range(pix.shape[1]):
            if not pix[y, x, 3]:
                continue
            X, Y = cx - hx + x, cy - hy + y
            if 0 <= X < CELL and 0 <= Y < CELL:
                sheet[r * CELL + Y, f * CELL + X] = pix[y, x]


def chin_of(cell):
    """where the hairstyles' box put the chin in a generated cell: its head way (0-4 of the artist's), turned?, x, y"""
    hx, hy, vi, mir = cell
    flip = bool(mir) if vi in (0, 4) else not mir          # the parts draw S, SE, E, NE, N; the artist S, SW, W, NW, N
    return vi, flip, hx + (8 if flip else 7), hy + 14


def block(name, frames, drawn, anchors):
    """eight rows (snap8 order) of a move from the artist's five, and where the head sits in each cell"""
    src = load_rgba(os.path.join(ART, name + '_body.png'))
    assert src.shape[0] == 5 * CELL and src.shape[1] >= len(frames) * CELL, name + '_body.png: 5 rows of 32x32 cells'
    rows, at = np.zeros((8 * CELL, 4 * CELL, 4), np.uint8), []
    for r, (ar, flip, vi, mir) in enumerate(ROWS):
        line = [None] * 4
        for col, f in enumerate(frames):
            ax, ay = anchors[name]['%d,%d' % (ar, f)]
            cell = recolour_cell(src[ar * CELL:(ar + 1) * CELL, f * CELL:(f + 1) * CELL], ay + WAIST[name][ar], drawn)
            hx = ax - 7
            if flip:                                      # turned over: the cell and its head's box with it
                cell, hx = cell[:, ::-1], CELL - 16 - hx
            rows[r * CELL:(r + 1) * CELL, col * CELL:(col + 1) * CELL] = cell
            line[col] = [int(hx), int(ay - 14), vi, mir]   # (where a hairstyle would go: build puts the artist's head there)
        at.append(line)
    return rows, at


def build():
    body = load_rgba(os.path.join(SPR, 'player_body.png'))
    parts = json.load(open(os.path.join(SPR, 'player_parts.json')))
    assert body.shape[0] == GEN_ROWS * CELL and len(parts['at']) == GEN_ROWS, \
        'player_body.png / player_parts.json: the generated 40 rows (run make_player_sheet.py --parts first)'
    anchors = json.load(open(os.path.join(ART, 'anchors.json')))['cells']
    drawn = parts['drawn']
    run, run_at = block('run', [0, 1, 2, 3], drawn, anchors)
    stand, stand_at = block('walk', [0], drawn, anchors)
    walk, walk_at = block('walk', [0, 1, 2, 3], drawn, anchors)
    out = np.zeros(((WALK_ROW + 8) * CELL, body.shape[1], 4), np.uint8)
    out[:GEN_ROWS * CELL] = body
    out[RUN_ROW * CELL:(RUN_ROW + 8) * CELL] = run
    out[STAND_ROW * CELL:(STAND_ROW + 8) * CELL] = stand
    out[WALK_ROW * CELL:(WALK_ROW + 8) * CELL] = walk
    at = [list(r) for r in parts['at']]
    at[RUN_ROW:RUN_ROW + 8] = run_at
    at = at + stand_at + walk_at
    hd = heads(drawn, anchors)                    # (v335) the artist's head on every cell, where the hairstyle went
    for r, line in enumerate(at):
        for f, cell in enumerate(line):
            if cell:
                vi, flip, cx, cy = chin_of(cell)
                put_head(out, r, f, hd[vi], flip, cx, cy)
    parts = dict(parts, at=[[None] * len(line) for line in at], oneHead=True)
    return out, parts


def save_indexed(arr, path):
    """exact palette PNG (index 0 transparent), as make_player_sheet.py writes them"""
    mask = arr[:, :, 3] > 0
    cols = sorted(set(map(tuple, arr[mask][:, :3].tolist())))
    assert len(cols) < 256, 'too many colours for an indexed PNG'
    idx = np.zeros(arr.shape[:2], np.uint8)
    for i, c in enumerate(cols, 1):
        idx[np.all(arr[:, :, :3] == c, axis=2) & mask] = i
    im = Image.fromarray(idx, 'P')
    pal = [0, 0, 0] + [v for c in cols for v in c]
    im.putpalette(pal + [0] * (768 - len(pal)))
    im.save(path, optimize=True, transparency=0)


def preview(body, parts, path, z=3):
    """every move (the artist's and the generated) in two kits, hair and skin colours, eight ways"""
    import colorsys

    def ramp(hexc, floor=0.16):
        r, g, b = [v / 255 for v in hex_rgb(hexc)]
        h, l, s = colorsys.rgb_to_hls(r, g, b)
        l = max(l, floor)
        return [tuple(round(255 * v) for v in colorsys.hls_to_rgb(h, min(1, max(0, L)), s))
                for L in (l - 0.3, l - 0.14, l, l + 0.15)]

    def kit(arr, shirt, trim, shorts, hair, skin):
        out, d = arr.copy(), parts['drawn']
        for mat, col in (('shirt', shirt), ('trim', trim), ('shorts', shorts), ('hair', hair), ('skin', skin)):
            for i, to in enumerate(ramp(col)):
                f = hex_rgb(d[mat][i])
                sel = np.all(arr[:, :, :3] == f, axis=2) & (arr[:, :, 3] > 0)
                out[sel, :3] = to
        return out

    looks = [('#d4202a', '#ffffff', '#ffffff', '#6c462e', '#e0a078'), ('#f2d13a', '#1d2a5c', '#1d2a5c', '#2a2426', '#9c683e')]
    blocks = [('stand', STAND_ROW, 1), ('walk', WALK_ROW, 4), ('run', RUN_ROW, 4), ('shoot', 16, 2), ('pass', 24, 2),
              ('slide', 32, 2), ('old stand', 0, 1)]
    width = sum(n for _, _, n in blocks) * CELL + (len(blocks) - 1) * 8
    img = Image.new('RGBA', (width, 8 * CELL * len(looks)), (92, 188, 124, 255))
    for li, colours in enumerate(looks):
        sheet = kit(body, *colours)
        x = 0
        for _, row, n in blocks:
            img.alpha_composite(Image.fromarray(sheet[row * CELL:(row + 8) * CELL, :n * CELL]), (x, li * 8 * CELL))
            x += n * CELL + 8
    img.resize((img.width * z, img.height * z), Image.NEAREST).save(path)


def embed_classic(html_path, body_path, parts):
    src = open(html_path, encoding='utf-8').read()
    b64 = base64.b64encode(open(body_path, 'rb').read()).decode()
    want = {'const PLAYER_BODY = ': 'const PLAYER_BODY = "data:image/png;base64,' + b64 + '";',
            'const PLAYER_PARTS = ': 'const PLAYER_PARTS = ' + json.dumps(parts, separators=(',', ':')) + ';'}
    lines, hits = src.split('\n'), set()
    for i, line in enumerate(lines):
        lead = line[:len(line) - len(line.lstrip())]
        for k, v in want.items():
            if line.lstrip().startswith(k):
                lines[i] = lead + v
                hits.add(k)
    assert len(hits) == len(want), 'PLAYER_BODY / PLAYER_PARTS lines not found in ' + html_path
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    print('embedded the artist\'s moves ->', html_path)


if __name__ == '__main__':
    body, parts = build()
    body_path = os.path.join(SPR, 'player_body_artist.png')
    save_indexed(body, body_path)
    with open(os.path.join(SPR, 'player_parts_artist.json'), 'w') as f:
        json.dump(parts, f, separators=(',', ':'))
        f.write('\n')
    preview(body, parts, os.path.join(SPR, 'player_artist_preview.png'))
    print('wrote', body_path, body.shape[1], 'x', body.shape[0], '| rows: run 8-15, stand 40-47, walk 48-55;',
          'the artist\'s head on every cell')
    if '--embed-classic' in sys.argv:
        embed_classic(os.path.join(ROOT, 'classic.html'), body_path, parts)
