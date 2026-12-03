"""Stepped favor and friendship: moments needed for each level of favor (Demeter, +1 at a time) and friendship (Theron),
down into disfavor, a capped gift (cap 4), a level set directly then moved, the messages, the gods sheet (steps_gods.png)
and Theron's subtitle."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        r = await pg.evaluate("""(()=>{ const out={}; G.data.favor.Demeter=0; delete G.data.favorPts.Demeter; let n=0, at={}; while(G.favor('Demeter')<12 && n<200){ G.addFavor('Demeter',1); n++; if(!(G.favor('Demeter') in at)) at[G.favor('Demeter')]=n; } out.favorUp=at;
          G.data.favor.Ares=0; delete G.data.favorPts.Ares; n=0; at={}; while(G.favor('Ares')>-12 && n<200){ G.addFavor('Ares',-1); n++; if(!(G.favor('Ares') in at)) at[G.favor('Ares')]=n; } out.disfavor=at;
          G.data.favor.Hera=2; delete G.data.favorPts.Hera; const caps=[]; for(let i=0;i<20;i++) caps.push(G.addFavor('Hera',1,4)); out.capped=caps.join(',');
          G.data.favor.Zeus=5; G.data.favorPts.Zeus=3; out.directSet=[G.addFavor('Zeus',1), G.data.favorPts.Zeus];
          const rec=G.npcRec('theron'); rec.rel=0; delete rec.relPts; n=0; at={}; while(G.rel('theron')<12 && n<200){ G.addRel('theron',1); n++; if(!(G.rel('theron') in at)) at[G.rel('theron')]=n; } out.relUp=at;
          G.addRel('theron',-1); out.oneBack=[G.rel('theron'), rec.relPts]; return out; })()""")
        for k, v in r.items(): print(k, v)
        G0 = await pg.evaluate("G.data.favor.Demeter=3; G.data.favorPts.Demeter=7; G.data.favor.Hermes=-2; G.data.favorPts.Hermes=-4; 0")
        await pg.evaluate("window._log=[]; G.addFavor('Apollo',1); G.addFavor('Apollo',1); G.addFavor('Apollo',1); 0")
        print("messages:", await pg.evaluate("window._log.join(' | ')"))
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; {U}.openSheet('gods')"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/steps_gods.png")
        await pg.evaluate(f"{U}.closeSheet(); G.npcRec('theron').rel=3; G.npcRec('theron').relPts=8; {U}.talkTo(VILLAGERS.theron)"); await pg.wait_for_timeout(300)
        print("Theron:", await pg.evaluate(f"{U}.talkLast?.subtitle ?? JSON.stringify({U}.talkLast).slice(0,200)"))
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
