# A right click over a window's option closes the window and doesn't pick the option: tests/rightclick.py
# The journal (J), the mouse over its "Your quests" option: right click (closed, quests not opened), then a left click.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright

FIND = f"""(()=>{{ const u={U}; const all=[]; const walk=(o)=>{{ if (o.list) o.list.forEach(walk); if (o.type==='Text' && o.input?.enabled && /quests/i.test(o.text)) all.push(o); }};
  u.children.list.forEach(walk); const o=all[0]; if (!o) return null; const b=o.getBounds(); return [b.centerX, b.centerY, o.text]; }})()"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        for button in ["right", "left"]:
            await pg.keyboard.press("j"); await pg.wait_for_timeout(400)
            at = await pg.evaluate(FIND)
            print(button, "option at", at)
            await pg.mouse.move(at[0], at[1]); await pg.wait_for_timeout(150)
            await pg.mouse.click(at[0], at[1], button=button); await pg.wait_for_timeout(500)
            print(f"  after {button} click: panel open {await pg.evaluate(f'!!{U}.talkPanel')}, showing: {await pg.evaluate(f'{U}.talkLast.title')!r}")
            if button == "left": await pg.mouse.click(at[0], at[1], button="right"); await pg.wait_for_timeout(300)
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
