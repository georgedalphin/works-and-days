"""The self sheet (P): the cosmos and divine favor where the portrait was (shot)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.currencies.Ambrosia=5; G.data.currencies.Kleos=12; G.data.currencies.Pathos=3; G.data.currencies.Hubris=2; G.data.untold=[{why:'x',n:2}]; Object.assign(G.data.favor,{Athena:5,Apollo:2,Hermes:1,Ares:-3,Poseidon:1,Hera:2})")
        await pg.keyboard.press("p"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/selfsheet.png")
        await pg.keyboard.press("p"); await pg.evaluate("G.data.favor={}; G.data.currencies.Kleos=0; G.data.untold=[]"); await pg.keyboard.press("p"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/selfsheet_new.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
