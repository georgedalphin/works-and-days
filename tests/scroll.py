"""Scrolling windows: a long journal (many rumors), and the workbench's recipes. Opens each, shows the bar, scrolls with
the wheel and the keys, checks that hidden rows don't take clicks and that a recipe scrolled into view can be made.
Screenshots: /home/claude/test/scroll_journal_top.png, _bottom.png, scroll_craft_top.png, _bottom.png."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U
SHOT = "/home/claude/test/"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 2, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        # a long journal
        await pg.evaluate("for (let i=0;i<26;i++) G.data.rumors.push({key:(i%7-3)+','+(i%5-2), terrain:[1,2,4,5,9,10][i%6], from:'theron', day:1})")
        await pg.evaluate(f"{U}.openJournal()"); await pg.wait_for_timeout(500)
        print("journal: scroller", await pg.evaluate(f"!!{U}.scroller"), "| text lines", await pg.evaluate(f"{U}.talkLast.text.split('\\n').length"), flush=True)
        await pg.screenshot(path=SHOT + "scroll_journal_top.png")
        await pg.mouse.move(480, 300)
        for _ in range(6): await pg.mouse.wheel(0, 200); await pg.wait_for_timeout(80)
        print(" after the wheel: offset", await pg.evaluate(f"{U}.scroller.offset"), flush=True)
        await pg.keyboard.press("End"); await pg.wait_for_timeout(200)
        print(" End: offset", await pg.evaluate(f"{U}.scroller.offset"), flush=True)
        await pg.screenshot(path=SHOT + "scroll_journal_bottom.png")
        await pg.keyboard.press("Home"); await pg.wait_for_timeout(100)
        print(" Home: offset", await pg.evaluate(f"{U}.scroller.offset"), "| goodbye still works:", end=" ", flush=True)
        await pg.keyboard.press("1"); await pg.wait_for_timeout(200)
        print(await pg.evaluate(f"!{U}.talkPanel && !{U}.scroller"), flush=True)
        # the workbench
        await pg.evaluate("['Wood','Stone','Copper','Fiber','Clay','Hide'].forEach(id=>G.addItem(id, 60))")
        await pg.evaluate(f"{U}.openCraft('workbench')"); await pg.wait_for_timeout(500)
        n = await pg.evaluate(f"{U}.craft && {U}.scroller ? {U}.scroller.offset : -1")
        rows = await pg.evaluate("RECIPES_N = 0")  if False else None
        print("workbench: scroller", await pg.evaluate(f"!!{U}.scroller"), "offset", n, flush=True)
        await pg.screenshot(path=SHOT + "scroll_craft_top.png")
        hidden = await pg.evaluate(f"(()=>{{ const c=[...{U}.children.list].filter(o=>o.type==='Container' && o.mask); return c[0].list.filter(o=>o.input).map(o=>o.text.split('  ')[0]+':'+o.input.enabled).join(', '); }})()")
        print(" clickable rows:", hidden, flush=True)
        await pg.mouse.move(480, 300)
        for _ in range(30): await pg.mouse.wheel(0, 200); await pg.wait_for_timeout(50)
        print(" after the wheel: offset", await pg.evaluate(f"{U}.scroller.offset"), flush=True)
        await pg.screenshot(path=SHOT + "scroll_craft_bottom.png")
        last = await pg.evaluate(f"(()=>{{ const c=[...{U}.children.list].filter(o=>o.type==='Container' && o.mask)[0]; const t=c.list.filter(o=>o.input && o.input.enabled).pop(); const name=t.text.split('  ')[0]; t.emit('pointerdown'); return name; }})()")
        await pg.wait_for_timeout(300)
        print(" made the last visible recipe:", last, "|", await pg.evaluate("G.messages.slice(-1)[0].text"), "| offset kept", await pg.evaluate(f"{U}.scroller.offset"), flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
