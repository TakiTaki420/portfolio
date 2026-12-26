"""The street, in 10 pieces. Each piece is lit for its own time of day."""
from lib import *
A = lambda n: f"{W}/art/{n}.png"
RW, PW = 3.1, 4.7  # half the road, and where buildings start
S = dict(start=4, home=34, cinema=64, dark=95, studio=104, iba=136, tribhuj=166, events=196, ads=230, bazaar=262, tea=300)
END = 300
SEGS = [(-18, 19), (19, 49), (49, 80), (80, 120), (120, 151), (151, 181), (181, 215), (215, 245), (245, 282), (282, 330)]
#        sky picture, strength, sun strength, sun colour, sun (height, bearing: 0 = ahead, 180 = behind you)
_N = ("qwantani_night_puresky", .8, .2, "#9db4ff", (52, 200))
SKY = [("kloofendal_48d_partly_cloudy_puresky", 2.6, 6.5, "#ffdcae", (40, 166)), ("kloofendal_48d_partly_cloudy_puresky", 2.6, 6.5, "#ffdcae", (40, 166)),
       ("qwantani_sunset_puresky", 1.7, 2.2, "#ff8f4a", (9, 7))] + [_N] * 6 + [("qwantani_sunrise_puresky", 1.8, 5, "#ffb978", (13, 12))]
cx = lambda s: 7 * sin(s / 46)
def frame(s): dx = 7 / 46 * cos(s / 46); return cx(s), s, -math.atan(dx)
def at(s, side=0, z=0):
    x, y, h = frame(s); return V((x + side * cos(h), y + side * sin(h), z))
def place(name, s, side, z=0, face="road"):
    """empty on the street. Objects under it use x = along the building, -y = towards the viewer"""
    e = empty(name, at(s, side, z)); h = frame(s)[2]
    e.rotation_euler = (0, 0, h + ((-pi / 2 if side > 0 else pi / 2) if face == "road" else 0)); return e

# ---------- materials
WALLS = [("painted_plaster_wall", "#e8c79a"), ("plastered_wall_04", "#8fc4b6"), ("painted_plaster_wall", "#d98e74"), ("plastered_wall_02", "#e9d28a"), ("blue_plaster_weathered", None), ("plastered_wall_04", "#d79bab"), ("red_plaster_weathered", None), ("rough_plaster_brick_02", None), ("grey_plaster_02", "#cfc7b4"), ("brick_wall_006", None)]
def wallm(i): t, c = WALLS[i % len(WALLS)]; return mat(f"wall{i % len(WALLS)}", tex=t, tint=c, scale=.42)
def K(n):
    d = dict(
        conc=lambda: mat("conc", tex="concrete_wall_008", scale=.5), slab=lambda: mat("slab", tex="grey_plaster_02", scale=.5, tint="#d8cfc0"),
        road=lambda: mat("road", tex="asphalt_02", scale=.33, tint="#b9aca4"), pave=lambda: mat("pave", tex="patterned_concrete_pavers_02", scale=.55, tint="#e0cfbe"),
        kerbA=lambda: mat("kerbA", "#d9a312", .7, tex="concrete_wall_008", tint="#ffc21a", scale=.6), kerbB=lambda: mat("kerbB", tex="concrete_wall_008", tint="#3a3436", scale=.6),
        shutter=lambda: mat("shutter", tex="painted_metal_shutter", scale=.5, tint="#7fa3ad"), rshutter=lambda: mat("rshutter", tex="rusty_metal_shutter", scale=.5),
        iron=lambda: mat("iron", "#25262a", .5, .6), pipe=lambda: mat("pipe", "#b9b4a8", .5), alu=lambda: mat("alu", "#a9aeb0", .35, .9), tin=lambda: mat("tin", tex="corrugated_iron_02", scale=.6),
        greeni=lambda: mat("greeni", "#0d6b46", .42), bluei=lambda: mat("bluei", "#1b5f85", .42), redi=lambda: mat("redi", "#8f2a1b", .42), wood=lambda: mat("woodp", tex="brown_planks_09", scale=.8), wood2=lambda: mat("woodt", tex="wood_table_001", scale=1),
        dark=lambda: mat("darkroom", "#0b0a0d", .9), glass=lambda: mat("glass", "#1a2630", .06, 0, alpha=.42), wire=lambda: mat("wire", "#0d0c0f", .6), tank=lambda: mat("tank", "#15161a", .55), tankb=lambda: mat("tankb", "#1b6fa8", .5),
        tile=lambda: mat("shoptile", tex="interior_tiles", scale=.6), floor=lambda: mat("shopfloor", tex="floor_tiles_06", scale=.5), brick=lambda: mat("brick", tex="brick_wall_006", scale=.45), white=lambda: mat("whitep", "#e8e2d4", .7), gold=lambda: mat("gold", "#d9a441", .3, 1),
        tube=lambda: mat("tubelight", "#ffffff", emit="#e6f2ff", power=9), warm=lambda: mat("warmbulb", "#ffe0b0", emit="#ffb45e", power=14), leaf=lambda: mat("leaf", "#3c6b2a", .6))
    return d[n]() if n in d else None
CLOTH = ["#c9184a", "#f2b51d", "#1c7fa6", "#efe9da", "#2f8f5b", "#e2571e", "#6b3fa0", "#8ec5d6"]
def clothm(i): return mat(f"cloth{i % 8}", CLOTH[i % 8], .85)
LIGHTS = []
def lamp(par, loc, w, col="#ffc88a", size=.12, kind="POINT", rot=(0, 0, 0), sy=None): o = light(kind, loc, w, col, size, rot, sy, par); LIGHTS.append(o); return o

# ---------- pieces of a building
def sign(p, art, w, h, x, y, z, glow=.9, depth=.12, rot=(0, 0, 0), spots=True):
    """tin sign box with a proper frame"""
    e = empty("sign", (x, y, z), p); e.rotation_euler = rot
    box("signbox", (w + .05, depth, h + .05), (0, depth / 2, 0), K("alu"), .02, 2, parent=e)
    plate("signface", w, h, mat("art_" + art, rough=.38, art=A(art), emit="art", power=glow), (0, -.012, 0), t=.02, parent=e)
    if spots:
        for i in range(max(1, round(w / 1.9))):
            X = (i + .5) / max(1, round(w / 1.9)) * w - w / 2
            tube("arm", [(X, .02, h / 2 + .02), (X, -.18, h / 2 + .16), (X, -.42, h / 2 + .13)], .01, K("iron"), 6, 4, parent=e)
            lathe("shade", [(.01, .05), (.03, .045), (.07, 0), (.066, 0)], K("iron"), 14, (X, -.43, h / 2 + .08), rot=(.5, 0, 0), parent=e)
            lathe("bulb", [(0, .02), (.022, .01), (.026, -.01), (0, -.03)], K("warm"), 10, (X, -.435, h / 2 + .085), parent=e)
            lamp(e, (X, -.5, h / 2 + .04), 16, "#ffd09a", .05)
    return e
def goods(p, x0, x1, y, z, rnd, hmax=.3):
    x = x0
    while x < x1 - .08:
        w = rnd.uniform(.07, .2); h = rnd.uniform(.12, hmax); c = mat(f"good{rnd.randrange(12)}", rnd.choice(CLOTH + ["#d33", "#fff2d0", "#275d38", "#f58a1f"]) if 0 else ["#c0392b", "#f4d35e", "#1f7a8c", "#f7f3e9", "#2a9d5c", "#e76f51", "#7b4fa3", "#f3a5b6", "#254e70", "#b7d968", "#8c4a2f", "#ffe8b0"][rnd.randrange(12)] if 0 else None or "#c0392b", .5) if 0 else goodm(rnd.randrange(12))
        if rnd.random() < .3: lathe("jar", [(0, 0), (w * .45, .004), (w * .48, .02), (w * .48, h * .75), (w * .3, h * .85), (w * .33, h * .87), (w * .33, h), (0, h)], c, 10, (x + w / 2, y, z), parent=p)
        else: box("good", (w * .94, .14, h), (x + w / 2, y, z + h / 2), c, .012, 1, parent=p)
        x += w + .012
def goodm(i): return mat(f"good{i}", ["#c0392b", "#f4d35e", "#1f7a8c", "#f7f3e9", "#2a9d5c", "#e76f51", "#7b4fa3", "#f3a5b6", "#254e70", "#b7d968", "#8c4a2f", "#ffe8b0"][i], .5)
def awning(p, w, z, c1, c2, d=1.15, drop=.42):
    N = max(6, round(w / .35)); 
    f = lambda u, v: (w * (u - .5), -d * v, z - drop * v - .07 * sin(pi * v) + .018 * sin(u * N * pi) ** 2 - (.02 * sin(u * 23)) * v)
    o = grid("awn", f, N * 4, 7, clothm(c1), p); o.data.materials.append(clothm(c2))
    for q in o.data.polygons: q.material_index = int((q.center.x + w / 2) / w * N) % 2
    solid(o, .006)
    fr = grid("awnf", lambda u, v: (w * (u - .5), -d - .004, z - drop - .02 * sin(u * 23) - v * (.13 + .035 * abs(sin(u * N * pi)))), N * 6, 2, clothm(c1), p); fr.data.materials.append(clothm(c2)); solid(fr, .005)
    for q in fr.data.polygons: q.material_index = int((q.center.x + w / 2) / w * N) % 2
    for s in (-1, 1): tube("awnpole", [(s * w / 2, 0, z - .5), (s * w / 2, -d, z - drop)], .012, K("iron"), 6, parent=p)
    tube("awnbar", [(-w / 2, -d, z - drop - .01), (w / 2, -d, z - drop - .01)], .014, K("iron"), 6, parent=p)
def shop(p, w, rnd, k, open_=True):
    """ground floor: an open shop, or a closed shutter"""
    H, D = 3.05, 2.6; wall = K("slab")
    for s in (-1, 1): box("pier", (.34, .42, H), (s * (w / 2 - .17), .21, H / 2), wall, .03, 2, parent=p)
    box("lintel", (w, .42, .5), (0, .21, H + .2), wall, .03, 2, parent=p); box("step", (w - .3, .55, .17), (0, -.02, .085), K("conc"), .03, 2, parent=p)
    iw = w - .68
    if not open_:
        box("shut", (iw, .05, H - .15), (0, .2, H / 2 + .08), K("rshutter" if rnd.random() < .5 else "shutter"), .01, 1, parent=p); box("shutb", (iw, .09, .1), (0, .18, .22), K("iron"), .02, 1, parent=p)
    else:
        box("back", (iw, .06, H), (0, D, H / 2), K("tile"), 0, parent=p); box("fl", (iw + .6, D, .06), (0, D / 2 + .1, .15), K("floor"), 0, parent=p); box("ceil", (iw + .6, D, .06), (0, D / 2 + .2, H), wall, 0, parent=p)
        for s in (-1, 1): box("sw", (.06, D, H), (s * iw / 2, D / 2, H / 2), K("tile"), 0, parent=p)
        for z in (.55, 1.0, 1.45, 1.9, 2.35): box("sh", (iw - .1, .3, .03), (0, D - .2, z), K("wood2"), .006, 1, parent=p); goods(p, -iw / 2 + .1, iw / 2 - .1, D - .2, z + .015, rnd)
        box("cnt", (iw * .62, .5, .9), (-iw * .16, .75, .62), K("wood"), .03, 2, parent=p); box("cntt", (iw * .64, .56, .04), (-iw * .16, .75, 1.09), K("wood2"), .012, 2, parent=p); goods(p, -iw * .44, iw * .1, .68, 1.11, rnd, .26)
        box("roll", (iw, .3, .32), (0, .3, H - .16), K("shutter"), .1, 3, parent=p)
        box("tube", (1.1, .04, .04), (0, 1.3, H - .1), K("tube"), .018, 2, parent=p); lamp(p, (0, 1.3, H - .16), 70, "#ffe3bd" if rnd.random() < .6 else "#dcebff", 1.0, "AREA", (0, 0, 0), .15)
    sign(p, f"shop{k % 8}", w * .9, w * .225, 0, -.14, H + .47 + w * .02, .55)
def window(p, x, z, w, h, rnd, trim, lit, shade=True, y=0):
    """opening in the wall: frame, glass, grille, curtain and a room behind"""
    c = rnd.randrange(8)
    box("room", (w + .3, .02, h + .3), (x, y + .95, z), mat(f"room{lit}", "#6b5a48", .9, emit=["#ffb765", "#ffd9a0", "#bfe4ff"][lit - 1], power=[.9, .8, .6][lit - 1]) if lit else K("dark"), 0, parent=p)
    for s in (-1, 1):
        cw = w * rnd.uniform(.2, .42); f = lambda u, v, s=s, cw=cw: (x + s * (w / 2 - cw * u), y + .30 + .028 * sin(u * 26 + v), z - h / 2 + h * v)
        if rnd.random() < .8: grid("curt", f, 16, 1, clothm(c), p)
    for a in ((w + .09, .1, .07, 0, h / 2), (w + .09, .1, .07, 0, -h / 2)): box("fr", (a[0], a[1], a[2]), (x + a[3], y + .10, z + a[4]), K(trim), .012, 1, parent=p)
    for q in (-w / 2, 0, w / 2): box("fr", (.06, .09, h), (x + q, y + .10, z), K(trim), .012, 1, parent=p)
    g = box("glass", (w, .008, h), (x, y + .13, z), K("glass"), 0, parent=p); g.visible_shadow = False
    n = max(4, round(w / .17))
    for i in range(n + 1): box("bar", (.013, .013, h), (x - w / 2 + w * i / n, y + .02, z), K(trim), 0, parent=p)
    for q in (-.32, 0, .32): box("bar", (w, .012, .022), (x, y + .015, z + h * q), K(trim), 0, parent=p)
    if shade: box("chajja", (w + .5, .5, .08), (x, y - .2, z + h / 2 + .17), K("slab"), .025, 2, parent=p)
    box("sill", (w + .16, .24, .06), (x, y - .03, z - h / 2 - .06), K("slab"), .02, 2, parent=p)
    if lit and rnd.random() < .55: lamp(p, (x, y + .5, z), 14, "#ffc27d" if lit < 3 else "#cfe8ff", .3)
def laundry(p, x, y, z, w, rnd):
    tube("line", [(x - w / 2, y, z), (x, y, z - .05), (x + w / 2, y, z)], .003, K("wire"), 4, 4, parent=p); q = x - w / 2 + .1
    while q < x + w / 2 - .25:
        a, h, k = rnd.uniform(.25, .5), rnd.uniform(.4, .75), rnd.random() * 6; q2 = q
        grid("wash", lambda u, v: (q2 + a * u, y + .025 * sin(u * 9 + k) * v + .02 * sin(v * 5), z - .03 - h * v), 10, 6, clothm(rnd.randrange(8)), p); q += a + .06
def upper(p, w, floors, i, rnd, y0=3.45, fh=3.0, plain=False):
    wall = wallm(i); trim = ["greeni", "bluei", "redi", "alu"][i % 4]; bays = 2 if w < 5.4 else 3; bw = w / bays; ww, wh = bw * .62, 1.35; D = 7
    box("side", (w, .12, floors * fh), (0, D, y0 + floors * fh / 2), wall, 0, parent=p)
    for s in (-1, 1): box("side", (.2, D - .1, floors * fh), (s * (w / 2 - .1), D / 2 + .1, y0 + floors * fh / 2), wall, 0, parent=p)
    for f in range(floors):
        z = y0 + f * fh; zc = z + 1.62
        box("span", (w, .24, zc - wh / 2 - z), (0, .12, (z + zc - wh / 2) / 2), wall, .012, 1, parent=p); top = z + fh; box("span", (w, .24, top - zc - wh / 2), (0, .12, (top + zc + wh / 2) / 2), wall, .012, 1, parent=p)
        for b in range(bays + 1):
            a0 = -w / 2 if b == 0 else -w / 2 + bw * (b - .5) + ww / 2; a1 = w / 2 if b == bays else -w / 2 + bw * (b + .5) - ww / 2
            box("pier", (a1 - a0, .24, wh), ((a0 + a1) / 2, .12, zc), wall, 0, parent=p)
        box("band", (w + .06, .36, .16), (0, .12, z), K("slab"), .03, 2, parent=p)
        balc = rnd.randrange(bays) if rnd.random() < .62 and not (plain and f == 0) else -1
        for b in range(bays):
            x = -w / 2 + bw * (b + .5); window(p, x, zc, ww, wh, rnd, trim, rnd.choice([0, 0, 1, 1, 2, 3]), b != balc)
            if b == balc:
                bwid = bw * .92; box("bslab", (bwid, .85, .12), (x, -.42, z + .06), K("slab"), .03, 2, parent=p); 
                if rnd.random() < .5: box("bpar", (bwid, .08, .62), (x, -.8, z + .42), wall, .025, 2, parent=p); [box("bpar", (.08, .76, .62), (x + s * (bwid / 2 - .04), -.4, z + .42), wall, .025, 2, parent=p) for s in (-1, 1)]
                else:
                    for k in range(round(bwid / .13)): tube("rail", [(x - bwid / 2 + .05 + k * .13, -.8, z + .1), (x - bwid / 2 + .05 + k * .13, -.8, z + .85)], .008, K(trim), 5, parent=p)
                tube("railt", [(x - bwid / 2 + .03, -.1, z + .92), (x - bwid / 2 + .03, -.76, z + .92), (x - bwid / 2 + .07, -.8, z + .92), (x + bwid / 2 - .07, -.8, z + .92), (x + bwid / 2 - .03, -.76, z + .92), (x + bwid / 2 - .03, -.1, z + .92)], .02, K(trim), 8, 3, parent=p)
                if rnd.random() < .6: laundry(p, x, -.72, z + 2.1, bwid, rnd)
                else: prop(rnd.choice(["potted_plant_04", "potted_plant_01"]), (x + bwid * .3, -.55, z + .12), 40, parent=p, height=.7)
            elif rnd.random() < .3 and f: prop("exterior_aircon_unit", (x + ww * .2, -.24, z + .12), 0, parent=p, height=.55)
    top = y0 + floors * fh
    box("roof", (w + .1, D, .16), (0, D / 2, top), K("slab"), .03, 2, parent=p); box("parap", (w, .16, .8), (0, .08, top + .45), wall, .03, 2, parent=p); box("coping", (w + .08, .26, .07), (0, .08, top + .88), K("slab"), .02, 2, parent=p)
    x = rnd.uniform(-.25, .25) * w; r = .62
    prof = [(0, 0), (r, 0), (r, .1)] + sum([[(r + .02, .18 + k * .22), (r, .26 + k * .22), (r, .36 + k * .22)] for k in range(5)], []) + [(r * .9, 1.42), (r * .35, 1.62), (r * .33, 1.72), (0, 1.74)]
    lathe("tank", prof, K(rnd.choice(["tank", "tank", "tankb"])), 24, (x, 1.6, top + .5), parent=p); box("tankb", (1.5, 1.5, .4), (x, 1.6, top + .25), K("brick"), .02, 1, parent=p)
    if rnd.random() < .6: box("stair", (2.2, 2.6, 2.3), (w * .22 * (1 if x < 0 else -1), 4, top + 1.2), wall, .04, 2, parent=p)
    q = rnd.choice([-1, 1]) * (w / 2 - .16); tube("drain", [(q, -.06, .3), (q, -.06, top)], .045, K("pipe"), 8, parent=p)
    for f in range(floors): lathe("clamp", [(.05, -.03), (.06, -.03), (.06, .03), (.05, .03)], K("iron"), 10, (q, -.06, y0 + f * fh + .8), parent=p)
    for k in range(2):  # loose cables on the wall
        zz = y0 + rnd.uniform(-.1, .5) + k * .13; tube("cab", [(-w / 2, -.03, zz), (-w / 4, -.05, zz - .12), (0, -.04, zz - .02), (w / 4, -.05, zz - .15), (w / 2, -.03, zz)], .009, K("wire"), 5, 5, parent=p)
def hanging(p, k, x, z, side, rnd):
    e = empty("hangsign", (x, -.62, z), p); e.rotation_euler = (0, 0, pi / 2 * side)
    for s in (0, 1): plate("hs", .95, .95, mat(f"art_hang{k % 8}", rough=.4, art=A(f"hang{k % 8}"), emit="art", power=.7), (0, -.062 if not s else .062, 0), (0, 0, pi * s), .01, parent=e)
    box("hsb", (1.0, .11, 1.0), (0, 0, 0), K("alu"), .03, 2, parent=e)
    for q in (.4, -.4): tube("hsa", [(.5, 0, q), (.64, 0, q)], .015, K("iron"), 6, parent=e)
def block(s, side, w, i, rnd, floors=None):
    p = place("block", s, side * PW); fl = floors or rnd.choice([2, 3, 3, 4]); shop(p, w, rnd, i * 3 + (1 if side > 0 else 0), rnd.random() < .72); upper(p, w, fl, i, rnd)
    if rnd.random() < .65: awning(p, w * .9, 3.05, rnd.randrange(8), 3)
    for k in range(rnd.randrange(1, 3)): hanging(p, i * 5 + k * 3 + (side > 0) * 2, rnd.uniform(-.32, .32) * w, 4.55 + k * 1.15, side, rnd)
    for k in range(rnd.randrange(1, 4)):
        n, h = rnd.choice([("plastic_monobloc_chair_01", .82), ("plastic_crate_01", .3), ("small_lpg_tank", .62), ("wooden_stool_01", .46), ("potted_plant_04", .7), ("cardboard_box_01", .35), ("plastic_crate_03", .3)])
        prop(n, (rnd.uniform(-.42, .42) * w, -.55 - rnd.random() * .3, 0.0), rnd.uniform(0, 360), parent=p, height=h)
    return p
# ---------- ground, poles, wires
def ribbon(name, a, b, za, zb, s0, s1, m, n=None):
    n = n or round((s1 - s0) / 1.0); vs, uv, fs = [], [], []
    N = 8 if abs(b - a) > 4 else 2
    for i in range(n + 1):
        s = s0 + (s1 - s0) * i / n
        for k in range(N + 1): t = k / N; q = a + (b - a) * t; z = za + (zb - za) * t + (.05 * (1 - (q / RW) ** 2) if name == "road" else 0); vs.append(at(s, q, z)); uv.append((q, s))
    for i in range(n):
        for k in range(N): fs.append((i * (N + 1) + k, i * (N + 1) + k + 1, (i + 1) * (N + 1) + k + 1, (i + 1) * (N + 1) + k))
    return mesh(name, vs, fs, m, None, uv)
def ground(s0, s1):
    ribbon("road", -RW, RW, 0, 0, s0, s1, K("road"))
    for q in (-1, 1): (ribbon("pave", RW + .16, PW + .6, .15, .17, s0, s1, K("pave")) if q > 0 else ribbon("pave", -PW - .6, -RW - .16, .17, .15, s0, s1, K("pave")))
    n = round((s1 - s0) / .8)
    for i in range(n):
        for q in (-1, 1): e = place("k", s0 + (i + .5) * (s1 - s0) / n, q * (RW + .08), .08, "along"); box("kerb", (.17, .775, .2), (0, 0, 0), K("kerbA" if i % 2 else "kerbB"), .035, 2, parent=e)
def wires(s0, s1, rnd, step=15, skip=()):
    s = math.ceil(s0 / step) * step
    def cat(p, q, sag, r): tube("w", [p.lerp(q, t / 10) - V((0, 0, sag * sin(pi * t / 10))) for t in range(11)], r, K("wire"), 4, caps=False)
    while s < s1:
        for side in (-1, 1):
            if any(a < s < b and q in (0, side) for a, b, q in skip): continue
            e = place("pole", s, side * (RW + .5), .1, "along"); lathe("pole", [(0, 0), (.15, 0), (.105, 7.6), (0, 7.62)], K("conc"), 14, parent=e)
            for z in (7.2, 6.6): box("xarm", (1.35, .08, .09), (0, .1, z), K("iron"), .012, 1, parent=e); [lathe("ins", [(0, 0), (.03, 0), (.045, .03), (.025, .05), (.04, .08), (0, .11)], K("white"), 10, (x, .1, z + .045), parent=e) for x in (-.6, -.3, .3, .6)]
            if rnd.random() < .45: lathe("trafo", [(0, 0), (.24, 0), (.26, .05), (.26, .75), (.2, .82), (0, .84)], K("pipe"), 16, (0, -.32, 5.1), parent=e); box("trafoarm", (.5, .5, .06), (0, -.2, 5.06), K("iron"), .01, 1, parent=e)
            for k in range(3): tube("coil", [(.16 * cos(t * .5) + .02 * k, -.12 - .02 * k + .02 * sin(t * 2.1), 5.9 - k * .42 + .17 * sin(t * .5)) for t in range(39)], .008, K("wire"), 4, parent=e, caps=False)
            for k in range(9): cat(at(s, side * (RW + .5) + (-.6 + .15 * k), 7.3 - (k % 3) * .3), at(s + step, side * (RW + .5) + (-.6 + .15 * ((k * 4) % 9)), 7.3 - (k % 4) * .24), .35 + rnd.random() * .75, .008 + .006 * (k % 3 == 0))
            for k in range(3): cat(at(s, side * (RW + .5), 6.4 - k * .2), at(s + rnd.uniform(-5, 5), side * (PW - .02), rnd.uniform(4.2, 6.6)), .25, .007)
        for k in range(2): 
            if not any(a < s + 4 < b for a, b, q in skip): cat(at(s + k, -RW - .5, 6.9), at(s + rnd.uniform(2, 8), RW + .5, 6.5), .5 + rnd.random() * .5, .008)
        s += step
def fairy(s, rnd, span=3.4, z=5.6, n=17):
    P = [at(s + 2.4 * t / n, -span + 2 * span * t / n, z - .75 * sin(pi * t / n)) for t in range(n + 1)]; tube("fw", P, .007, K("wire"), 4, caps=False)
    for i, q in enumerate(P[1:-1]):
        c = ["#ffce54", "#ff5277", "#4fd8ff", "#7dff9e", "#ff8f3f"][i % 5]; lathe("fb", [(0, 0), (.018, -.012), (.032, -.05), (.024, -.085), (0, -.1)], mat(f"fairy{i % 5}", c, .3, emit=c, power=9), 10, q)
    for k in (.2, .5, .8): q = P[int(k * n)]; lamp(None, q - V((0, 0, .15)), 16, ["#ffc070", "#ff9a9a", "#9adfff"][int(k * 3)], .1)
def streetlamp(s, side):
    e = place("sl", s, side * (RW + .45), .1, "along"); k = -side
    tube("slp", [(0, 0, 0), (0, 0, 4.4), (k * .1, 0, 5.0), (k * .6, 0, 5.35), (k * 1.2, 0, 5.4)], lambda t: .06 - .025 * t, K("iron"), 10, 6, parent=e); box("slh", (.55, .22, .1), (k * 1.4, 0, 5.38), K("iron"), .04, 3, parent=e); box("sll", (.4, .15, .02), (k * 1.42, 0, 5.325), K("warm"), .008, 1, parent=e)
    lamp(e, (k * 1.42, 0, 5.25), 260, "#ffb066", .12)
def rowof(s0, s1, side, seed, gaps=()):
    rnd = random.Random(seed); s = s0; i = seed % 7; out = []
    while s < s1 - 3.5:
        w = rnd.uniform(4.6, 7.4)
        g = next((g for g in gaps if s + w > g[0] and s < g[1]), None)
        if g:
            if g[0] - s > 3.6: w = g[0] - s - .05
            else: s = g[1]; continue
        w = min(w, s1 - s); yield (s + w / 2, side, w, i, random.Random(seed * 100 + i)); s += w + .04; i += 1
