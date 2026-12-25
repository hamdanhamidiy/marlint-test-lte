"""Objek 3D untuk sepuluh paket ujian dan bagian lain situs.

Pakai: python scripts/3d/objects.py <folder keluaran> [ukuran] [nama ...]
"""
import math
import os

from studio import (arc, args, box, camera, catcher, extrude_outline, group, lathe, light, mat, render, reset, sphere, tint_shadow,
                    torus, tube, world)


def M():
    return {
        'white': mat('white', 0.38, coat=0.25),
        'ice': mat('ice', 0.42, coat=0.2),
        'sky': mat('sky', 0.4, coat=0.25),
        'blue': mat('blue', 0.32, coat=0.45),
        'royal': mat('royal', 0.34, coat=0.4),
        'navy': mat('navy', 0.36, coat=0.35),
        'steel': mat('steel', 0.16, metal=1.0),
        'satin': mat('steel', 0.34, metal=1.0),
        'cloth': mat('white', 0.95, sheen=0.4),
        'cloth_sky': mat('sky', 0.95, sheen=0.4),
        'cloth_blue': mat('blue', 0.95, sheen=0.3),
        'glass': mat('white', 0.02, glass=True),
    }


def bell(m):
    """Bel resepsionis."""
    dome = [(1.62, 0.0)] + arc(1.62, 0.09, 0.09, -90, 90, 8) + [(1.5, 0.2)]
    prof = [(1.5 * math.cos(math.radians(a)) ** 0.82, 0.2 + 1.28 * math.sin(math.radians(a))) for a in range(0, 91, 5)]
    lathe([(0, 0)] + dome + prof[1:-1] + [(0, 1.48)], m['steel'], loc=(0, 0, 0.42))
    lathe([(0, 0), (1.72, 0)] + arc(1.72, 0.12, 0.12, -90, 0, 6) + arc(1.72, 0.3, 0.12, 0, 90, 6) + [(0, 0.42)], m['blue'])
    lathe([(0, 0), (0.13, 0), (0.13, 0.22), (0, 0.22)], m['steel'], loc=(0, 0, 1.88))
    lathe([(0, 0)] + arc(0.24, 0.1, 0.1, -90, 90, 10) + [(0, 0.2)], m['blue'], loc=(0, 0, 2.06))


def towel(m, cloth, w, d, h, z, rot=0.0, folds=3):
    """Handuk terlipat: lapisan yang membulat di sisi depan."""
    t = h / folds
    parts = []
    for i in range(folds):
        parts.append(box((w, d, t * 1.02), (0, 0, z + t * (i + 0.5)), cloth, bevel=t * 0.48, segments=8))
    return group(parts, rot=(0, 0, rot))


def towels(m):
    towel(m, m['cloth_blue'], 3.1, 2.2, 0.72, 0.0, 0.05)
    towel(m, m['cloth'], 2.9, 2.05, 0.66, 0.74, -0.06)
    towel(m, m['cloth_sky'], 2.65, 1.9, 0.6, 1.42, 0.03)
    # Handuk kecil digulung di atasnya
    for y, c in ((-0.36, 'cloth'), (0.36, 'cloth')):
        spiral = [(0.33 * (1 - t * 0.86) * math.cos(t * 15), 0.33 * (1 - t * 0.86) * math.sin(t * 15)) for t in (k / 90 for k in range(91))]
        lathe([(0, -0.82)] + arc(0.25, -0.74, 0.08, -90, 0, 6) + arc(0.25, 0.74, 0.08, 0, 90, 6) + [(0, 0.82)], m[c], loc=(0, y, 2.38), rot=(0, math.radians(90), 0))
        tube([(0.835, y + a, 2.38 + b) for a, b in spiral], 0.022, m['ice'], smooth=False)


def toque(m):
    """Topi chef."""
    lathe([(0, 0), (1.12, 0)] + arc(1.12, 0.05, 0.05, -90, 0, 5) + [(1.2, 0.9)] + [(0, 0.9)], m['blue'])
    lathe([(1.0, 0.86), (1.16, 0.95), (1.2, 1.15), (1.1, 1.3), (0, 1.3)], m['cloth'])
    n = 9
    for i in range(n):
        a = 2 * math.pi * i / n
        sphere(0.66, (0.98 * math.cos(a), 0.98 * math.sin(a), 1.62), m['cloth'], scale=(1, 1, 1.02))
    for i in range(5):
        a = 2 * math.pi * i / 5 + 0.3
        sphere(0.72, (0.46 * math.cos(a), 0.46 * math.sin(a), 1.95), m['cloth'])


def cloche(m):
    """Tudung saji di atas piring."""
    lathe([(0, 0.0), (1.05, 0.0), (1.2, 0.05), (1.95, 0.2)] + arc(2.0, 0.26, 0.055, -80, 95, 8) + [(1.25, 0.17), (0, 0.15)], m['white'])
    dome = [(1.5 * math.cos(math.radians(a)) ** 0.78, 0.36 + 1.42 * math.sin(math.radians(a))) for a in range(0, 90, 4)]
    lathe([(1.46, 0.24)] + arc(1.55, 0.29, 0.06, -90, 90, 8) + dome + [(0, 1.78)], m['steel'])
    lathe([(0, 0), (0.1, 0), (0.08, 0.16), (0, 0.16)], m['steel'], loc=(0, 0, 1.76))
    sphere(0.2, (0, 0, 2.06), m['blue'])


def cocktail(m):
    """Gelas coupe dan shaker."""
    g = m['glass']
    bowl_out = [(0.05, 1.5)] + [(1.05 * math.sin(math.radians(a)), 2.62 - 1.12 * math.cos(math.radians(a))) for a in range(6, 88, 6)]
    bowl_in = [(max(0.0, r - 0.045), z + 0.045) for r, z in reversed(bowl_out)]
    stem = [(0, 0), (0.78, 0), (0.8, 0.03), (0.5, 0.08), (0.12, 0.16), (0.055, 0.4), (0.05, 1.2)]
    lathe(stem + [(0.05, 1.5), (0, 1.5)], m['steel'], loc=(-0.95, -0.35, 0))
    lathe([(0, 1.5)] + bowl_out + [(1.05, 2.64), (1.01, 2.64)] + bowl_in[:-1] + [(0, 1.56)], g, loc=(-0.95, -0.35, 0))
    liquid = [(0, 1.585)] + [(0.98 * math.sin(math.radians(a)), 2.62 - 1.035 * math.cos(math.radians(a))) for a in range(6, 70, 6)]
    top = liquid[-1]
    lathe(liquid + [(0, top[1])], mat('blue', 0.05, color='#3E9BFF', coat=0.6), loc=(-0.95, -0.35, 0))
    shaker = [(0, 0), (0.56, 0)] + arc(0.56, 0.06, 0.06, -90, 0, 5) + [(0.78, 1.75), (0.8, 1.8), (0.74, 1.86)]
    lathe(shaker + [(0, 1.86)], m['steel'], loc=(1.0, 0.45, 0))
    lathe([(0.76, 1.84), (0.78, 1.9), (0.7, 2.35), (0.46, 2.62), (0.42, 2.66), (0.42, 3.0)] + arc(0.36, 3.02, 0.06, 0, 90, 5) + [(0, 3.08)], m['blue'], loc=(1.0, 0.45, 0))


def suitcase(m):
    """Koper kabin."""
    box((2.2, 1.0, 2.9), (0, 0, 1.75), m['blue'], bevel=0.3, segments=10)
    for i in range(6):
        box((0.1, 1.05, 2.3), (-0.8 + i * 0.32, 0, 1.75), m['royal'], bevel=0.045)
    box((2.24, 0.07, 2.94), (0, 0, 1.75), m['navy'], bevel=0.03)
    for x in (-0.42, 0.42):
        box((0.09, 0.09, 1.3), (x, 0.2, 3.6), m['steel'], bevel=0.03)
    box((1.05, 0.2, 0.2), (0, 0.2, 4.28), m['navy'], bevel=0.09, segments=8)
    for x in (-0.8, 0.8):
        for y in (-0.32, 0.32):
            lathe([(0, -0.09), (0.17, -0.09), (0.19, 0), (0.17, 0.09), (0, 0.09)], m['navy'], loc=(x, y, 0.19), rot=(0, math.radians(90), 0))
    # Label bagasi
    tag = [box((0.78, 0.05, 0.46), (0, 0, 0), m['white'], bevel=0.02), box((0.5, 0.06, 0.06), (0.05, 0, 0.07), m['sky'], bevel=0.01), box((0.36, 0.06, 0.06), (-0.02, 0, -0.08), m['sky'], bevel=0.01)]
    group(tag, loc=(0.42, -0.62, 2.62), rot=(0.05, 0.5, 0.1))


def lifering(m):
    """Pelampung."""
    R, r = 1.35, 0.46
    parts = []
    for i in range(4):
        parts.append(torus(R, r, m['white'], a0=i * 90 + 22, a1=i * 90 + 68))
        parts.append(torus(R, r * 1.025, m['blue'], a0=i * 90 - 22, a1=i * 90 + 22))
    rope = []
    for i in range(96):
        a = 2 * math.pi * i / 96
        bulge = R + r * 1.02 + 0.17 * abs(math.sin(2 * a)) ** 0.8
        rope.append((bulge * math.cos(a), bulge * math.sin(a), 0))
    parts.append(tube(rope, 0.052, m['ice'], cyclic=True))
    group(parts, loc=(0, 0, 1.84), rot=(math.radians(90), 0, 0))


def bubble_outline(w, h, r, tail):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a0 + t)), cy + r * math.sin(math.radians(a0 + t))) for t in range(0, 91, 9)]
    # Ekor balon di sisi bawah
    s = 1 if tail > 0 else -1
    idx = 33
    base = [(-0.55, -h / 2), (-0.95, -h / 2 - 0.5), (-0.1, -h / 2)] if s < 0 else [(0.1, -h / 2), (0.95, -h / 2 - 0.5), (0.55, -h / 2)]
    return pts[:idx] + base + pts[idx:]


def speech(m):
    """Dua balon percakapan."""
    a = [extrude_outline(bubble_outline(2.9, 1.9, 0.6, -1), -0.3, 0.3, m['blue'], bevel=0.12, segments=6)]
    for i, w in enumerate((1.7, 1.15)):
        a.append(box((w, 0.2, 0.08), (-0.9 + w / 2 + 0.05, 0.24 - i * 0.48, 0.33), m['white'], bevel=0.04))
    group(a, loc=(-0.55, 0.35, 2.55), rot=(math.radians(90), 0, 0.12))
    b = [extrude_outline(bubble_outline(2.3, 1.55, 0.5, 1), -0.26, 0.26, m['white'], bevel=0.11, segments=6)]
    check = [(-0.5, 0.02, 0.3), (-0.14, -0.32, 0.3), (0.55, 0.36, 0.3)]
    b.append(tube(check, 0.085, m['blue'], smooth=False))
    group(b, loc=(0.95, -0.55, 1.35), rot=(math.radians(90), 0, -0.1))


def soap(m):
    """Botol sabun pompa dengan gelembung."""
    lathe([(0, 0), (0.92, 0)] + arc(0.92, 0.12, 0.12, -90, 0, 6) + [(1.04, 1.95)] + arc(0.68, 1.95, 0.36, 0, 90, 10) + [(0.36, 2.31), (0.36, 2.5), (0, 2.5)], m['blue'])
    lathe([(1.052, 0.55), (1.056, 0.55), (1.056, 1.62), (1.052, 1.62)], m['white'])
    lathe([(0, 2.44), (0.44, 2.44), (0.46, 2.5), (0.44, 2.78), (0, 2.78)], m['white'])
    lathe([(0, 2.78), (0.1, 2.78), (0.1, 3.18), (0, 3.18)], m['steel'])
    box((1.15, 0.36, 0.2), (0.3, 0, 3.26), m['white'], bevel=0.09, segments=8)
    box((0.2, 0.2, 0.26), (0.8, 0, 3.12), m['white'], bevel=0.06)
    # Tanda plus di label
    box((0.62, 0.05, 0.17), (0, -1.06, 1.1), m['blue'], bevel=0.02)
    box((0.17, 0.056, 0.62), (0, -1.06, 1.1), m['blue'], bevel=0.02)
    for x, y, z, r in ((1.62, -0.3, 0.42, 0.42), (1.35, -0.95, 0.26, 0.26), (2.08, 0.25, 0.24, 0.24), (1.75, -0.4, 1.3, 0.2), (-1.5, -0.6, 0.3, 0.3)):
        sphere(r, (x, y, z), mat('sky', 0.06, coat=1.0, color='#BFDFFF'))


def medal(m):
    """Rosette kelulusan."""
    n = 28
    pts = []
    for i in range(n * 8):
        a = 2 * math.pi * i / (n * 8)
        pts.append(((1.36 + 0.075 * math.cos(n * a)) * math.cos(a), (1.36 + 0.075 * math.cos(n * a)) * math.sin(a)))
    parts = [
        extrude_outline(pts, -0.16, 0.16, m['blue'], bevel=0.05),
        lathe([(0, -0.1), (1.12, -0.1), (1.14, 0.2)] + arc(1.05, 0.22, 0.09, 0, 90, 6) + [(0.98, 0.24), (0, 0.24)], m['steel']),
        lathe([(0, 0), (0.93, 0), (0.93, 0.28), (0, 0.28)], m['white']),
        tube([(-0.42, 0.0, 0.32), (-0.1, -0.32, 0.32), (0.48, 0.36, 0.32)], 0.1, m['blue'], smooth=False),
    ]
    group(parts, loc=(0, -0.12, 2.5), rot=(math.radians(90), 0, 0))
    for s in (-1, 1):
        rib = [(-0.4, 0), (0.4, 0), (0.4, -2.1), (0, -1.72), (-0.4, -2.1)]
        ob = extrude_outline(rib, -0.05, 0.05, m['royal' if s < 0 else 'sky'], bevel=0.02)
        ob.location, ob.rotation_euler = (s * 0.42, 0.1 + 0.07 * s, 2.05), (math.radians(90), math.radians(-s * 17), 0)


def headphones(m):
    band = [(1.32 * math.cos(math.radians(a)), 0, 1.38 + 1.5 * math.sin(math.radians(a))) for a in range(0, 181, 12)]
    tube(band, 0.13, m['blue'])
    pad = [(1.17 * math.cos(math.radians(a)), 0, 1.38 + 1.32 * math.sin(math.radians(a))) for a in range(38, 143, 10)]
    tube(pad, 0.14, m['navy'])
    for s in (-1, 1):
        cup = [
            lathe([(0, -0.3), (0.62, -0.3)] + arc(0.62, -0.18, 0.12, -90, 0, 6) + [(0.74, 0.1), (0, 0.1)], m['blue']),
            torus(0.52, 0.2, m['navy'], loc=(0, 0, 0.2)),
            lathe([(0, 0), (0.4, 0), (0.4, 0.05), (0, 0.05)], m['steel'], loc=(0, 0, -0.34)),
        ]
        group(cup, loc=(s * 1.32, 0, 0.78), rot=(0, math.radians(-90 * s), 0))
        box((0.14, 0.26, 0.75), (s * 1.36, 0, 1.41), m['steel'], bevel=0.05)


def clipboard(m):
    parts = [box((2.7, 3.5, 0.18), (0, 0, 0), m['blue'], bevel=0.08), box((2.35, 3.05, 0.06), (0, -0.1, 0.13), m['white'], bevel=0.02)]
    parts += [box((1.0, 0.34, 0.2), (0, 1.62, 0.2), m['steel'], bevel=0.08), torus(0.17, 0.05, m['steel'], loc=(0, 1.84, 0.2))]
    for i in range(4):
        y = 0.88 - i * 0.62
        parts.append(box((0.34, 0.34, 0.08), (-0.82, y, 0.17), m['blue' if i < 3 else 'ice'], bevel=0.03))
        if i < 3:
            parts.append(tube([(-0.91, y, 0.23), (-0.85, y - 0.07, 0.23), (-0.72, y + 0.08, 0.23)], 0.028, m['white'], smooth=False))
        parts.append(box((1.25 - 0.22 * (i % 2), 0.13, 0.05), (0.18 - 0.11 * (i % 2), y, 0.165), m['sky'], bevel=0.02))
    group(parts, loc=(0, 0.1, 1.92), rot=(math.radians(78), 0, 0))


OBJECTS = {
    # nama: (fungsi, target z, jarak kamera, putar kamera derajat, tinggi kamera)
    'bell': (bell, 1.05, 13.2, -24, 4.2),
    'towels': (towels, 1.25, 13.4, -30, 4.8),
    'toque': (toque, 1.35, 12.6, -20, 3.0),
    'cloche': (cloche, 1.0, 14.2, -22, 4.4),
    'cocktail': (cocktail, 1.55, 13.6, -8, 3.0),
    'suitcase': (suitcase, 2.1, 17.0, -28, 4.4),
    'lifering': (lifering, 1.85, 14.6, -26, 2.8),
    'speech': (speech, 1.95, 14.8, -14, 2.8),
    'soap': (soap, 1.65, 15.0, -14, 3.4),
    'medal': (medal, 1.95, 15.0, -20, 2.6),
    'headphones': (headphones, 1.5, 14.4, -26, 3.2),
    'clipboard': (clipboard, 1.8, 15.0, -24, 3.0),
}


def shoot(name, out, size):
    reset()
    fn, tz, dist, az, height = OBJECTS[name]
    fn(M())
    a = math.radians(az)
    world('#EAF3FF', '#6F9CE6', 0.42)
    camera((dist * math.sin(a), -dist * math.cos(a), height + tz * 0.5), (0, 0, tz), lens=92)
    light('AREA', (-3.2, -3.4, 10), (0, 0, 1), 820, 4.5)
    light('AREA', (7, -4, 4), (0, 0, 1.2), 200, 3, (0.82, 0.9, 1), shadow=False)
    light('AREA', (1.5, 7, 6), (0, 0, 1.4), 520, 4, (0.7, 0.85, 1), shadow=False)
    catcher()
    path = os.path.join(out, name + '.png')
    render(path, size, size, 110)
    tint_shadow(path)


if __name__ == '__main__':
    a = args()
    out, size, names = a[0], int(a[1]) if len(a) > 1 else 900, a[2:] or list(OBJECTS)
    os.makedirs(out, exist_ok=True)
    for n in names:
        shoot(n, os.path.abspath(out), size)
        print('SELESAI', n, flush=True)
