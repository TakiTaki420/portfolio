"""Collects every picture the exported scenes use, shrinks it, and copies all of it to public/world"""
import sys, os, json, glob, shutil; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; import numpy as np, re
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../public/world"); os.makedirs(OUT + "/tex", exist_ok=True); use, rough = {}, {}
for f in glob.glob(W + "/out/seg*.json") + glob.glob(W + "/out/room_*.json") + [W + "/out/rickshaw.json"]:
    if not os.path.exists(f): continue
    for m in json.load(open(f))["mats"].values():
        for k in ("map", "nor"):
            if k in m: use[m[k]] = k
        if "rough" in m: rough[m["rough"]] = m.get("pack")
src = {}; YT = os.path.join(OUT, "../../src/yt")
for d in (W + "/tex", W + "/art", YT):
    for f in os.listdir(d): src[f] = os.path.join(d, f)
base = lambda n: re.sub(r"\.\d{3}$", "", n).replace("suit01_ao", "suit01_diffuse").replace("suit03_ao", "suit03_diffuse").replace("suit06_ao", "suit06_diffuse")
need = {base(n) for n in list(use) + list(rough) if n not in src}; blends = glob.glob(W + "/props/*.blend") + [W + "/out/folk.blend"]; got = {}
for b in blends:
    with bpy.data.libraries.load(b) as (a, t): t.images = [n for n in a.images if n in need and n not in got]
    for i in t.images:
        w, h = i.size; p = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(p); got[base(i.name)] = Image.fromarray((np.clip(p.reshape(h, w, 4)[::-1], 0, 1) * 255 + .5).astype(np.uint8))
pic = lambda n: Image.open(src[n]) if n in src else got[base(n)]; J = {"tex": {}, "rough": {}, "skies": {}}; safe = lambda n: re.sub(r"[^a-zA-Z0-9]+", "_", re.sub(r"\.(png|jpg|jpeg|webp)$", "", n)).strip("_").lower()
for n, k in use.items():
    if n not in src and base(n) not in got: print("## no picture", n); continue
    i = pic(n); tile = n in src and "/tex/" in src[n]; cap = (768 if k == "map" else 512) if tile else 1024 if n in src else 384; a = i.mode == "RGBA" and i.getextrema()[3][0] < 250; i = i.convert("RGBA" if a else "RGB"); 
    if max(i.size) > cap: i.thumbnail((cap, cap), Image.LANCZOS)
    f = safe(n if n in src else base(n)) + ".webp"; i.save(f"{OUT}/tex/{f}", quality=74 if k == "map" else 80, method=6); J["tex"][n] = f
for n, p in rough.items():
    if n in src or base(n) in got: a = np.asarray(pic(n).convert("RGB")); J["rough"][n] = round(float((a[..., 1] if p else a.mean(2)).mean()) / 255, 3)
for f in glob.glob(W + "/out/sky*.k"): J["skies"][re.search(r"sky(\d)", f)[1]] = json.load(open(f))
for f in [q for q in glob.glob(W + "/out/seg*_a.webp") if os.path.exists(q.replace("_a.webp", ".json"))]:  # how bright each piece is on average, so one time of day can melt into the next
    i = re.search(r"seg(\d)", f)[1]; k = json.load(open(f.replace("_a.webp", ".json")))["k"][0]; x = (np.asarray(Image.open(f).convert("RGB"), np.float32) / 255) ** 2 * k; J.setdefault("mean", {})[i] = [round(float(v), 4) for v in x[x.sum(2) > .002].mean(0)]
json.dump(J, open(OUT + "/tex.json", "w"), separators=(",", ":"))
from squeeze import squeeze
for f in glob.glob(W + "/out/*.json"): shutil.copy(f, OUT) if "puller" in f else squeeze(f, OUT + "/" + os.path.basename(f))
for f in glob.glob(W + "/out/*.webp"): shutil.copy(f, OUT)
sz = lambda q: sum(os.path.getsize(f) for f in glob.glob(q)) // 1024; print("## total", sz(OUT + "/*") + sz(OUT + "/tex/*"), "KB; tex", sz(OUT + "/tex/*"), len(J["tex"]), "missing", len(need) - len(got))
