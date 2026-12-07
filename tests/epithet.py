"""The review page's epithet: shots for a default life, and the words for a few made-up lives."""
import asyncio
from playwright.async_api import async_playwright
C = "game.scene.getScene('Creation')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(1200)
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        epi = f"{C}.root.list.filter(o=>o.type==='Text' && o.style.fontStyle==='italic').map(o=>o.text)"
        cases = [
          ("default", "c.suggestAretai(); c.res={Wealth:5,Health:4,Stealth:3}"),
          ("farmer, Demeter", "c.picks[3]=2; c.favor={Demeter:3, Ares:-2}; c.suggestAretai()"),
          ("child warrior", "c.setStage?c.setStage(0):(c.stage=0); c.picks[3]=10; c.favor={Ares:2, Athena:2}; c.suggestAretai()"),
          ("four tied", "c.picks[3]=2; c.picks[0]=0; c.favor={Athena:1, Ares:1, Hera:1, Apollo:1}; c.suggestAretai()"),
          ("two above", "c.picks[3]=2; c.picks[0]=0; c.favor={Athena:2, Ares:2, Hera:1}; c.suggestAretai()"),
          ("old scholar", "c.setStage?c.setStage(9):(c.stage=9); c.picks[3]=5; c.favor={Athena:4, Hermes:-1, Poseidon:-1}; c.suggestAretai()"),
        ]
        for tag, js in cases:
            await pg.evaluate(f"(()=>{{const c={C}; {js}; c.name='Kallias'; c.page='review'; c.draw();}})()"); await pg.wait_for_timeout(300)
            print(tag, "->", await pg.evaluate(epi))
            await pg.screenshot(path=f"/home/claude/test/epithet_{tag.split(',')[0].replace(' ','_')}.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
