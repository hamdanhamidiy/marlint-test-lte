"""Kapal pesiar LTE Cruise: dimodelkan dari nol, lalu dirender diam atau berputar.

Pakai: python scripts/3d/ship.py <folder> diam <lebar> <nama:azimut:elevasi[:lensa untuk gambar persegi]> ...
       python scripts/3d/ship.py <folder> putar <lebar> <azimut awal> <azimut akhir> <jumlah> [mulai] [langkah]
Azimut 0 = tegak lurus lambung kanan (haluan di kanan gambar).
"""
import math
import os

import bpy  # noqa: F401  (harus sebelum bmesh)
import bmesh
from studio import args, box, camera, extrude_outline, lathe, light, link, mat, mesh_ob, render, reset, sphere, srgb, tube, world

STERN, BOW, BEAM = -11.5, 11.0, 1.62
HULL_TOP = 1.72


def half_width(u, z):
    """Setengah lebar lambung. u: 0 buritan sampai 1 haluan, z: tinggi dari garis air."""
    k = max(0.0, min(1.0, z / HULL_TOP))
    w = BEAM
    if u > 0.66:
        t = (u - 0.66) / 0.34
        w *= max(0.0, 1 - t ** (1.75 + 1.5 * k))
    if u < 0.1:
        w *= 0.96 + 0.04 * math.sin(math.pi / 2 * u / 0.1)
    return max(w * (0.93 + 0.07 * k), 0.004)


def hull_x(u, z):
    k = max(0.0, z / HULL_TOP)
    x = STERN + (BOW - STERN) * u
    return x + 0.85 * (u ** 9) * k ** 1.1 - 0.3 * ((1 - u) ** 14) * k


def hull_height(u):
    """Garis geladak: naik pelan ke haluan."""
    return HULL_TOP + 0.42 * max(0.0, (u - 0.8) / 0.2) ** 1.7


def hull_paint():
    """Cat lambung: laut dalam, garis langit, lalu putih. Batasnya dihitung per piksel supaya tajam."""
    base = mat('white', 0.36, coat=0.3, color='#F2F6FE')
    base.name = 'cat-lambung'
    nt = base.node_tree
    at = nt.nodes.new('ShaderNodeAttribute')
    at.attribute_name = 'pita'
    mp = nt.nodes.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value, mp.inputs['From Max'].default_value = -1, 1
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, srgb('#0A2A66')
    e[1].position, e[1].color = 0.5, srgb('#58A6FF')
    third = e.new(0.545)
    third.color = srgb('#F2F6FE')
    nt.links.new(at.outputs['Fac'], mp.inputs['Value'])
    nt.links.new(mp.outputs['Result'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    return base


def hull(m):
    nu, nz = 150, 26
    bm = bmesh.new()
    band = bm.verts.layers.float.new('pita')
    sides = {}
    for s in (-1, 1):
        rows = []
        for i in range(nu + 1):
            u = i / nu
            top = hull_height(u)
            # Pita di kaki lambung, naik melengkung ke haluan
            line = 0.4 + 1.25 * max(0.0, (u - 0.5) / 0.5) ** 2.8
            col = []
            for k in range(nz + 1):
                z = -0.35 + (top + 0.35) * k / nz
                v = bm.verts.new((hull_x(u, z), s * half_width(u, z), z))
                v[band] = z - line
                col.append(v)
            rows.append(col)
        sides[s] = rows
        for i in range(nu):
            for k in range(nz):
                bm.faces.new((rows[i][k], rows[i + 1][k], rows[i + 1][k + 1], rows[i][k + 1]))
    a, b = sides[-1], sides[1]
    for i in range(nu):
        bm.faces.new((a[i][nz], a[i + 1][nz], b[i + 1][nz], b[i][nz])).material_index = 1
        bm.faces.new((a[i][0], a[i + 1][0], b[i + 1][0], b[i][0]))
    for k in range(nz):
        bm.faces.new((a[0][k], a[0][k + 1], b[0][k + 1], b[0][k]))
        bm.faces.new((a[nu][k], a[nu][k + 1], b[nu][k + 1], b[nu][k]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0015)
    ob = mesh_ob('lambung', bm)
    link(ob, None, angle=28)
    for x in (hull_paint(), m['deck']):
        ob.data.materials.append(x)
    return ob


def ship_name(text, x0, z0, size, material):
    """Nama kapal yang mengikuti lengkung lambung di kedua sisi."""
    for side in (-1, 1):
        cu = bpy.data.curves.new('nama', 'FONT')
        cu.body, cu.size, cu.space_character = text, size, 1.12
        tmp = bpy.data.objects.new('nama', cu)
        bpy.context.scene.collection.objects.link(tmp)
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(tmp)
        width = max(v.co.x for v in me.vertices)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 0.12], cuts=2)
        for v in bm.verts:
            x = x0 + (v.co.x if side < 0 else width - v.co.x)
            z = z0 + v.co.y
            u = (x - STERN) / (BOW - STERN)
            for _ in range(8):  # haluan condong ke depan, jadi u dicari berulang
                u -= (hull_x(u, z) - x) / (BOW - STERN)
            v.co = (x, side * (half_width(u, z) + 0.016), z)
        link(mesh_ob('nama', bm), material, smooth=False)


def plan(x0, x1, w, nose=1.0, tail=0.35, n=18):
    """Denah satu dek: belakang bersudut bulat, depan melengkung."""
    pts = []
    for i in range(n + 1):
        a = math.pi / 2 * i / n
        pts.append((x1 - nose + nose * math.sin(a), w * math.cos(a) ** 0.62 if i < n else 0.0))
    top = [(x0 + tail - tail * math.sin(math.pi / 2 * (1 - i / 8)), w - tail + tail * math.cos(math.pi / 2 * (1 - i / 8))) for i in range(9)]
    upper = top + pts
    lower = [(x, -y) for x, y in reversed(upper[:-1])]
    return upper + lower


def instances(name, verts, faces, places, material):
    """Banyak balok kecil dalam satu mesh, supaya adegan tetap ringan."""
    bm = bmesh.new()
    for ox, oy, oz in places:
        vs = [bm.verts.new((x + ox, y + oy, z + oz)) for x, y, z in verts]
        for f in faces:
            bm.faces.new([vs[i] for i in f])
    return link(mesh_ob(name, bm), material, smooth=False)


def block(sx, sy, sz):
    v = [(x * sx / 2, y * sy / 2, z * sz / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return v, f


DECKS = [
    # x belakang, x depan, setengah lebar, moncong, jenis
    (-10.9, 7.55, 1.56, 1.5, 'promenade'),
    (-10.7, 7.15, 1.6, 1.5, 'balcony'),
    (-10.4, 6.85, 1.6, 1.5, 'balcony'),
    (-10.0, 6.55, 1.6, 1.5, 'balcony'),
    (-9.5, 6.25, 1.6, 1.4, 'balcony'),
    (-8.8, 5.9, 1.56, 1.3, 'bridge'),
]
DECK_H = 0.4


def ship(m):
    hull(m)
    ship_name('LTE CRUISE', 5.95, 1.36, 0.4, m['navy'])
    z = HULL_TOP
    for i, (x0, x1, w, nose, kind) in enumerate(DECKS):
        # Lantai dek putih yang menonjol memberi garis mendatar khas kapal pesiar
        extrude_outline(plan(x0, x1, w + 0.03, nose), z, z + 0.075, m['white'])
        inset = {'promenade': 0.3, 'balcony': 0.2, 'bridge': 0.1}[kind]
        extrude_outline(plan(x0 + 0.16, x1 - 0.12, w - inset, nose), z + 0.07, z + DECK_H + 0.02, m['window'])
        a, b = x0 + 0.5, x1 - nose - 0.15
        if kind == 'balcony':
            n = int((b - a) / 0.31)
            v, f = block(0.045, 0.24, DECK_H - 0.06)
            instances('sekat', v, f, [(a + (b - a) * k / n, s * (w - 0.1), z + 0.07 + (DECK_H - 0.06) / 2) for k in range(n + 1) for s in (-1, 1)], m['white'])
            v, f = block((b - a), 0.018, 0.13)
            instances('pagar', v, f, [((a + b) / 2, s * (w + 0.005), z + 0.14) for s in (-1, 1)], m['rail'])
        z += DECK_H
    top = z
    extrude_outline(plan(-8.9, 5.95, 1.6, 1.3), top, top + 0.08, m['white'])
    extrude_outline(plan(-8.7, 5.7, 1.5, 1.2), top + 0.075, top + 0.09, m['deck'])

    # Sayap anjungan
    box((0.7, 3.75, 0.3), (4.55, 0, top - 0.22), m['white'], bevel=0.05)
    box((0.62, 3.77, 0.15), (4.58, 0, top - 0.2), m['window'], bevel=0.02)

    # Sekoci di dek promenade
    for k in range(7):
        x = -7.6 + k * 1.72
        for s in (-1, 1):
            y = s * (BEAM + 0.07)
            sphere(0.5, (x, y, HULL_TOP + 0.21), m['white'], scale=(1.06, 0.36, 0.33), seg=32)
            sphere(0.505, (x, y, HULL_TOP + 0.265), m['blue'], scale=(1.0, 0.33, 0.3), seg=32)

    # Jendela bundar dan garis kaca di lambung
    places = []
    for row, zz in enumerate((0.92, 1.28)):
        for k in range(64):
            x = -10.4 + k * 0.29
            if x < 5.3:
                u = (x - STERN) / (BOW - STERN)
                places += [(x, s * (half_width(u, zz) - 0.006), zz) for s in (-1, 1)]
    bm = bmesh.new()
    for x, y, zz in places:
        ring = [bm.verts.new((x + 0.062 * math.cos(2 * math.pi * i / 14), y + (0.014 if y > 0 else -0.014), zz + 0.062 * math.sin(2 * math.pi * i / 14))) for i in range(14)]
        bm.faces.new(ring)
    link(mesh_ob('jendela', bm), m['window'], smooth=False)

    # Dek atas: kolam, kursi, ruang kaca
    box((2.5, 1.35, 0.1), (0.6, 0, top + 0.12), m['white'], bevel=0.04)
    box((2.2, 1.08, 0.06), (0.6, 0, top + 0.16), m['pool'], bevel=0.02)
    v, f = block(0.3, 0.1, 0.05)
    instances('kursi', v, f, [(-0.9 + i * 0.24, s * 1.12, top + 0.13) for i in range(16) for s in (-1, 1)], m['white'])
    extrude_outline(plan(2.5, 5.2, 1.22, 1.0), top + 0.08, top + 0.42, m['window'])
    extrude_outline(plan(2.42, 5.3, 1.28, 1.0), top + 0.42, top + 0.5, m['white'])
    extrude_outline(plan(-7.9, -1.6, 1.3, 0.5), top + 0.08, top + 0.42, m['window'])
    extrude_outline(plan(-8.0, -1.5, 1.36, 0.5), top + 0.42, top + 0.5, m['white'])
    v, f = block(0.04, 0.05, 0.36)
    instances('tiang', v, f, [(-7.6 + i * 0.42, s * 1.3, top + 0.25) for i in range(15) for s in (-1, 1)], m['white'])

    # Cerobong
    funnel = [(-0.85, 0), (0.95, 0), (0.42, 1.5), (-0.98, 1.5)]
    for z0, z1, c in ((0.0, 0.52, 'white'), (0.52, 1.2, 'blue'), (1.2, 1.5, 'white')):
        def at(zz, left):
            t = zz / 1.5
            return (-0.85 - 0.13 * t) if left else (0.95 - 0.53 * t)
        bm = bmesh.new()
        rings = []
        for zz in (z0, z1):
            x0, x1 = at(zz, True), at(zz, False)
            cx, rx, ry = (x0 + x1) / 2, (x1 - x0) / 2, 0.5 - 0.1 * zz / 1.5
            rings.append([bm.verts.new((cx + rx * abs(math.cos(t)) ** 0.7 * math.copysign(1, math.cos(t)), ry * abs(math.sin(t)) ** 0.8 * math.copysign(1, math.sin(t)), zz)) for t in (2 * math.pi * i / 56 + 0.001 for i in range(56))])
        for i in range(56):
            j = (i + 1) % 56
            bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i]))
        bm.faces.new(rings[0])
        bm.faces.new(rings[1])
        ob = mesh_ob('cerobong', bm)
        ob.location = (-5.4, 0, top + 0.5)
        link(ob, m[c], angle=30)
    for dx in (-0.62, -0.2, 0.12):
        lathe([(0, 0), (0.09, 0), (0.09, 0.2), (0, 0.2)], m['navy'], loc=(-5.4 + dx, 0, top + 1.98), steps=24)

    # Radar dan tiang
    for x, y, r in ((-2.5, 0.5, 0.24), (-2.5, -0.5, 0.24), (3.2, 0, 0.24)):
        lathe([(0, 0), (0.1, 0), (0.09, 0.2), (0, 0.2)], m['white'], loc=(x, y, top + 0.48), steps=24)
        sphere(r, (x, y, top + 0.62 + r), m['white'], seg=40)
    tube([(4.35, 0, top + 0.45), (4.2, 0, top + 1.75)], 0.055, m['white'], smooth=False)
    for h, w in ((0.95, 0.9), (1.3, 0.62)):
        box((0.07, w, 0.05), (4.3, 0, top + h), m['white'], bevel=0.015)
    box((0.1, 0.72, 0.07), (4.22, 0, top + 1.62), m['steel'], bevel=0.02)


def materials():
    return {
        'white': mat('white', 0.4, coat=0.2, color='#F2F6FD'),
        'blue': mat('blue', 0.32, coat=0.45, color='#0B57D0'),
        'sky': mat('sky', 0.4, color='#7DB9FF'),
        'navy': mat('navy', 0.4, color='#0A2A66'),
        'deck': mat('ice', 0.7, color='#C9DCF5'),
        'window': mat('navy', 0.12, coat=0.8, color='#123A7C'),
        'rail': mat('sky', 0.15, coat=0.6, color='#9CC4F5'),
        'pool': mat('sky', 0.08, coat=1.0, color='#2FA4FF'),
        'steel': mat('steel', 0.2, metal=1.0),
    }


def stage():
    reset()
    ship(materials())
    world('#F2F7FF', '#6E9BE0', 0.5)


def frame(path, width, az, el, ratio=0.42, lens=130):
    import bpy as _b
    for o in list(_b.context.scene.collection.objects):
        if o.type in ('CAMERA', 'LIGHT'):
            _b.data.objects.remove(o)
    a, e, d = math.radians(az), math.radians(el), 92.0
    loc = (d * math.sin(a) * math.cos(e), -d * math.cos(a) * math.cos(e), d * math.sin(e) + 2.6)
    cam = camera(loc, (0, 0, 2.6), lens=lens)
    cam.data.sensor_width = 36
    # Lampu ikut kamera sedikit, jadi lambung yang dilihat selalu terang
    light('AREA', (6 + 14 * math.sin(a), -22, 20), (0, 0, 2), 9000, 12)
    light('AREA', (24, -6, 9), (2, 0, 2), 3200, 8, (0.85, 0.92, 1))
    light('AREA', (-14, 16, 14), (0, 0, 3), 3600, 9, (0.75, 0.87, 1))
    render(path, width, int(width * ratio), 72)


# Bagian kapal tempat tiap departemen bekerja: x0, x1, z0, z1 di sisi lambung.
ZONES = {
    'restaurant': (-8.0, -1.5, 4.18, 4.66),
    'bar': (-1.25, 2.35, 4.1, 4.5),
    'housekeeping': (-10.2, 5.2, 2.12, 3.74),
    'front-office': (5.3, 7.5, 1.78, 3.72),
    'safety': (-8.3, 3.35, 1.66, 2.12),
    'galley': (-10.6, 5.75, 0.76, 1.46),
}


def zones(ratio=0.42):
    """Posisi tiap bagian di gambar tampak samping, dalam persen."""
    from bpy_extras.object_utils import world_to_camera_view
    from mathutils import Vector
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 1000, int(1000 * ratio)
    bpy.context.view_layer.update()
    out = {}
    for k, (x0, x1, z0, z1) in ZONES.items():
        a = world_to_camera_view(sc, sc.camera, Vector((x0, -1.62, z1)))
        b = world_to_camera_view(sc, sc.camera, Vector((x1, -1.62, z0)))
        out[k] = [round(100 * v, 2) for v in (a.x, 1 - a.y, b.x - a.x, a.y - b.y)]
    return out


if __name__ == '__main__':
    a = args()
    out, mode, width = os.path.abspath(a[0]), a[1], int(a[2])
    os.makedirs(out, exist_ok=True)
    stage()
    if mode == 'diam':
        for item in a[3:]:
            name, az, el, *rest = item.split(':')
            square = {'ratio': 1.0, 'lens': float(rest[0])} if rest else {}
            frame(os.path.join(out, name + '.png'), width, float(az), float(el), **square)
            print('SELESAI', name, zones() if abs(float(az)) < 0.01 else '', flush=True)
    else:
        a0, a1, n = float(a[3]), float(a[4]), int(a[5])
        start, step = (int(a[6]), int(a[7])) if len(a) > 7 else (0, 1)
        for i in range(start, n, step):
            t = i / (n - 1)
            ease = t * t * (3 - 2 * t)
            frame(os.path.join(out, f'{i:03d}.png'), width, a0 + (a1 - a0) * ease, 4.5 - 1.5 * ease)
            print('SELESAI', i, flush=True)
