import asyncio
from playwright.async_api import async_playwright
import sys; sys.path.insert(0,'tests'); from wayfarers import setup
F="game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 1, 9)
        await pg.evaluate("G.data.aretai.Oikos=4; game.scene.getScene('Wild').goTo('Farm')"); await pg.wait_for_timeout(2500)
        print("Farm active:", await pg.evaluate("game.scene.isActive('Farm')"), "| Oikos", await pg.evaluate("G.data.aretai.Oikos"), "| Water pool", await pg.evaluate("G.essenceMax.Water"))
        # water a row of tilled squares; read the Water spent on each
        r = await pg.evaluate(f"""(()=>{{const s={F}; if(!G.count('jar')) G.addItem('jar',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='jar'); G.data.jarWater=99;
          const out=[]; G.essence.Water=G.essenceMax.Water;
          for(let i=0;i<14;i++){{ const x=20+i, y=22; G.data.ground[x+','+y]='tilled'; s.facingTile=()=>[x,y]; const w0=G.essence.Water; s.useItem(); out.push([+(w0-G.essence.Water).toFixed(2), G.data.ground[x+','+y]]); }}
          delete s.facingTile; return out; }})()""")
        print("per pour (Water spent, ground):", r)
        print("last message:", await pg.evaluate("G.messages.slice(-1)[0].text"))
        # farming expertise and the patron hour make it cheaper
        print("farming ease at ex 0:", await pg.evaluate("Math.max(0.6,1-0.08*G.ex('farming'))"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
