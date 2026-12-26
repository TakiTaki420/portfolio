"""People, from the CC0 MakeHuman body (needs the MPFB extension and its asset pack)."""
from lib import *
import glob
def person(name, skin="middleage_asian_male", clothes=("male_casualsuit04",), hair="short02", shoes=None, macro=None, tint=(.40, .255, .175)):
    from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
    from bl_ext.user_default.mpfb.services.locationservice import LocationService as L
    from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
    D = L.get_user_data(); m = T.get_default_macro_info_dict()
    m.update(gender=1.0, age=.62, muscle=.62, weight=.32, height=.42, proportions=.6); m["race"] = dict(asian=.25, caucasian=.45, african=.30)
    if macro: m.update(macro)
    b = H.create_human(macro_detail_dict=m); b.name = name
    rig = H.add_builtin_rig(b, "game_engine")
    f = lambda kind, n: glob.glob(f"{D}/{kind}/**/{n}.mh*", recursive=True)
    H.set_character_skin([x for x in f("skins", skin) if x.endswith("mhmat")][0], b, skin_type="MAKESKIN")
    for c in list(clothes) + ([shoes] if shoes else []): H.add_mhclo_asset([x for x in f("clothes", c) if x.endswith("mhclo")][0], b, "Clothes", subdiv_levels=0)
    if hair: H.add_mhclo_asset([x for x in f("hair", hair) if x.endswith("mhclo")][0], b, "Hair", subdiv_levels=0)
    e = glob.glob(f"{D}/eyes/low-poly/*.mhclo") + glob.glob(f"{D}/eyes/**/*.mhclo", recursive=True); H.add_mhclo_asset(e[0], b, "Eyes", subdiv_levels=0)
    for k in ("eyebrows", "eyelashes"):
        g = sorted(glob.glob(f"{D}/{k}/**/*.mhclo", recursive=True))
        if g: H.add_mhclo_asset(g[0], b, k.capitalize(), subdiv_levels=0)
    import numpy as np
    for o in bpy.data.objects:
        if o.type != "MESH" or not o.name.startswith(name): continue
        for s_ in o.material_slots:
            nt = s_.material.node_tree; bs = [n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"]
            dark = "short" in o.name or "pony" in o.name or "bob" in o.name or "eyeb" in o.name or "eyel" in o.name
            for t in [n for n in nt.nodes if n.type == "TEX_IMAGE" and n.image and n.image.colorspace_settings.name == "sRGB"]:
                if not (o is b or dark) or t.image.get("done"): continue
                if max(t.image.size) > 1024: t.image.scale(1024, 1024)
                a = np.empty(len(t.image.pixels), np.float32); t.image.pixels.foreach_get(a); a = a.reshape(-1, 4)
                a[:, :3] = a[:, :3].mean(1, keepdims=True) * np.array([.16, .13, .12]) if dark else a[:, :3] * np.array([x ** .4545 for x in tint])
                t.image.pixels.foreach_set(a.ravel()); t.image.update(); t.image.pack(); t.image["done"] = 1
            for x in bs:
                for k, v in (("Roughness", .75 if dark else .55), ("Specular IOR Level", .2 if dark else .4)):
                    for l in list(x.inputs[k].links): nt.links.remove(l)
                    x.inputs[k].default_value = v
    return rig, b
if __name__ == "__main__":
    reset(); r, b = person("puller")
    print([x.name for x in r.data.bones][:70]); print([(o.name, o.type, len(o.data.vertices) if o.type == "MESH" else "", tuple(round(d, 2) for d in o.dimensions)) for o in bpy.data.objects])
    bpy.ops.wm.save_as_mainfile(filepath=W + "/human.blend")
    world("qwantani_late_afternoon_puresky", 1, 40); light("SUN", (0, 0, 5), 3, "#ffdfb8", .02, (radians(50), radians(18), radians(35)))
    shot(W + "/h1.jpg", (1.2, -2.6, 1.3), (0, 0, .9), 40, 420, 640, 20); shot(W + "/h2.jpg", (.25, -.8, 1.6), (0, 0, 1.52), 30, 420, 420, 20)
