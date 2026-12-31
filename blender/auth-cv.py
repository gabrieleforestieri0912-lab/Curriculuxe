"""CV in 3D per lo sfondo delle pagine di accesso (src/components/AuthBackdrop.tsx).

Rigenera public/auth/cv-1..6.webp:
  blender --background --factory-startup --python blender/auth-cv.py -- public/auth
Opzionali dopo la cartella: campioni (default 96) e numeri delle card, es. "-- out 32 1 3".
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Euler, Vector

args = sys.argv[sys.argv.index("--") + 1:]
OUT = os.path.abspath(args[0])
SAMPLES = int(args[1]) if len(args) > 1 else 96
ONLY = [int(a) for a in args[2:]]

W, H, T = 3.0, 4.0, 0.09  # foglio: larghezza, altezza, spessore

# Colori sRGB della palette Tailwind usata dal sito, layout e inclinazione (gradi).
CARDS = [
    ("#10b981", "classic", (24, 26, 9)),
    ("#d946ef", "sidebar", (22, -28, -8)),
    ("#6366f1", "center", (-20, 28, -7)),
    ("#f59e0b", "classic", (-22, -26, 8)),
    ("#0ea5e9", "center", (30, 14, 4)),
    ("#f43f5e", "sidebar", (-26, -14, -5)),
]


def linear(hex_color):
    rgb = [int(hex_color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb], 1)


def material(name, color, rough=0.45, coat=0.0, glow=0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Emission Color"].default_value = color
    bsdf.inputs["Emission Strength"].default_value = glow
    return mat


def gradient(name, stops):
    mat = material(name, (1, 1, 1, 1), 0.3, 0.6)
    tree = mat.node_tree
    bsdf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    coord, split, ramp = (tree.nodes.new(t) for t in ("ShaderNodeTexCoord", "ShaderNodeSeparateXYZ", "ShaderNodeValToRGB"))
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = stops[0], stops[2]
    ramp.color_ramp.elements.new(0.5).color = stops[1]
    tree.links.new(coord.outputs["Generated"], split.inputs[0])
    tree.links.new(split.outputs["X"], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], bsdf.inputs["Base Color"])
    return mat


def curl(x, y):
    """Curvatura del foglio: leggera onda piu' l'angolo in basso a destra sollevato."""
    corner = max(0.0, (x / W - y / H) - 0.42)
    return 0.05 * x * x - 0.03 * y + 1.5 * corner ** 2


def slab(root, x, y, w, h, z, thick, mat, radius=None):
    """Tavoletta arrotondata centrata in (x, y), appoggiata a z e curvata come il foglio."""
    r = min(w, h) / 2 if radius is None else radius
    bevel = min(thick * 0.35, r * 0.6)
    pts = []
    for cx, cy, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(13):
            a = math.radians(start + i * 7.5)
            pts.append((cx * (w / 2 - r) + (r - bevel) * math.cos(a), cy * (h / 2 - r) + (r - bevel) * math.sin(a), 0, 1))
    curve = bpy.data.curves.new("slab", "CURVE")
    curve.dimensions, curve.fill_mode = "2D", "BOTH"
    spline = curve.splines.new("POLY")
    spline.points.add(len(pts) - 1)
    for point, co in zip(spline.points, pts):
        point.co = co
    spline.use_cyclic_u = True
    curve.extrude, curve.bevel_depth, curve.bevel_resolution = thick / 2 - bevel, bevel, 4

    temp = bpy.data.objects.new("temp", curve)
    bpy.context.scene.collection.objects.link(temp)
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(temp)

    # Tagli regolari: senza, le facce grandi non seguirebbero la curvatura.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    for axis, size in ((0, w), (1, h)):
        for i in range(1, max(2, int(size / 0.12))):
            pos = Vector((0, 0, 0))
            pos[axis] = -size / 2 + size * i / max(2, int(size / 0.12))
            normal = Vector((0, 0, 0))
            normal[axis] = 1
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=pos, plane_no=normal)
    for v in bm.verts:
        v.co = Vector((v.co.x + x, v.co.y + y, v.co.z + z + thick / 2 + curl(v.co.x + x, v.co.y + y)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.set_sharp_from_angle(angle=math.radians(50))
    mesh.materials.clear()
    mesh.materials.append(mat)
    obj = bpy.data.objects.new("slab", mesh)
    obj.parent = root
    bpy.context.scene.collection.objects.link(obj)


def ball(root, x, y, z, radius, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=radius, location=(x, y, z + curl(x, y)))
    obj = bpy.context.object
    obj.scale = scale
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    obj.parent = root


def ring(root, x, y, z, radius, thick, share, mat):
    """Anello del punteggio: arco che parte dall'alto e gira in senso orario."""
    curve = bpy.data.curves.new("ring", "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = "3D", thick, 6, True
    spline = curve.splines.new("POLY")
    steps = 72
    spline.points.add(steps - 1)
    for i, point in enumerate(spline.points):
        a = math.pi / 2 - 2 * math.pi * share * i / (steps - 1)
        point.co = (x + radius * math.cos(a), y + radius * math.sin(a), z + curl(x, y), 1)
    curve.materials.append(mat)
    obj = bpy.data.objects.new("ring", curve)
    obj.parent = root
    bpy.context.scene.collection.objects.link(obj)


def tick(root, x, y, z, mat):
    curve = bpy.data.curves.new("spunta", "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = "3D", 0.032, 6, True
    spline = curve.splines.new("POLY")
    spline.points.add(2)
    for point, (dx, dy) in zip(spline.points, ((-0.1, 0.0), (-0.03, -0.075), (0.105, 0.08))):
        point.co = (x + dx, y + dy, z + curl(x, y), 1)
    curve.materials.append(mat)
    obj = bpy.data.objects.new("spunta", curve)
    obj.parent = root
    bpy.context.scene.collection.objects.link(obj)


def avatar(root, x, y, size, m):
    slab(root, x, y, size, size, T, 0.08, m["accent"])
    ball(root, x, y + size * 0.12, T + 0.12, size * 0.19, (1, 1, 0.75), m["paper"])
    ball(root, x, y - size * 0.24, T + 0.09, size * 0.3, (1, 0.62, 0.45), m["paper"])


def lines(root, left, y, widths, m, mat="ink", h=0.095, step=0.2, z=T):
    for i, w in enumerate(widths):
        slab(root, left + w / 2, y - i * step, w, h, z, 0.045, m[mat])


def build(color, layout):
    accent = linear(color)
    m = {
        "paper": material("carta", linear("#f8f7f4"), 0.5, 0.15),
        "ink": material("righe", linear("#c3c5d6"), 0.5),
        "dark": material("titolo", linear("#3f3f63"), 0.4, 0.2),
        "accent": material("accento", accent, 0.28, 0.7, 0.12),
        "soft": material("tinta", tuple(0.35 * c + 0.65 for c in accent[:3]) + (1,), 0.45, 0.2),
        "band": gradient("fascia", [linear("#6366f1"), linear("#d946ef"), linear("#6366f1")]),
    }
    root = bpy.data.objects.new("cv", None)
    bpy.context.scene.collection.objects.link(root)
    slab(root, 0, 0, W, H, 0, T, m["paper"], 0.16)

    if layout == "sidebar":
        slab(root, -0.98, 0, 0.86, 3.72, T, 0.05, m["soft"], 0.12)
        avatar(root, -0.98, 1.3, 0.62, m)
        lines(root, -1.27, 0.72, (0.58, 0.44, 0.52), m, "accent", z=T + 0.04)
        lines(root, -1.27, -0.12, (0.58, 0.36, 0.5, 0.42), m, "accent", z=T + 0.04)
        lines(root, -1.27, -1.16, (0.52, 0.58, 0.4), m, "accent", z=T + 0.04)
        left, full = -0.38, 1.66
        slab(root, left + full / 2, 1.76, full, 0.11, T, 0.06, m["band"])
        lines(root, left, 1.42, (0.8,), m, "dark", 0.15)
        lines(root, left, 1.18, (0.56,), m)
    elif layout == "center":
        left, full = -1.28, 2.56
        slab(root, 0, 1.78, full, 0.11, T, 0.06, m["band"])
        avatar(root, 0, 1.24, 0.72, m)
        slab(root, 0, 0.7, 1.3, 0.15, T, 0.05, m["dark"])
    else:
        left, full = -1.28, 2.56
        slab(root, 0, 1.78, full, 0.11, T, 0.06, m["band"])
        avatar(root, -0.94, 1.24, 0.66, m)
        lines(root, -0.46, 1.36, (1.02,), m, "dark", 0.15)
        lines(root, -0.46, 1.1, (0.74,), m)

    lines(root, left, 0.42, (full * 0.34,), m, "accent", 0.12)
    lines(root, left, 0.18, (full, full * 0.92, full * 0.78), m)
    lines(root, left, -0.5, (full * 0.42,), m, "accent", 0.12)
    lines(root, left, -0.74, (full, full * 0.84), m)

    x = left
    for share in (0.3, 0.24, 0.32):
        w = full * share
        slab(root, x + w / 2, -1.24, w, 0.24, T, 0.07, m["soft"])
        x += w + full * 0.05
    slab(root, left + full / 2, -1.68, full, 0.13, T, 0.05, m["ink"])
    slab(root, left + full * 0.41, -1.68, full * 0.82, 0.13, T, 0.09, m["accent"])

    # Punteggio sospeso sopra il foglio: la sua ombra da' la profondita'.
    bx, by = (0.98, 1.2)
    slab(root, bx, by, 0.84, 0.84, 0.42, 0.12, m["paper"], 0.24)
    ring(root, bx, by, 0.58, 0.25, 0.028, 1.0, m["ink"])
    ring(root, bx, by, 0.6, 0.25, 0.05, 0.86, m["accent"])
    tick(root, bx, by, 0.6, m["accent"])
    return root


def area(name, location, size, power, color):
    light = bpy.data.lights.new(name, "AREA")
    light.size, light.energy, light.color = size, power, color
    obj = bpy.data.objects.new(name, light)
    obj.location = location
    obj.rotation_euler = (-Vector(location)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(obj)


for index, (color, layout, tilt) in enumerate(CARDS, 1):
    if ONLY and index not in ONLY:
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = 560, 700
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 88
    scene.view_settings.view_transform = "Standard"

    root = build(color, layout)
    root.rotation_euler = Euler([math.radians(a) for a in tilt])

    world = bpy.data.worlds.new("mondo")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.4, 0.4, 0.46, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    scene.world = world
    area("chiave", (-4, 5, 8), 3, 560, (1, 0.98, 0.95))
    area("viola", (6, 1, 3), 3, 130, (0.66, 0.45, 1))
    area("fucsia", (-3, -6, 3), 3, 60, (1, 0.5, 0.88))

    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.lens = 70
    camera.location = (0, 0, 10.2)
    scene.collection.objects.link(camera)
    scene.camera = camera

    scene.render.filepath = os.path.join(OUT, f"cv-{index}.webp")
    bpy.ops.render.render(write_still=True)
