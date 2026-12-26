"""The rickshaw, at real size. Faces +Y, stands on z=0, back axle at y=0."""
from lib import *
A = lambda n: f"{W}/art/{n}.png"
R = .355

def materials():
    return dict(
        rubber=mat("rubber", "#141414", .85), chrome=mat("chrome", "#d9dde0", .16, 1), steel=mat("steel", "#8d9296", .38, 1),
        green=mat("paint_green", "#0a6b3d", .3, 0, coat=.7), red=mat("paint_red", "#b3150f", .3, 0, coat=.7), yellow=mat("paint_yellow", "#e9a50c", .32, 0, coat=.6),
        pink=mat("paint_pink", "#c4175c", .32, 0, coat=.6), blue=mat("paint_blue", "#0b5a86", .32, 0, coat=.6), black=mat("paint_black", "#111214", .42, .2),
        brass=mat("brass", "#c8963e", .24, 1), seat=mat("rexine", "#9c1420", .42, tex="leather_red_02", scale=2.2, tint=False, bump=.7),
        seat2=mat("rexine_blue", "#0d4f7a", .42, tex="leather_red_02", scale=2.2, tint=False, bump=.7),
        hood=mat("hood", rough=.62, art=A("hood")), lining=mat("lining", "#a01226", .8), plate=mat("plate", rough=.3, art=A("backboard"), coat=.5),
        wood=mat("wood", tex="wood_table_001", scale=1.5), glass=mat("lampglass", "#ffb765", .2, emit="#ff9a3c", power=6), chain=mat("chain", "#5b5148", .45, 1),
        white=mat("cotton", "#e9e4d8", .9), cyan=mat("plastic_cyan", "#12a5bb", .35), orange=mat("plastic_orange", "#ee5a12", .35))

def wheel(name, loc, M, root, deco):
    g = empty(name, loc, root)
    N = 56
    tyre = [(R - .02 + .019 * cos(a), .019 * sin(a)) for a in [2 * pi * i / 14 for i in range(15)]]
    lathe(name + "_tyre", tyre, M["rubber"], N, axis="X", parent=g)
    # tread
    tr = [(R - .001 + .0016 * cos(a), .009 + .002 * sin(a)) for a in [2 * pi * i / 6 for i in range(7)]]
    for s in (-1, 0, 1): lathe(name + "_tr", [(r, z - .009 + s * .008) for r, z in tr], M["rubber"], N, axis="X", parent=g)
    rim = [(R - .034, -.016), (R - .031, -.018), (R - .028, -.014), (R - .040, -.010), (R - .046, 0), (R - .040, .010), (R - .028, .014), (R - .031, .018), (R - .034, .016), (R - .044, .009), (R - .052, 0), (R - .044, -.009), (R - .034, -.016)]
    lathe(name + "_rim", rim, M["chrome"], N, axis="X", parent=g)
    lathe(name + "_hub", [(0, -.055), (.014, -.055), (.016, -.045), (.030, -.042), (.031, -.036), (.017, -.032), (.015, 0), (.017, .032), (.031, .036), (.030, .042), (.016, .045), (.014, .055), (0, .055)], M["chrome"], 24, axis="X", parent=g)
    vs = 36
    for i in range(vs):
        a = 2 * pi * i / vs; s = 1 if i % 2 else -1; q = a + (1 if i % 4 < 2 else -1) * .55
        tube(name + "_sp", [(s * .039, .027 * cos(q), .027 * sin(q)), (0, (R - .049) * cos(a), (R - .049) * sin(a))], .0013, M["chrome"], 5, parent=g, caps=False)
    if deco:
        for k, (rr, c) in enumerate(((.095, "yellow"), (.155, "pink"), (.215, "cyan"))):
            pts = [(0.012 * (1 if i % 2 else -1), rr * cos(2 * pi * i / 36), rr * sin(2 * pi * i / 36)) for i in range(36)]
            tube(name + "_ring", pts, .0045, M[c], 6, closed=True, parent=g)
    return g

def build():
    M = materials(); root = empty("rickshaw")
    wheel("wheel_L", (-.52, 0, R), M, root, True); wheel("wheel_R", (.52, 0, R), M, root, True)
    # --- steering part turns with the front wheel
    st = empty("steer", (0, 1.50, R), root); wheel("wheel_F", (0, 0, 0), M, st, False)
    H = lambda x, y, z: (x, y - 1.50, z - R)
    for s in (-1, 1):
        tube("fork", [H(s * .045, 1.50, R), H(s * .045, 1.45, .52), H(s * .042, 1.372, .74), H(s * .02, 1.36, .775)], lambda t: .009 + .004 * t, M["chrome"], 10, 6, parent=st)
        lathe("nut", [(0, -.012), (.013, -.012), (.013, .012), (0, .012)], M["steel"], 6, H(s * .058, 1.5, R), "X", st)
    tube("steerer", [H(0, 1.365, .755), H(0, 1.315, .93), H(0, 1.30, 1.0)], .0145, M["chrome"], 14, parent=st)
    bar = [(-.30, 1.02, .965), (-.27, 1.12, .985), (-.21, 1.24, 1.0), (-.10, 1.33, 1.005), (0, 1.345, 1.0), (.10, 1.33, 1.005), (.21, 1.24, 1.0), (.27, 1.12, .985), (.30, 1.02, .965)]
    tube("bar", [H(*p) for p in bar], .011, M["chrome"], 12, 8, parent=st)
    for s in (-1, 1):
        tube("grip", [H(s * .302, 1.012, .963), H(s * .29, 1.055, .973), H(s * .275, 1.10, .982)], lambda t: .0165 + .0014 * sin(t * 60), M["red"], 14, 10, parent=st)
        tube("lever", [H(s * .262, 1.135, .975), H(s * .275, 1.09, .95), H(s * .295, 1.03, .94)], .005, M["chrome"], 8, 6, parent=st)
        # ribbons from the grips
        for k, c in enumerate(("pink", "yellow", "cyan", "green", "orange")):
            a = (k - 2) * .3; L = .15 + .03 * ((k * 7) % 3)
            grid("ribbon", lambda u, v, a=a, L=L, s=s: H(s * (.304 + .045 * sin(a) * u) + (v - .5) * .009, 1.006 - .035 * u * cos(a) + .008 * sin(u * 9 + k), .962 - L * u ** 1.3), 12, 1, M[c], st)
    # bell
    lathe("bell", [(0, .032), (.012, .031), (.022, .026), (.029, .016), (.031, .004), (.032, 0), (.029, 0), (.0, .006)], M["brass"], 28, H(.09, 1.325, 1.022), parent=st)
    lathe("bellcap", [(0, .040), (.004, .040), (.005, .034), (.005, .03)], M["chrome"], 12, H(.09, 1.325, 1.022), parent=st)
    # front mudguard
    def guard(name, x, y, z, a0, a1, w, m, parent, crown=.012, r0=R + .022):
        def f(u, v):
            a = radians(a0 + (a1 - a0) * u); t = v * 2 - 1; r = r0 + crown * (1 - t * t)
            return (x + t * w / 2, y + r * cos(a), z + r * sin(a))
        o = grid(name, f, 34, 8, m, parent); solid(o, .003)
        for t in (0, 1): tube(name + "e", [f(i / 34, t) for i in range(35)], .0035, M["chrome"], 6, parent=parent)
        return o
    guard("guard_F", 0, 0, 0, 40, 215, .07, M["red"], st)
    # flowers on the bar
    rnd = random.Random(4)
    def bouquet(c, n, rad, parent, s=.02):
        for i in range(n):
            p = V(c) + V((rnd.uniform(-1, 1), rnd.uniform(-.7, .7), rnd.uniform(-.4, 1))) * rad; col = rnd.choice(["pink", "yellow", "red", "white", "orange"])
            def f(u, v, p=p, s=s * rnd.uniform(.8, 1.25), t=rnd.random() * 6, tilt=(rnd.uniform(-.7, .7), rnd.uniform(-.7, .7))):
                a = u * 2 * pi; r = s * v * (.72 + .28 * abs(cos(2.5 * a + t))); q = V((r * cos(a), r * sin(a), s * .55 * v * v)); q.rotate(Euler((tilt[0] - .5, tilt[1], 0))); return p + q
            grid("flower", f, 20, 3, M[col], parent)
    bouquet(H(0, 1.36, 1.03), 13, .06, st)
    # --- bicycle half of the frame
    bb, seatT, head = (0, .82, .30), (0, .66, .80), (0, 1.345, .82)
    tube("downtube", [(0, 1.352, .775), bb], .017, M["green"], 14, parent=root); tube("toptube", [(0, 1.325, .895), (0, .665, .775)], .0145, M["green"], 14, parent=root)
    tube("seattube", [bb, seatT], .0155, M["green"], 14, parent=root); tube("post", [seatT, (0, .64, .885)], .012, M["chrome"], 12, parent=root)
    tube("headtube", [(0, 1.368, .745), (0, 1.318, .915)], .021, M["yellow"], 18, parent=root)
    for p, q in (((0, 1.27, .727), (0, 1.22, .69)), ((0, .775, .44), (0, .765, .47)), ((0, 1.2, .873), (0, 1.13, .861)), ((0, .85, .81), (0, .92, .822))): tube("band", [p, q], .0185, M["yellow"], 14, parent=root)
    lathe("bbshell", [(0, -.04), (.024, -.04), (.026, -.034), (.026, .034), (.024, .04), (0, .04)], M["chrome"], 20, bb, "X", root)
    # saddle
    def sad(u, v):
        t = u; w = (.085 * (1 - t) ** .8 + .022 + .03 * max(0, .25 - t)); a = (v * 2 - 1) * 1.45
        return (w * sin(a), .56 + .27 * t, .925 + .02 * cos(a * 1.05) * 1.6 - .035 * (1 - cos(a)) + .012 * (2 * t - 1) ** 2)
    solid(grid("saddle", sad, 20, 16, M["black"], root), .012)
    for s in (-1, 1): tube("spring", [(s * .045 + .013 * cos(i * .9), .585 + .013 * sin(i * .9), .87 + i * .0011) for i in range(45)], .0028, M["chrome"], 6, parent=root)
    # cranks, chainring, pedals
    cr = empty("crank", bb, root)
    lathe("ring", [(.074, -.0022), (.09, -.0022), (.092, 0), (.09, .0022), (.074, .0022), (.074, -.0022)], M["chrome"], 44, (.052, 0, 0), "X", cr)
    for i in range(44):
        a = 2 * pi * i / 44; box("tooth", (.003, .005, .007), (.052, .094 * sin(a), .094 * cos(a)), M["chrome"], .001, 1, (-a, 0, 0), cr)
    for i in range(5):
        a = 2 * pi * i / 5; tube("arm5", [(.052, .012 * cos(a), .012 * sin(a)), (.052, .078 * cos(a), .078 * sin(a))], .005, M["chrome"], 8, parent=cr)
    for s in (-1, 1):
        tube("crankarm", [(s * .045, 0, 0), (s * .07, 0, s * .02), (s * .078, 0, s * .165)], lambda t: .011 - .003 * t, M["chrome"], 10, 5, parent=cr)
        p = empty("pedal_R" if s > 0 else "pedal_L", (s * .125, 0, s * .165), cr)
        box("ped", (.085, .07, .014), (0, 0, 0), M["black"], .005, parent=p)
        for q in (-1, 1): box("pedr", (.085, .012, .022), (0, q * .03, 0), M["rubber"], .004, parent=p)
    # chain
    c0, c1, r0, r1 = V((.052, .82, .30)), V((.052, 0, R)), .092, .042; ch = []
    for i in range(13): a = -pi / 2 + pi * i / 12; ch.append(c0 + V((0, r0 * cos(a), r0 * sin(a))))
    for i in range(1, 9): ch.append((c0 + V((0, 0, r0))).lerp(c1 + V((0, 0, r1)), i / 9) + V((0, 0, -.012 * sin(pi * i / 9))))
    for i in range(9): a = pi / 2 + pi * i / 8; ch.append(c1 + V((0, r1 * cos(a), r1 * sin(a))))
    for i in range(1, 9): ch.append((c1 + V((0, 0, -r1))).lerp(c0 + V((0, 0, -r0)), i / 9) + V((0, 0, -.02 * sin(pi * i / 9))))
    tube("chain", ch, 1, M["chain"], closed=True, parent=root, up=(1, 0, 0), profile=[(-.0045, -.004), (.0045, -.004), (.0045, .004), (-.0045, .004)])
    lathe("sprocket", [(0, -.002), (.042, -.002), (.044, 0), (.042, .002), (0, .002)], M["steel"], 22, c1, "X", root)
    # --- chassis
    tube("axle", [(-.56, 0, R), (.56, 0, R)], .0125, M["steel"], 14, parent=root)
    for s in (-1, 1):
        tube("rail", [(s * .30, -.30, .50), (s * .30, .30, .47), (s * .24, .52, .40), (s * .05, .80, .31), (s * .02, .82, .305)], .014, M["green"], 12, 6, parent=root)
        tube("stay", [(s * .30, .10, .485), (s * .10, .55, .66), (s * .015, .67, .74)], .011, M["green"], 10, 6, parent=root)
        for k in range(4):  # leaf springs
            L = .27 - k * .05; tube("leaf", [(s * .40, -L, .455 - k * .0075 + .0), (s * .40, -L * .5, .405 - k * .0075), (s * .40, 0, .388 - k * .0075), (s * .40, L * .5, .405 - k * .0075), (s * .40, L, .455 - k * .0075)], 1, M["black"], curve=6, parent=root, up=(0, 0, 1), profile=[(-.021, -.003), (.021, -.003), (.021, .003), (-.021, .003)])
        for y in (-.27, .27): tube("hang", [(s * .40, y, .458), (s * .40, y, .50), (s * .36, y, .50)], .009, M["steel"], 8, 4, parent=root)
        for y in (-.022, .022): tube("ubolt", [(s * .383, y, .41), (s * .383, y, .345), (s * .417, y, .345), (s * .417, y, .41)], .004, M["steel"], 6, 4, parent=root)
        guard("guard", s * .52, 0, R, 8, 172, .125, M["pink"], root, .02, R + .03)
        for a in (30, 90, 150): tube("gstay", [(s * .46, (R + .03) * cos(radians(a)), R + (R + .03) * sin(radians(a))), (s * .43, .30 * cos(radians(a)), .52)], .005, M["steel"], 6, parent=root)
    # footboard and body
    box("foot", (.70, .36, .022), (0, .36, .485), M["wood"], .006, parent=root)
    tube("footedge", [(-.355, .18, .487), (-.355, .535, .487), (.355, .535, .487), (.355, .18, .487)], .009, M["chrome"], 8, parent=root)
    box("tub", (.80, .46, .25), (0, -.045, .625), M["green"], .03, 4, parent=root)
    plate("tubfront", .74, .19, M["blue"], (0, .19, .63), (0, 0, pi), .008, parent=root)
    for i in range(3):  # painted flowers on the front of the seat box
        for k in range(8):
            a = 2 * pi * k / 8; o = lathe("petal", [(0, .003), (.018, .002), (.02, 0)], M["pink" if i != 1 else "yellow"], 12, (-.24 + i * .24 + .036 * cos(a), .196, .63 + .036 * sin(a)), rot=(-pi / 2, 0, 0), parent=root)
        lathe("petalc", [(0, .005), (.015, .004), (.018, 0)], M["white"], 14, (-.24 + i * .24, .197, .63), rot=(-pi / 2, 0, 0), parent=root)
    # cushions with real tufting
    def tuft(u, v, nx, ny):
        a, b = u * nx, v * ny; d = 9
        for i in range(-1, nx + 2):
            for j in range(-1, ny + 2):
                x = i + (.5 if j % 2 else 0); d = min(d, hypot(a - x, (b - j)))
        return min(1, d / .62) ** .6
    def pad(name, w, d, h, m, nx, ny, M4):
        def f(u, v):
            e = min(1, min(u, 1 - u) * w / .035, min(v, 1 - v) * d / .035); e = math.sqrt(max(0, 1 - (1 - e) ** 2))
            return M4 @ V(((u - .5) * w, (v - .5) * d, h * e * (.55 + .45 * tuft(u, v, nx, ny))))
        o = grid(name, f, 72, 40, m, root); 
        for j in range(ny + 1):
            for i in range(nx + 1):
                x = (i + (.5 if j % 2 else 0)) / nx; y = j / ny
                if .04 < x < .96 and .08 < y < .92:
                    p = f(x, y); b = lathe("button", [(0, .005), (.006, .004), (.008, 0)], M["yellow"], 10, p, parent=root); b.rotation_euler = M4.to_euler()
        return o
    pad("seat", .80, .43, .085, M["seat"], 7, 4, Matrix.Translation((0, 0, .75)))
    tube("piping", [(-.395, .205, .765), (.395, .205, .765)], .008, M["yellow"], 8, parent=root)
    pad("backrest", .80, .40, .07, M["seat"], 7, 4, Matrix.Translation((0, -.225, 1.03)) @ Euler((-pi / 2 - .16, 0, 0)).to_matrix().to_4x4() @ Matrix.Rotation(pi, 4, "Z"))
    box("backpanel", (.82, .025, .44), (0, -.247, 1.02), M["green"], .012, rot=(.16, 0, 0), parent=root)
    for s in (-1, 1):
        tube("arm", [(s * .41, -.23, 1.10), (s * .425, -.1, 1.07), (s * .43, .08, 1.03), (s * .425, .19, .97), (s * .41, .205, .86), (s * .40, .19, .76)], .013, M["chrome"], 12, 8, parent=root)
        pad("armpad", .06, .24, .025, M["seat2"], 1, 3, Matrix.Translation((s * .427, -.02, 1.055)) @ Matrix.Rotation(-.13, 4, "X"))
        # side sheet with a curved edge
        o = grid("side", lambda u, v, s=s: (s * .408, -.27 + .46 * u, .52 + v * (.24 + .30 * (1 - u) ** 1.7)), 16, 6, M["yellow"], root); solid(o, .004)
    # --- the painted plate at the back
    box("plateframe", (.90, .02, .56), (0, -.315, .60), M["brass"], .008, rot=(-.10, 0, 0), parent=root)
    plate("backboard", .85, .515, M["plate"], (0, -.329, .60), (-.10, 0, 0), .006, parent=root)
    for x in (-.42, .42):
        for z in (.36, .84): lathe("rivet", [(0, .006), (.007, .004), (.01, 0)], M["chrome"], 12, (x, -.33 - (.60 - z) * -.10, z), rot=(pi / 2, 0, 0), parent=root)
    box("bumper", (.92, .03, .03), (0, -.30, .315), M["black"], .012, parent=root)
    # tassels
    ta = empty("tassels", (0, -.325, .335), root); cols = ["pink", "yellow", "green", "red", "cyan", "orange"]
    for i in range(31):
        x = -.42 + i * .028; tube("tas", [(x, 0, 0), (x + .002, 0, -.03), (x - .001, 0, -.075), (x, 0, -.098 - .012 * (i % 2))], lambda t: .0035 + .0045 * min(1, t * 3), M[cols[i % 6]], 7, 4, parent=ta)
        lathe("bead", [(0, .007), (.006, .004), (.007, 0), (.006, -.004), (0, -.007)], M["brass"], 10, (x, 0, -.02), parent=ta)
    # lamp under the seat
    la = empty("lamp", (.30, -.36, .30), root)
    tube("lh", [(0, 0, .04), (0, .02, .055), (0, .05, .05)], .003, M["steel"], 6, 4, parent=la)
    lathe("lb", [(0, -.085), (.028, -.085), (.03, -.08), (.03, -.055), (.018, -.05)], M["red"], 20, parent=la); lathe("lampglass", [(.017, -.05), (.026, -.03), (.024, -.008), (.014, .005)], M["glass"], 20, parent=la)
    lathe("lt", [(.016, .005), (.03, .006), (.026, .018), (.012, .03), (0, .034)], M["red"], 20, parent=la)
    # --- hood: five steel hoops fanned from one hinge, cloth pulled tight between them
    hg = empty("hood", (0, -.05, 1.10), root); ang = [190, 160, 134, 108, 84, 60]; aw = .455
    def hoop(phi, th, k=1):
        a = radians(phi); r = .74 - .05 * cos(a - pi / 2) ** 2 * 0; x = aw * cos(th); s = max(0, sin(th)) ** .82
        return V((x * (1 + .06 * sin(th)), r * s * cos(a) * k, r * s * sin(a) * k))
    NR = len(ang) - 1
    def cloth_(u, v):
        t = v * NR; i = min(NR - 1, int(t)); f = t - i; phi = ang[i] + (ang[i + 1] - ang[i]) * f
        th = pi * u; sag = 1 - .055 * sin(pi * f) * sin(th) ** .5
        p = hoop(phi, th, sag); p.x *= 1 - .02 * sin(pi * f); return p
    o = grid("cloth", lambda u, v: cloth_(1 - u, v), 64, NR * 10, M["hood"], hg)
    li = grid("cloth_in", lambda u, v: cloth_(1 - u, v) * .985, 48, NR * 6, M["lining"], hg)
    for i, phi in enumerate(ang):
        tube("hoop", [hoop(phi, pi * t / 48, 1.003) for t in range(49)], .0075, M["yellow" if i in (0, 5) else "pink"], 8, parent=hg)
    for s in (-1, 1): lathe("hinge", [(0, -.01), (.022, -.01), (.024, 0), (.022, .012), (.008, .018), (0, .018)], M["brass"], 20, (s * .462, 0, 0), "X", hg)
    # scalloped trim with pompoms along the front hoop
    for i in range(1, 40):
        p = hoop(ang[-1], pi * i / 40, 1.0); n = V((0, cos(radians(ang[-1])), sin(radians(ang[-1]))))
        d = V((0, sin(radians(ang[-1])), -cos(radians(ang[-1]))))
        bm = lathe("pom", [(0, .011), (.008, .008), (.011, 0), (.008, -.008), (0, -.011)], M[cols[i % 6]], 10, p + d * .02 - n * .012, parent=hg)
    for s in (-1, 1): bouquet((s * .45, .02, .03), 9, .045, hg, .022)
    return root, M

if __name__ == "__main__":
    import sys, time
    t = time.time(); sc = reset(); root, M = build()
    print("built", round(time.time() - t, 1), "s", len(bpy.data.objects), "objects")
    bpy.ops.wm.save_as_mainfile(filepath=W + "/rickshaw.blend")
    world("qwantani_late_afternoon_puresky", 1, 40); light("SUN", (0, 0, 5), 4, "#ffdfb8", .01, (radians(50), radians(18), radians(-35)))
    box("floor", (14, 14, .1), (0, 0, -.05), mat("road", tex="asphalt_02", scale=.5), 0)
    shot(W + "/r1.jpg", (1.7, -3.0, 1.35), (0, .35, .85), 38, 760, 560, 28); shot(W + "/r2.jpg", (-2.6, 2.6, 1.3), (0, .5, .8), 38, 760, 560, 28)
    print("done", round(time.time() - t, 1))
