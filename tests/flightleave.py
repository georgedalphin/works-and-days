"""A flock in the air as you change screen (Dec 21, George: black screen, no keys, entering a new map). Start a flight,
walk off the screen at once, then check the new screen runs (frames advance, keys move you) and no errors."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        stack = []; pg.on("pageerror", lambda e: stack.append((e.message, (e.stack or "")[:400])))
        for dest in [("Wild", "east"), ("Village", "")]:
            await pg.evaluate(f"""(()=>{{ const s=game.scene.getScenes(true).find(s=>s.startFlight); s.startFlight(window.FLIGHTS[0], {{season:'Summer', hour:4, daylight:G.daylight, coast:false, village:false}}); }})()""")
            await pg.wait_for_timeout(400)
            if dest[0] == "Wild":
                await pg.evaluate("(()=>{ const s=game.scene.getScene('Wild'); s.leaveFor(G.data.wx+1, G.data.wy, 'W'); })()")
            else:
                await pg.evaluate("(()=>{ G.data.scene='Village'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('Village'); })()")
            await pg.wait_for_timeout(6000)
            f0 = await pg.evaluate("game.loop.frame"); await pg.wait_for_timeout(1500); f1 = await pg.evaluate("game.loop.frame")
            sc = dest[0]
            x0 = await pg.evaluate(f"game.scene.getScene('{sc}').player?.x ?? -1")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(700); await pg.keyboard.up("d")
            x1 = await pg.evaluate(f"game.scene.getScene('{sc}').player?.x ?? -1")
            print(f"into {sc}: frames {f1 - f0} in 1.5 s | D moved the player {x1 - x0:.0f} px | errors so far {len(stack)}")
            for m, s in stack[:1]: print("   ERR", m, "|", s.replace("\n", " ")[:350])
        await pg.screenshot(path="/home/claude/test/flightleave.png")
        await b.close()
asyncio.run(main())
