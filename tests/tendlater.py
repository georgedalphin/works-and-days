"""Dec 27: watering's effect shows only in the morning; a dawn note when plantings yellow or perk up."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from katabasis import go
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await go(pg, "Farm", "G.data.scene='Farm'")
        # a millet planting with two fair waterings behind it
        r = await pg.evaluate(f"""(()=>{{ const s={F}; G.data.crops['30,20']={{id:'Millet',growth:3,dryNights:0,dryStreak:0,hourBonus:false,withered:false,picks:0,tend:0,tends:2}}; G.data.ground['30,20']='tilled'; s.drawCrop('30,20');
          G.data.aretai.Oikos=-30; const img=()=>{{ const o=s.cropImgs?.get?.('30,20') ?? s.children.list.find(o=>o.texture?.key?.startsWith?.('crop')); return o?.frame?.name; }};
          const f0=img(); s.tendCrop(30,20); const c=G.data.crops['30,20']; return [f0, img(), c.tend, c.tends, c.pend, c.pends]; }})()""")
        print("watered (frame before, after; tend, tends, pend, pends):", r)
        r = await pg.evaluate("(()=>{ G.data.scene='House'; G.data.weather='clear'; G.data.nextWeather='clear'; const n=G.sleep().notes; const c=G.data.crops['30,20']; return [c.tend, c.tends, c.pend, c.pends, n.filter(t=>/planting/.test(t))]; })()")
        print("morning:", r)
        print("ERRS", errs); await b.close()
asyncio.run(main())
