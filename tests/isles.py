"""Isles (Dec 16): a world's isles of the stories (each once at most), its islets in the deep sea, and a bigger island
of the sea plan: each visited in the game. Shots isles_<name>.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
FIND = """(()=>{ const W = window.WORLD, s = G.data.seed, named = {}, islets = []; let island = null;
  for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) { const i = W.isleAt(s, x, y); if (i && i.name && !named[i.name]) named[i.name] = [i.x0, i.y0]; else if (i && !i.name && islets.length < 3 && ![-1,0,1].some(dy => [-1,0,1].some(dx => W.creteAt(G.data.anchors, x + dx, y + dy)))) islets.push([x, y, i.isle]); /* (none beside Crete: isleFits) */
    if (!island) for (const o of G.seaPlan.isles || []) if (Math.round(o.x) === x && Math.round(o.y) === y) island = [x, y]; }
  return { named, islets, island }; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        bad = []
        for seed in [777, 4242]:
            pg, errs = await setup(b, 3, 3)
            await pg.evaluate(f"(()=>{{ G.data.seed = {seed}; G.data.screens = {{}}; G.data.anchors = {{}}; G.data.sites = {{}}; delete G.data.seaPlan; delete G.data.rivers; }})()")
            await go(pg, 1, 0, "W")
            f = await pg.evaluate(FIND); print("seed", seed, f)
            for nm, (x, y) in f["named"].items():
                await go(pg, x, y)
                got = await pg.evaluate("[G.data.sites[game.scene.getScene('Wild').rec.site]?.name, game.scene.getScene('Wild').isSea]")
                print(" ", nm, "->", got)
                if got[0] != nm: bad.append(f"{nm}: {got}")
                await pg.screenshot(path=f"/home/claude/test/isles_{nm.replace(' ', '')}.png")
            for x, y, kind in f["islets"][:1]:
                await go(pg, x, y)
                got = await pg.evaluate("[G.data.sites[game.scene.getScene('Wild').rec.site]?.name, G.data.sites[game.scene.getScene('Wild').rec.site]?.isle]")
                print("  islet", x, y, kind, "->", got)
                if got[1] != kind: bad.append(f"islet {x},{y}: {got}")
                await pg.screenshot(path=f"/home/claude/test/isles_islet_{seed}.png")
            if f["island"]:
                x, y = f["island"]; await go(pg, x, y)
                got = await pg.evaluate("[game.scene.getScene('Wild').rec.terrain, game.scene.getScene('Wild').isSea]")
                print("  island of the sea plan", x, y, "-> terrain", got)
                if got[1] or got[0] in (6,): bad.append(f"island {x},{y}: {got}")
                await pg.screenshot(path=f"/home/claude/test/isles_island_{seed}.png")
            print("  errors:", errs[:3]); await pg.close()
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
