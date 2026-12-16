"""Whole worlds under the current rules (Dec 16), drawn as maps: for each seed, the screens within R of home made in
walking order (breadth-first from home, each rolled from the land it was reached from, as the game rolls a first
visit), with the sea plan's coasts and open sea, the island sites and Crete, citadels, Delphi, villages and this
world's rivers. Shots /home/claude/test/world_<seed>.png and a contact sheet world_sheet.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
R = 32
SIM = """((args) => { const [seed, R] = args, W = window.WORLD, ws = %s;
  G.data.seed = seed; G.data.screens = {}; G.data.anchors = {}; G.data.sites = {}; G.data.seaReserved = {}; delete G.data.seaPlan; delete G.data.rivers; G.data.oldRivers = false; G.data.wx = 0; G.data.wy = 0;
  ws.placeSanctuaries();
  const A = G.data.anchors;
  G.data.rivers = ws.planWorldRivers(); G.data.riverGen = 2;
  let s = (seed ^ 0x9e3779b9) >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const q = [[0, 0, 3]], seen = new Set(['0,0']), out = {};
  while (q.length) {
    const [x, y, from] = q.shift(), k = x + ',' + y; let c;
    if (x === 0 && y === 0) c = { t: 3, home: 1 };
    else if (x === 0 && y === 1) c = { t: 3, village: 'Askra' };
    else if (x === 1 && y === 1) c = { t: 3, gym: 1 };
    else {
      const ring = W.HOME_RING.has(k), cr = ring ? null : W.creteAt(A, x, y), un = ring ? null : W.uniqueAt(A, x, y), fo = ring ? null : W.fortressAt(seed, x, y);
      if (cr) c = { t: 6, site: 'crete', land: true };
      else if (un) c = { t: un.kind === 'knossos' ? 3 : 9, site: un.kind };
      else if (fo) c = { t: W.landAt(x, y), site: 'citadel' };
      else {
        const d = W.dryHome(x, y) ? { kind: 'land' } : ws.shoreFor(x, y, r);
        if (d.kind === 'ocean') { c = { t: 6 }; const isle = W.isleAt(seed, x, y); if (isle) { c.site = 'isle'; if (isle.name) c.name = isle.name; c.it = isle.isle; } G.data.screens[k] = { terrain: 6, cleared: [] }; }
        else if (d.kind === 'coast') { c = { t: 7, shore: d.shore }; G.data.screens[k] = { terrain: 7, shore: d.shore, cleared: [] }; }
        else {
          c = { t: W.landAt(x, y) };
        }
        if (c.t !== 6 && c.t !== 7) { const h = W.hamletAt(seed, x, y); if (h) c.village = h.name; }
      }
    }
    if (!G.data.screens[k]) G.data.screens[k] = { terrain: c.t, cleared: [] };
    if (c.shore) { const m = W.coastMask(c.shore, W.WW, W.WH, W.rng(0x5ea5 ^ (x * 73856093) ^ (y * 19349663))); const g = []; for (let yy = 0; yy < 12; yy++) { let row = ''; for (let xx = 0; xx < 12; xx++) row += m[Math.floor((yy + 0.5) * W.WH / 12)][Math.floor((xx + 0.5) * W.WW / 12)] ? '1' : '0'; g.push(row); } c.mask = g; delete c.shore; }
    if (c.t !== 6) { const rv = {}; for (const sd of ['N', 'S', 'E', 'W']) { const v = W.sideRiver(x, y, sd); if (v) rv[sd] = (v.at + v.w / 2) / (sd === 'N' || sd === 'S' ? W.WW : W.WH); } if (Object.keys(rv).length) c.rv = rv; }
    out[k] = c;
    for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const nx = x + dx, ny = y + dy, nk = nx + ',' + ny; if (Math.abs(nx) > R || Math.abs(ny) > R || seen.has(nk)) continue; seen.add(nk); q.push([nx, ny, c.t]); }
  }
  const p = G.seaPlan; return { cells: out, plan: [Math.round(p.ang * 180 / Math.PI), p.dist], rivers: new Set(Object.values(G.data.rivers).map(c => c.river)).size, isles: (p.isles || []).length, crete: A.knossos, creteIsle: G.seaPlan.crete ? [Math.round(G.seaPlan.crete.x), Math.round(G.seaPlan.crete.y)] : null, ends: (() => { const by = {}; for (const c of Object.values(G.data.rivers)) { const b = (by[c.river] ??= { n: 0, end: 'joins' }); b.n++; if (c.end === 'sea') b.end = 'sea'; else if (c.end === 'pool' && b.end !== 'sea') b.end = 'pool'; } return Object.values(by).map(b => b.n + b.end[0]).join(' '); })() };
})""" % Wd
PAL = {1: (196, 214, 120), 2: (74, 112, 62), 3: (170, 176, 92), 4: (150, 134, 112), 5: (110, 130, 96), 6: (52, 98, 150), 7: (226, 208, 150),
       8: (222, 196, 140), 9: (168, 160, 168), 10: (204, 196, 136), 11: (176, 110, 80), 12: (120, 104, 100)}
NAMES = {1: "Flowering Valleys", 2: "Wild Forests", 3: "Cultivated Farmlands", 4: "Mineral Hills", 5: "Marshy Swamps", 6: "Deep Seas", 7: "Coast (sand)",
         8: "Desolate Desert", 9: "Sacred Mountains", 10: "Windswept Plains", 11: "Rugged Badlands", 12: "Dominating Heights"}
C = 12
def draw(res, seed):
    n = 2 * R + 1; img = Image.new("RGB", (n * C, n * C), (0, 0, 0)); d = ImageDraw.Draw(img)
    for k, c in res["cells"].items():
        x, y = map(int, k.split(",")); px, py = (x + R) * C, (y + R) * C
        if "mask" in c:
            for yy, row in enumerate(c["mask"]):
                for xx, ch in enumerate(row): d.point((px + xx, py + yy), PAL[6] if ch == "1" else PAL[7])
        else: d.rectangle([px, py, px + C - 1, py + C - 1], fill=PAL[c["t"]])
    for k, c in res["cells"].items():  # rivers over the land
        if "rv" not in c: continue
        x, y = map(int, k.split(",")); px, py = (x + R) * C, (y + R) * C; mid = (px + C // 2, py + C // 2)
        for sd, f in c["rv"].items():
            e = {"N": (px + f * C, py), "S": (px + f * C, py + C - 1), "W": (px, py + f * C), "E": (px + C - 1, py + f * C)}[sd]
            d.line([e, mid], fill=(58, 122, 184), width=2)
        if len(c["rv"]) == 1 and c["t"] != 7: d.rectangle([mid[0] - 2, mid[1] - 2, mid[0] + 1, mid[1] + 1], fill=(40, 90, 160))
    for k, c in res["cells"].items():  # places
        x, y = map(int, k.split(",")); px, py = (x + R) * C, (y + R) * C
        if c.get("home"): d.rectangle([px + 2, py + 2, px + C - 3, py + C - 3], fill=(220, 40, 40), outline=(255, 255, 255))
        elif c.get("site") == "citadel": d.rectangle([px + 2, py + 2, px + C - 3, py + C - 3], outline=(110, 20, 20), width=2)
        elif c.get("site") == "delphi": d.rectangle([px + 1, py + 1, px + C - 2, py + C - 2], fill=(240, 200, 60), outline=(120, 90, 10))
        elif c.get("site") == "knossos": d.rectangle([px + 1, py + 1, px + C - 2, py + C - 2], fill=(176, 65, 47), outline=(255, 220, 200))
        elif c.get("site") == "crete": d.rectangle([px + 1, py + 1, px + C - 2, py + C - 2], fill=(200, 180, 120), outline=(150, 60, 160))
        elif c.get("site") == "isle" and c.get("name"): d.rectangle([px, py, px + C - 1, py + C - 1], fill=(120, 170, 90), outline=(250, 120, 200), width=2)
        elif c.get("site") == "isle": d.rectangle([px + 4, py + 4, px + C - 5, py + C - 5], fill=(120, 170, 90) if c.get("it") == "islet" else (200, 180, 120))
        elif c.get("village") or c.get("gym"): d.rectangle([px + 3, py + 4, px + C - 4, py + C - 3], fill=(250, 245, 230), outline=(80, 60, 40))
    for i in range(n + 1):  # faint grid every 5 screens, from home
        if (i - R) % 5 == 0: d.line([(i * C, 0), (i * C, n * C)], fill=(0, 0, 0)); d.line([(0, i * C), (n * C, i * C)], fill=(0, 0, 0))
    big = img.resize((img.width * 2, img.height * 2), Image.NEAREST); bd = ImageDraw.Draw(big); named = {}
    for k, c in res["cells"].items():
        if c.get("name") and c["name"] not in named: x, y = map(int, k.split(",")); named[c["name"]] = 1; bd.text(((x + R) * C * 2 + 2, (y + R) * C * 2 - 13), c["name"], fill=(255, 235, 250))
    if res.get("crete"): x, y = map(int, res["crete"].split(",")); bd.text(((x + R) * C * 2 - 10, (y + R) * C * 2 - 13), "Knossos", fill=(255, 235, 250))
    if res.get("creteIsle"): x, y = res["creteIsle"]; bd.text(((x + R) * C * 2 - 10, (y + R + 2) * C * 2 + 4), "CRETE", fill=(255, 250, 220))
    canvas = Image.new("RGB", (big.width, big.height + 40), (30, 26, 22)); canvas.paste(big, (0, 40))
    ImageDraw.Draw(canvas).text((8, 12), f"seed {seed}: sea toward {res['plan'][0]} deg, {res['plan'][1]:.1f} screens out; {res['rivers']} rivers; {res['isles']} islands", fill=(240, 230, 200))
    return canvas
def legend():
    img = Image.new("RGB", (1176, 120), (30, 26, 22)); d = ImageDraw.Draw(img); x, y = 10, 10
    for t, nm in NAMES.items():
        d.rectangle([x, y, x + 14, y + 14], fill=PAL[t]); d.text((x + 20, y + 2), nm, fill=(240, 230, 200)); x += 195
        if x > 1000: x, y = 10, y + 26
    for col, outl, nm in [((220, 40, 40), (255, 255, 255), "home"), (None, (110, 20, 20), "citadel"), ((240, 200, 60), (120, 90, 10), "Delphi"), ((176, 65, 47), (255, 220, 200), "Knossos"), ((120, 170, 90), (250, 120, 200), "isle of the stories"), ((120, 170, 90), None, "islet"), ((250, 245, 230), (80, 60, 40), "village"), ((58, 122, 184), None, "river")]:
        d.rectangle([x, y, x + 14, y + 14], fill=col, outline=outl, width=2); d.text((x + 20, y + 2), nm, fill=(240, 230, 200)); x += 195
        if x > 1000: x, y = 10, y + 26
    d.text((10, y + 30), "One square = one screen (a stadion). Black lines every 5 screens from home.", fill=(200, 190, 170))
    return img
async def main():
    seeds = [int(a) for a in sys.argv[1:]] or [11, 2024, 777, 31337, 90210, 4242]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        shots = []
        for seed in seeds:
            res = await pg.evaluate(SIM % () if False else SIM + f"([{seed}, {R}])")
            n = len(res["cells"]); cnt = {}
            for c in res["cells"].values(): cnt[c["t"]] = cnt.get(c["t"], 0) + 1
            riv = sum(1 for c in res["cells"].values() if "rv" in c)
            sites = {s: sum(1 for c in res["cells"].values() if c.get("site") == s) for s in ["citadel", "delphi", "knossos", "isle"]}; sites["named"] = sorted({c["name"] for c in res["cells"].values() if c.get("name")})
            vil = sum(1 for c in res["cells"].values() if c.get("village"))
            print(f"   rivers (length, s=sea p=pool j=joins another): {res['ends']}")
            print(f"seed {seed}: crete {res['crete']} isles {res['isles']} plan {res['plan']}, rivers {res['rivers']} over {riv} screens; sea {cnt.get(6,0)/n:.0%} coast {cnt.get(7,0)/n:.0%}; sites {sites}; villages {vil}")
            print("   lands:", {NAMES[t]: f"{v/n:.0%}" for t, v in sorted(cnt.items()) if t not in (6, 7)})
            im = draw(res, seed); im.save(f"/home/claude/test/world_{seed}.png"); shots.append(im)
        w, h = shots[0].size; sheet = Image.new("RGB", (w * 2 + 20, h * 3 + 40 + 120), (30, 26, 22))
        for i, im in enumerate(shots[:6]): sheet.paste(im, ((i % 2) * (w + 20), (i // 2) * (h + 20)))
        sheet.paste(legend(), (0, h * 3 + 40)); sheet.save("/home/claude/test/world_sheet.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
