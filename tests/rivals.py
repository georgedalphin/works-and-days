"""Rival gods (Dec 17): a loss of Hera's favor with Zeus at +5 and at +6 (twice the moments lost, the line said once a day),
the dawn drift (Hera's points over many dawns with and without Zeus high), gains unaffected, the gods sheet (rivals_gods.png)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        loss = """(z)=>{ G.data.favor.Zeus = z; G.data.favorPts.Zeus = 0; G.data.favor.Hera = 6; G.data.favorPts.Hera = 0;
           const lv = (g)=> G.data.favor[g]*1000 + (G.data.favorPts[g]||0); const a = lv('Hera'); G.addFavor('Hera', -3); return [G.data.favor.Hera, G.data.favorPts.Hera]; }"""
        print("Zeus +5, Hera −3 moments:", await pg.evaluate(f"({loss})(5)"))
        print("Zeus +6, Hera −3 moments:", await pg.evaluate(f"({loss})(6)"))
        print("message:", await pg.evaluate("window._log.filter(t=>/has not forgotten/.test(t)).join(' | ')"))
        print("gain with Zeus +6 (Hera +2 moments from 6):", await pg.evaluate("(()=>{ G.data.favor.Hera=6; G.data.favorPts.Hera=0; G.addFavor('Hera', 2); return [G.data.favor.Hera, G.data.favorPts.Hera]; })()"))
        print("Apollo high → Hermes:", await pg.evaluate("(()=>{ G.data.favor.Apollo=8; G.data.favor.Hermes=5; G.data.favorPts.Hermes=0; G.addFavor('Hermes',-2); return [G.data.favor.Hermes, G.data.favorPts.Hermes]; })()"),
              "| Ares high → Athena:", await pg.evaluate("(()=>{ G.data.favor.Ares=6; G.data.favor.Athena=5; G.data.favorPts.Athena=0; G.addFavor('Athena',-2); return [G.data.favor.Athena, G.data.favorPts.Athena]; })()"))
        drift = """(z)=>{ let lost=0; const R=Math.random; for(let i=0;i<300;i++){ G.data.favor.Zeus=z; G.data.favor.Hera=8; G.data.favorPts.Hera=0; const b=G.data.favor.Hera*100;
            Math.random=()=>0.0001; try{ G.divineDawn(); } finally { Math.random=R; } lost += 8 - G.data.favor.Hera + (0 - (G.data.favorPts.Hera||0))/100; break; } return [G.data.favor.Hera, G.data.favorPts.Hera]; }"""
        print("one forced dawn drift, Zeus 0:", await pg.evaluate(f"({drift})(0)"), " Zeus 7:", await pg.evaluate(f"({drift})(7)"))
        await pg.evaluate(f"(()=>{{ G.data.favor.Zeus=7; G.data.favor.Hera=3; G.data.favor.Apollo=6; {U}.openSheet('gods'); }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/rivals_gods.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
