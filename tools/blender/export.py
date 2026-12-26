"""Bakes light into a set of objects and writes one compact file the website can read.
   Big surfaces get a light picture; small things get light stored per point."""
from lib import *
from street import K
import sys, numpy as np, json, gzip, struct, time
from PIL import Image
T0 = time.time(); say = lambda *a: print("##", round(time.time() - T0, 1), *a, flush=True)
SPECS = {}
def big(o):
    n = o.name.split(".")[0]
    return n in BIG
BIG = {"road", "pave", "kerb", "span", "pier", "band", "lintel", "step", "shut", "back", "fl", "ceil", "sw", "bslab", "bpar", "chajja", "parap", "lm", "awn"}
def join(L, name):
    """many objects -> one mesh, by copying the raw numbers (Blender's own join takes minutes for thousands of parts)"""
    if not L: return None
    for o in L:  # rounded-edge shading is done once at the end
        for m in [m for m in o.modifiers if m.type == "WEIGHTED_NORMAL"]: o.modifiers.remove(m)
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); mats, slot = [], {}; A = {k: [] for k in ("co", "ev", "es", "lv", "le", "ps", "pm", "pf", "uv")}; nv = ne = nl = 0; made = []; seen = {}
    def g(col, attr, n, t): x = np.empty(n, t); col.foreach_get(attr, x); return x
    for o in L:
        if o.modifiers: d = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); made.append(d); key = None
        else: d = o.data; key = d.name
        if key in seen: r = seen[key]
        else:
            V_, E_, L_, F_ = len(d.vertices), len(d.edges), len(d.loops), len(d.polygons)
            r = dict(co=g(d.vertices, "co", V_ * 3, np.float32).reshape(-1, 3), ev=g(d.edges, "vertices", E_ * 2, np.int32), es=g(d.edges, "use_edge_sharp", E_, bool), lv=g(d.loops, "vertex_index", L_, np.int32), le=g(d.loops, "edge_index", L_, np.int32),
                     ps=g(d.polygons, "loop_start", F_, np.int32), pm=g(d.polygons, "material_index", F_, np.int32), pf=g(d.polygons, "use_smooth", F_, bool), uv=g(d.uv_layers[0].data, "uv", L_ * 2, np.float32) if d.uv_layers else np.zeros(L_ * 2, np.float32), ms=[m for m in d.materials] or [None])
            if key: seen[key] = r
        mw = np.array(o.matrix_world, np.float32); A["co"].append(r["co"] @ mw[:3, :3].T + mw[:3, 3]); ix = []
        for m in r["ms"]:
            k = m.name if m else "darkroom"
            if k not in slot: slot[k] = len(mats); mats.append(m or K("dark"))
            ix.append(slot[k])
        A["ev"].append(r["ev"] + nv); A["es"].append(r["es"]); A["lv"].append(r["lv"] + nv); A["le"].append(r["le"] + ne); A["ps"].append(r["ps"] + nl); A["pm"].append(np.array(ix, np.int32)[np.minimum(r["pm"], len(ix) - 1)]); A["pf"].append(r["pf"]); A["uv"].append(r["uv"])
        nv += len(r["co"]); ne += len(r["es"]); nl += len(r["lv"])
    A = {k: np.concatenate(v) for k, v in A.items()}; d = bpy.data.meshes.new(name); d.vertices.add(nv); d.edges.add(ne); d.loops.add(nl); d.polygons.add(len(A["ps"]))
    d.vertices.foreach_set("co", A["co"].ravel()); d.edges.foreach_set("vertices", A["ev"]); d.loops.foreach_set("vertex_index", A["lv"]); d.loops.foreach_set("edge_index", A["le"]); d.polygons.foreach_set("loop_start", A["ps"])
    for m in mats: d.materials.append(m)
    d.polygons.foreach_set("material_index", A["pm"]); d.polygons.foreach_set("use_smooth", A["pf"]); d.edges.foreach_set("use_edge_sharp", A["es"]); d.uv_layers.new(name="UVMap").data.foreach_set("uv", A["uv"]); d.update(); d.validate()
    bpy.data.batch_remove(L); bpy.data.batch_remove(made); o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o)
    w = o.modifiers.new("wn", "WEIGHTED_NORMAL"); w.keep_sharp = True; w.weight = 80; apply(o); return o
def denoise(a):
    """Intel's denoiser, straight from the copy that ships inside Blender"""
    import ctypes as C, glob
    f = [x[0] for x in (glob.glob(q + "/bpy/lib/libOpenImageDenoise.so*") for q in sys.path) if x][0]; L = C.CDLL(f, mode=C.RTLD_GLOBAL); p = C.c_void_p; z = C.c_size_t
    def fn(n, r, *t): x = getattr(L, n); x.restype = r; x.argtypes = t; return x
    h, w = a.shape[:2]; a = np.ascontiguousarray(a, np.float32); o = np.zeros_like(a); d = fn("oidnNewDevice", p, C.c_int)(1); fn("oidnCommitDevice", None, p)(d); g = fn("oidnNewFilter", p, p, C.c_char_p)(d, b"RT")
    im = fn("oidnSetSharedFilterImage", None, p, C.c_char_p, p, C.c_int, z, z, z, z, z); im(g, b"color", a.ctypes.data, 3, w, h, 0, 0, 0); im(g, b"output", o.ctypes.data, 3, w, h, 0, 0, 0)
    fn("oidnSetFilterBool", None, p, C.c_char_p, C.c_bool)(g, b"hdr", True); fn("oidnCommitFilter", None, p)(g); fn("oidnExecuteFilter", None, p)(g)
    m = C.c_char_p(); 
    if fn("oidnGetDeviceError", C.c_int, p, C.POINTER(C.c_char_p))(d, C.byref(m)): say("denoiser:", m.value); return a
    return o
def bake(objs, size, passes, spp=32, sc=None):
    """passes: [(name, setup())]. returns {name: (picture, per-point colours)}"""
    sc = bpy.context.scene; big_, small = objs; res = {}
    if big_:
        big_.data.uv_layers.new(name="LM"); big_.data.uv_layers.active = big_.data.uv_layers["LM"]
        bpy.ops.object.select_all(action="DESELECT"); big_.select_set(True); bpy.context.view_layer.objects.active = big_
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.smart_project(angle_limit=radians(60), island_margin=2.5 / size, area_weight=.3, scale_to_bounds=False)
        bpy.ops.object.mode_set(mode="OBJECT"); im = bpy.data.images.new("lm", size, size, float_buffer=True); im.colorspace_settings.name = "Non-Color"
        for s in big_.material_slots:
            nt = s.material.node_tree; t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; t.name = "BAKE"; nt.nodes.active = t
    cut = []  # bumps are added live, so bake the plain surface
    for o in objs:
        for q in (o.material_slots if o else []):
            for l in list(next(x for x in q.material.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Normal"].links): cut.append((q.material.node_tree, l.from_socket, l.to_socket)); q.material.node_tree.links.remove(l)
    if small: small.data.color_attributes.new("L", "FLOAT_COLOR", "POINT"); small.data.color_attributes.active_color = small.data.color_attributes["L"]
    sc.cycles.samples = spp; sc.cycles.max_bounces = 5; sc.cycles.diffuse_bounces = 4; sc.cycles.glossy_bounces = 1; sc.cycles.sample_clamp_indirect = 2; sc.cycles.use_adaptive_sampling = False; sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
    b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 6
    for name, setup in passes:
        setup(); pic = pts = None
        if big_:
            for o in bpy.data.objects: o.select_set(o is big_)
            bpy.context.view_layer.objects.active = big_; b.target = "IMAGE_TEXTURES"; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, uv_layer="LM")
            a = np.empty(size * size * 4, np.float32); im.pixels.foreach_get(a); pic = denoise(a.reshape(size, size, 4)[::-1, :, :3])
        if small:
            for o in bpy.data.objects: o.select_set(o is small)
            bpy.context.view_layer.objects.active = small; b.target = "VERTEX_COLORS"; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"})
            a = np.empty(len(small.data.vertices) * 4, np.float32); small.data.color_attributes["L"].data.foreach_get("color", a); pts = a.reshape(-1, 4)[:, :3].copy()
        res[name] = (pic, pts); say("baked", name, "pic %.2f" % (pic.mean() if pic is not None else 0), "pts %.2f" % (pts.mean() if pts is not None else 0))
    for nt, x, y in cut: nt.links.new(x, y)
    if big_:
        for s in big_.material_slots: nt = s.material.node_tree; nt.nodes.remove(nt.nodes["BAKE"])
    return res
enc = lambda x, k: (np.clip(np.sqrt(np.clip(x, 0, None) / k), 0, 1) * 255 + .5).astype(np.uint8)  # square-root light, k = brightest value
def save_light(path, a, k, q=88): Image.fromarray(enc(a, k)).save(path, quality=q, method=6)
def spec(m):
    """what the website needs to know about a material"""
    n = m.name
    if n in SPECS: return
    b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"); d = dict(c=[round(x, 4) for x in b.inputs["Base Color"].default_value[:3]], r=round(b.inputs["Roughness"].default_value, 3), m=round(b.inputs["Metallic"].default_value, 2))
    def pic(sock):
        if not sock.links: return None, None
        f = sock.links[0].from_node
        if m.name.startswith("folk"):  # people's materials are chains of nodes: the first picture upstream is the one
            q = [f]
            while q:
                x = q.pop(0)
                if x.type == "TEX_IMAGE" and x.image: return x.image, None
                q += [l.from_node for y in x.inputs for l in y.links]
            return None, None
        if f.type == "MIX": return pic(f.inputs[6])[0], [round(x, 4) for x in f.inputs[7].default_value[:3]]
        if f.type == "NORMAL_MAP": return pic(f.inputs[1])
        if f.type == "SEPARATE_COLOR" or f.type == "SEPRGB": return pic(f.inputs[0])
        return (f.image if f.type == "TEX_IMAGE" else None), None
    i, t = pic(b.inputs["Base Color"])
    if i: d["map"] = i.name; d["c"] = t or [1, 1, 1]
    i, _ = pic(b.inputs["Normal"]);  d.update(nor=i.name) if i else 0
    i, _ = pic(b.inputs["Roughness"]); d.update(rough=i.name, pack=b.inputs["Roughness"].links[0].from_node.type != "TEX_IMAGE") if i else 0
    if b.inputs["Emission Strength"].default_value > 0 and (b.inputs["Emission Color"].links or max(b.inputs["Emission Color"].default_value[:3]) > 0): d["e"] = [round(x * b.inputs["Emission Strength"].default_value, 3) for x in ([1, 1, 1] if b.inputs["Emission Color"].links else b.inputs["Emission Color"].default_value[:3])]
    if b.inputs["Alpha"].default_value < 1: d["a"] = round(b.inputs["Alpha"].default_value, 2)
    elif b.inputs["Alpha"].links: d["cut"] = 1
    if b.inputs["Coat Weight"].default_value > 0: d["coat"] = round(b.inputs["Coat Weight"].default_value, 2)
    SPECS[n] = d
def uvscale(m):
    for x in m.node_tree.nodes:
        if x.type == "MAPPING" and x.outputs[0].links: return x.inputs["Scale"].default_value[0], x.inputs["Scale"].default_value[1]
    return 1, 1
def pack(o, lm=False, pts=None, ks=None, extra=None):
    """mesh -> arrays, one draw group per material"""
    d = o.data; d.calc_loop_triangles(); nl, nt = len(d.loops), len(d.loop_triangles)
    vi = np.empty(nl, np.int32); d.loops.foreach_get("vertex_index", vi); co = np.empty(len(d.vertices) * 3, np.float32); d.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    nr = np.empty(nl * 3, np.float32); d.corner_normals.foreach_get("vector", nr); nr = nr.reshape(-1, 3)
    uv = np.empty(nl * 2, np.float32); d.uv_layers["UVMap"].data.foreach_get("uv", uv); uv = uv.reshape(-1, 2).copy()
    u2 = None
    if lm or extra: u2 = np.empty(nl * 2, np.float32); d.uv_layers[extra or "LM"].data.foreach_get("uv", u2); u2 = u2.reshape(-1, 2)
    tl = np.empty(nt * 3, np.int32); d.loop_triangles.foreach_get("loops", tl); tl = tl.reshape(-1, 3); tm = np.empty(nt, np.int32); d.loop_triangles.foreach_get("material_index", tm)
    for i, s in enumerate(o.material_slots):
        a, b = uvscale(s.material); sel = np.unique(tl[tm == i]); uv[sel] *= (a, b)
    cols = [co[vi], nr, uv] + ([u2] if u2 is not None else []) + [enc(p, k).astype(np.float32)[vi] for p, k in zip(pts or [], ks or [])]
    key = np.concatenate([np.round(cols[0], 4), np.round(nr, 2), np.round(uv, 4)] + ([np.round(u2, 5)] if u2 is not None else []) + [c for c in cols[(4 if u2 is not None else 3):]], 1)
    _, first, inv = np.unique(key.astype(np.float32).view([("", np.float32)] * key.shape[1]).ravel(), return_index=True, return_inverse=True); inv = inv.ravel()
    out = [c[first] for c in cols]; tri = inv[tl]; order = np.argsort(tm, kind="stable"); tri = tri[order]; tm = tm[order]
    g = []
    for i, s in enumerate(o.material_slots):
        w = np.nonzero(tm == i)[0]
        if len(w): spec(s.material); g.append([s.material.name, int(w[0] * 3), int(len(w) * 3)])
    # renumber points in the order they're used, so the file squeezes better
    fl = tri.ravel(); _, fi = np.unique(fl, return_index=True); od = fl[np.sort(fi)]; rn = np.empty(len(out[0]), np.int64); rn[od] = np.arange(len(od)); tri = rn[fl]; out = [c[od] for c in out]
    p, n, u = out[:3]; lo, hi = p.min(0), p.max(0); q = float((hi - lo).max()) or 1
    ptsq = np.round((p - lo) / q * 65535).astype(np.uint16)
    # blender (x, y, z) -> web (x, z, -y)
    P = np.stack([ptsq[:, 0], ptsq[:, 2], np.round((hi[1] - p[:, 1]) / q * 65535).astype(np.uint16), np.zeros(len(p), np.uint16)], 1)
    Nn = np.stack([n[:, 0], n[:, 2], -n[:, 1], n[:, 0] * 0], 1); Nn = np.round(np.clip(Nn, -1, 1) * 127).astype(np.int8)
    hd = dict(n=len(p), i=len(tri), o=[float(lo[0]), float(lo[2]), float(-hi[1])], q=q, g=g, a=[]); buf = []
    def add(name, arr, size): hd["a"].append([name, arr.dtype.name, size]); buf.append(arr.tobytes())
    add("position", P, 4); add("normal", Nn, 4); add("uv", np.stack([u[:, 0], 1 - u[:, 1]], 1).astype(np.float32), 2)
    j = 3
    if u2 is not None: add("uv1", np.round(np.clip(np.stack([out[3][:, 0], 1 - out[3][:, 1]], 1), 0, 1) * 65535).astype(np.uint16), 2); j = 4
    for k, c in enumerate(out[j:]): add("lt%d" % k, np.concatenate([c, c[:, :1] * 0], 1).astype(np.uint8), 4)
    hd["it"] = "uint32" if len(p) > 65535 else "uint16"; buf.append(tri.astype(np.uint32 if len(p) > 65535 else np.uint16).tobytes()); return hd, buf
def write(path, parts, meta=None):
    """one .json: a header, and the squeezed numbers as text (plain JSON is served everywhere)"""
    import zlib, base64
    H = dict(meta or {}, parts={}, mats={k: SPECS[k] for h, b in parts.values() for k, _, _ in h["g"]}); blob = b""
    for k, (h, b) in parts.items():
        off = []
        for x in b: blob += b"\0" * (-len(blob) % 4); off.append(len(blob)); blob += x
        H["parts"][k] = dict(h, off=off)
    H["bin"] = base64.b64encode(zlib.compress(blob, 9)).decode(); open(path, "w").write(json.dumps(H, separators=(",", ":")))
    say(os.path.basename(path), len(blob) // 1024, "KB ->", os.path.getsize(path) // 1024, "KB", {k: h["i"] // 3 for k, (h, b) in parts.items()})
def sphere(loc, w=64, spp=64):
    """what the world looks like from one spot, all the way round (H,W,3), up first"""
    sc = bpy.context.scene; c = bpy.data.cameras.new("p"); c.type = "PANO"
    try: c.panorama_type = "EQUIRECTANGULAR"
    except Exception: c.cycles.panorama_type = "EQUIRECTANGULAR"
    c.clip_start = .02; o = bpy.data.objects.new("p", c); link(o); o.location = loc; o.rotation_euler = (pi / 2, 0, 0); sc.camera = o; r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, w // 2, 100
    sc.cycles.samples = spp; sc.cycles.use_denoising = w > 100; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "32"; f = W + f"/out/_p{os.getpid()}.exr"; r.filepath = f; bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(f); a = np.empty(w * (w // 2) * 4, np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); bpy.data.objects.remove(o); return a.reshape(w // 2, w, 4)[::-1, :, :3].copy()
def sh(a):
    """9 numbers per colour that describe soft light from every direction (web axes)"""
    h, w = a.shape[:2]; th = (np.arange(h) + .5) / h * pi; ph = (np.arange(w) + .5) / w * 2 * pi - pi; T, Pp = np.meshgrid(th, ph, indexing="ij")
    X, Yb, Z = np.sin(T) * np.sin(Pp), np.sin(T) * np.cos(Pp), np.cos(T); x, y, z = X, Z, -Yb; dw = np.sin(T) * (pi / h) * (2 * pi / w)
    B = [.282095 + 0 * x, .488603 * y, .488603 * z, .488603 * x, 1.092548 * x * y, 1.092548 * y * z, .315392 * (3 * z * z - 1), 1.092548 * x * z, .546274 * (x * x - y * y)]
    a = np.minimum(a, 60); return [[round(float((a[..., c] * b * dw).sum()), 4) for c in range(3)] for b in B]
