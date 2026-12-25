"""Laptop dan ponsel realistis dengan tampilan aplikasi di layarnya.

Pakai: python scripts/3d/devices.py <laptop|ponsel> <gambar layar> <hasil.png> <lebar> [putar derajat]
Bentuknya umum, tanpa merek. Hasilnya PNG berlatar transparan dengan bayangan lembut.
"""
import math
import os

import bpy  # noqa: F401  (harus sebelum bmesh)
import bmesh
from studio import args, box, camera, extrude_outline, group, light, link, mat, mesh_ob, render, reset, torus, world


def rounded(w, h, r, n=14):
    """Garis tepi persegi bersudut bulat, berpusat di nol."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return pts


def screen(w, h, r, z, image, glow):
    """Bidang bercahaya berisi gambar, dengan sudut bulat."""
    m = bpy.data.materials.new('layar')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(os.path.abspath(image))
    tex.interpolation = 'Cubic'
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    b.inputs['Roughness'].default_value = 0.16
    b.inputs['Specular IOR Level'].default_value = 0.18
    nt.links.new(tex.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = glow
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    f = bm.faces.new([bm.verts.new((x, y, z)) for x, y in rounded(w, h, r)])
    for loop in f.loops:
        loop[uv].uv = (loop.vert.co.x / w + 0.5, loop.vert.co.y / h + 0.5)
    ob = mesh_ob('layar', bm)
    link(ob, m, smooth=False)
    if ob.data.polygons[0].normal.z < 0:
        ob.data.flip_normals()
    return ob


def phone(image, spin):
    """Ponsel tegak menghadap kamera, sedikit diputar."""
    w, h, d = 1.0, 2.075, 0.105
    metal = mat('steel', 0.24, metal=1.0, color='#C9D4E4')
    parts = [
        extrude_outline(rounded(w, h, 0.158), -d / 2, d / 2, metal, bevel=0.024, segments=6),
        extrude_outline(rounded(w - 0.034, h - 0.034, 0.143), d / 2 - 0.002, d / 2 + 0.004, mat('ink', 0.08, coat=1.0, color='#04070D'), bevel=0.003),
        screen(w - 0.078, h - 0.078, 0.122, d / 2 + 0.0052, image, 1.17),
        extrude_outline(rounded(0.262, 0.074, 0.0365), d / 2 + 0.0054, d / 2 + 0.0066, mat('ink', 0.3, color='#020305'), loc=(0, h / 2 - 0.112, 0)),
        box((0.012, 0.21, 0.036), (w / 2 + 0.003, 0.36, 0), metal, bevel=0.005),
        box((0.012, 0.13, 0.036), (-w / 2 - 0.003, 0.5, 0), metal, bevel=0.005),
        box((0.012, 0.13, 0.036), (-w / 2 - 0.003, 0.32, 0), metal, bevel=0.005),
    ]
    group(parts, rot=(math.radians(90), 0, math.radians(spin)))
    camera((0, -9.4, 0.32), (0, 0, 0), lens=128)
    light('AREA', (-3.4, -4.2, 3.6), (0, 0, 0), 260, 2.6)
    light('AREA', (4.2, -2.0, 1.0), (0, 0, 0), 150, 1.6, (0.82, 0.9, 1), size_y=4)
    light('AREA', (0, 3, 4), (0, 0, 0), 160, 3)


def laptop(image, spin):
    """Laptop terbuka, dilihat dari depan agak ke atas."""
    w, dp, t = 3.24, 2.26, 0.075
    alu = mat('steel', 0.34, metal=1.0, color='#D6DEEA')
    dark = mat('ink', 0.5, color='#10151F')
    base = [extrude_outline(rounded(w, dp, 0.13), 0, t, alu, bevel=0.018, segments=5)]
    base.append(extrude_outline(rounded(w - 0.44, 1.06, 0.05), t - 0.006, t + 0.0012, mat('ink', 0.7, color='#1A2130'), loc=(0, 0.36, 0)))
    # Tombol: lima baris, baris bawah dengan spasi lebar
    rows = [(14, 1.0), (14, 1.0), (13, 1.0), (12, 1.0)]
    kw, gap = 0.172, 0.027
    for r, (n, _) in enumerate(rows):
        y = 0.36 + 0.40 - r * 0.2
        total = w - 0.56
        size = (total - gap * (n - 1)) / n
        for i in range(n):
            base.append(box((size, kw, 0.018), (-total / 2 + size / 2 + i * (size + gap), y, t + 0.008), dark, bevel=0.012, segments=3))
    total, x = w - 0.56, -(w - 0.56) / 2
    for k in (0.17, 0.17, 0.17, 0.24, 1.06, 0.24, 0.17, 0.17):
        size = k * (total - gap * 7) / 2.39
        base.append(box((size, kw, 0.018), (x + size / 2, 0.36 - 0.41, t + 0.008), dark, bevel=0.012, segments=3))
        x += size + gap
    base.append(extrude_outline(rounded(1.22, 0.72, 0.045), t - 0.002, t + 0.0016, mat('steel', 0.42, metal=1.0, color='#C6D0DF'), loc=(0, -0.68, 0)))
    base.append(box((0.5, 0.03, 0.02), (0, -dp / 2 + 0.004, t - 0.004), mat('steel', 0.5, metal=1.0, color='#9AA8BC'), bevel=0.008))
    lid_h = 2.17
    lid = [
        extrude_outline(rounded(w, lid_h, 0.13), -0.045, 0, alu, bevel=0.014, segments=5),
        extrude_outline(rounded(w - 0.03, lid_h - 0.03, 0.115), -0.004, 0.003, mat('ink', 0.1, coat=1.0, color='#05080E'), bevel=0.002),
        screen(w - 0.13, (w - 0.13) * 0.625, 0.045, 0.0042, image, 1.17),
    ]
    pivot = group(lid, loc=(0, dp / 2 - 0.02 + math.sin(math.radians(12)) * lid_h / 2, t + math.cos(math.radians(12)) * lid_h / 2 + 0.01), rot=(math.radians(78), 0, 0))
    body = group(base)
    whole = group([body, pivot])
    whole.rotation_euler = (0, 0, math.radians(spin))
    camera((0, -12.4, 3.7), (0, 0.28, 0.95), lens=94)
    light('AREA', (-4.5, -4.5, 6), (0, 0, 0.6), 640, 3.4)
    light('AREA', (5.5, -2, 4), (0, 0, 0.8), 380, 2.4, (0.84, 0.91, 1))
    light('AREA', (0, 5, 5), (0, 0, 1), 420, 4, (0.8, 0.89, 1))


def shade(path):
    """Bayangan lembut di bawah perangkat, dibuat dari siluetnya sendiri."""
    from PIL import Image, ImageFilter
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    a = im.getchannel('A')
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for dy, blur, k in ((0.035, 0.034, 0.34), (0.012, 0.010, 0.26)):
        layer = Image.new('L', im.size, 0)
        layer.paste(a, (0, int(h * dy)))
        layer = layer.filter(ImageFilter.GaussianBlur(w * blur)).point(lambda v, k=k: int(v * k))
        tone = Image.new('RGBA', im.size, (11, 31, 63, 0))
        tone.putalpha(layer)
        out = Image.alpha_composite(out, tone)
    Image.alpha_composite(out, im).save(path)


if __name__ == '__main__':
    kind, image, out, width = args()[0], args()[1], os.path.abspath(args()[2]), int(args()[3])
    spin = float(args()[4]) if len(args()) > 4 else 0.0
    reset()
    world('#F4F8FF', '#8FB2EA', 0.7)
    if kind == 'ponsel':
        phone(image, spin)
        render(out, width, int(width * 1.9), 90)
    else:
        laptop(image, spin)
        render(out, width, int(width * 0.86), 90)
    bpy.context.scene.view_settings.view_transform = 'Standard'
    shade(out)
