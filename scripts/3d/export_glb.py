"""Mengekspor model menjadi GLB untuk ditampilkan langsung (three.js) di portal.

Pakai: python scripts/3d/export_glb.py <folder keluaran> [nama ...]
Setelah itu padatkan: npx @gltf-transform/cli optimize a.glb b.glb --compress meshopt
"""
import os

import bpy
from mathutils import Vector

import objects
import ship
from studio import args, reset


def bake_hull_paint():
    """Cat lambung dihitung per piksel di Blender; glTF butuh tekstur, jadi pitanya dijadikan UV."""
    ob = bpy.data.objects['lambung']
    me = ob.data
    band = me.attributes['pita'].data
    uv = me.uv_layers.new(name='UVMap')
    for loop in me.loops:
        v = band[loop.vertex_index].value
        uv.data[loop.index].uv = (0.5, min(0.999, max(0.001, v * 0.5 + 0.5)))
    n = 512
    img = bpy.data.images.new('cat', 4, n)
    px = []
    for y in range(n):
        t = y / n
        c = (0.039, 0.165, 0.4) if t < 0.5 else (0.345, 0.651, 1.0) if t < 0.545 else (0.95, 0.965, 0.995)
        px += [*c, 1.0] * 4
    img.pixels = px
    img.pack()
    mat = me.materials[0]
    nt = mat.node_tree
    bsdf = nt.nodes['Principled BSDF']
    for link in list(bsdf.inputs['Base Color'].links):
        nt.links.remove(link)
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image, tex.interpolation = img, 'Closest'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])


def export(name, out):
    reset()
    if name == 'kapal':
        ship.ship(ship.materials())
        bake_hull_paint()
    else:
        objects.OBJECTS[name][0](objects.M())
    bpy.context.view_layer.update()
    # Pusatkan di nol dan samakan ukurannya, supaya kamera di web tidak perlu disetel per benda.
    obs = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE')]
    dg = bpy.context.evaluated_depsgraph_get()
    pts = [o.matrix_world @ v.co for o in obs for v in o.evaluated_get(dg).to_mesh().vertices]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    size = max(hi - lo)
    root = bpy.data.objects.new('akar', None)
    bpy.context.scene.collection.objects.link(root)
    for o in list(bpy.context.scene.objects):
        if o.parent is None and o is not root:
            o.parent = root
    s = 2 / size
    root.scale = (s, s, s)
    root.location = -(lo + hi) / 2 * s
    path = os.path.join(out, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True,
                              export_cameras=False, export_lights=False, export_animations=False)
    print('SELESAI', name, os.path.getsize(path) // 1024, 'KB', flush=True)


if __name__ == '__main__':
    out = os.path.abspath(args()[0])
    os.makedirs(out, exist_ok=True)
    for n in args()[1:] or ['kapal', *objects.OBJECTS]:
        export(n, out)
