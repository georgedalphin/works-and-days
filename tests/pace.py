# Walking and sprinting pace by Aiolos (on cleared open ground in the wild): Aiolos 6 is the old 70 px/s.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        await pg.evaluate(f"(()=>{{ const s={Wd}, L=s.objLayer(); for (let y=12;y<=18;y++) for (let x=3;x<=36;x++) L.removeTileAt(x,y); s.trunks?.clear(true,true); s.trunks=undefined; s.trunkAt=new Map(); s.buildTrunks(); }})()")
        for a in [1, 3, 6, 12]:
            await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.aretai.Aiolos={a}; s.player.setPosition(6*16, 15*16); s.dashLvl=0; G.essence={{...G.essenceMax}}; G.data.fatigue=0; }})()")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(600)
            walk = await pg.evaluate(f"Math.round({Wd}.player.body.velocity.x)")
            for _ in range(5):
                await pg.keyboard.press("Shift"); await pg.wait_for_timeout(90)
            sprint = await pg.evaluate(f"Math.round({Wd}.player.body.velocity.x)")
            await pg.keyboard.up("d"); await pg.wait_for_timeout(300)
            print(f"Aiolos {a:2}: walk {walk} px/s, sprinting {sprint} px/s")
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
