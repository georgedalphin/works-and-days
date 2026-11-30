"""Q closes the lore book; three robbers set on you for 10 s (how much they hurt); the Fire a strike costs."""
import asyncio, sys
sys.path.insert(0, '/home/claude/works-and-days/tests')
from playwright.async_api import async_playwright
from wayfarers import setup, log, spawn, U, Wd, G0
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 3, 0)
        await pg.evaluate(f"{U}.openLore()"); await pg.wait_for_timeout(300)
        await pg.keyboard.press("q"); await pg.wait_for_timeout(400)
        print("Q closes the lore book:", await pg.evaluate(f"!{U}.loreBook"), "| modal", await pg.evaluate(f"{U}.modal"), "|", await log(pg, 1), flush=True)
        await pg.keyboard.press("q"); await pg.wait_for_timeout(400)
        print("Q again (study):", await log(pg, 1), flush=True)
        await pg.evaluate(f"{U}.closeLore(); {U}.closeTalk()")
        # three robbers set on you; you stand there for 10 s
        await spawn(pg, "brigands")
        await pg.evaluate(f"(()=>{{const g={G0}; g.cutthroat=false; const p={Wd}.player; p.setPosition(20*16,15*16); g.foes.forEach((a,i)=>a.sprite.setPosition(p.x-50-i*14, p.y+(i%2)*14)); G.data.vitality=G.vitalityMax; G.data.fatigue=0; {U}.closeTalk(); {Wd}.brigandsAttack(g,'Test.'); window._n=g.foes.length; }})()")
        v0 = await pg.evaluate("G.data.vitality")
        await pg.wait_for_timeout(10000)
        print("band of", await pg.evaluate("window._n"), "| vitality", v0, "->", await pg.evaluate("G.data.vitality"), "in 10 s | blows:", await pg.evaluate("window._log.filter(t=>/clubs|strikes|arrow/.test(t)).length"), flush=True)
        # swings available from a full Fire pool
        print("Fire pool", await pg.evaluate("G.essenceMax.Fire"), "| a strike costs", await pg.evaluate("(2*9)/((G.data.aretai.Thymos??3)+6)"), flush=True)
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
