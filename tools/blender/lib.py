"""Shared helpers for building the 3D models. Run with Blender's Python module (pip install bpy)."""
import bpy, bmesh, math, os, random
from math import sin, cos, pi, radians, atan2, hypot
from mathutils import Vector as V, Matrix, Euler
W = os.environ.get("B3D", "/tmp/b3d")  # work folder: ph/ (props) tex/ (materials) hdr/ (skies) art/ (painted signs) out/

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "CPU"
    return sc

def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def img(path, data=False):
    i = bpy.data.images.load(path, check_existing=True)
    if data: i.colorspace_settings.name = "Non-Color"
    return i

_m = {}
def mat(name, color="#888888", rough=.5, metal=0, tex=None, scale=1, art=None, bump=1.0, tint=None, coat=0, emit=None, power=0, alpha=1, uv="UVMap", trans=0):
    """tex = scanned material name (colour+normal+roughness); tint multiplies its colour;
       tint='only' style: color given + tex -> use only normal and roughness. art = path to a picture."""
    if name in _m: return _m[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = srgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .12
    b.inputs["Transmission Weight"].default_value = trans
    uvn = n.new("ShaderNodeUVMap"); uvn.uv_map = uv
    mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale) if not isinstance(scale, tuple) else (*scale, 1)
    l.new(uvn.outputs[0], mp.inputs[0])
    def T(p, data=False):
        t = n.new("ShaderNodeTexImage"); t.image = img(p, data); l.new((mp if not art or "_" in os.path.basename(p) and p.startswith(W + "/tex") else uvn).outputs[0], t.inputs[0]); return t
    if tex:
        f = f"{W}/tex/{tex}_"
        if tint is not False and not os.path.exists(f + "diff.jpg"): raise SystemExit("## MISSING " + f)
        if not art and tint is not False:
            t = T(f + "diff.jpg")
            if tint:
                x = n.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1
                l.new(t.outputs[0], x.inputs[6]); x.inputs[7].default_value = srgb(tint); l.new(x.outputs[2], b.inputs["Base Color"])
            else: l.new(t.outputs[0], b.inputs["Base Color"])
        if os.path.exists(f + "rough.jpg"): l.new(T(f + "rough.jpg", True).outputs[0], b.inputs["Roughness"])
        if os.path.exists(f + "nor.jpg"):
            nm = n.new("ShaderNodeNormalMap"); nm.uv_map = uv; nm.inputs[0].default_value = bump
            l.new(T(f + "nor.jpg", True).outputs[0], nm.inputs[1]); l.new(nm.outputs[0], b.inputs["Normal"])
    if art:
        t = n.new("ShaderNodeTexImage"); t.image = img(art); l.new(uvn.outputs[0], t.inputs[0]); l.new(t.outputs[0], b.inputs["Base Color"])
        if emit == "art": l.new(t.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = power
        if alpha == "art": l.new(t.outputs[1], b.inputs["Alpha"])
    if emit and emit != "art":
        b.inputs["Emission Color"].default_value = srgb(emit); b.inputs["Emission Strength"].default_value = power
    if isinstance(alpha, (int, float)) and alpha < 1: b.inputs["Alpha"].default_value = alpha
    _m[name] = m
    return m

NEW = []  # everything made since the list was last emptied
def link(o, parent=None, m=None, smooth=True):
    NEW.append(o)
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    if m: o.data.materials.append(m) if not o.data.materials else None
    if smooth and o.type == "MESH":
        for p in o.data.polygons: p.use_smooth = True
    return o

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); o.location = loc
    return link(o, parent)

def mesh(name, verts, faces, m=None, parent=None, uvs=None, smooth=True):
    d = bpy.data.meshes.new(name); d.from_pydata(verts, [], faces); d.update()
    if uvs:
        u = d.uv_layers.new(name="UVMap")
        for lp in d.loops: u.data[lp.index].uv = uvs[lp.vertex_index]
    o = bpy.data.objects.new(name, d)
    return link(o, parent, m, smooth)

def apply(o):
    dg = bpy.context.evaluated_depsgraph_get(); d = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg)
    o.modifiers.clear(); o.data = d
    return o

def boxuv(o, s=1.0):
    """world-size UVs: one repeat per metre"""
    d = o.data; u = d.uv_layers.get("UVMap") or d.uv_layers.new(name="UVMap")
    for p in d.polygons:
        n = p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            c = d.vertices[d.loops[li].vertex_index].co
            x, y = [(c.y, c.z), (c.x, c.z), (c.x, c.y)][a]
            u.data[li].uv = (x * s, y * s)
    return o

def box(name, size, loc=(0, 0, 0), m=None, r=.01, seg=3, rot=(0, 0, 0), parent=None, uv=1.0):
    """a box with properly rounded edges"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    r = min(r, min(size) * .49)
    if r > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, profile=.5, affect="EDGES", clamp_overlap=True)
    if name in ("span", "pier", "lintel", "signbox", "band"): bm.normal_update(); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.y > .95], context="FACES")  # backs nobody sees
    d = bpy.data.meshes.new(name); bm.to_mesh(d); bm.free()
    o = bpy.data.objects.new(name, d); link(o, parent, m)
    boxuv(o, uv); o.location = loc; o.rotation_euler = rot
    weighted(o)
    return o

def weighted(o):
    w = o.modifiers.new("wn", "WEIGHTED_NORMAL"); w.keep_sharp = True; w.weight = 80
    return o

def catmull(P, n=8, closed=False):
    P = [V(p) for p in P]; out = []; k = len(P)
    for i in range(k if closed else k - 1):
        g = lambda j: P[(i + j) % k] if closed else P[max(0, min(k - 1, i + j))]
        a, b, c, d = g(-1), g(0), g(1), g(2)
        for t in range(n):
            t /= n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1])
    return out

def tube(name, pts, r=.012, m=None, seg=10, curve=0, closed=False, parent=None, caps=True, profile=None, up=None):
    """pipe through points; r may be a function of 0..1; profile = [(x,y)] sweeps a shape instead"""
    P = catmull(pts, curve, closed) if curve else [V(p) for p in pts]
    n = len(P); vs, fs, uv = [], [], []
    T = []
    for i in range(n):
        a, b = (P[(i - 1) % n], P[(i + 1) % n]) if closed else (P[max(0, i - 1)], P[min(n - 1, i + 1)])
        T.append((b - a).normalized())
    ref = V(up) if up else (V((0, 0, 1)) if abs(T[0].z) < .9 else V((1, 0, 0)))
    N = (ref - T[0] * ref.dot(T[0])).normalized(); L = 0
    pr = profile or [(cos(2 * pi * j / seg), sin(2 * pi * j / seg)) for j in range(seg)]; k = len(pr)
    for i in range(n):
        if i:
            L += (P[i] - P[i - 1]).length
            if up: N = (V(up) - T[i] * V(up).dot(T[i])).normalized()
            else: N = (N - T[i] * N.dot(T[i])).normalized()
        B = T[i].cross(N); R = r(i / (n - 1)) if callable(r) else (r if not profile else 1)
        for j, (x, y) in enumerate(pr): vs.append(P[i] + N * (y * R) + B * (x * R)); uv.append((j / k, L * 4))
    rng = n if closed else n - 1
    for i in range(rng):
        for j in range(k):
            a, b = i * k + j, i * k + (j + 1) % k; c, d = ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j
            fs.append((a, d, c, b))
    if caps and not closed: fs += [tuple(range(k)), tuple(range(n * k - 1, (n - 1) * k - 1, -1))]
    return mesh(name, vs, fs, m, parent, uv)

def lathe(name, prof, m=None, seg=32, loc=(0, 0, 0), axis="Z", parent=None, rot=None):
    """spin [(radius, height)] round an axis"""
    vs, fs, uv = [], [], []; k = len(prof)
    for i in range(seg + 1):
        a = 2 * pi * i / seg
        for j, (r, z) in enumerate(prof): vs.append((r * cos(a), r * sin(a), z)); uv.append((i / seg, j / max(1, k - 1)))
    for i in range(seg):
        for j in range(k - 1): fs.append((i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1))
    o = mesh(name, vs, fs, m, parent, uv)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    for p in o.data.polygons: p.use_smooth = True
    o.location = loc
    if axis == "X": o.rotation_euler = (0, pi / 2, 0)
    if axis == "Y": o.rotation_euler = (-pi / 2, 0, 0)
    if rot: o.rotation_euler = rot
    sharp(o)
    return o

def sharp(o, deg=40):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > radians(deg): e.smooth = False
    bm.to_mesh(o.data); bm.free(); return o

def grid(name, fn, nu, nv, m=None, parent=None, closed_u=False):
    """surface from fn(u,v) -> point"""
    vs = [fn(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
    uv = [(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]
    fs = [(i * (nv + 1) + j, (i + 1) * (nv + 1) + j, (i + 1) * (nv + 1) + j + 1, i * (nv + 1) + j + 1) for i in range(nu) for j in range(nv)]
    return mesh(name, vs, fs, m, parent, uv)

def solid(o, t, offset=0):
    s = o.modifiers.new("s", "SOLIDIFY"); s.thickness = t; s.offset = offset; return o

def plate(name, w, h, m, loc=(0, 0, 0), rot=(0, 0, 0), t=.006, r=.012, parent=None, back=None):
    """flat picture panel with rounded edges, facing -Y, picture mapped to its front"""
    o = box(name, (w, t, h), loc, m, r=min(r, t * .45), rot=rot, parent=parent)
    u = o.data.uv_layers["UVMap"]
    for p in o.data.polygons:
        for li in p.loop_indices:
            c = o.data.vertices[o.data.loops[li].vertex_index].co; u.data[li].uv = (c.x / w + .5, c.z / h + .5)
    if back:
        o.data.materials.append(back)
        for p in o.data.polygons:
            if p.normal.y > -.5: p.material_index = 1
    return o

CAPS = dict(exterior_aircon_unit=420, plastic_monobloc_chair_01=900, plastic_crate_01=500, plastic_crate_03=500, cardboard_box_01=300, small_lpg_tank=700, wooden_stool_01=600, potted_plant_01=2600, potted_plant_04=1800, jacaranda_tree=9000, tree_small_02=7000, pachira_aquatica_01=5000, shrub_01=3000, covered_car=3500, SchoolDesk_01=700, SchoolChair_01=700, vintage_day_bed=4000, Camera_01=3500, vintage_video_camera=5000, tea_set_01=4000)
def prop(name, loc=(0, 0, 0), rot=0, scale=1, parent=None, height=None):
    """a scanned prop, as one object, standing on the floor. Cached per name"""
    key = "PROP_" + name
    src = bpy.data.objects.get(key)
    pc = f"{W}/props/{name}.blend"
    if not src and os.path.exists(pc):
        with bpy.data.libraries.load(pc) as (a_, b_): b_.objects = [key]
        src = b_.objects[0]; src.use_fake_user = True
    if not src:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=f"{W}/ph/{name}/{name}.gltf")
        new = [o for o in bpy.data.objects if o not in before]; ms = [o for o in new if o.type == "MESH"]
        bpy.context.view_layer.update()
        for o in ms:
            o.data = o.data.copy(); o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix()
        if len(ms) > 1:
            with bpy.context.temp_override(active_object=ms[0], selected_editable_objects=ms, selected_objects=ms): bpy.ops.object.join()
        src = ms[0]; src.name = key
        for o in new:
            try:
                if o is not src and o.name in bpy.data.objects: bpy.data.objects.remove(o)
            except ReferenceError: pass
        zs = [v.co for v in src.data.vertices]
        lo = min(v.z for v in zs); cx = (min(v.x for v in zs) + max(v.x for v in zs)) / 2; cy = (min(v.y for v in zs) + max(v.y for v in zs)) / 2
        src.data.transform(Matrix.Translation((-cx, -cy, -lo)))
        cap = CAPS.get(name, 1300); src.data.calc_loop_triangles(); nt = len(src.data.loop_triangles)
        if nt > cap:
            link(src) if not src.users_collection else None
            d_ = src.modifiers.new("d", "DECIMATE"); d_.ratio = cap / nt; apply(src)
        if src.data.uv_layers: src.data.uv_layers[0].name = "UVMap"
        src.hide_render = True; src.hide_viewport = True
        for c in list(src.users_collection): c.objects.unlink(src)
        src.use_fake_user = True; os.makedirs(W + "/props", exist_ok=True)
        for s_ in src.material_slots:
            for n_ in s_.material.node_tree.nodes:
                if n_.type == "TEX_IMAGE" and n_.image and max(n_.image.size) > 512: n_.image.scale(512, 512); n_.image.pack()
        bpy.data.libraries.write(pc, {src})
    if name == "wall_clock" and not src.get("bare"):  # its glass would keep the light off the clock face
        g = {i for i, m in enumerate(src.data.materials) if m and "glass" in m.name.lower()}; bm = bmesh.new(); bm.from_mesh(src.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in g], context="FACES"); bm.to_mesh(src.data); bm.free(); src["bare"] = 1
    o = bpy.data.objects.new(name, src.data)
    if height: scale = height / max(v.co.z for v in src.data.vertices)
    link(o, parent, smooth=False); o.location = loc; o.rotation_euler = (0, 0, radians(rot)); o.scale = (scale,) * 3
    return o

def world(hdr=None, strength=1, rot=0, color=None):
    sc = bpy.context.scene; w = sc.world or bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links; n.clear()
    b, o = n.new("ShaderNodeBackground"), n.new("ShaderNodeOutputWorld"); l.new(b.outputs[0], o.inputs[0]); b.inputs[1].default_value = strength
    if color: b.inputs[0].default_value = srgb(color)
    if hdr:
        e = n.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(f"{W}/hdr/{hdr}.hdr"); c = n.new("ShaderNodeTexCoord"); p = n.new("ShaderNodeMapping")
        p.inputs["Rotation"].default_value = (0, 0, radians(rot)); l.new(c.outputs["Generated"], p.inputs[0]); l.new(p.outputs[0], e.inputs[0]); l.new(e.outputs[0], b.inputs[0])
    return w

def light(kind, loc, power, color="#ffffff", size=.1, rot=(0, 0, 0), sy=None, parent=None, spot=None):
    d = bpy.data.lights.new("L", kind); d.energy = power; d.color = srgb(color)[:3]
    if kind == "AREA": d.shape = "RECTANGLE"; d.size = size; d.size_y = sy or size
    elif kind == "SUN": d.angle = size
    else: d.shadow_soft_size = size
    if spot: d.spot_size = radians(spot); d.spot_blend = .6
    o = bpy.data.objects.new("L", d); link(o, parent); o.location = loc; o.rotation_euler = rot
    return o

def shot(path, cam, look, fov=45, w=800, h=500, spp=48, exposure=0):
    sc = bpy.context.scene; c = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", c); link(o)
    o.location = cam; o.rotation_euler = (V(look) - V(cam)).to_track_quat("-Z", "Y").to_euler(); c.angle = radians(fov)
    sc.camera = o; r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.filepath = path
    r.image_settings.file_format = "JPEG"; r.image_settings.quality = 90
    sc.cycles.samples = spp; sc.cycles.use_denoising = True; sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = exposure
    bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
