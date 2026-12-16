"""Crete as an island (Dec 16): a long island of the sea plan, its own lands, Knossos (2x2) in its dry middle; the
word on first coming ashore; no citadel on it. Shot crete_shore.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        info = await pg.evaluate("""(()=>{ const c = G.seaPlan.crete, W = window.WORLD, A = G.data.anchors, cells = [];
          for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) if (W.seaField(G.seaPlan, x, y) < 0 && Math.hypot(x - c.x, y - c.y) < c.len + 2) cells.push([x, y, W.landAt(x, y), !!W.fortressAt(G.data.seed, x, y)]);
          return { c, knossos: A.knossos, crete: A.crete ?? null, cells }; })()""")
        c = info["c"]; print("crete", {k: round(v, 1) for k, v in c.items()}, "knossos at", info["knossos"], "old crete anchor", info["crete"])
        lands = {}
        for x, y, t, f in info["cells"]:
            lands[t] = lands.get(t, 0) + 1
            if f: bad.append(f"citadel on Crete at {x},{y}")
        print(" land screens", len(info["cells"]), "by land:", lands)
        if len(info["cells"]) < 25: bad.append("Crete too small")
        # come ashore: a dry screen of Crete away from Knossos
        kx, ky = map(int, info["knossos"].split(","))
        shore = min((q for q in info["cells"] if abs(q[0] - kx) > 2 or abs(q[1] - ky) > 2), key=lambda q: -((q[0] - c["x"]) ** 2 + (q[1] - c["y"]) ** 2))
        await pg.evaluate("window._log.length = 0")
        await go(pg, shore[0], shore[1])
        await pg.wait_for_timeout(1500); said = await pg.evaluate("window._log.join(' | ')"); print(" ashore at", shore[:2], ":", said[:260])
        if "Crete" not in said: bad.append("no word of Crete on arrival")
        await pg.screenshot(path="/home/claude/test/crete_shore.png")
        await go(pg, kx, ky)
        site = await pg.evaluate("(()=>{ const s = game.scene.getScene('Wild'); return [s.site?.kind, s.site?.name, s.site?.minotaur]; })()"); print(" at Knossos:", site)
        if site[0] != "knossos": bad.append("no Knossos: " + str(site))
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none"); await b.close()
asyncio.run(main())
