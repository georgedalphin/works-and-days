"""Dec 26: Lykos' wares behind one question; "a pair of" only for pairs; asking after an order."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, opts, choose
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"(()=>{{ const u={U}; u.help?.setVisible(false); u.modal=false; G.data.silver=500; G.addItem('Copper', 10); G.removeItem('axe', 9); u.talkTo(VILLAGERS.lykos); }})()")
        await pg.wait_for_timeout(400); print("main:", await opts(pg))
        await choose(pg, "Ask to see what he makes"); print("wares:", await opts(pg))
        await pg.screenshot(path="/home/claude/test/lykos_wares.png")
        await choose(pg, "Make me a pair of greaves") if "pair of" in await opts(pg) else None
        print("after order:", await opts(pg))
        await choose(pg, "Ask after"); print("asked:", (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[:120])
        print("ERRS", errs); await b.close()
asyncio.run(main())
