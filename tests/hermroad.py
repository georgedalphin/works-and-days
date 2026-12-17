"""Hermes' road (Dec 17): herms you've seen are marked on the map; at Hermes +6, once a day, a click on one carries
you beside it, for half the Energy and hours the walk would cost. Below +6, nothing. Shot hermroad_map.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
async def click_cell(pg, gx, gy):
    xy = await pg.evaluate(f"(()=>{{ const [x, y] = {U}.mapCell({gx}, {gy}), r = game.canvas.getBoundingClientRect(), k = r.width / game.canvas.width; return [r.left + x * k, r.top + y * k]; }})()")
    await pg.mouse.click(xy[0], xy[1]); await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.data.clock = 2; G.data.fatigue = 0; })()")
        # see the village's herm; and find a crossroads herm out in the wild
        await pg.evaluate("(()=>{ G.data.scene = 'Village'; const s = game.scene.getScenes(true).find(s => s.goTo); s.leaving = false; s.goTo('Village'); })()")
        for _ in range(40):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("game.scene.isActive('Village')"): break
        await pg.wait_for_timeout(800)
        cross = None
        for x, y in [(2, 0), (3, 0), (-2, 0), (2, 1), (-1, -1), (2, -1), (3, 1), (-2, 1), (-1, 2), (0, 3), (4, 0), (-3, 0)]:
            await go(pg, x, y, "W")
            if await pg.evaluate(f"!!{Wd}.rec.crossroads"): cross = (x, y); break
        herms = await pg.evaluate("Object.keys(G.data.herms || {})"); print("herms seen:", herms, "| crossroads:", cross)
        if "0,1" not in herms: bad.append("village herm not recorded")
        here = await pg.evaluate("[G.data.wx, G.data.wy]")
        far = (here[0] + 6, here[1]); await go(pg, far[0], far[1], "W")
        # below favor 6: the map marks herms, a click does nothing but close
        await pg.evaluate("G.data.favor.Hermes = 3"); await pg.evaluate(f"{U}.openMap()"); await pg.wait_for_timeout(500)
        await click_cell(pg, 0, 1); print(" favor 3, clicked the village herm: still in", await pg.evaluate("G.data.scene"), "| map open", await pg.evaluate(f"!!{U}.mapPanel"))
        # favor 6: the click asks, and Hermes carries you
        await pg.evaluate("G.data.favor.Hermes = 7"); await pg.evaluate(f"{U}.openMap()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/hermroad_map.png")
        target = cross or (0, 1)
        c0, f0 = await pg.evaluate("[G.data.clock, G.data.fatigue]")
        await click_cell(pg, *target); print(" asked:", (await pg.evaluate(f"({U}.talkLast && {U}.talkLast.text) || ''"))[:200].replace("\n", " "))
        await pg.keyboard.press("y")
        for _ in range(40):
            await pg.wait_for_timeout(300)
            if await pg.evaluate(f"(G.data.scene === 'Wild' ? G.data.wx === {target[0]} && G.data.wy === {target[1]} : G.data.scene === 'Village') && game.scene.getScenes(true).some(s => s.goTo && s.player)"): break
        await pg.wait_for_timeout(1200)
        st = await pg.evaluate("(()=>{ const s = game.scene.getScenes(true).find(s => s.goTo); const h = G.data.herms[G.data.scene === 'Village' ? '0,1' : G.data.wx + ',' + G.data.wy]; return [G.data.scene, G.data.wx, G.data.wy, Math.round(Math.hypot(s.player.x - h.x, s.player.y - h.y)), +(G.data.clock - " + str(c0) + ").toFixed(2), +(G.data.fatigue - " + str(f0) + ").toFixed(1), G.data.hermDay === G.dayNumber, window._log.slice(-1)[0]]; })()")
        print(" arrived:", st[:7], "|", (st[7] or "")[:120])
        if st[3] > 40: bad.append(f"not beside the herm: {st[3]} px")
        if not st[6]: bad.append("hermDay not set")
        if st[4] <= 0 or st[5] <= 0: bad.append("no time or energy spent")
        await pg.screenshot(path="/home/claude/test/hermroad_arrived.png")
        # once a day
        await pg.evaluate(f"{U}.hermRoad('0,1', 0, 1, [G.data.wx, G.data.wy])"); print(" again today:", await pg.evaluate("window._log.slice(-1)[0]"))
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none"); await b.close()
asyncio.run(main())
