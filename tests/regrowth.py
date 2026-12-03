"""Regrowth: a woodland screen's plants counted on first arrival; 60% of them cut (pushed into rec.cleared); back after
1, 7, 28 and 91 days (8% of the first count a week); felled trees standing as saplings for their first month."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
COUNT = f"""(()=>{{const s={Wd}, P=new Set([4,5,7,12,13,30,31,32,60,61,62,63,64,65]); let n=0, sap=0; const L=s.objects; for(let y=0;y<L.layer.height;y++) for(let x=0;x<L.layer.width;x++){{const t=L.getTileAt(x,y); if(t&&P.has(t.index)){{n++; if(t.index===5) sap++;}}}} return [n, sap];}})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)  # Wild Forest
        n0, _ = await pg.evaluate(COUNT)
        print("first count:", n0, "| rec.plants0", await pg.evaluate(f"{Wd}.rec.plants0"))
        # Cut 60% of the plants: every tree among them too.
        cut = await pg.evaluate(f"""(()=>{{const s={Wd}, P=new Set([4,5,7,12,13,30,31,32,60,61,62,63,64,65]); const L=s.objects, ks=[]; for(let y=0;y<L.layer.height;y++) for(let x=0;x<L.layer.width;x++){{const t=L.getTileAt(x,y); if(t&&P.has(t.index)) ks.push(x+','+y);}} const take=ks.filter((_,i)=>i%5<3); s.rec.cleared.push(...take); return take.length;}})()""")
        print("cut:", cut)
        day0 = await pg.evaluate("G.dayNumber")
        async def revisit(days):
            await pg.evaluate(f"""(()=>{{ let left={days}; while(left-->0){{ G.data.day++; if(G.data.day>G.month.days){{G.data.day=1; G.data.month=(G.data.month+1)%12; if(G.data.month===0) G.data.year++;}} }} {Wd}.scene.restart(); }})()""")
            await pg.wait_for_timeout(4500)
            n, sap = await pg.evaluate(COUNT)
            return n, sap, await pg.evaluate(f"{Wd}.regrown"), await pg.evaluate("G.dayNumber") - day0
        await pg.evaluate(f"{Wd}.scene.restart()"); await pg.wait_for_timeout(4500)
        n, sap = await pg.evaluate(COUNT); print(f"same day: {n} plants (expected {n0 - cut})")
        for d in [1, 6, 21, 63]:
            n, sap, back, total = await revisit(d)
            print(f"after {total} days: {n} plants of {n0} ({100*n//n0}%), {back} back this visit, {sap} saplings; expected ~{min(n0, n0-cut + round(n0*0.08*total/7))}")
        await pg.screenshot(path="/home/claude/test/regrowth.png")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
