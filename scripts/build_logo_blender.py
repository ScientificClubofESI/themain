import os
import bpy
from mathutils import Vector

# Paths
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SVG_PATH = os.path.join(ROOT, "public", "Logo.svg")
OUT_GLB = os.path.join(ROOT, "public", "themain-logo.glb")

# Clear default scene
bpy.ops.wm.read_factory_settings(use_empty=True)

# Import native SVG curves (handles holes, beziers & notches cleanly)
bpy.ops.import_curve.svg(filepath=SVG_PATH)

curves = [obj for obj in bpy.context.scene.objects if obj.type == "CURVE"]
if not curves:
    raise RuntimeError(f"No curves imported from {SVG_PATH}")

# Helper to build glossy Blender Principled BSDF materials (Blender 4/5 safe)
def make_lacquer_material(name, rgba, roughness, coat_weight=0.95, coat_rough=0.06):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = 0.04
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.6
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat_weight
        bsdf.inputs["Coat Roughness"].default_value = coat_rough
    return mat

orange_mat = make_lacquer_material(
    "MainOrangeLacquer",
    (0.929, 0.251, 0.035, 1.0),  # #ED4009 in linear-ish sRGB-safe tone
    roughness=0.14,
    coat_weight=1.0,
    coat_rough=0.05,
)
white_mat = make_lacquer_material(
    "MainWhiteLacquer",
    (0.98, 0.98, 0.99, 1.0),
    roughness=0.19,
    coat_weight=0.85,
    coat_rough=0.09,
)

# Convert imported SVG sRGB color accurately for linear Principled BSDF
def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

orange_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (
    srgb_to_linear(0xED / 255.0),
    srgb_to_linear(0x40 / 255.0),
    srgb_to_linear(0x09 / 255.0),
    1.0,
)

# Inspect SVG bounds so we can reliably distinguish orange mark, small "THE", and big "MAIN"
# Note: SVG importer imports curves in meters scaled down (~0.225m wide for 800px SVG).
all_xs = []
all_ys = []
for obj in curves:
    for corner in obj.bound_box:
        wc = obj.matrix_world @ Vector(corner)
        all_xs.append(wc.x)
        all_ys.append(wc.y)

min_x, max_x = min(all_xs), max(all_xs)
min_y, max_y = min(all_ys), max(all_ys)
total_w = max_x - min_x
total_h = max_y - min_y

print(f"Imported {len(curves)} curves. Size: {total_w:.4f} x {total_h:.4f}")

# Style each curve based on position/size (matching Logo.svg layout)
for obj in curves:
    xs = [(obj.matrix_world @ Vector(c)).x for c in obj.bound_box]
    ys = [(obj.matrix_world @ Vector(c)).y for c in obj.bound_box]
    cx = (min(xs) + max(xs)) * 0.5
    obj_h = max(ys) - min(ys)
    rel_x = (cx - min_x) / max(total_w, 1e-6)
    rel_h = obj_h / max(total_h, 1e-6)

    is_orange = rel_x < 0.41
    is_small_the = (not is_orange) and rel_h < 0.36

    data = obj.data
    data.dimensions = "2D"
    data.fill_mode = "BOTH"
    data.resolution_u = 16
    data.render_resolution_u = 16
    data.offset = 0.0
    # Keep curve bevel at 0 to avoid SVG duplicate-node miter spikes on T / M / A!
    # Smooth rounded bevels are applied safely below via a clamped mesh Bevel modifier.
    data.bevel_depth = 0.0

    if is_orange:
        data.extrude = total_w * 0.078
        data.materials.clear()
        data.materials.append(orange_mat)
        obj.name = f"Emblem_{obj.name}"
        obj["bevel_width"] = total_w * 0.0042
        obj["bevel_segments"] = 4
    elif is_small_the:
        data.extrude = total_w * 0.018
        data.materials.clear()
        data.materials.append(white_mat)
        obj.location.z += total_w * 0.025
        obj.name = f"THE_{obj.name}"
        obj["bevel_width"] = total_w * 0.001
        obj["bevel_segments"] = 3
    else:
        data.extrude = total_w * 0.044
        data.materials.clear()
        data.materials.append(white_mat)
        obj.name = f"MAIN_{obj.name}"
        obj["bevel_width"] = total_w * 0.0022
        obj["bevel_segments"] = 4

# Convert all curves to clean meshes first
bpy.ops.object.select_all(action="DESELECT")
meshes = []
for obj in curves:
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    meshes.append(obj)

for obj in meshes:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    # Clean duplicate SVG endpoints and degenerate faces BEFORE beveling
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=total_w * 0.0002)
    bpy.ops.mesh.dissolve_degenerate(threshold=total_w * 0.0001)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Apply mathematically clamped Bevel modifier (zero protruding flaps/spikes!)
    bev = obj.modifiers.new(name="SmoothBevel", type="BEVEL")
    bev.width = float(obj.get("bevel_width", total_w * 0.002))
    bev.segments = int(obj.get("bevel_segments", 3))
    bev.limit_method = "ANGLE"
    bev.angle_limit = 0.785  # ~45 degrees -> bevels ONLY front/back rim edges!
    bev.use_clamp_overlap = True
    bpy.ops.object.modifier_apply(modifier=bev.name)

    # Apply crisp smooth shading with edge split at ~38deg
    for poly in obj.data.polygons:
        poly.use_smooth = True
    mod = obj.modifiers.new(name="EdgeSplit", type="EDGE_SPLIT")
    mod.split_angle = 0.663
    mod.use_edge_angle = True
    bpy.ops.object.modifier_apply(modifier=mod.name)

# Normalize scale so full logo width is exactly 7.0 units and centered at (0, 0, 0)
bpy.ops.object.select_all(action="DESELECT")
for obj in meshes:
    obj.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

min_v = Vector((1e9, 1e9, 1e9))
max_v = Vector((-1e9, -1e9, -1e9))
for obj in meshes:
    for c in obj.bound_box:
        wc = obj.matrix_world @ Vector(c)
        min_v.x = min(min_v.x, wc.x)
        min_v.y = min(min_v.y, wc.y)
        min_v.z = min(min_v.z, wc.z)
        max_v.x = max(max_v.x, wc.x)
        max_v.y = max(max_v.y, wc.y)
        max_v.z = max(max_v.z, wc.z)

center = (min_v + max_v) * 0.5
target_scale = 7.0 / max(max_v.x - min_v.x, 1e-6)

for obj in meshes:
    for v in obj.data.vertices:
        v.co = (v.co - center) * target_scale
    obj.data.update()

# Export clean binary GLB ready for Three.js GLTFLoader
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_normals=True,
)

print(f"Successfully exported: {OUT_GLB}")
