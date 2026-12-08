"""The house's front wall and door above the hotbar: a shot of each home level, the player by the door."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        for lvl in (0, 1, 2):
            await pg.evaluate(f"G.data.homeLevel={lvl}; G.data.px=0; G.data.py=0; game.scene.getScenes(true).find(s=>s.goTo).goTo('House')")
            await pg.wait_for_function("game.scene.getScene('House').scene.isActive() && game.scene.getScene('House').player", timeout=60000); await pg.wait_for_timeout(2500)
            print(lvl, await pg.evaluate("(()=>{ const h=game.scene.getScene('House'), c=h.cameras.main; return [Math.round(h.player.y), Math.round(c.worldView.bottom), h.physics.world.bounds.height]; })()"))
            await pg.screenshot(path=f"/home/claude/test/houseview_{lvl}.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
