"""Rickshaw + puller -> rickshaw.glb, with a pedalling loop and baked contact shadows (rick_ao.png)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from lib import *
bpy.ops.preferences.addon_enable(module="bl_ext.user_default.mpfb")
import rickshaw, human, time
from PIL import Image, ImageDraw
T0 = time.time(); say = lambda *a: print("##", round(time.time() - T0, 1), *a, flush=True)
sc = reset(); root, M = rickshaw.build()

# gamcha cloth
g = Image.new("RGB", (512, 512), "#b51d1d"); d = ImageDraw.Draw(g, "RGBA")
for i in range(0, 512, 64):
    for a in ((i, 0, i + 26, 512), (0, i, 512, i + 26)): d.rectangle(a, fill=(245, 236, 215, 120))
    d.rectangle((i + 40, 0, i + 44, 512), fill=(20, 60, 40, 170)); d.rectangle((0, i + 40, 512, i + 44), fill=(20, 60, 40, 170))
g.save(W + "/art/gamcha.png")

rig, body = human.person("puller", clothes=("male_casualsuit01",), hair="short04", macro=dict(age=.7))
rig.rotation_euler = (0, 0, pi); P = rig.pose.bones; B = rig.data.bones
def aim(name, target=None, **k):
    pass
bpy.context.view_layer.update()
hip = rig.matrix_world @ B["thigh_l"].head_local; hipz = (rig.matrix_world @ B["pelvis"].head_local).z
rig.location = V((0, .565, 1.0)) - V((0, (rig.matrix_world @ B["pelvis"].head_local).y, hipz))
bpy.context.view_layer.update()
def rotw(bone, axis, deg):
    """turn a bone about a world axis through its own head"""
    pb = P[bone]; bpy.context.view_layer.update()
    mw = rig.matrix_world @ pb.matrix; h = mw.to_translation()
    pb.matrix = rig.matrix_world.inverted() @ (Matrix.Translation(h) @ Matrix.Rotation(radians(deg), 4, axis) @ Matrix.Translation(-h) @ mw)
    bpy.context.view_layer.update()
rotw("pelvis", "X", -14); rotw("spine_01", "X", -9); rotw("spine_02", "X", -9); rotw("spine_03", "X", -6); rotw("neck_01", "X", 10); rotw("head", "X", 14)
for s, x in (("l", -1), ("r", 1)): rotw("clavicle_" + s, "Z", x * 8)
E = {n: empty("t_" + n) for n in ("fl", "fr", "hl", "hr", "pkl", "pkr", "pel", "per")}
side = {"l": -1, "r": 1}
if (rig.matrix_world @ P["thigh_l"].matrix).to_translation().x > 0: side = {"l": 1, "r": -1}
for s, x in side.items():
    c = P["calf_" + s].constraints.new("IK"); c.target = E["f" + s]; c.chain_count = 2; c.pole_target = E["pk" + s]; c.pole_angle = 0
    E["pk" + s].location = (x * .16, 2.2, 1.1)
    c = P["lowerarm_" + s].constraints.new("IK"); c.target = E["h" + s]; c.chain_count = 2; c.pole_target = E["pe" + s]; c.pole_angle = 0
    E["h" + s].location = (x * .298, .972, .998); E["pe" + s].location = (x * 1.1, .2, .55)
def feet(phi):
    for s, x in side.items():
        a = phi if x > 0 else phi + pi
        ped = V((x * .125, .82 + .165 * sin(a), .30 + .165 * cos(a)))
        tilt = radians(14 - 12 * cos(a)); E["f" + s].location = ped + V((0, -.135 * cos(tilt), .085 + .135 * sin(tilt))); E["f" + s]["tilt"] = tilt
def bend(s, limb, want):
    """choose the pole angle that really points the joint where it should go"""
    c = [k for k in P[limb + s].constraints if k.type == "IK"][0]; best = None
    for a in range(-180, 180, 15):
        c.pole_angle = radians(a); bpy.context.view_layer.update()
        j = (rig.matrix_world @ P[limb + s].matrix).to_translation(); q = want.dot(j)
        if best is None or q > best[0]: best = (q, a)
    c.pole_angle = radians(best[1])
feet(0)
for s, x in side.items(): bend(s, "calf_", V((x * .05, 1, 0))); bend(s, "lowerarm_", V((x * .55, -.2, -.8)))
rest = {s: (rig.matrix_world @ B["foot_" + s].matrix_local).to_quaternion() for s in "lr"}
def finish_pose():
    bpy.context.view_layer.update()
    for s, x in side.items():
        pb = P["foot_" + s]; mw = rig.matrix_world @ pb.matrix; q = Matrix.Rotation(-E["f" + s]["tilt"], 4, "X").to_quaternion() @ rest[s]
        pb.matrix = rig.matrix_world.inverted() @ (Matrix.Translation(mw.to_translation()) @ q.to_matrix().to_4x4())
        # hand: fingers forward over the grip, then curled
        h = P["hand_" + s]; mw = rig.matrix_world @ h.matrix; p = mw.to_translation()
        y = V((x * -.12, 1, -.22)).normalized(); up = V((x * .25, 0, 1))
        cur = mw.to_3x3(); lx, lz = cur.col[0], cur.col[2]
        back = B["hand_" + s]; HAND = hand_axis[s]
        z = (up - y * up.dot(y)).normalized(); xx = y.cross(z).normalized()
        m3 = Matrix((xx, y, z)).transposed() @ HAND
        h.matrix = rig.matrix_world.inverted() @ (Matrix.Translation(p) @ m3.to_4x4())
    bpy.context.view_layer.update()
# which local axis is the back of the hand: from knuckle positions
hand_axis = {}
for s in "lr":
    m = B["hand_" + s].matrix_local.to_3x3().inverted(); a = B["index_01_" + s].head_local; b = B["pinky_01_" + s].head_local; w = B["hand_" + s].head_local
    f = (m @ ((a + b) / 2 - w)).normalized(); r = (m @ (a - b)).normalized(); n = f.cross(r).normalized() * (1 if s == [k for k, v in side.items() if v < 0][0] else -1); r = f.cross(n)
    hand_axis[s] = Matrix((r, f, n)).transposed().inverted()  # columns: side, forward, back-of-hand
for s in "lr":
    for f in ("index", "middle", "ring", "pinky"):
        for k, a in (("01", 48), ("02", 62), ("03", 40)):
            pb = P[f"{f}_{k}_{s}"]; pb.rotation_mode = "XYZ"
            m = B[pb.name].matrix_local.to_3x3().inverted(); n = m @ (B["hand_" + s].matrix_local.to_3x3() @ (hand_axis[s].inverted() @ V((0, 0, 1)))); ax = V((0, 1, 0)).cross(n)
            pb.rotation_mode = "QUATERNION"; from mathutils import Quaternion as Q; pb.rotation_quaternion = Q(ax, radians(-a))
finish_pose()
say("posed")
def neckscarf():
    n = (rig.matrix_world @ P["neck_01"].matrix).to_translation(); f = lambda u, v: None
    pts = []
    for i in range(40):
        a = 2 * pi * i / 40; pts.append(n + V((.088 * sin(a), .082 * cos(a) - .012, -.018 + .03 * -cos(a) + .006 * sin(5 * a))))
    m = mat("gamcha", rough=.9, art=W + "/art/gamcha.png"); prof = [(.030 * cos(t) * (1 + .22 * cos(3 * t)), .021 * sin(t)) for t in [2 * pi * k / 16 for k in range(16)]]
    tube("scarf", pts, 1, m, closed=True, profile=prof, parent=root)
    for x, l in ((-1, .30), (1, .25)):  # ends hang down the chest
        o = grid("scarfend", lambda u, v, x=x, l=l: n + V((x * (.045 + .03 * u) + (v - .5) * (.055 + .03 * u) , .075 + .085 * u + .012 * sin(v * 9 + u * 4), -.03 - l * u + .01 * sin(v * 7))), 18, 10, m, root); solid(o, .004)
    for o in bpy.data.objects:
        if o.name.startswith("scarf"):
            for l in o.data.uv_layers[0].data: l.uv = (l.uv[0] * 1.0, l.uv[1] * 1.0 if "end" not in o.name else l.uv[1] * .35)
neckscarf()
if "--look" in sys.argv:
    world("qwantani_late_afternoon_puresky", 1, 40); light("SUN", (0, 0, 5), 4, "#ffdfb8", .01, (radians(50), radians(18), radians(-35)))
    box("floor", (14, 14, .1), (0, 0, -.05), mat("road", tex="asphalt_02", scale=.5), 0)
    shot(W + "/r1.jpg", (2.3, -2.3, 1.5), (0, .5, .95), 42, 760, 600, 24); shot(W + "/r2.jpg", (-1.9, 2.6, 1.5), (0, .7, 1.0), 38, 760, 600, 24); shot(W + "/r3.jpg", (1.3, 1.2, 1.35), (0, .85, 1.1), 40, 760, 600, 24)
    say("look"); os._exit(0)

# --- bake the pedal loop
N = 24; bones = [b.name for b in B]; frames = []
for i in range(N + 1):
    feet(2 * pi * i / N); bpy.context.view_layer.update(); finish_pose(); frames.append({b: P[b].matrix.copy() for b in bones})
for pb in P:
    for c in list(pb.constraints): pb.constraints.remove(c)
    pb.rotation_mode = "QUATERNION"
sc.render.fps = 24; order = [b.name for b in B]
for i, fr in enumerate(frames):
    for n in order:
        pb = P[n]; par = pb.parent
        loc = (B[n].parent.matrix_local.inverted() @ B[n].matrix_local).inverted() @ (fr[par.name].inverted() @ fr[n]) if par else B[n].matrix_local.inverted() @ fr[n]
        pb.matrix_basis = loc
        if n in ("pelvis",) or i == 0 or n[:4] in ("thig", "calf", "foot"):
            pb.keyframe_insert("rotation_quaternion", frame=i); 
            if n == "pelvis" or i == 0: pb.keyframe_insert("location", frame=i)
sc.frame_start, sc.frame_end = 0, N; sc.frame_set(0); rig.animation_data.action.name = "pedal"
for o in list(E.values()): bpy.data.objects.remove(o)
say("animated")

# --- one mesh per moving part
parts = {}
def owner(o):
    while o.parent and not o.name.split(".")[0] in ("wheel_L", "wheel_R", "wheel_F", "steer", "crank", "pedal_L", "pedal_R", "tassels", "lamp", "rickshaw"): o = o.parent
    return o
bpy.context.view_layer.update()
for o in [o for o in bpy.data.objects if o.type == "MESH" and owner(o).name in ("rickshaw", "wheel_L", "wheel_R", "wheel_F", "steer", "crank", "pedal_L", "pedal_R", "tassels", "lamp")]:
    k = owner(o); mw = k.matrix_world.inverted() @ o.matrix_world; apply(o); o.data.transform(mw); o.parent = None; o.matrix_world = Matrix(); parts.setdefault(k.name, []).append(o)
joined = []
for k, L in parts.items():
    with bpy.context.temp_override(active_object=L[0], selected_editable_objects=L, selected_objects=L): bpy.ops.object.join()
    o = L[0]; o.name = "m_" + k; o.parent = bpy.data.objects[k]; o.matrix_parent_inverse = Matrix(); joined.append(o)
say("joined", sum(len(o.data.loop_triangles) or len(o.data.polygons) for o in joined))
# baked contact shadow map on a second UV set
bpy.ops.object.select_all(action="DESELECT")
for o in joined: o.data.uv_layers.new(name="AO"); o.data.uv_layers.active = o.data.uv_layers["AO"]; o.select_set(True)
bpy.context.view_layer.objects.active = joined[0]
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=radians(70), island_margin=.0015, area_weight=.2); bpy.ops.object.mode_set(mode="OBJECT")
ao = bpy.data.images.new("ao", 1024, 1024); ao.colorspace_settings.name = "Non-Color"
for m in {s.material for o in joined for s in o.material_slots}:
    t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = ao; m.node_tree.nodes.active = t; t.name = "BAKE"
fl = box("floor", (6, 6, .1), (0, 0, -.05), None, 0)
world(color="#ffffff"); sc.cycles.samples = 48; sc.render.bake.margin = 4; sc.world.light_settings.distance = .6
for o in bpy.data.objects: o.select_set(o in joined)
bpy.context.view_layer.objects.active = joined[0]
bpy.ops.object.bake(type="AO", uv_layer="AO"); ao.filepath_raw = W + "/out/rick_ao.png"; ao.file_format = "PNG"; ao.save(); say("ao")
bpy.data.objects.remove(fl)
for m in {s.material for o in joined for s in o.material_slots}: m.node_tree.nodes.remove(m.node_tree.nodes["BAKE"])
for o in joined: o.data.uv_layers.active = o.data.uv_layers[0]; o.data.uv_layers[0].active_render = True
import export
from export import pack, write
Image.open(W + "/out/rick_ao.png").convert("L").save(W + "/out/rick_ao.webp", quality=88)
nodes = []; parts = {}
for o in joined:
    e = o.parent; par = e.parent.name if e.parent and e.name != "rickshaw" else None; l = e.location
    nodes.append(dict(n=e.name, p=par, at=[round(l.x, 4), round(l.z, 4), round(-l.y, 4)])); parts[e.name] = pack(o, extra="AO")
write(W + "/out/rickshaw.json", parts, dict(nodes=nodes))
# the puller: lighter mesh, small pictures, keeps his skeleton
ms = [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("puller")]
for o in ms:
    arm = [m for m in o.modifiers if m.type == "ARMATURE"]
    for m in arm: m.show_viewport = False
    o.data.calc_loop_triangles(); cap = 5200 if o is body else 5000 if "suit" in o.name else 1400
    d = o.modifiers.new("d", "DECIMATE"); bpy.context.view_layer.update(); n = len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons) * 2; d.ratio = min(1, cap / max(1, n))
    dg = bpy.context.evaluated_depsgraph_get(); nd = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.data = nd
    for m in list(o.modifiers):
        if m.type != "ARMATURE": o.modifiers.remove(m)
    for m in arm: m.show_viewport = True
for im in bpy.data.images:
    if max(im.size) > 1024: im.scale(1024, 1024)
bpy.ops.object.select_all(action="DESELECT")
for o in ms + [rig]: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=W + "/out/puller.glb", use_selection=True, export_apply=False, export_animations=True, export_yup=True, export_image_format="WEBP", export_image_quality=80, export_frame_step=2, export_optimize_animation_size=True, export_tangents=False)
import base64, json; json.dump(dict(glb=base64.b64encode(open(W + "/out/puller.glb", "rb").read()).decode()), open(W + "/out/puller.json", "w")); say("puller", os.path.getsize(W + "/out/puller.glb") // 1024, "KB", [len(o.data.polygons) for o in ms])
