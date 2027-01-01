"""Jan 1: Pelias' herald comes to the farm for the Golden Fleece: offer, the lent ship, the map, the quest log; back with the fleece, give it or keep it."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from holy import opt, said
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def farm(pg):
    await pg.evaluate(f"{U}.closeTalk(); G.data.clock=3; G.data.weather='clear'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
    await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=90000); await pg.wait_for_timeout(2500)
async def herald(pg): return await pg.evaluate(f"{F}.targets.some(t=>t.label==='Speak with the herald from Iolkos')")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.day = 1; G.data.renown = 0; 0")
        await farm(pg); h0 = await herald(pg); print("day 1, no fame: herald", h0)
        if h0: bad.append("herald too early")
        await pg.evaluate("G.data.day = 20; G.data.renown = 12; 0")
        await farm(pg); h1 = await herald(pg); print("day 20, some fame: herald", h1)
        if not h1: bad.append("no herald"); print("BAD", bad); await b.close(); return
        await pg.evaluate(f"{F}.targets.find(t=>t.label==='Speak with the herald from Iolkos').act()"); print(" ", (await said(pg))[:200])
        await opt(pg, "Ask why"); await opt(pg, "Say you will bring it")
        r = await pg.evaluate("[G.data.fleeceQuest, G.count('SailBoat'), Object.keys(G.data.isleTold||{})]"); print("accepted:", r)
        if r[0]["state"] != "accepted" or not r[1] or "Colchis" not in r[2]: bad.append("accept")
        spots = await pg.evaluate(f"{U}.questSpots().map(q=>q.label)"); print("quest spots:", spots)
        await pg.screenshot(path="/home/claude/test/herald.png")
        # Home with the fleece.
        await pg.evaluate("G.addItem('GoldenFleece', 1); G.data.silver = 0; 0")
        await farm(pg); h2 = await herald(pg); print("home with the fleece: herald", h2)
        await pg.evaluate(f"{F}.targets.find(t=>t.label==='Speak with the herald from Iolkos').act()"); await opt(pg, "Give him the fleece")
        r = await pg.evaluate("[G.data.fleeceQuest.state, G.data.silver, G.count('GoldenFleece'), G.rel('king:Iolkos')]"); print("given:", r, (await said(pg))[:160])
        if r[0] != "given" or r[1] < 400 or r[2]: bad.append("give")
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
asyncio.run(main())
