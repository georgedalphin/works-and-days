# Cooking at fires: tests/campcook.py
# Your own campfire lit (Cook something) and cold (Light it and cook, 1 fiber); a camp of travelers' fire on the road.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd, spawn
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.evaluate(f"""(()=>{{ const s={Wd}; G.addItem('Campfire',1); G.addItem('Fiber',5); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Campfire');
          s.player.setPosition(320,240); s.facing=0; s.cursorMode=false; s.useNow(); }})()"""); await pg.wait_for_timeout(500)
        for state in ["lit", "cold"]:
            if state == "cold": await pg.evaluate("G.data.placed.find(p=>p.id==='Campfire').fuel = G.absHour - 1; 0")
            r = await pg.evaluate(f"(()=>{{ const s={Wd}; {U}.closeTalk(); const t=s.targets.find(t=>/campfire/i.test(t.label||'')); t.act(); return {U}.talkOpts.map(o=>o.label); }})()")
            print(f"{state} campfire menu:", r)
            await pg.evaluate(f"{U}.talkOpts[0].fn(); 0"); await pg.wait_for_timeout(400)
            print("  cooking at:", await pg.evaluate(f"{U}.craft ? {U}.cookAt : null"), "| fiber", await pg.evaluate("G.count('Fiber')"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
            await pg.screenshot(path=f"/home/claude/test/campcook_{state}.png")
            await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        await spawn(pg, "camp")
        r = await pg.evaluate(f"(()=>{{ const s={Wd}; {U}.closeTalk(); {U}.craft && {U}.closeCraft?.(); const t=s.targets.find(t=>t.label==='Cook at their fire'); if(!t) return 'no target: '+s.targets.filter(t=>t.label).map(t=>t.label).join(' | '); t.act(); return 'ok'; }})()")
        await pg.wait_for_timeout(400)
        print("camp:", r, "| cooking at:", await pg.evaluate(f"{U}.craft ? {U}.cookAt : null"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
