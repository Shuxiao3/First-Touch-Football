"""Football Classic -- THE CLUB TOWN's drawing kit: isometric pixel art in flat colours with a dark outline, a tile 16 x 8,
light from the upper left (a box's top lightest, its left face, its right face darkest). Everything is drawn into RGBA
layers the size of the world (see make_town.py), and cut out of them by the alpha.
"""
import random
from PIL import Image, ImageDraw

OL = (30, 32, 48, 255)          # the outline
HW, HH = 8, 4                   # half a tile across, half a tile down

# the club's colours: painted in these and swapped for the club's own by the game (TOWN.recolour)
K1, K2 = (255, 0, 200), (0, 255, 210)
K1D, K2D = (191, 0, 150), (0, 191, 158)      # (each 0.75 of its key: the game swaps a key's every shade)


def is_key(c):
    r, g, b = c[:3]
    return (g == 0 and r > 0 and abs(b - r * 200 / 255) <= 2) or (r == 0 and g > 0 and abs(b - g * 210 / 255) <= 2)


def sh(c, k):
    """a colour lighter (k > 1) or darker (k < 1); a club colour's key never lighter (the game swaps it by its shade)"""
    if k > 1 and is_key(c):
        k = 1
    a = c[3] if len(c) > 3 else 255
    return tuple(max(0, min(255, round(v * k))) for v in c[:3]) + (a,)


def rgba(c):
    return tuple(c) if len(c) == 4 else tuple(c) + (255,)


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)


class Layer:
    """one RGBA picture of the world, (0, 0) of the grid at (ox, oy)"""

    def __init__(self, w, h, ox, oy, bg=None):
        self.w, self.h, self.ox, self.oy = w, h, ox, oy
        self.im = Image.new('RGBA', (w, h), rgba(bg) if bg else (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def P(self, gx, gy, z=0):
        return (round(self.ox + (gx - gy) * HW), round(self.oy + (gx + gy) * HH - z))

    # ---- flat things
    def poly(self, pts, fill, ol=OL):
        self.d.polygon(pts, fill=rgba(fill), outline=rgba(ol) if ol else None)

    def tile(self, gx, gy, w, d, fill, z=0, ol=None):
        P = self.P
        self.poly([P(gx, gy, z), P(gx + w, gy, z), P(gx + w, gy + d, z), P(gx, gy + d, z)], fill, ol)

    def line(self, a, b, col, w=1):
        self.d.line([a, b], fill=rgba(col), width=w)

    def gline(self, g0, g1, col, z=0):
        """a line on the ground (or at height z) from grid point g0 to g1"""
        self.line(self.P(g0[0], g0[1], z), self.P(g1[0], g1[1], z), col)

    def px(self, x, y, col):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.im.putpixel((int(x), int(y)), rgba(col))

    def rect(self, x0, y0, x1, y1, fill, ol=None):
        self.d.rectangle([x0, y0, x1, y1], fill=rgba(fill), outline=rgba(ol) if ol else None)

    def shadow(self, gx, gy, w, d, k=1.0, a=70):
        """a soft shadow cast to the lower right of a footprint"""
        P = self.P
        s = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        ImageDraw.Draw(s).polygon([P(gx + .4 * k, gy, 0), P(gx + w + .9 * k, gy, 0), P(gx + w + .9 * k, gy + d + .5 * k, 0),
                                   P(gx + .4 * k, gy + d + .5 * k, 0)], fill=(10, 30, 20, a))
        self.im.alpha_composite(s)

    # ---- solid things
    def box(self, gx, gy, w, d, h, top, left=None, right=None, z=0, ol=OL):
        """a box standing on (gx, gy) at height z: w along x, d along y, h pixels tall"""
        P = self.P
        top = rgba(top)
        left = rgba(left) if left else sh(top, .88)
        right = rgba(right) if right else sh(top, .72)
        self.poly([P(gx, gy + d, z), P(gx + w, gy + d, z), P(gx + w, gy + d, z + h), P(gx, gy + d, z + h)], left, ol)
        self.poly([P(gx + w, gy, z), P(gx + w, gy + d, z), P(gx + w, gy + d, z + h), P(gx + w, gy, z + h)], right, ol)
        self.poly([P(gx, gy, z + h), P(gx + w, gy, z + h), P(gx + w, gy + d, z + h), P(gx, gy + d, z + h)], top, ol)

    def mat(self, base):
        """a material's top, left and right faces"""
        b = rgba(base)
        return sh(b, 1.1), b, sh(b, .78)

    def mbox(self, gx, gy, w, d, h, base, z=0, ol=OL, top=None):
        t, l, r = self.mat(base)
        self.box(gx, gy, w, d, h, top or t, l, r, z, ol)

    def gable(self, gx, gy, w, d, h, r, roof, end, ol=OL, over=.25):
        """a gable roof over a box of height h, its ridge along x, r pixels high"""
        P = self.P
        m = gy + d / 2
        a, b = gx - over, gx + w + over
        back, front = sh(roof, 1.12), rgba(roof)
        self.poly([P(a, gy - over, h), P(b, gy - over, h), P(b, m, h + r), P(a, m, h + r)], back, ol)
        self.poly([P(gx + w, gy, h), P(gx + w, m, h + r), P(gx + w, gy + d, h)], end, ol)
        self.poly([P(a, m, h + r), P(b, m, h + r), P(b, gy + d + over, h), P(a, gy + d + over, h)], front, ol)
        # courses of tiles across the front slope
        for k in range(1, 4):
            t = k / 4
            y = gy + d + over - (d / 2 + over) * t
            self.line(P(a + .3, y, h + r * t), P(b - .3, y, h + r * t), sh(roof, .82))

    def gable_y(self, gx, gy, w, d, h, r, roof, end, ol=OL, over=.25):
        """a gable roof, its ridge along y"""
        P = self.P
        m = gx + w / 2
        a, b = gy - over, gy + d + over
        self.poly([P(gx - over, a, h), P(m, a, h + r), P(m, b, h + r), P(gx - over, b, h)], sh(roof, 1.12), ol)
        self.poly([P(gx, gy + d, h), P(m, gy + d, h + r), P(gx + w, gy + d, h)], end, ol)
        self.poly([P(m, a, h + r), P(gx + w + over, a, h), P(gx + w + over, b, h), P(m, b, h + r)], sh(roof, .8), ol)
        for k in range(1, 4):
            t = k / 4
            x = gx + w + over - (w / 2 + over) * t
            self.line(P(x, a + .3, h + r * t), P(x, b - .3, h + r * t), sh(roof, .66))

    def hip(self, gx, gy, w, d, h, r, roof, ol=OL, over=.25):
        """a hipped roof: four slopes up to a ridge along the longer side"""
        P = self.P
        a, b, c, e = gx - over, gx + w + over, gy - over, gy + d + over
        if w >= d:
            k = (d + 2 * over) / 2
            r0, r1, m = a + k, b - k, (c + e) / 2
            self.poly([P(a, c, h), P(b, c, h), P(r1, m, h + r), P(r0, m, h + r)], sh(roof, 1.14), ol)
            self.poly([P(b, c, h), P(b, e, h), P(r1, m, h + r)], sh(roof, .8), ol)
            self.poly([P(a, e, h), P(b, e, h), P(r1, m, h + r), P(r0, m, h + r)], rgba(roof), ol)
        else:
            k = (w + 2 * over) / 2
            r0, r1, m = c + k, e - k, (a + b) / 2
            self.poly([P(a, c, h), P(m, r0, h + r), P(m, r1, h + r), P(a, e, h)], sh(roof, 1.14), ol)
            self.poly([P(a, e, h), P(b, e, h), P(m, r1, h + r)], rgba(roof), ol)
            self.poly([P(b, c, h), P(b, e, h), P(m, r1, h + r), P(m, r0, h + r)], sh(roof, .8), ol)

    # ---- on a wall: the left face is the one along x at y = gy_face, the right face along y at x = gx_face
    def win_l(self, gx, gyf, ww, z0, wh, fill, frame=OL, sill=None):
        P = self.P
        self.poly([P(gx, gyf, z0), P(gx + ww, gyf, z0), P(gx + ww, gyf, z0 + wh), P(gx, gyf, z0 + wh)], fill, frame)
        if sill:
            self.line(P(gx, gyf, z0 - 1), P(gx + ww, gyf, z0 - 1), sill)

    def win_r(self, gxf, gy, ww, z0, wh, fill, frame=OL, sill=None):
        P = self.P
        self.poly([P(gxf, gy, z0), P(gxf, gy + ww, z0), P(gxf, gy + ww, z0 + wh), P(gxf, gy, z0 + wh)], fill, frame)
        if sill:
            self.line(P(gxf, gy, z0 - 1), P(gxf, gy + ww, z0 - 1), sill)

    def courses_l(self, gx, gyf, w, z0, z1, col, step=3):
        """lines along a left face (planks, bricks' courses)"""
        P = self.P
        z = z0 + step
        while z < z1:
            self.line(P(gx + .05, gyf, z), P(gx + w - .05, gyf, z), col)
            z += step

    def courses_r(self, gxf, gy, d, z0, z1, col, step=3):
        P = self.P
        z = z0 + step
        while z < z1:
            self.line(P(gxf, gy + .05, z), P(gxf, gy + d - .05, z), col)
            z += step

    # ---- small things
    def tree(self, gx, gy, s=1.0, kind='round', seed=0):
        x, y = self.P(gx, gy)
        d = self.d
        R = random.Random(seed)
        d.ellipse([x - 5 * s, y - 2, x + 5 * s, y + 2], fill=(20, 60, 34, 110))
        if kind == 'pine':
            d.rectangle([x - 1, y - 4, x, y], fill=(104, 70, 44, 255))
            for k, (w, yy) in enumerate(((7, 4), (6, 9), (4, 14), (2, 18))):
                ww = round(w * s)
                yb = y - round(yy * s)
                self.poly([(x - ww, yb), (x + ww, yb), (x, yb - round(8 * s))], (38, 108, 70), OL)
                d.line([(x - ww + 2, yb - 1), (x - 1, yb - round(7 * s))], fill=(70, 150, 96, 255))
            return
        tones = {'round': ((50, 128, 62), (70, 156, 72), (110, 192, 96)),
                 'dark': ((36, 104, 58), (52, 128, 66), (84, 160, 84)),
                 'autumn': ((190, 92, 40), (226, 132, 52), (250, 186, 84)),
                 'maple': ((176, 50, 44), (214, 78, 58), (240, 130, 96)),
                 'light': ((84, 156, 64), (112, 184, 78), (160, 214, 108))}[kind]
        r = round(6 * s)
        d.rectangle([x - 1, y - r, x, y], fill=(110, 72, 44, 255))
        cy = y - r - round(4 * s)
        d.ellipse([x - r, cy - r, x + r, cy + r], fill=rgba(tones[0]), outline=OL)
        d.ellipse([x - r + 2, cy - r + 1, x + r - 2, cy + r - 3], fill=rgba(tones[1]))
        d.ellipse([x - r + 3, cy - r + 2, x - 1, cy - 1], fill=rgba(tones[2]))
        for _ in range(3):
            px, py = x + R.randint(-r + 2, r - 3), cy + R.randint(-r + 3, r - 3)
            d.point((px, py), fill=rgba(sh(tones[0], .85)))

    def bush(self, gx, gy, col=(56, 136, 64), s=1.0):
        x, y = self.P(gx, gy)
        d = self.d
        r = round(4 * s)
        d.ellipse([x - r, y - r - 2, x + r, y + 1], fill=rgba(col), outline=OL)
        d.ellipse([x - r + 2, y - r - 1, x, y - 2], fill=rgba(sh(col, 1.45)))

    def person(self, gx, gy, shirt, skin=(232, 188, 150), legs=(44, 48, 72)):
        x, y = self.P(gx, gy)
        d = self.d
        d.point((x - 1, y + 1), fill=(20, 60, 34, 120))
        d.point((x, y + 1), fill=(20, 60, 34, 120))
        d.rectangle([x - 1, y - 2, x, y], fill=rgba(legs))
        d.rectangle([x - 1, y - 5, x, y - 3], fill=rgba(shirt))
        d.rectangle([x - 1, y - 7, x, y - 6], fill=rgba(skin))

    def mast(self, gx, gy, h, lit=None):
        """a floodlight: a grey mast and a bank of lamps"""
        x, y = self.P(gx, gy)
        d = self.d
        d.line([x, y, x, y - h], fill=(84, 90, 108, 255))
        d.line([x + 1, y, x + 1, y - h], fill=(120, 128, 146, 255))
        d.rectangle([x - 4, y - h - 4, x + 4, y - h], fill=(206, 212, 226, 255), outline=OL)
        d.line([x - 3, y - h - 2, x + 3, y - h - 2], fill=(150, 158, 176, 255))
        if lit is not None:
            lit.d.rectangle([x - 3, y - h - 3, x + 3, y - h - 1], fill=(255, 246, 196, 255))
            lit.d.ellipse([x - 9, y - h - 9, x + 9, y - h + 5], fill=(255, 240, 170, 60))

    def flag(self, x, y, col, col2, h=12):
        d = self.d
        d.line([x, y, x, y - h], fill=(70, 72, 86, 255))
        d.rectangle([x + 1, y - h, x + 8, y - h + 5], fill=rgba(col), outline=OL)
        d.line([x + 2, y - h + 3, x + 7, y - h + 3], fill=rgba(col2))
