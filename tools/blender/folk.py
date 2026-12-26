"""People standing about in the street and shops -> folk.blend"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.preferences.addon_enable(module="bl_ext.user_default.mpfb")
from lib import *; import human
sc = reset(); out = []
#        name, skin, clothes, hair, body, arm down, elbow, head turn, colour of the shirt
P = [("folk0", "middleage_asian_male", "male_casualsuit06", "short04", dict(age=.7, weight=.55), 58, 70, 0), ("folk1", "young_asian_male", "male_casualsuit03", "short02", {}, 62, 20, 12),
     ("folk2", "young_asian_female", "female_casualsuit01", "ponytail01", dict(gender=0.0, age=.55, height=.35), 62, 24, -14), ("folk3", "young_asian_male", "male_casualsuit01", "short01", dict(height=.55), 60, 78, 8), ("folk4", "old_asian_male", "male_casualsuit03", "short04", dict(age=.9, weight=.5), 60, 40, 0)]
for n, skin, cl, hair, mac, down, elbow, turn in P:
    r, b = human.person(n, skin, (cl,), hair, "shoes0" + str(1 + len(out) % 4), mac); Q = r.pose.bones; bpy.context.view_layer.update()
    def rot(bone, ax, d):
        pb = Q[bone]; bpy.context.view_layer.update(); m = r.matrix_world @ pb.matrix; h = m.to_translation(); pb.matrix = r.matrix_world.inverted() @ (Matrix.Translation(h) @ Matrix.Rotation(radians(d), 4, ax) @ Matrix.Translation(-h) @ m); bpy.context.view_layer.update()
    for s in "lr":
        x = 1 if Q["upperarm_" + s].head.x > 0 else -1; rot("upperarm_" + s, "Y", x * (down - 22)); rot("upperarm_" + s, "X", 6 if s == "l" else -14); rot("lowerarm_" + s, "X", -elbow * .7 if s == "l" else -14)
    rot("head", "Z", turn); rot("spine_02", "Z", turn * .4); ms = [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith(n)]
    for o in ms:
        mw = o.matrix_world.copy(); apply(o); o.data.transform(mw); o.parent = None; o.matrix_world = Matrix(); o.data.calc_loop_triangles()
        cap = 2600 if o is b else 1500 if "suit" in o.name else 700
        if len(o.data.loop_triangles) > cap: d = o.modifiers.new("d", "DECIMATE"); d.ratio = cap / len(o.data.loop_triangles); apply(o)
    with bpy.context.temp_override(active_object=b, selected_editable_objects=ms, selected_objects=ms): bpy.ops.object.join()
    b.data.transform(Matrix.Translation((0, 0, -min(v.co.z for v in b.data.vertices)))); b.data.uv_layers[0].name = "UVMap"; b.name = n; bpy.data.objects.remove(r)
    for i, q in enumerate(b.material_slots): q.material.name = f"{n}_{i}"
    for v in list(b.vertex_groups): b.vertex_groups.remove(v)
    out.append(b); b.location.x = len(out) * .9
for im in bpy.data.images:
    if max(im.size) > 512: im.scale(512, 512)
    if im.size[0] and im.source == "FILE": im.pack()
bpy.data.libraries.write(W + "/out/folk.blend", set(out), fake_user=True)
world("qwantani_late_afternoon_puresky", 1.5); light("SUN", (0, 0, 5), 3, "#ffdfb8", .02, (radians(50), radians(18), radians(35)))
shot(W + "/f1.jpg", (2.7, -4.6, 1.3), (2.7, 0, .9), 52, 800, 420, 12); print("## folk", [len(o.data.polygons) for o in out])
