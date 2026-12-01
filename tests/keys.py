# The keys page: the first page of the help (H), and "The keys" in the pause menu (Esc).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if await pg.evaluate(f"{U}.help.visible"): await pg.keyboard.press("h"); await pg.wait_for_timeout(300)
        await pg.keyboard.press("h"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/keys_help.png")
        await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(300)
        print("page 2 title:", await pg.evaluate(f"{U}.help.list[1].list[0].text"))
        await pg.keyboard.press("h"); await pg.wait_for_timeout(300)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(400)
        print("pause opts:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"))
        await pg.evaluate(f"{U}.talkOpts[0].fn()"); await pg.wait_for_timeout(300)
        print("help open from pause:", await pg.evaluate(f"{U}.help.visible"), await pg.evaluate(f"{U}.help.list[1].list[0].text"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
