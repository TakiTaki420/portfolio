"""The rooms behind the doors. python rooms.py <name> [--look]  -> out/room_<name>.json + light pictures"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from land import *; from export import *
VIEW = {}  # hotspot -> camera position, what it looks at
def spot(k, cam, look): VIEW[k] = [list(cam), list(look)]
def shell(w, d, h, floor, wall, ceil="slab", skirt="wood", fs=.5, tint=None, wt=None, ws=.42):
    """room from x=-w/2..w/2, y=0..d. You come in at y=0"""
    global DIM; DIM = (w, d, h); F = mat("rf_" + floor, tex=floor, scale=fs, tint=tint); WL = mat("rw_" + wall, tex=wall, scale=ws, tint=wt); C = K(ceil) or mat("ceilw", "#d9d3c4", .9)
    box("lm", (w, d, .1), (0, d / 2, -.05), F, 0); box("lm", (w, d, .1), (0, d / 2, h + .05), C, 0); box("lm", (w, .1, h), (0, d + .05, h / 2), WL, 0)
    for s in (-1, 1): box("lm", (.1, d, h), (s * (w / 2 + .05), d / 2, h / 2), WL, 0); box("skirt", (.03, d, .12), (s * (w / 2 - .015), d / 2, .06), K(skirt), .008, 2)
    box("skirt", (w, .03, .12), (0, d - .015, .06), K(skirt), .008, 2); dw = 1.5
    for s in (-1, 1): L = (w - dw) / 2; box("lm", (L, .1, h), (s * (dw / 2 + L / 2), -.05, h / 2), WL, 0)
    box("lm", (dw, .1, h - 2.4), (0, -.05, (h + 2.4) / 2), WL, 0); [box("dfr", (.09, .16, 2.44), (s * (dw / 2 + .02), -.03, 1.22), K(skirt), .012, 2) for s in (-1, 1)]; box("dfr", (dw + .13, .16, .09), (0, -.03, 2.44), K(skirt), .012, 2)
    box("porch", (4, .1, 3.4), (0, -2.6, 1.6), mat("night", "#0c1020", 1), 0)
def fan(x, y, h): prop("ceiling_fan", (x, y, h - .62), 25, height=.6)
def tubelight(x, y, z, L=1.2, w=60, rot=0, col="#e9f1ff", wall=False):
    e = empty("tl", (x, y, z)); e.rotation_euler = (0, 0, radians(rot)); box("tlb", (L + .1, .07, .05), (0, 0, .035), K("white"), .012, 2, parent=e); o = lathe("tube", [(0, -L / 2), (.016, -L / 2), (.016, L / 2), (0, L / 2)], K("tube"), 10, parent=e, axis="X"); lamp(e, (0, 0, -.06), w, col, L, "AREA", (0, 0, 0), .1)
def bulb(x, y, z, top, w=60, col="#ffbd73", shade=None):
    tube("w", [(x, y, top), (x, y, z + .08)], .005, K("wire"), 5); lathe("bulbd", [(0, .1), (.02, .08), (.045, .02), (.04, -.03), (0, -.05)], K("warm"), 14, (x, y, z)); lamp(None, (x, y, z - .09), w, col, .05)
    if shade: lathe("shade", [(.03, .16), (.05, .15), (.2, .0), (.195, 0), (.045, .14)], K(shade), 24, (x, y, z))
def wall_window(x, d, z, w, h, col="#0b1433", power=.6, curtain=4, side=None):
    e = empty("win", (x, d, z)); e.rotation_euler = (0, 0, {None: 0, "l": pi / 2, "r": -pi / 2}[side])
    box("sky", (w, .02, h), (0, -.012, 0), mat("winsky" + col, col, 1, emit=col, power=power), 0, parent=e)
    for q in (-w / 2, 0, w / 2): box("fr", (.06, .08, h + .06), (q, -.04, 0), K("greeni"), .012, 2, parent=e)
    for q in (-h / 2, h / 2): box("fr", (w + .06, .08, .06), (0, -.04, q), K("greeni"), .012, 2, parent=e)
    for i in range(1, 9): box("bar", (.012, .012, h), (-w / 2 + w * i / 9, -.03, 0), K("greeni"), 0, parent=e)
    tube("rod", [(-w / 2 - .25, -.13, h / 2 + .16), (w / 2 + .25, -.13, h / 2 + .16)], .012, K("gold"), 8, parent=e)
    for s in (-1, 1): solid(grid("curt", lambda u, v, s=s: (s * (w / 2 + .2 - w * .3 * u), -.13 + .035 * sin(u * 30) * (1.1 - .3 * v), -h / 2 - .35 + (h + .5) * v), 40, 8, clothm(curtain), e), .003)
def desk(x, y, w=1.6, d=.7, h=.75, rot=0, m="wood2"):
    e = empty("desk", (x, y, 0)); e.rotation_euler = (0, 0, radians(rot)); box("lm", (w, d, .045), (0, 0, h), K(m), .012, 3, parent=e); [box("dl", (.06, .06, h), (sx * (w / 2 - .06), sy * (d / 2 - .06), h / 2), K("iron"), .01, 2, parent=e) for sx in (-1, 1) for sy in (-1, 1)]; box("dp", (w - .1, .02, .35), (0, d / 2 - .06, h - .22), K(m), .005, 1, parent=e); return e
def monitor(art, x, y, z, w=.62, rot=0, power=1.5, watts=14, col="#9fc4ff"):
    e = empty("mon", (x, y, z)); e.rotation_euler = (0, 0, radians(rot)); h = w * 9 / 16; B = K("tank")
    box("monb", (w + .03, .035, h + .03), (0, .02, h / 2 + .13), B, .012, 3, parent=e); plate("scr", w, h, mat("art_" + art, rough=.25, art=A(art), emit="art", power=power), (0, -.0005, h / 2 + .13), t=.004, parent=e); box("mons", (.05, .04, .16), (0, .05, .08), B, .01, 2, parent=e); lathe("monf", [(0, 0), (.12, 0), (.12, .008), (.03, .016), (0, .016)], B, 24, (0, .03, 0), parent=e)
    lamp(e, (0, -.05, h / 2 + .13), watts, col, w * .8, "AREA", (-pi / 2, 0, 0), h * .8); return e
def keyboard(x, y, z, rot=0):
    e = empty("kb", (x, y, z)); e.rotation_euler = (0, 0, radians(rot)); box("kbb", (.43, .14, .02), (0, 0, .01), K("tank"), .006, 2, parent=e); g = mat("keys", "#2b2d33", .6)
    for r in range(5):
        for c in range(15): box("key", (.024, .021, .012), (-.196 + c * .028, .048 - r * .024, .024), g, .004, 1, parent=e)
    lathe("mouse", [(0, .032), (.02, .03), (.034, .018), (.036, .004), (.034, 0)], K("tank"), 18, (.33, 0, 0), parent=e)
def chair(x, y, rot):
    """office chair"""
    e = empty("ch", (x, y, 0)); e.rotation_euler = (0, 0, radians(rot)); B = K("tank"); F = mat("chairf", tex="denim_fabric", tint="#c25a7c", scale=3)
    for i in range(5): a = i * 2 * pi / 5; tube("star", [(0, 0, .12), (.3 * cos(a), .3 * sin(a), .07)], .018, B, 8, parent=e); lathe("cast", [(0, -.02), (.028, -.02), (.03, 0), (.028, .02), (0, .02)], B, 12, (.3 * cos(a), .3 * sin(a), .03), "X", e)
    tube("gas", [(0, 0, .1), (0, 0, .45)], .025, K("alu"), 12, parent=e); box("seatc", (.5, .48, .09), (0, 0, .49), F, .04, 4, parent=e); box("backc", (.46, .08, .55), (0, .25, .88), F, .04, 4, rot=(-.12, 0, 0), parent=e); tube("bk", [(0, .1, .45), (0, .28, .46), (0, .29, .75)], .02, B, 8, 5, parent=e)
def pinned(art, w, h, x, y, z, rot=0, tilt=0):
    e = empty("pin", (x, y, z)); e.rotation_euler = (0, radians(tilt), radians(rot)); m = mat("art_" + art, rough=.8, art=A(art))
    solid(grid("paper", lambda u, v: (w * (u - .5), -.008 - .012 * (2 * abs(u - .5)) ** 3 * (1 - v), h * (v - .5)), 12, 8, m, e), .001); lathe("pinh", [(0, .014), (.009, .011), (.01, .004), (.004, 0)], K("redi"), 10, (0, -.01, h * .47), rot=(pi / 2, 0, 0), parent=e)
def books(x, y, z, n, seed, rot=0):
    e = empty("bk", (x, y, z)); e.rotation_euler = (0, 0, radians(rot)); r = random.Random(seed); q = 0
    for i in range(n): t, h = r.uniform(.018, .045), r.uniform(.18, .27); box("book", (t, .15, h), (q + t / 2, 0, h / 2), goodm(r.randrange(12)), .003, 1, parent=e); q += t + .002
def rug(x, y, w, d, c=0): box("lm", (w, d, .012), (x, y, .008), mat("rug", tex="dirty_carpet", scale=1, tint=CLOTH[c]), .004, 1)

def home():
    shell(4.4, 4.6, 2.9, "wood_floor_worn", "blue_plaster_weathered", None, "wood"); rug(-.2, 2.2, 2.2, 1.7, 0)
    desk(.95, 4.05, 1.9, .75); monitor("mon15", .8, 4.2, .77, .78, 0, 1.6, 22); keyboard(.8, 3.9, .775); chair(.75, 3.2, 200); prop("gamepad", (1.4, 3.88, .775), 35, scale=1); prop("desk_lamp_arm_01", (1.62, 4.15, .775), 150, height=.5); lamp(None, (1.45, 4.0, 1.15), 14, "#ffc27a", .05); prop("alarm_clock_01", (.12, 4.25, .775), 190, height=.12)
    pinned("first", .62, .83, .1, 4.59, 2.0, 0, -1.5); pinned("pew", .62, .83, 1.55, 4.59, 2.02, 0, 1.2); prop("vintage_day_bed", (-1.45, 2.3, 0), 90, height=.85); wall_window(-1.05, 4.59, 1.65, 1.1, 1.1, "#ff9d5c", 2.2, 1); lamp(None, (-1.05, 4.35, 1.65), 60, "#ffa668", 1.0, "AREA", (-pi / 2, 0, 0), 1.0)
    box("lm", (.9, .22, .03), (2.05, 2.2, 1.6), K("wood"), .006, 2, rot=(0, 0, pi / 2)); books(2.06, 1.85, 1.615, 11, 3, 90); prop("wall_clock", (2.17, 3.2, 2.1), 270, height=.3); fan(0, 2.3, 2.9); bulb(0, 1.1, 2.45, 2.9, 45, "#ffc88a"); prop("cardboard_box_01", (1.8, .9, 0), 20, height=.35); prop("potted_plant_04", (-1.85, 4.2, 0), 0, height=.75)
    spot("in", (-.7, .55, 1.6), (.45, 4.2, 1.25)); spot("money", (.72, 3.15, 1.28), (.8, 4.2, 1.12)); spot("first", (.2, 3.1, 1.75), (.1, 4.6, 1.95)); spot("pew", (1.4, 3.1, 1.75), (1.55, 4.6, 1.98))
def cinema():
    W_, D_, H_ = 9, 13, 5.2; shell(W_, D_, H_, "dirty_carpet", "plastered_wall_04", None, "gold", .5, "#8c2236", "#7a1d33"); f = lambda y: 1.25 * max(0, (7.4 - y) / 7.4) * 0
    V_ = mat("velvet", "#7d0f24", .9); G = K("gold")
    e = empty("scr"); plate("scr", 6.4, 3.05, mat("art_h51" if 0 else "art_cin17", rough=.9, art=A("cin17"), emit="art", power=1.5), (0, D_ - .35, 2.75), t=.03); box("lm", (8.4, 1.4, .5), (0, D_ - .7, .25), K("wood"), .03, 2); lamp(None, (0, D_ - .6, 2.75), 210, "#ffc9a8", 5.5, "AREA", (-pi / 2, 0, 0), 2.6)
    for s in (-1, 1): solid(grid("curtain", lambda u, v, s=s: (s * (3.25 + 1.3 * u), D_ - .55 + .09 * sin(u * 44), .5 + 4.2 * v), 90, 4, V_), .01)
    grid("valance", lambda u, v: (-4.5 + 9 * u, D_ - .7 + .05 * sin(u * 200), 4.55 + .6 * v - .28 * abs(sin(u * pi * 6)) * (1 - v)), 160, 5, V_)
    for r in range(5):
        for c in range(10):
            x = (c - 4.5) * .68 + (.42 if c > 4 else -.42); y = 3.6 + r * 1.25; q = empty("seat", (x, y, 0)); box("seatb", (.56, .13, .66), (0, -.18, .78), V_, .06, 4, rot=(.14, 0, 0), parent=q); box("seats", (.54, .46, .13), (0, .1, .44), V_, .05, 4, rot=(.06, 0, 0), parent=q); box("sl", (.05, .3, .42), (-.3, .05, .21), K("iron"), .01, 1, parent=q); box("arm", (.07, .42, .045), (-.32, .06, .65), K("wood"), .018, 3, parent=q)
    ids = ["PqU-l16dujg", "Ka7TGfQEQZY", "OwALN-JUW38", "m1NM60psZRE", "Dr1-ReC6xOk", "PEN8eVKNWDw", "zaMFCgDPDZ0"]
    for i, d in enumerate(ids):
        s = -1 if i < 4 else 1; y = 3.0 + (i if i < 4 else i - 3.5) * 2.35; poster(None, "yt_" + d, 1.78, 1.0, s * (W_ / 2 - .02), y, 2.1, (0, 0, -s * pi / 2), glow=.5, path=f"/home/user/portfolio/src/yt/{d}.jpg"); x = s * (W_ / 2 - .3)
        lathe("sconce", [(.02, 0), (.09, .1), (.1, .16), (.085, .16)], G, 20, (s * (W_ / 2 - .14), y + 1.18, 2.35)); lamp(None, (x + .06 * -s, y + 1.18, 2.62), 16, "#ffb062", .06); lamp(None, (s * (W_ / 2 - .7), y, 3.1), 14, "#ffd9a6", .2)
        spot(f"v{i}", (s * 2.1, y - .35, 1.85), (s * 4.5, y, 2.08))
    for x in (-2.6, 0, 2.6): box("cl", (.6, .6, .04), (x, 4.5, H_ - .02), K("warm"), .01, 2); lamp(None, (x, 4.5, H_ - .1), 40, "#ffb877", .5, "AREA")
    folk("folk3", None, -.15, 1.8, 0, 185) if 0 else None; spot("in", (0, 1.0, 2.05), (0, 11, 2.35)); spot("screen", (0, 6.2, 2.3), (0, 12.6, 2.7))
def studio():
    shell(6, 5.4, 3, "old_wood_floor", "plastered_wall_02", None, "wood", .5, None, "#7d6fa8"); rug(0, 2.6, 2.8, 2, 6); desk(0, 4.8, 2.6, .8); monitor("edit", -.05, 4.95, .77, 1.0, 0, 1.4, 30); monitor("mon15" if 0 else "edit2", .98, 4.85, .77, .6, -18, 1.2, 12); keyboard(0, 4.6, .775); chair(.1, 3.75, 190); prop("classic_laptop", (-1.05, 4.75, .775), 20, height=.28)
    for i in range(4): x = [-2.25, -1.3, 1.3, 2.25][i]; pinned(f"wf{i}", .78, .955, x, 5.39, 2.02, 0, [-1, .8, -.6, 1.2][i]); spot(f"wf{i}", (x * .9, 3.7, 1.8), (x, 5.4, 2.0)); lamp(None, (x, 4.6, 2.8), 22, "#ffe2bd", .15)
    poster(None, "h51", 1.55, .9, -2.98, 3.4, 1.75, (0, 0, pi / 2), glow=.1); poster(None, "h16", 1.55, .9, -2.98, 1.55, 1.75, (0, 0, pi / 2), glow=.1); spot("n51", (-1.0, 3.2, 1.7), (-3, 3.4, 1.72)); spot("n16", (-1.0, 1.7, 1.7), (-3, 1.55, 1.72)); pinned("cal", .95, .865, 2.98, 3.5, 1.75, -90, .8); spot("cal", (1.55, 3.2, 1.65), (3, 3.5, 1.72))
    for x in (-2.3, 2.3):  # softboxes
        e = empty("sb", (x, 3.95 if x < 0 else 4.4, 0)); [tube("tri", [(0, 0, .7), (.35 * cos(a), .35 * sin(a), .02)], .012, K("iron"), 6, parent=e) for a in (0, 2.1, 4.2)]; tube("stand", [(0, 0, .5), (0, 0, 1.25)], .013, K("iron"), 8, parent=e)
    prop("vintage_video_camera", (-2.3, 3.95, 1.25), 210, height=.3); prop("Camera_01", (1.0, 4.55, .775), 200, height=.11); prop("steel_frame_shelves_01", (2.55, 1.6, 0), 270, height=1.9); prop("pachira_aquatica_01", (-2.5, 4.9, 0), 30, height=1.1); prop("vintage_oil_lamp", (-.62, 4.5, .775), 0, height=.32); fan(0, 2.3, 3); tubelight(0, 2.4, 2.88, 1.2, 110); tubelight(-1.6, .1, 2.6, 1.2, 40)
    global OIL; OIL = [light("POINT", (-.62, 4.42, .98), 26, "#ff9a3d", .02), light("AREA", (2.2, 1.0, 2.7), 5, "#5d7cff", 1.6, (0, .5, 0))]
    spot("in", (0, .55, 1.62), (0, 5.2, 1.5)); spot("desk", (.1, 3.35, 1.45), (0, 4.95, 1.1))
def iba():
    shell(9, 9, 3.6, "floor_tiles_06", "painted_plaster_wall", None, "wood", .5, None, "#e8d9b0"); G = K("wood")
    plate("cb", 4.6, 2.3, mat("art_chalk_iba", rough=.9, art=A("chalk_iba"), emit="art", power=.08), (-.7, 8.97, 1.95), t=.02); [box("cbf", (4.75, .06, .09), (-.7, 8.96, 1.95 + s * 1.19), G, .012, 2) for s in (-1, 1)]; [box("cbf", (.09, .06, 2.45), (-.7 + s * 2.34, 8.96, 1.95), G, .012, 2) for s in (-1, 1)]; box("ledge", (4.6, .12, .03), (-.7, 8.9, .72), G, .006, 1)
    box("lm", (3.4, 1.6, .16), (2.6, 8.1, .08), G, .02, 2); prop("metal_office_desk", (2.7, 7.7, .16), 180, height=.78); books(2.2, 7.7, .94, 7, 5); prop("clipboard", (3.0, 7.6, .945), 30, scale=1)
    for r in range(4):
        for c in range(5): x, y = (c - 2) * 1.55, 2.3 + r * 1.25; prop("SchoolDesk_01", (x, y, 0), 180, height=.76); prop("SchoolChair_01", (x, y - .55, 0), 180, height=.82)
    prop("stationery_supplies", (0, 4.75, .77), 0, scale=.8); books(-1.75, 3.5, .77, 4, 9)
    for y in (2.4, 4.7, 7.0): wall_window(-4.49, y, 1.95, 1.5, 1.4, "#ffd9a6", 1.6, 3, "l"); lamp(None, (-4.2, y, 1.95), 80, "#ffd3a0", 1.3, "AREA", (0, -pi / 2, 0), 1.3)
    pinned("comp", 1.75, 1.05, 4.49, 5.2, 1.85, -90); wall_window(4.49, 2.4, 1.95, 1.5, 1.4, "#0b1433", .5, 3, "r"); [fan(x, 4.6, 3.6) for x in (-2.2, 2.2)]; [tubelight(x, y, 3.45, 1.2, 75) for x in (-2, 2) for y in (3, 6.8)]
    spot("in", (0, .55, 1.7), (-.2, 9, 1.75)); spot("rank", (-.7, 5.6, 1.75), (-.7, 9, 1.95)); spot("why", (2.2, 5.0, 1.75), (4.5, 5.2, 1.85))
def tribhuj():
    shell(6.6, 7.4, 3.1, "terrazzo_tiles", "plastered_wall_04", None, "greeni", .6, None, "#a8d8c0"); plate("cb", 3.4, 1.7, mat("art_chalk_tri", rough=.9, art=A("chalk_tri"), emit="art", power=.08), (0, 7.37, 1.85), t=.02); [box("cbf", (3.55, .06, .08), (0, 7.36, 1.85 + s * .88), K("wood"), .012, 2) for s in (-1, 1)]; [box("cbf", (.08, .06, 1.8), (s * 1.74, 7.36, 1.85), K("wood"), .012, 2) for s in (-1, 1)]
    z = 2.62
    for i in range(5):
        w = 3.3 - i * .46; h = w * .1165 * [1, 1, 1.3, 1.6, 2.15][i]; z -= h / 2 + .055; sign(None, f"funnel{i}", w, h, -3.29, 4.3, z, .5, .05, (0, 0, pi / 2), False); spot(f"f{i}", (.95 - i * .1, 4.15, 1.7), (-3.3, 4.3, z * .5 + .95)); z -= h / 2 + .055
    lamp(None, (-2.2, 4.3, 2.8), 45, "#ffe9c8", .3)
    pinned("comp", 1.6, .96, 3.29, 5.2, 1.9, -90, -.6); pinned("lesson", 1.6, .853, 3.29, 3.2, 1.9, -90, .7); spot("comp", (1.35, 5.0, 1.75), (3.3, 5.2, 1.9)); spot("lesson", (1.35, 3.0, 1.75), (3.3, 3.2, 1.9))
    for r in range(3):
        for c in range(3): x, y = (c - 1) * 1.35, 2.6 + r * 1.2; prop("SchoolDesk_01", (x, y, 0), 180, height=.76); prop("plastic_monobloc_chair_01", (x, y - .55, 0), 180 + 14 * ((c + r) % 3 - 1), height=.82)
    folk("folk1", None, 2.0, 6.5, 0, -10); prop("wooden_bookshelf_worn", (2.6, .45, 0), 180, height=1.7); fan(0, 3.8, 3.1); [tubelight(x, y, 2.98, 1.2, 80) for x in (-1.5, 1.5) for y in (2.6, 5.6)]
    spot("in", (1.7, .8, 1.65), (-2.3, 5.8, 1.7)); spot("stats", (0, 4.7, 1.7), (0, 7.4, 1.85))
def events():
    shell(10, 10, 4.4, "wood_floor_worn", "painted_plaster_wall", None, "wood", .45, None, "#f0c98f"); box("lm", (8, 2.2, .5), (0, 8.8, .25), K("wood"), .03, 2)
    grid("curtain", lambda u, v: (-4.6 + 9.2 * u, 9.75 + .07 * sin(u * 150), .5 + 3.6 * v), 200, 3, clothm(0)); poster(None, "slides", 2.6, 1.46, 0, 9.5, 2.35, glow=.9); lamp(None, (0, 9.2, 2.3), 60, "#c8ffe0", 2.2, "AREA", (-pi / 2, 0, 0), 1.2)
    box("lm", (.6, .45, 1.05), (-2.7, 8.5, 1.02), K("wood2"), .03, 3); tube("mic", [(-2.7, 8.4, 1.55), (-2.7, 8.32, 1.72), (-2.7, 8.2, 1.76)], .008, K("iron"), 6, 4); lathe("mich", [(0, .05), (.02, .045), (.027, .02), (.018, 0)], K("alu"), 14, (-2.7, 8.19, 1.75), rot=(1.2, 0, 0))
    for i, (x, y, r) in enumerate([(-4.98, 6.6, 90), (-4.98, 3.4, 90), (4.98, 6.6, -90), (4.98, 3.4, -90)]):
        k = [0, 1, 2, 3][i]; e = empty("ban", (x, y, 2.75)); e.rotation_euler = (0, 0, radians(r)); solid(grid("cloth", lambda u, v: (2.7 * (u - .5), -.06 - .03 * sin(u * 9) * (1 - v), .85 * (v - .5) - .08 * sin(pi * u) * v), 30, 6, mat(f"art_cloth{k}", rough=.85, art=A(f"cloth{k}")), e), .003); lamp(None, (x * .78, y, 3.8), 45, "#ffdcab", .2); s = 1 if x > 0 else -1; spot(f"e{k}", (s * 1.9, y - .4, 1.95), (s * 5, y, 2.5))
    pinned("ten", .9, .9, 4.97, 5.0, 1.75, -90); pinned("mock", .75, .975, 4.97, 1.7, 1.7, -90); spot("e4", (0, 6.0, 1.9), (0, 9.5, 2.3))
    for r in range(4):
        for c in range(8): x = (c - 3.5) * .72 + (.35 if c > 3 else -.35); prop("plastic_monobloc_chair_01", (x, 2.6 + r * 1.15, 0), 180 + (c * 7 + r * 5) % 9 - 4, height=.82)
    folk("folk3", None, -2.1, 8.35, .5, 10); folk("folk2", None, 3.7, 6.2, 0, 60); prop("Megaphone_01", (-2.72, 8.42, 1.56), 20, height=.2)
    for q in range(3):
        P_ = [V((-5 + 10 * t / 24, 2.4 + q * 2.6, 4.25 - .5 * sin(pi * t / 24 * 2) ** 2)) for t in range(25)]; tube("w", P_, .006, K("wire"), 4)
        for i, p_ in enumerate(P_[1:-1]): lathe("fb", [(0, 0), (.018, -.012), (.032, -.05), (.024, -.085), (0, -.1)], K("warm"), 8, p_)
        for x in (-2.6, 2.6): lamp(None, (x, 2.4 + q * 2.6, 3.6), 55, "#ffbf78", .5)
    spot("in", (0, .55, 1.8), (0, 9.5, 2.0))
def ads():
    shell(6.4, 6, 3, "oak_wood_planks", "plastered_wall", None, "white", .5, None, "#f2c0c9"); note = lambda i: mat(f"note{i % 3}", ["#cfe0c0", "#c3d8b8", "#d9e5c8"][i % 3], .8)
    # the two piles of cash, to scale: 11 and 75 bundles
    def pile(x, y, n, z0):
        r = random.Random(n); per = 6
        for i in range(n):
            l, k = divmod(i, per); a, b = k % 3, k // 3; box("cash", (.165, .078, .0225), (x + (a - 1) * .175 + r.uniform(-.004, .004), y + (b - .5) * .088 + r.uniform(-.004, .004), z0 + .0115 + l * .0232), note(i), .003, 1, rot=(0, 0, r.uniform(-.05, .05))); box("band", (.03, .08, .0235), (x + (a - 1) * .175, y + (b - .5) * .088, z0 + .0115 + l * .0232), K("redi"), 0)
    desk(0, 4.0, 2.4, 1.0, .78); pile(-.62, 3.95, 11, .803); pile(.55, 3.95, 75, .803); lamp(None, (0, 3.6, 2.1), 40, "#ffe3b4", .12)
    monitor("meta", 0, 5.75, 1.1, 2.0, 0, 1.0, 40, "#fff0e0"); box("lm", (2.4, .45, .5), (0, 5.72, .85), K("wood2"), .02, 2); box("lm", (2.3, .4, .6), (0, 5.74, .3), K("wood"), .02, 2)
    for i in range(4): s = -1 if i < 2 else 1; y = 2.6 + (i % 2) * 1.5; pinned(f"brief{i}", .95, 1.055, s * 3.19, y, 1.75, -s * 90, [2, -2, -1.5, 2][i]); spot(f"b{i}", (s * 1.6, y - .15, 1.65), (s * 3.2, y, 1.72)); lamp(None, (s * 2.4, y, 2.75), 20, "#ffe6c4", .15)
    prop("Megaphone_01", (1.0, 3.75, .803), 200, height=.24); prop("clipboard", (-1.0, 4.2, .803), 25, scale=1); prop("pachira_aquatica_01", (2.7, 5.4, 0), 30, height=1.3); prop("modern_wooden_cabinet", (-2.6, 5.6, 0), 0, height=.8); chair(1.5, 2.8, 150); chair(-1.4, 2.7, 210); fan(0, 2.4, 3); [tubelight(x, 2.2, 2.88, 1.2, 70) for x in (-1.6, 1.6)]
    spot("in", (0, .55, 1.75), (0, 5.6, 1.35)); spot("cash", (-.3, 1.95, 1.62), (-.3, 4.0, 1.0)); spot("meta", (0, 4.0 - .1, 1.85), (0, 5.8, 1.78))
def bazaar():
    shell(7.4, 7, 3.2, "interior_tiles", "plastered_wall_02", None, "wood", .5, None, "#f3dcae"); W2 = K("wood2")
    for i in range(6):
        s = -1 if i < 3 else 1; y = 2.2 + (i % 3) * 1.9; x = s * 3.35; box("lm", (.62, 1.5, .85), (x, y, .425), K("wood"), .03, 3); box("lm", (.7, 1.6, .05), (x, y, .875), W2, .015, 3); e = empty("tv", (s * 3.62, y, 1.72)); e.rotation_euler = (0, 0, -s * pi / 2)
        box("monb", (1.42, .06, .78), (0, .02, 0), K("tank"), .02, 3, parent=e); plate("scr", 1.34, 1.34 * 620 / 1200, mat(f"art_app{i}", rough=.25, art=A(f"app{i}"), emit="art", power=1.1), (0, -.016, 0), t=.006, parent=e); lamp(e, (0, -.1, 0), 20, "#ffe9d8", 1.2, "AREA", (-pi / 2, 0, 0), .6); spot(f"a{i}", (s * 1.6, y - .2, 1.7), (s * 3.6, y, 1.62)); r = random.Random(i)
        if i == 0: books(x - .1, y - .5, .9, 8, 1, 90)
        if i == 1: books(x, y - .55, .9, 14, 6, 90)
        if i == 2: prop("stationery_supplies", (x, y, .9), 90, scale=.9); prop("clipboard", (x, y + .4, .9), 80, scale=1)
        if i == 3: prop("CashRegister_01", (x - .02, y - .2, .9), -90, height=.38)
        if i == 4: prop("binder_notebook", (x, y - .2, .9), -80, scale=1); prop("alarm_clock_01", (x, y + .35, .9), -90, height=.14)
        if i == 5: prop("classic_laptop", (x, y, .9), -90, height=.27)
        lamp(None, (s * 2.4, y, 3.0), 26, "#ffdfb0", .12)
    poster(None, "bazaar", 3.4, .793, 0, 6.97, 2.35, glow=.5); folk("folk0", None, .1, 6.2, 0, 0); box("lm", (2.4, .55, 1.0), (0, 5.6, .5), K("bluei"), .03, 3); box("lm", (2.5, .65, .05), (0, 5.6, 1.02), W2, .015, 3); prop("potted_plant_04", (.95, 5.6, 1.04), 0, height=.45); rug(0, 3.2, 2.6, 3.4, 1); [bulb(x, y, 2.55, 3.2, 40, "#ffc98d", "redi") for x in (-.9, .9) for y in (2.4, 4.3)]; fan(0, 1.4, 3.2)
    spot("in", (0, .55, 1.7), (0, 6.6, 1.55))
def tea():
    """not a room: you sit down on the bench"""
    teastall(None, 3.0); wd = K("wood"); mesh("lm", [(-9, -3, 0), (9, -3, 0), (9, 14, 0), (-9, 14, 0)], [(0, 1, 2, 3)], K("pave"), uvs=[(0, 0), (18, 0), (18, 17), (0, 17)]); box("lm", (.98, 1.3, .04), (-1.25, 1.62, 0), wd, 0).location.z = -.5
    box("lm", (2.3, .8, .05), (.1, 1.15, .6), wd, .02, 3); [box("tl", (.07, .07, .6), (.1 + a * 1.05, 1.15 + b * .32, .3), wd, .01, 2) for a in (-1, 1) for b in (-1, 1)]
    prop("tea_set_01", (.65, 1.2, .625), 20, scale=1); [glass(None, x, y, .625) for x, y in ((-.28, .98), (-.05, 1.1))]; prop("croissant", (.2, .95, .625), 40, scale=1); poster(None, "now", .82, 1.066, -1.5, 2.55, 1.75, glow=.35); tube("pst", [(-1.5, 2.6, 0), (-1.5, 2.6, 2.3)], .03, wd, 8); sign(None, "tea", 2.2, .616, .5, 2.2, 2.55, .7, .07, spots=False)
    folk("folk4", None, 2.15, 1.9, 0, -45); tree(None, -5.5, 8.5, 7.5, 9); tree(None, 5.5, 10, 6.5, 4); tree(None, 8, 5, 6, 12); prop("bananas", (1.3, 2.75, 1.9), 0, height=.3); lamp(None, (.1, 1.5, 2.4), 30, "#ffbe7a", .1)
    spot("in", (-.35, -.75, 1.42), (.12, 3.0, 1.28)); spot("now", (-1.15, .95, 1.6), (-1.5, 2.55, 1.72)); spot("cup", (-.2, .28, 1.12), (-.12, 1.15, .7))
if __name__ == "__main__":
    n = sys.argv[1]; sc = reset(); globals()[n](); bpy.context.view_layer.update(); say(n, "built", len(bpy.data.objects))
    out = n == "tea"; W_ = world("qwantani_sunrise_puresky", 1.0) if out else world(color="#8fa4d8", strength=.03); sun = light("SUN", (0, 0, 9), 3.2, "#ffb978", .02, (radians(66), 0, radians(-140))) if out else None
    glow = [(b_, b_.inputs["Emission Strength"].default_value) for b_ in (next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None) for m in bpy.data.materials if m.node_tree) if b_]
    def lit(on):
        for l in LIGHTS: l.hide_render = not on
        for b_, v in glow: b_.inputs["Emission Strength"].default_value = v * on
        for l in globals().get("OIL", []): l.hide_render = bool(on)
    if "--look" in sys.argv:
        lit("--dark" not in sys.argv); c, l = VIEW["in"]; shot(W + f"/m_{n}{'d' if '--dark' in sys.argv else ''}.jpg", c, l, 72, 760, 470, 16, float(os.environ.get("EX", 0))); say("look"); os._exit(0)
    objs = [o for o in bpy.data.objects if o.type == "MESH" and not o.name.startswith(("PROP_", "SRC_"))]; isb = lambda o: big(o) or o.name.split(".")[0] in ("curtain", "curt"); L1, L2 = [o for o in objs if isb(o)], [o for o in objs if not isb(o)]; B_ = join(L1, "big")
    if globals().get("DIM"):
        w, d, h = DIM; bm = bmesh.new(); bm.from_mesh(B_.data); bm.normal_update()
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if (lambda c: abs(c.x) > w / 2 + .02 or c.y > d + .02 or c.z < -.02 or c.z > h + .02 or c.y < -.06)(f.calc_center_median())], context="FACES"); bm.to_mesh(B_.data); bm.free()
    Sm = join(L2, "small"); say("joined", len(B_.data.polygons), len(Sm.data.polygons))
    P_ = [("a", lambda: lit(1))] + ([("d", lambda: lit(0))] if n == "studio" else []); SZ = 1024; r = bake((B_, Sm), SZ, P_, 48); ks = [float(np.percentile(np.concatenate([r[p][0].reshape(-1, 3)[::37], r[p][1][::7]]), 99.6)) for p, _ in P_]
    for (p, _), k in zip(P_, ks): save_light(W + f"/out/room_{n}_{p}.webp", r[p][0], k, 88)
    c = VIEW["in"]; at_ = (V(c[0]) * .55 + V(c[1]) * .45); env = []
    for p, f in P_: f(); im = np.minimum(sphere((at_.x, at_.y, 1.7), 256, 40), 200).astype(np.float64); m = np.maximum(im.max(2), 1e-6); ex_ = np.ceil(np.log2(m)); env.append(np.concatenate([np.clip(im / np.exp2(ex_)[..., None] * 255, 0, 255), np.clip(ex_ + 128, 0, 255)[..., None]], 2).astype(np.uint8))
    web = lambda v: [round(v[0], 3), round(v[2], 3), round(-v[1], 3)]; parts = dict(big=pack(B_, True), small=pack(Sm, False, [r[p][1] for p, _ in P_], ks)); parts["env"] = (dict(n=0, i=0, o=[0, 0, 0], q=1, g=[], a=[[p, "uint8", 4] for p, _ in P_], it="uint8"), [e.tobytes() for e in env])
    write(W + f"/out/room_{n}.json", parts, dict(k=ks, views={k: [web(a), web(b)] for k, (a, b) in VIEW.items()})); say("END")
