"""Studio Blender bersama untuk semua aset 3D Marlins Test (pip install bpy)."""
import math
import sys

import bpy  # harus lebih dulu: modul lain Blender baru ada setelah ini
import bmesh
from mathutils import Vector


def srgb(hex_code):
    """Hex sRGB menjadi warna linear yang dipakai Blender."""
    h = hex_code.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (*out, 1)


COLORS = {
    'white': '#F1F5FC', 'ice': '#DCE9FC', 'sky': '#8FC1FB', 'blue': '#0B57D8', 'royal': '#0A41AB',
    'navy': '#0B2350', 'steel': '#D5DEEA', 'ink': '#071735',
}
_mats = {}


def mat(name, rough=0.42, metal=0.0, coat=0.0, glass=False, emit=0.0, color=None, alpha=1.0, sheen=0.0):
    key = (name, rough, metal, coat, glass, emit, color, alpha, sheen)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new('-'.join(map(str, key)))
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = srgb(color or COLORS[name])
    b.inputs['Base Color'].default_value = c
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = 0.12
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
    if glass:
        b.inputs['Transmission Weight'].default_value = 1.0
        b.inputs['IOR'].default_value = 1.45
    if emit:
        b.inputs['Emission Color'].default_value = c
        b.inputs['Emission Strength'].default_value = emit
    _mats[key] = m
    return m


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def link(ob, material=None, smooth=True, bevel=0.0, segments=4, subsurf=0, angle=35):
    if ob.name not in bpy.context.scene.collection.all_objects:
        bpy.context.scene.collection.objects.link(ob)
    if material:
        ob.data.materials.clear()
        ob.data.materials.append(material)
    if bevel:
        mod = ob.modifiers.new('bevel', 'BEVEL')
        mod.width, mod.segments, mod.limit_method, mod.angle_limit = bevel, segments, 'ANGLE', math.radians(30)
        mod.harden_normals = False
    if subsurf:
        mod = ob.modifiers.new('subsurf', 'SUBSURF')
        mod.levels = mod.render_levels = subsurf
    if smooth and hasattr(ob.data, 'polygons'):
        ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons))
        ob.data.set_sharp_from_angle(angle=math.radians(angle)) if not subsurf and not bevel else None
    return ob


def mesh_ob(name, bm):
    me = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return bpy.data.objects.new(name, me)


def box(size, loc=(0, 0, 0), material=None, bevel=0.05, rot=(0, 0, 0), segments=5):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    ob = mesh_ob('box', bm)
    ob.location, ob.rotation_euler = loc, rot
    return link(ob, material, bevel=bevel, segments=segments)


def lathe(profile, material=None, loc=(0, 0, 0), rot=(0, 0, 0), steps=96, scale=1.0, subsurf=0):
    """Memutar profil [(jari-jari, tinggi), ...] mengelilingi sumbu Z."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        if r < 1e-5:
            rings.append([bm.verts.new((0, 0, z * scale))])
        else:
            rings.append([bm.verts.new((r * scale * math.cos(2 * math.pi * i / steps), r * scale * math.sin(2 * math.pi * i / steps), z * scale)) for i in range(steps)])
    for a, b in zip(rings, rings[1:]):
        for i in range(steps):
            j = (i + 1) % steps
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                bm.faces.new((a[0], b[i], b[j]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    ob = mesh_ob('lathe', bm)
    ob.location, ob.rotation_euler = loc, rot
    return link(ob, material, subsurf=subsurf, angle=40)


def arc(cx, cy, r, a0, a1, n=10):
    """Titik busur untuk profil, sudut dalam derajat."""
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def tube(points, radius, material=None, cyclic=False, resolution=10, smooth=True, loc=(0, 0, 0)):
    cu = bpy.data.curves.new('tube', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = radius, resolution, True
    cu.resolution_u = 16
    sp = cu.splines.new('NURBS' if smooth else 'POLY')
    sp.points.add(len(points) - 1)
    for p, co in zip(sp.points, points):
        p.co = (*co, 1)
    sp.use_cyclic_u = cyclic
    if smooth:
        sp.order_u = 4
        sp.use_endpoint_u = not cyclic
    ob = bpy.data.objects.new('tube', cu)
    ob.location = loc
    bpy.context.scene.collection.objects.link(ob)
    if material:
        cu.materials.append(material)
    return ob


def torus(R, r, material=None, loc=(0, 0, 0), rot=(0, 0, 0), a0=0, a1=360, seg=128, ring=40):
    bm = bmesh.new()
    full = abs(a1 - a0) >= 360
    n = seg if full else max(8, int(seg * abs(a1 - a0) / 360))
    rows = []
    for i in range(n if full else n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        rows.append([bm.verts.new(((R + r * math.cos(t)) * math.cos(a), (R + r * math.cos(t)) * math.sin(a), r * math.sin(t))) for t in (2 * math.pi * k / ring for k in range(ring))])
    m = len(rows)
    for i in range(m if full else m - 1):
        a, b = rows[i], rows[(i + 1) % m]
        for k in range(ring):
            l = (k + 1) % ring
            bm.faces.new((a[k], b[k], b[l], a[l]))
    if not full:
        bm.faces.new(rows[0])
        bm.faces.new(rows[-1])
    ob = mesh_ob('torus', bm)
    ob.location, ob.rotation_euler = loc, rot
    return link(ob, material, angle=60)


def sphere(r, loc=(0, 0, 0), material=None, scale=(1, 1, 1), seg=64):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    ob = mesh_ob('sphere', bm)
    ob.location, ob.scale = loc, scale
    return link(ob, material)


def extrude_outline(points, z0, z1, material=None, bevel=0.0, loc=(0, 0, 0), rot=(0, 0, 0), segments=4):
    """Bentuk datar (XY) yang ditebalkan dari z0 ke z1."""
    bm = bmesh.new()
    lo = [bm.verts.new((x, y, z0)) for x, y in points]
    hi = [bm.verts.new((x, y, z1)) for x, y in points]
    bm.faces.new(list(reversed(lo)))
    bm.faces.new(hi)
    n = len(points)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((lo[i], lo[j], hi[j], hi[i]))
    ob = mesh_ob('outline', bm)
    ob.location, ob.rotation_euler = loc, rot
    return link(ob, material, bevel=bevel, segments=segments, angle=30)


def group(objects, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
    e = bpy.data.objects.new('grup', None)
    bpy.context.scene.collection.objects.link(e)
    for o in objects:
        if o.parent is None:
            o.parent = e
    e.location, e.rotation_euler, e.scale = loc, rot, (scale,) * 3
    return e


def light(kind, loc, target=(0, 0, 0), energy=500, size=3, color=(1, 1, 1), size_y=None, shadow=True):
    l = bpy.data.lights.new('lampu', kind)
    l.energy, l.color, l.use_shadow = energy, color, shadow
    if kind == 'AREA':
        l.size = size
        if size_y:
            l.shape, l.size_y = 'RECTANGLE', size_y
    ob = bpy.data.objects.new('lampu', l)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(ob)
    return ob


def world(top='#EAF3FF', bottom='#7FA6E6', strength=0.55):
    """Langit studio bergradasi supaya logam dan kaca punya sesuatu untuk dipantulkan."""
    w = bpy.data.worlds.new('studio')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    co = nt.nodes.new('ShaderNodeTexCoord')
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    mp = nt.nodes.new('ShaderNodeMapRange')
    mp.inputs['From Min'].default_value = -1
    nt.links.new(co.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], mp.inputs['Value'])
    nt.links.new(mp.outputs['Result'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].color = srgb(bottom)
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[1].color = srgb(top)
    ramp.color_ramp.elements[1].position = 0.75
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength


def camera(loc, target=(0, 0, 0), lens=85, shift=(0, 0)):
    c = bpy.data.cameras.new('kamera')
    c.lens = lens
    c.shift_x, c.shift_y = shift
    ob = bpy.data.objects.new('kamera', c)
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def catcher(z=0.0, size=30):
    """Lantai tak terlihat yang hanya menangkap bayangan."""
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=size)
    ob = mesh_ob('lantai', bm)
    ob.location.z = z
    link(ob, mat('white', rough=1), smooth=False)
    ob.is_shadow_catcher = True
    return ob


def render(path, width, height, samples=96):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.03
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 8
    s.cycles.transparent_max_bounces = 12
    s.cycles.film_transparent_glass = True
    s.cycles.sample_clamp_indirect = 6
    s.render.film_transparent = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = width, height, 100
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.render.use_persistent_data = True
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def args():
    return sys.argv[1:]


def tint_shadow(path, color=(10, 42, 110), strength=0.75):
    """Bayangan lantai diwarnai biru laut dan dipudarkan ke tepi, supaya menyatu di latar biru mana pun."""
    import numpy as np
    from PIL import Image
    im = np.asarray(Image.open(path).convert('RGBA')).astype(float)
    h, w = im.shape[:2]
    rgb, a = im[..., :3], im[..., 3] / 255
    dark = np.clip(1 - rgb.max(-1) / 26, 0, 1) * (a < 0.97)
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx, w - 1 - xx, h - 1 - yy]) / (0.16 * w)
    fade = np.clip(edge, 0, 1) ** 1.2 * strength
    out = im.copy()
    for i in range(3):
        out[..., i] = rgb[..., i] * (1 - dark) + color[i] * dark
    out[..., 3] = 255 * a * (1 - dark + dark * fade)
    Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA').save(path)
