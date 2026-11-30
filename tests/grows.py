"""A few plants to a stretch of country, the scarce ones seldom; the first find noted; distances in stadia.
Over 12 hill screens: kinds per screen, and on how many each plant grows (krokos and dittany are the scarce ones).
With saffron crocus known: the first screen with it ("at last"), a second ("too"), the journal's WHERE THINGS GROW,
and the place line."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U
SHOT = "/home/claude/test/"

async def go(pg, x, y, terrain):
    await pg.evaluate(f"G.data.screens['{x},{y}'] ??= {{terrain:{terrain},special:false,cleared:[]}}; G.data.wx={x}; G.data.wy={y}; G.data.scene='Wild'; {U}.closeTalk(); {Wd}.scene.restart()")
    await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player && !{Wd}.leaving", timeout=90000)
    await pg.wait_for_timeout(2000)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate("G.data.lore.tier.krokos = 1; G.data.grows = {}")
        per, kinds, with_krokos = {}, [], []
        for i in range(12):
            x, y = 5 + i % 6, 3 + i // 6
            await go(pg, x, y, 4)
            ids = await pg.evaluate(f"[...new Set({Wd}.spots.map(s=>s.def.id))]")
            kinds.append(len(ids))
            for d in ids: per[d] = per.get(d, 0) + 1
            if "krokos" in ids:
                with_krokos.append(f"{x},{y}")
                print(f"  krokos at {x},{y}:", await pg.evaluate("window._log.filter(t=>/grow/.test(t)).slice(-1)[0]"), flush=True)
        print("kinds per screen:", kinds, flush=True)
        print("screens each plant grows on (of 12):", dict(sorted(per.items(), key=lambda kv: -kv[1])), flush=True)
        print("place line:", await pg.evaluate("G.locationLabel()"), flush=True)
        await pg.evaluate(f"{U}.openJournal()"); await pg.wait_for_timeout(300)
        t = await pg.evaluate(f"{U}.talkLast.text")
        i = t.find("WHERE THINGS GROW")
        print("journal:", t[i:i + 300] if i >= 0 else "(no section)", flush=True)
        print("journal subtitle:", await pg.evaluate(f"{U}.talkLast.sub"), flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
