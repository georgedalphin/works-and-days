# The whole-screen moments for Kleos, Pathos and Hubris (and Ambrosia beside them): tests/currencyfx.py
# Each earned in turn, a shot 1.6 s in (currencyfx_<kind>.png); two gains while one shows merge into one moment.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        for kind, js in [("Kleos", "G.witnessed=()=>true; G.earn('Kleos',2,'you slew the Hydra')"), ("Pathos", "G.moved(1,'the sun going down into the sea')"),
                         ("Hubris", "G.earn('Hubris',1,'you beat one of Dionysus\\' satyrs','Dionysus')"), ("Ambrosia", "G.giftAmbrosia('Zeus','the way you live')")]:
            await pg.evaluate(f"{U}.closeTalk(); {js}; 0")
            await pg.wait_for_timeout(1600)
            await pg.screenshot(path=f"/home/claude/test/currencyfx_{kind}.png")
            print(kind, "showing:", await pg.evaluate(f"{U}.ambrosiaShowing"))
            for _ in range(20):
                if not await pg.evaluate(f"{U}.ambrosiaShowing || G.pendingGifts.length"): break
                await pg.wait_for_timeout(500)
        await pg.evaluate("G.witnessed=()=>true; G.earn('Kleos',1,'a'); G.earn('Kleos',1,'b'); 0")
        print("two Kleos queued as:", await pg.evaluate("JSON.stringify(G.pendingGifts)"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
