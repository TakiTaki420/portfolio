"""python seg.py <number> [--look]  -> out/seg<number>.json + light pictures"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land import *; from export import *
import lib
i = int(sys.argv[1]); a, b = SEGS[i]; sc = reset(); END_B = 296; R_ = 24
def own(s, f):
    """build something at s. What belongs to the next piece still casts its shadow and light here, but isn't saved here"""
    if not a - R_ <= s < b + R_: return
    lib.NEW.clear(); f()
    if not a <= s < b:
        for o in lib.NEW:
            try: o["out"] = 1
            except ReferenceError: pass  # it was taken away again while building
own((a + b) / 2, lambda: ground(a, b if i < 9 else 345)); own(a - 1, lambda: ground(a - R_, a) if i else None); own(b + 1, lambda: ground(b, b + R_) if i < 9 else None)
gaps = {-1: [], 1: []}
for n, s in SIDE.items(): gaps[s].append((S[n] - WID[n] / 2 - .3, S[n] + WID[n] / 2 + .3))
def gapwall(m_, L_, side):
    p = place("gapwall", m_, side * (PW + .5)); box("lm", (L_ + .5, .25, 3.1), (0, .3, 1.55), K("brick"), .015, 2, parent=p); box("coping", (L_ + .5, .36, .1), (0, .3, 3.15), K("slab"), .025, 2, parent=p); box("lm", (L_ + .5, .2, 9), (0, 5.5, 4.5), wallm(int(m_) % 7), 0, parent=p)
    if L_ > 1.4: prop("trashbag", (0, -.25, 0), 30, parent=p, height=.5); prop("potted_plant_04", (.6, -.2, 0), 0, parent=p, height=.7)
for side in (-1, 1):
    row = list(rowof(-18, END_B, side, 3 if side < 0 else 8, gaps[side])); e0 = -18
    for q in row: own(q[0], lambda: block(*q[:4], q[4]))
    for x0, x1 in sorted([(q[0] - q[2] / 2, q[0] + q[2] / 2) for q in row] + [(S[n] - WID[n] / 2, S[n] + WID[n] / 2) for n in SIDE if SIDE[n] == side]) + [(END_B, END_B)]:
        if x0 - e0 > .25: own((e0 + x0) / 2, lambda: gapwall((e0 + x0) / 2, x0 - e0, side))
        e0 = max(e0, x1)
here = [n for n in SIDE if a <= S[n] < b]
for n in SIDE: own(S[n], lambda: landmark(n))
own((a + b) / 2, lambda: wires(a, b if i < 9 else 300, random.Random(40 + i), skip=[(S[n] - 5, S[n] + 5, 0 if n in ("cinema", "events") else SIDE[n]) for n in SIDE]))
for s in range(-17, 300, 17):
    side = -1 if (s // 17) % 2 else 1
    if not any(abs(S[n] - s) < WID[n] / 2 and SIDE[n] == side for n in SIDE): own(s + .8, lambda: streetlamp(s + .8, side))
for s in [*range(-10, 181, 9), *range(184, 214, 5), *range(217, 296, 9)]: own(s, lambda: fairy(s, random.Random(s), z=5.9 + (s * 7 % 10) * .05))
def banner(k):
    s = 185 + k * 6; grid("banner", lambda u, v: tuple(at(s + .25 * sin(pi * u) * (1 - v), -2.6 + 5.2 * u, 4.35 + 1.62 * v - .22 * sin(pi * u) * (1 - .3 * v) + .02 * sin(u * 30))), 30, 8, mat(f"art_cloth{k}", rough=.85, art=A(f"cloth{k}"), emit="art", power=.3))
    for q in (-1, 1): tube("w", [at(s, q * 2.6, 5.95), at(s, q * PW, 6.6)], .01, K("wire"), 4)
    lamp(None, at(s - 1.6, 0, 5.6), 90, "#ffdcae", .3)
for k in range(5): own(185 + k * 6, lambda: banner(k))
def village():  # the edge of town: field, trees
    rnd = random.Random(49); gr = mat("field", tex="brown_mud", tint="#8fa25a", scale=.12)
    for q, w_ in ((-1, 60), (1, 60)): mesh("lm", [at(296, q * 5.2, .05), at(296, q * w_, -.4), at(400, q * w_, -.4), at(400, q * 5.2, .05)], [(0, 1, 2, 3) if q < 0 else (3, 2, 1, 0)], gr, uvs=[(0, 0), (w_, 0), (w_, 104), (0, 104)])
    ribbon("road", -RW, RW, .02, .02, 344, 400, K("road"), 20)
    for k in range(26):
        s, q = 304 + k * 3.4 + rnd.random() * 2, (1 if k % 2 else -1) * (rnd.uniform(6.5, 9) if k < 20 else rnd.uniform(12, 30))
        if abs(s - 300) < 7 and q > 0: q += 5
        P_ = at(s, q, -.05); h_ = rnd.uniform(5, 9)
        if k % 2 == 0 or k > 19: tree(None, P_.x, P_.y, h_, k, P_.z)
        prop("shrub_01", at(s + 1, q * .85, 0), rnd.uniform(0, 360), height=rnd.uniform(.6, 1.2))
own(310, village)
def back():  # end wall behind the start, so there's no empty view back
    p = place("block", -19, 0, face="along"); p.rotation_euler[2] += pi; upper(p, 11, 3, 8, random.Random(2), .1)
own(-17.9, back)
bpy.context.view_layer.update(); say("built", len(bpy.data.objects))
h, st, su, col, (el, be) = SKY[i]
def skyturn(name):  # turn the sky so its sun sits where our sun is
    im = bpy.data.images.load(f"{W}/hdr/{name}.hdr"); w, hh = im.size; p = np.empty(w * hh * 4, np.float32); im.pixels.foreach_get(p); l = p.reshape(hh, w, 4)[..., :3].sum(2); y, x = np.unravel_index(np.argmax(l), l.shape); u = (x + .5) / w
    d = (0.5 - u) * 2 * pi  # equirect: u=.5 looks at +X, going clockwise... checked below
    return math.degrees(d)
sunaz = skyturn(h); want = 90 - be; W_ = world(h, st, 0); rot = [n for n in W_.node_tree.nodes if n.type == "MAPPING"][0]; rot.inputs["Rotation"].default_value = (0, 0, radians(sunaz - want))
e, z = radians(el), radians(be); D = V((sin(z) * cos(e), cos(z) * cos(e), sin(e))); sun = light("SUN", (0, 0, 30), su, col, .012); sun.rotation_euler = (-D).to_track_quat("-Z", "Y").to_euler()
bg = [n for n in W_.node_tree.nodes if n.type == "BACKGROUND"][0]
glow = [(m, next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")) for m in bpy.data.materials if m.node_tree]; glow = [(b_, b_.inputs["Emission Strength"].default_value) for m, b_ in glow]
def setl(amb, pw):
    bg.inputs[1].default_value = st * amb; sun.hide_render = not amb
    for l in LIGHTS: l.hide_render = not pw
    for b_, v in glow: b_.inputs["Emission Strength"].default_value = v * pw
if "--look" in sys.argv:
    setl(1, 1); q = float(sys.argv[3]) if len(sys.argv) > 3 else (a + b) / 2; n = here[0] if here else None; ex = 0 if i in (0, 1, 2, 9) else 1.6
    shot(W + f"/k{i}a.jpg", at(S[n] - 9 if n else a + 3, -SIDE[n] * 1.6 if n else 0, 2.0), at(S[n], SIDE[n] * 4.5, 3.4) if n else at(b, 0, 3), 62, 760, 480, 10, ex); say("look"); os._exit(0)
objs = [o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith(("PROP_", "SRC_")) and not o.get("out")]
L1, L2 = [o for o in objs if big(o)], [o for o in objs if not big(o)]; L3 = [o for o in bpy.data.objects if o.type == "MESH" and o.get("out")]; B_ = join(L1, "big"); Sm = join(L2, "small"); join(L3, "standin")
for o in list(bpy.data.objects):
    if o.type == "EMPTY" and not any(c.type in ("LIGHT", "MESH") or c.children for c in o.children) : bpy.data.objects.remove(o)
say("joined", len(B_.data.polygons), len(Sm.data.polygons))
if "--count" in sys.argv: os._exit(0)
SZ = 1536; r = bake((B_, Sm), SZ, [("a", lambda: setl(1, 0)), ("p", lambda: setl(0, 1))], 12)
ks = [float(np.percentile(np.concatenate([r[n][0].reshape(-1, 3)[::37], r[n][1][::7]]), 99.6)) for n in "ap"]
for n, k in zip("ap", ks): save_light(W + f"/out/seg{i}_{n}.webp", r[n][0], k, 84)
# what the moving rickshaw feels every 4 m
ss = [s for s in range(math.ceil(a / 4) * 4, b if i < 9 else 312, 4)]; pr = []; dg = bpy.context.evaluated_depsgraph_get()
for s in ss:
    P = at(s, 0, 1.15); f = 0
    for q in (-.6, 0, .6): f += not sc.ray_cast(dg, at(s, q, 1.2), D)[0]
    setl(1, 0); x = sh(sphere(P, 32, 24)); setl(0, 1); pr.append(dict(s=s, sun=round(f / 3, 2), a=x, p=sh(sphere(P, 32, 24))))
say("probes", len(pr))
env = {}
for n, (x, y) in dict(a=(1, 0), p=(0, 1)).items():
    setl(x, y); im = np.minimum(sphere(at((a + min(b, 300)) / 2, 0, 1.6), 256, 40), 400).astype(np.float64); m = np.maximum(im.max(2), 1e-6); ex_ = np.ceil(np.log2(m)); q = np.clip(im / np.exp2(ex_)[..., None] * 255, 0, 255); env[n] = np.concatenate([q, np.clip(ex_ + 128, 0, 255)[..., None]], 2).astype(np.uint8)
parts = dict(big=pack(B_, True), small=pack(Sm, False, [r["a"][1], r["p"][1]], ks)); hd = dict(n=0, i=0, o=[0, 0, 0], q=1, g=[], a=[["a", "uint8", 4], ["p", "uint8", 4]], it="uint8"); parts["env"] = (hd, [env["a"].tobytes(), env["p"].tobytes()])
write(W + f"/out/seg{i}.json", parts, dict(k=ks, probes=pr, sun=[round(D.x, 4), round(D.z, 4), round(-D.y, 4)], sunc=[c * su for c in srgb(col)[:3]], span=[a, b]))
if "--sky" in sys.argv:
    for o in bpy.data.objects: o.hide_render = True
    setl(1, 0); im = sphere((0, 0, 1), 2048, 4)[:660]; k = float(np.percentile(im, 99.7)); Image.fromarray(enc(im, k)).save(W + f"/out/sky{i}.webp", quality=82, method=6); json.dump(k, open(W + f"/out/sky{i}.k", "w"))
say("END")
