"""The gods' signs: every god at +7, then at -4, godSigns driven hard (dt 1) by day, dusk and night; no errors; shots."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
GODS = ["Aphrodite","Zeus","Hera","Poseidon","Demeter","Athena","Apollo","Artemis","Ares","Hephaestus","Hermes","Dionysus","Hecate","Hades"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        for val, tag in ((8, "fav"), (-5, "sour")):
            await pg.evaluate(f"(()=>{{ for (const g of {GODS}) G.data.favor[g]={val}; }})()")
            for clk, ctag in (("3", "day"), ("G.daylight", "dusk"), ("G.daylight+3", "night")):
                n = await pg.evaluate(f"""(()=>{{ const s={Wd}; G.data.clock={clk}; s.signSeen={{}}; const before=s.children.list.length;
                  s.makeCreature('deer', s.player.x+60, s.player.y); s.dashLvl=1; s.player.setVelocity(60,0);
                  for (let i=0;i<12;i++) {{ G.data.currencies.Kleos += 1; s.godSigns(1, true); }} s.signStill=5; s.godSigns(0.1, false); return s.children.list.length - before; }})()""")
                await pg.wait_for_timeout(1500)
                await pg.screenshot(path=f"/home/claude/test/signs_{tag}_{ctag}.png")
                print(tag, ctag, "new objects:", n)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
