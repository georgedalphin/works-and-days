# O: your quests in one window (UIScene.openQuests): empty, then with a request, a god's ask, an errand, a wonder under way;
# O toggles it, and the journal's button opens it. Shot quests.png.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.keyboard.press("o"); await pg.wait_for_timeout(300)
        print("empty:", await pg.evaluate(f"{U}.talkLast.title + ' | ' + {U}.talkLast.text"))
        await pg.keyboard.press("o"); await pg.wait_for_timeout(300)
        print("closed by O:", not await pg.evaluate(f"!!{U}.talkPanel"))
        await pg.evaluate("""(()=>{ G.data.requests.push({id:1, from:'theron', kind:'bring', item:'Wheat', qty:4, why:'', silver:12, posted:G.dayNumber, due:G.dayNumber+3});
          G.data.divine.quests.Artemis = {item:'Meat', qty:2}; G.addItem('Meat',1);
          G.data.wonders.work = {wid:'keen', item:'spear', done:1, of:3, last:G.dayNumber}; })()""")
        await pg.keyboard.press("j"); await pg.wait_for_timeout(300)
        print("journal options:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"))
        await pg.evaluate(f"{U}.talkOpts.find(o=>/quests/.test(o.label)).fn()"); await pg.wait_for_timeout(300)
        print("quests:\n" + await pg.evaluate(f"{U}.talkLast.text"))
        await pg.screenshot(path="/home/claude/test/quests.png")
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
