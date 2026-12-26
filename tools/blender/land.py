"""The buildings you can walk into, one per stop."""
from street import *
SIDE = dict(home=1, cinema=-1, studio=1, iba=-1, tribhuj=1, events=-1, ads=1, bazaar=-1, tea=1); WID = dict(home=8, cinema=13, studio=8.5, iba=15, tribhuj=9.5, events=13, ads=10, bazaar=11, tea=7)
def folk(n, p, x, y, z=0, rot=0):
    d = bpy.data.objects.get("SRC_" + n)
    if not d:
        with bpy.data.libraries.load(W + "/out/folk.blend") as (a, b): b.objects = [n]
        d = b.objects[0]; d.name = "SRC_" + n; d.use_fake_user = True
    o = bpy.data.objects.new("folk", d.data); link(o, p, smooth=False); o.location = (x, y, z); o.rotation_euler = (0, 0, radians(rot)); return o
def door(p, w=1.7, h=2.5, x=0, glow="#ffbd73", power=120, leaf="woodp", tr="wood"):
    """open double door with a lit passage behind. You go in through here"""
    m = K(tr)
    for s in (-1, 1):
        box("dfr", (.14, .34, h + .1), (x + s * (w / 2 + .07), .14, h / 2 + .17), m, .02, 2, parent=p); e = empty("leaf", (x + s * w / 2, .3, .17), p); e.rotation_euler = (0, 0, s * radians(-97)); L = w / 2
        box("leafb", (L, .05, h), (-s * L / 2, 0, h / 2), m, .012, 2, parent=e)
        for z in (h * .27, h * .72): box("leafp", (L * .68, .075, h * .36), (-s * L / 2, 0, z), m, .03, 3, parent=e)
        lathe("knob", [(0, .06), (.03, .05), (.035, .03), (.015, .015), (.02, 0)], K("gold"), 14, (-s * L * .88, -.02, h * .5), rot=(pi / 2, 0, 0), parent=e)
    box("dfr", (w + .28, .34, .15), (x, .14, h + .24), m, .02, 2, parent=p); g = K("tile")
    box("back", (w + 1.6, .05, h + .3), (x, 3.2, h / 2 + .2), K("slab"), 0, parent=p); box("fl", (w + 1.6, 3.2, .06), (x, 1.7, .14), K("floor"), 0, parent=p); box("ceil", (w + 1.6, 3, .06), (x, 1.75, h + .36), K("slab"), 0, parent=p)
    for s in (-1, 1): box("sw", (.06, 3, h + .3), (x + s * (w / 2 + .75), 1.75, h / 2 + .2), K("slab"), 0, parent=p)
    lathe("bulbd", [(0, .1), (.02, .08), (.05, .02), (.045, -.03), (0, -.055)], K("warm"), 14, (x, 1.5, h - .1), parent=p); lamp(p, (x, 1.5, h - .2), power, glow, .12); lamp(p, (x, -.35, h + .05), 30, glow, .3)
def tree(p, x, y, h, seed, z=0):
    """trunk, branches and a few hundred folded leaves"""
    r = random.Random(seed); bark = mat("bark", tex="brown_planks_09", tint="#8a7560", scale=1); lv = [mat("leafA", "#3f7a26", .55), mat("leafB", "#5c9a34", .55), mat("leafC", "#2c5c22", .6)]; vs, fs, mi = [], [], []; o0 = V((x, y, z)) if p else V((x, y, z))
    def br(a, d, L, rad, k):
        P = [a]; 
        for i in range(4): d = (d + V((r.uniform(-.22, .22), r.uniform(-.22, .22), .06))).normalized(); P.append(P[-1] + d * L / 4)
        tube("trunk", P, lambda t: rad * (1 - .45 * t), bark, 9 if k == 0 else 6, parent=p, caps=False)
        if k == 3: 
            for q in P[1:]:
                for _ in range(9):
                    c = q + V((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .7))) * h * .05; s = h * r.uniform(.016, .03); u = V((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-.7, .3))).normalized(); w = u.cross(V((r.uniform(-1, 1), r.uniform(-1, 1), 1.5))).normalized(); n = len(vs)
                    vs.extend([c - u * s * 1.7, c - w * s * .8 + V((0, 0, s * .25)), c + u * s * 1.7, c + w * s * .8 + V((0, 0, s * .25))]); fs.extend([(n, n + 1, n + 2), (n, n + 2, n + 3)]); mi.extend([r.randrange(3)] * 2)
            return
        for i in range(3 if k else 5):
            q = P[-1] if i < 2 else P[-2]; an = r.random() * 6.28; br(q, (d * .75 + V((cos(an), sin(an), r.uniform(.05, .6))) * .8).normalized(), L * r.uniform(.6, .8), rad * .55, k + 1)
    br(o0, V((0, 0, 1)), h * .36, h * .028, 0); o = mesh("leaves", vs, fs, lv[0], p, [(0, 0)] * len(vs), smooth=False); o.data.materials.append(lv[1]); o.data.materials.append(lv[2]); o.data.polygons.foreach_set("material_index", mi); return o
def front(p, w, h, dx, dw, dh, wall, win=None):
    """solid ground-floor wall with a doorway"""
    a0, a1 = -w / 2, dx - dw / 2 - .12; b0, b1 = dx + dw / 2 + .12, w / 2
    for a, b in ((a0, a1), (b0, b1)):
        if win and a < win[0] < b:
            x, z, ww, hh = win
            for l, r_, z0, z1 in ((a, x - ww / 2, 0, h), (x + ww / 2, b, 0, h), (x - ww / 2, x + ww / 2, 0, z - hh / 2), (x - ww / 2, x + ww / 2, z + hh / 2, h)): box("pier", (r_ - l, .3, z1 - z0), ((l + r_) / 2, .15, (z0 + z1) / 2), wall, 0, parent=p)
        else: box("pier", (b - a, .3, h), ((a + b) / 2, .15, h / 2), wall, .012, 1, parent=p)
    box("lintel", (w, .3, h - dh - .3), (0, .15, (h + dh + .3) / 2), wall, .012, 1, parent=p); box("step", (dw + 1.2, .9, .17), (dx, -.3, .085), K("conc"), .03, 2, parent=p)
def poster(p, art, w, h, x, y, z, rot=(0, 0, 0), frame="gold", glow=.35, name=None, path=None):
    e = empty("poster", (x, y, z), p); e.rotation_euler = rot; f = K(frame); t = .07
    m = mat("art_" + art, rough=.45, art=path or A(art), emit="art", power=glow); plate("pic", w, h, m, (0, -.012, 0), t=.012, parent=e)
    for s in (-1, 1): box("pfr", (t, .06, h + t * 2), (s * (w / 2 + t / 2), 0, 0), f, .014, 2, parent=e); box("pfr", (w, .06, t), (0, 0, s * (h / 2 + t / 2)), f, .014, 2, parent=e)
    return e
def hoarding(p, art, w, h, x, y, z, legs=2.2, watts=90):
    """billboard on a steel frame"""
    e = empty("hoarding", (x, y, z), p); I = K("iron"); plate("signface", w, h, mat("art_" + art, rough=.45, art=A(art), emit="art", power=.45), (0, 0, legs + h / 2), t=.06, parent=e); box("hb", (w + .12, .08, h + .12), (0, .06, legs + h / 2), K("alu"), .02, 1, parent=e)
    n = max(2, round(w / 1.6))
    for i in range(n):
        X = -w / 2 + .2 + (w - .4) * i / (n - 1); box("leg", (.09, .09, legs + h), (X, .16, (legs + h) / 2), I, .01, 1, parent=e); tube("brace", [(X, .2, legs + h * .7), (X, 1.5, 0)], .03, I, 6, parent=e)
        if i < n - 1:
            X2 = -w / 2 + .2 + (w - .4) * (i + 1) / (n - 1); tube("brace", [(X, .16, .1), (X2, .16, legs)], .022, I, 6, parent=e); tube("brace", [(X2, .16, .1), (X, .16, legs)], .022, I, 6, parent=e)
    for i in range(n - 1 if w > 2 else 1):
        X = (i + .5) / max(1, n - 1) * w - w / 2 if w > 2 else 0; tube("arm", [(X, 0, legs - .05), (X, -.7, legs - .2)], .018, I, 6, parent=e); box("flood", (.3, .16, .1), (X, -.75, legs - .16), I, .02, 2, rot=(-.7, 0, 0), parent=e); box("floodg", (.25, .02, .08), (X, -.7, legs - .095), K("warm"), .006, 1, rot=(-.7 - pi / 2, 0, 0), parent=e)
        l = lamp(e, (X, -.9, legs - .05), watts, "#ffe2b8", .25, "SPOT"); l.data.spot_size = radians(120); l.rotation_euler = (V((0, 1, .95))).to_track_quat("-Z", "Y").to_euler()
    return e
def bulbs(p, pts, step=.22, r=.032, m="warm"):
    for a, b in zip(pts, pts[1:]):
        a, b = V(a), V(b); n = max(1, round((b - a).length / step))
        for i in range(n): lathe("mb", [(0, r), (r * .8, r * .5), (r, 0), (r * .6, -r * .6)], K(m), 8, a.lerp(b, i / n), rot=(pi / 2, 0, 0), parent=p)

def home(p, w, rnd):
    wl = wallm(0); front(p, w, 3.4, -1.7, 1.2, 2.3, wl, (1.6, 1.75, 2.4, 1.5)); door(p, 1.2, 2.3, -1.7, power=70, tr="greeni"); upper(p, w, 2, 0, rnd, 3.45, 3.0, plain=True); window(p, 1.6, 1.75, 2.4, 1.5, rnd, "greeni", 1, False); sign(p, "age15", 3.1, 1.15, 1.6, -.1, 3.55)
    box("screen", (.9, .03, .55), (2.0, .75, 1.65), mat("mon", "#9fd8ff", emit="#8fd0ff", power=5), .01, 1, parent=p); lamp(p, (1.8, .6, 1.7), 30, "#8fcaff", .3)
    prop("potted_plant_01", (-3.2, -.5, 0), 20, parent=p, height=1.1); prop("potted_plant_04", (-.6, -.5, 0), 80, parent=p, height=.7); prop("wooden_stool_01", (3.3, -.6, 0), 0, parent=p, height=.5); folk("folk4", p, 2.6, -.65, 0, 8)
def cinema(p, w, rnd):
    wl = mat("cinwall", tex="plastered_wall_04", tint="#b83f56", scale=.42); H = 9.5; front(p, w, 4.2, 0, 3.0, 2.7, wl); door(p, 3.0, 2.7, 0, power=220, tr="redi")
    box("span", (w, .4, H - 4.2), (0, .2, (H + 4.2) / 2), wl, .03, 2, parent=p); box("side", (w, 6, H), (0, 3.4, H / 2 + 4.3 * 0), wl, 0, parent=p).hide_render = False
    bpy.data.objects.remove([o for o in bpy.data.objects if o.name.startswith("side") and o.parent == p][-1])
    for s in (-1, 1): box("side", (.2, 7, H), (s * (w / 2 - .1), 3.6, H / 2), wl, 0, parent=p)
    box("roof", (w, 7, .2), (0, 3.6, H), K("slab"), .03, 2, parent=p); box("coping", (w + .3, .7, .22), (0, .15, H + .06), K("slab"), .06, 3, parent=p)
    for i in range(9):
        x = -w / 2 + .7 + i * (w - 1.4) / 8
        if abs(x) > 1.2: tube("fin", [(x, 0, 6.1), (x, 0, H - .3)], .13, K("white"), 14, parent=p); tube("neon", [(x, -.16, 6.2), (x, -.16, H - .5)], .022, mat("neonpink", "#ff4f9a", emit="#ff3d8d", power=9), 8, parent=p)
    for s in (-1, 1): lamp(p, (s * 3.6, -.6, 7.4), 160, "#ff5a9c", .6)
    # rounded canopy
    pr = [(-5.6, 0), (-5.6, -1.3), (-5.2, -1.9), (-4.4, -2.1), (4.4, -2.1), (5.2, -1.9), (5.6, -1.3), (5.6, 0)]; P = catmull([(a, b, 0) for a, b in pr], 6); n = len(P)
    o = mesh("lm", [(q.x, q.y, 4.0 + z) for z in (0, .75) for q in P], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)] + [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))], K("gold"), p, smooth=False); boxuv(o); sharp(o)
    for z in (4.08, 4.67): bulbs(p, [(q.x, q.y - .03, z) for q in P], .3)
    sign(p, "cinema", 8.4, 1.76, 0, -1.9, 5.55, 1.1, spots=False)
    for x in (-4, -2, 0, 2, 4): box("cl", (.7, .7, .03), (x, -1.1, 3.985), K("tube"), .01, 1, parent=p); lamp(p, (x, -1.1, 3.93), 60, "#ffe9c9", .6, "AREA")
    ids = ["PqU-l16dujg", "Ka7TGfQEQZY", "OwALN-JUW38", "m1NM60psZRE", "Dr1-ReC6xOk", "PEN8eVKNWDw", "zaMFCgDPDZ0"]
    for i, (x, z) in enumerate([(-5.2, 2.75), (-3.0, 2.75), (3.0, 2.75), (5.2, 2.75), (-5.2, 1.35), (3.0, 1.35), (5.2, 1.35)]): poster(p, "yt_" + ids[i], 1.85, 1.04, x, -.05, z, glow=.8, path=f"/home/user/portfolio/src/yt/{ids[i]}.jpg")
    for s in (-1, 1): lathe("post", [(0, 0), (.16, 0), (.17, .03), (.03, .06), (.025, .9), (.05, .93), (.04, 1.0), (0, 1.02)], K("gold"), 16, (s * 1.8, -1.5, .17), parent=p); tube("rope", [(s * 1.8, -1.5, 1.08), (s * 1.85, -.8, .85), (s * 1.9, -.12, 1.08)], .025, mat("velvet", "#7d0f24", .9), 8, 6, parent=p)
    folk("folk3", p, 2.6, -1.0, 0, -20); folk("folk2", p, -2.5, -1.2, 0, 25)
def studio(p, w, rnd):
    wl = wallm(5); front(p, w, 3.4, 2.2, 1.3, 2.35, wl, (-1.6, 1.8, 3.2, 1.7)); door(p, 1.3, 2.35, 2.2, power=130, tr="bluei"); upper(p, w, 2, 4, rnd, 3.45, 3.0, plain=True); window(p, -1.6, 1.8, 3.2, 1.7, rnd, "bluei", 2, False); sign(p, "studio", 4.2, 1.26, -1.7, -.12, 3.7)
    hoarding(p, "h51", 4.3, 2.5, -2.1, .6, 9.6, 1.0, 130); hoarding(p, "h16", 4.3, 2.5, 2.35, .9, 9.6, 1.0, 130); prop("cardboard_box_01", (.4, -.5, 0), 20, parent=p, height=.4); prop("exterior_aircon_unit", (-3.6, -.25, 2.7), 0, parent=p, height=.55); folk("folk1", p, 3.4, -.7, 0, -15)
def iba(p, w, rnd):
    b = mat("ibabrick", tex="brick_wall_006", scale=.45); c = K("slab"); e = empty("campus", (0, 5.2, 0), p); box("lm", (w, 6, .16), (0, 2.2, .08), K("pave"), 0, parent=p)
    front(e, w, 4.0, 0, 2.4, 2.7, b); door(e, 2.4, 2.7, 0, power=220, tr="wood"); upper(e, w, 2, 9, rnd, 4.0, 3.2, plain=True)
    for x in (-3.4, -1.9, 1.9, 3.4): lathe("col", [(.32, 0), (.32, .12), (.24, .2), (.21, 3.3), (.3, 3.42), (.32, 3.6), (0, 3.6)], K("white"), 24, (x, -1.7, .17), parent=e)
    box("lm", (8.2, 2.5, .4), (0, -.95, 3.95), c, .05, 3, parent=e); box("step", (8.6, 2.4, .17), (0, -1.0, .1), K("conc"), .03, 2, parent=e); lamp(e, (0, -1.0, 3.6), 180, "#ffe2b0", .5)
    plate("disc", 2.3, 2.3, mat("art_disc8", rough=.4, art=A("disc8"), emit="art", power=.6), (0, -2.3, 5.35), t=.08, parent=e); box("db", (2.45, .1, 2.45), (0, -2.24, 5.35), K("gold"), .03, 2, parent=e); lamp(e, (0, -3.6, 4.5), 120, "#ffdca8", .3)
    for x in (-5.6, 5.6): tree(e, x, -2.6, 7.5 if x < 0 else 6.5, 3 if x < 0 else 5)
    for s in (-1, 1):  # gate
        box("lm", (.8, .8, 3.3), (s * 3.2, .2, 1.65), b, .03, 2, parent=p); box("lm", (.98, .98, .16), (s * 3.2, .2, 3.36), c, .04, 2, parent=p); lathe("ball", [(0, .3), (.1, .28), (.15, .16), (.1, .04), (.05, 0)], K("warm"), 16, (s * 3.2, .2, 3.44), parent=p); lamp(p, (s * 3.2, -.2, 3.75), 70, "#ffd9a0", .15)
        L = w / 2 - 3.6; box("lm", (L, .26, 1.25), (s * (3.6 + L / 2), .2, .62), b, .02, 2, parent=p); box("coping", (L, .36, .08), (s * (3.6 + L / 2), .2, 1.28), c, .02, 2, parent=p)
        for k in range(int(L / .16)): tube("bar2", [(s * (3.7 + k * .16), .2, 1.3), (s * (3.7 + k * .16), .2, 2.15), (s * (3.7 + k * .16), .2, 2.25)], lambda t: .012 if t < .9 else .003, K("iron"), 6, parent=p)
        g = empty("gleaf", (s * 2.78, .2, 0), p); g.rotation_euler = (0, 0, -s * 1.25)
        for k in range(17): tube("bar2", [(-s * k * .165, 0, .15), (-s * k * .165, 0, 2.3 + .5 * (1 - k / 16) * 0 + .25 * sin(k / 16 * pi))], .014, K("iron"), 6, parent=g)
        for z in (.2, 1.2, 2.15): box("gb", (2.68, .05, .05), (-s * 1.32, 0, z), K("iron"), .01, 1, parent=g)
    sign(p, "iba", 6.6, 1.35, 0, .1, 4.25, .6); [box("sp", (.1, .1, .5), (s * 3.2, .2, 3.6), K("iron"), .01, 1, parent=p) for s in (-1, 1)]; folk("folk2", p, -1.3, 1.6, .16, -30); folk("folk3", p, 1.5, 2.4, .16, 150); prop("shrub_01", (5.6, 1.4, .1), 0, parent=p, height=1.0); prop("shrub_01", (-5.6, 1.4, .1), 90, parent=p, height=1.0)
def tribhuj(p, w, rnd):
    wl = wallm(1); front(p, w, 3.4, -2.4, 1.5, 2.4, wl, (1.9, 1.8, 3.4, 1.7)); door(p, 1.5, 2.4, -2.4, power=140, tr="greeni"); upper(p, w, 3, 1, rnd, 3.45, 3.0, plain=True); window(p, 1.9, 1.8, 3.4, 1.7, rnd, "greeni", 2, False); sign(p, "tribhuj", 6.4, 1.64, 0, -.14, 4.05, .7)
    for i in range(5): sign(p, f"funnel{i}", (5.0 - i * .72), (5.0 - i * .72) * .1165 * [1, 1, 1.3, 1.6, 2.15][i], 1.4, -.25, 10.55 - i * .93, .55, .1, spots=False); lamp(p, (1.4, -1.2, 10.7 - i * .93), 26, "#ffdfae", .3)
    prop("SchoolChair_01", (.6, -.5, 0), 30, parent=p, height=.8); folk("folk1", p, 3.3, -.6, 0, -25); folk("folk2", p, 2.6, -.9, 0, 40)
def events(p, w, rnd):
    wl = wallm(4); front(p, w, 3.8, 0, 2.6, 2.7, wl); door(p, 2.6, 2.7, 0, power=220, tr="redi"); upper(p, w, 2, 7, rnd, 3.8, 3.0, plain=True); sign(p, "hall", 5.4, 1.42, 0, -2.75, 5.25, .8)
    bam = mat("bamboo", tex="oak_wood_planks", tint="#d9b36a", scale=1.2)
    for s in (-1, 1):
        for x in (2.2, 3.4): tube("bam", [(s * x, -2.5, 0), (s * x, -2.5, 6.2)], .06, bam, 8, parent=p)
        for y in (-2.5, -.2): tube("bam", [(s * 2.2, y, 4.4), (s * 3.4, y, 4.4)], .05, bam, 8, parent=p)
        c = 0 if s < 0 else 1
        o = grid("drape", lambda u, v, s=s: (s * (2.05 + 1.5 * u), -2.6 + .06 * sin(u * 34), .1 + 4.4 * v), 60, 4, clothm(0), p); o.data.materials.append(clothm(1))
        for q in o.data.polygons: q.material_index = int((q.index // 4) / 7.5) % 2
    for k in range(5):
        o = grid("drape", lambda u, v, k=k: (-3.5 + 1.4 * (k + u), -2.68 - .12 * sin(v * pi), 4.75 - (.1 + .62 * v) * (.35 + .65 * sin(pi * u)) + .02 * sin(u * 40)), 24, 6, clothm([0, 1, 2, 1, 0][k]), p)
    o = grid("drape", lambda u, v: (-3.5 + 7 * u, -2.6 + 2.5 * v, 4.75 - .22 * sin(v * pi) * (1 + .3 * sin(u * 20))), 40, 8, clothm(1), p)
    bulbs(p, [(-3.5, -2.8, 4.8), (3.5, -2.8, 4.8)], .24); bulbs(p, [(-2.1, -2.7, .4), (-2.1, -2.7, 4.6)], .24); bulbs(p, [(2.1, -2.7, .4), (2.1, -2.7, 4.6)], .24)
    for x in (-2.6, 0, 2.6): lamp(p, (x, -2.0, 4.1), 90, "#ffcf8a", .3)
    prop("Megaphone_01", (4.4, -.5, .5), 200, parent=p, height=.4); [prop("plastic_monobloc_chair_01", (4 + k * .7, -.6, 0), 10 * k, parent=p, height=.82) for k in range(3)]; folk("folk0", p, -4.4, -.8, 0, 20); folk("folk3", p, 1.0, -1.6, 0, 160)
def ads(p, w, rnd):
    wl = wallm(8); front(p, w, 3.4, 2.6, 1.5, 2.4, wl, (-1.8, 1.8, 3.4, 1.7)); door(p, 1.5, 2.4, 2.6, power=140, tr="wood"); upper(p, w, 1, 11, rnd, 3.45, 3.0, plain=True); window(p, -1.8, 1.8, 3.4, 1.7, rnd, "alu", 3, False); sign(p, "adshop", 4.4, 1.1, -1.9, -.14, 3.62)
    k = 5.2 / 75; hoarding(p, "ads75", 2.6, 5.2, 2.1, .5, 6.6, .8, 260); hoarding(p, "ads11", 11 * k * 2.6 / 1.42 * 1.0, 11 * k, -1.9, .5, 6.6, .8, 60); folk("folk1", p, .6, -.7, 0, 10)
def bazaar(p, w, rnd):
    wl = wallm(6); front(p, w, 3.6, 0, 2.6, 2.6, wl); door(p, 2.6, 2.6, 0, power=240, tr="bluei"); upper(p, w, 2, 5, rnd, 3.6, 3.0, plain=True); sign(p, "bazaar", 7.2, 1.68, 0, -.14, 4.35, .7)
    for i in range(6): s = -1 if i < 3 else 1; j = i % 3; sign(p, f"app{i}", 1.55, .8, s * (2.45 + (j % 2) * 1.75), -.12 - .05 * j, 2.95 - (0 if j < 2 else 0) - (.95 if j == 2 else 0), .8, spots=False)
    for x in (-3.4, 3.4): awning(p, 3.6, 3.75, 2, 3, .9, .3); break
    for x in (-3.3, 3.3): lamp(p, (x, -1.4, 3.3), 80, "#ffe0b0", .3)
    folk("folk0", p, -1.9, -.7, 0, 10); folk("folk2", p, 3.9, -.9, 0, -35); prop("plastic_crate_01", (4.8, -.5, 0), 0, parent=p, height=.3)
def teastall(p, y=0, inside=False):
    """tin-roofed stall with a real kettle. Used outside, and close up when you sit down"""
    wd = K("wood"); e = empty("stall", (0, y, 0), p)
    for x in (-1.75, 1.75):
        for yy, h in ((0, 2.55), (1.7, 2.2)): tube("bam", [(x, yy, 0), (x, yy, h)], .05, mat("bamboo", tex="oak_wood_planks", tint="#d9b36a", scale=1.2), 8, parent=e)
    o = grid("tin", lambda u, v: (-2.25 + 4.5 * u, -.75 + 2.9 * v, 2.72 - .55 * v + .022 * sin(u * 150)), 150, 2, K("tin"), e); solid(o, .004)
    box("lm", (3.4, .7, .06), (0, .1, .92), wd, .02, 2, parent=e); box("lm", (3.3, .05, .85), (0, -.18, .47), K("bluei"), .01, 1, parent=e); box("lm", (3.4, .06, 1.9), (0, 1.7, 1.05), wd, 0, parent=e); [box("sh", (3.2, .28, .03), (0, 1.52, z), wd, .006, 1, parent=e) for z in (1.2, 1.6)]
    r = random.Random(3); goods(e, -1.5, 1.5, 1.52, 1.62, r, .28); goods(e, -1.5, 1.5, 1.52, 1.22, r, .28)
    prop("metal_jug", (-.3, .12, .95), 30, parent=e, height=.26); prop("brass_pot_01", (.35, .15, .95), 0, parent=e, height=.24); prop("plastic_thermos", (1.45, .2, .95), 0, parent=e, height=.32)
    for i in range(6): glass(e, -1.05 + (i % 3) * .11, .0 + (i // 3) * .12, .95)
    for i in range(3): lathe("jar", [(0, 0), (.08, 0), (.085, .02), (.085, .17), (.06, .2), (.062, .21), (.062, .24), (0, .24)], goodm([1, 5, 11][i]), 16, (.75 + i * .2, .1, .95), parent=e)
    tube("w", [(0, .1, 2.6), (0, .1, 2.12)], .005, K("wire"), 5, parent=e); lathe("bulbd", [(0, .1), (.02, .08), (.05, .02), (.045, -.03), (0, -.055)], K("warm"), 14, (0, .1, 2.02), parent=e); lamp(e, (0, .05, 1.95), 65, "#ffb867", .06)
    prop("bananas", (-1.45, -.1, 1.75), 0, parent=e, height=.28)
    for s in (1,): box("bench", (2.6, .32, .05), (0, -1.0, .45), wd, .015, 2, parent=e); [box("benchl", (.06, .3, .43), (x, -1.0, .215), wd, .01, 1, parent=e) for x in (-1.1, 1.1)]
    folk("folk0", e, .15, .85, 0, 0); return e
def glass(p, x, y, z):
    lathe("teaglass", [(.026, 0), (.028, .005), (.034, .085), (.032, .085)], mat("teaglass", "#dfeee8", .05, alpha=.3), 14, (x, y, z), parent=p); lathe("tea", [(0, .003), (.026, .004), (.031, .066), (0, .066)], mat("tea", "#a5571d", .15), 14, (x, y, z), parent=p)
def tea(p, w, rnd):
    e = teastall(p, .9); sign(e, "tea", 2.6, .73, 0, -.8, 3.05, .7, .08, spots=False); folk("folk4", p, 1.9, -.2, 0, -30); folk("folk3", p, -2.3, .1, 0, 35); prop("wooden_stool_01", (2.5, -.1, 0), 0, parent=p, height=.45); tree(p, -4.6, 2.8, 8, 9)
def landmark(n):
    p = place(n, S["studio" if n == "studio" else n], SIDE[n] * PW); globals()[n](p, WID[n], random.Random(hash_(n))); return p
hash_ = lambda n: sum(ord(c) * (i + 3) for i, c in enumerate(n))
