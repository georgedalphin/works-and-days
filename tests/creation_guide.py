"""The guided character creation: the opening page, each page of the guide (shots guide_<page>.png), Next blocked
until points are spent, the review (guide_review.png), clicking a review line back to its page, and beginning the
life: the choices reach the save. Also the Fates' quick path and the whole Wheel from the opening page."""
import asyncio
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
C = "game.scene.getScene('Creation')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=SHOT + "guide_intro.png")
        texts = lambda: pg.evaluate(f"{C}.root.list.filter(o=>o.type==='Text').map(o=>o.text)")
        # Make my own (Enter on the opening page now goes to the ready-made lives: tests/heroes.py).
        await pg.evaluate(f"{C}.startGuide()"); await pg.wait_for_timeout(300)
        print("page:", await pg.evaluate(f"{C}.page"))
        # Type a name.
        for _ in range(16): await pg.keyboard.press("Backspace")
        await pg.keyboard.type("Kallias"); await pg.wait_for_timeout(300)
        print("name:", await pg.evaluate(f"{C}.name"))
        await pg.screenshot(path=SHOT + "guide_name.png")
        for page in ["stage", "sign", "birth", "training", "aretai", "skills", "gift", "gods", "means", "flaws"]:
            await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
            cur = await pg.evaluate(f"{C}.page")
            if cur != page:
                print("stuck on", cur, "| note:", await pg.evaluate(f"{C}.note"))
                if cur == "aretai": await pg.evaluate(f"{C}.suggestAretai(); {C}.draw()")
                if cur == "means": await pg.evaluate(f"(()=>{{const c={C}; c.res={{Wealth:5,Health:4,Stealth:3}}; c.draw();}})()")
                await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
            if page == "sign":  # pick the Smith by clicking its card
                await pg.evaluate(f"{C}.choose(0,3)")
            if page == "aretai":
                await pg.evaluate(f"{C}.aretai.Kratos=7; {C}.draw()")
                await pg.keyboard.press("Enter"); await pg.wait_for_timeout(200)
                print("aretai over-spent, Enter -> page", await pg.evaluate(f"{C}.page"), "| note:", await pg.evaluate(f"{C}.note"))
                await pg.evaluate(f"{C}.suggestAretai(); {C}.draw()")
                print("suggested:", await pg.evaluate(f"JSON.stringify({C}.aretai)"), "left", await pg.evaluate(f"{C}.pointsLeft()"))
            await pg.screenshot(path=SHOT + f"guide_{page}.png")
            print(page, "ok" if await pg.evaluate(f"{C}.page") == page else "?")
        await pg.evaluate(f"{C}.flawList='h'; {C}.draw()"); await pg.screenshot(path=SHOT + "guide_flaws_list.png")
        await pg.evaluate(f"{C}.flawList=''; {C}.draw()")
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        print("page:", await pg.evaluate(f"{C}.page"))
        await pg.screenshot(path=SHOT + "guide_review.png")
        # A review line goes back to its page.
        await pg.evaluate(f"{C}.root.list.find(o=>o.type==='Text'&&o.text.startsWith('in ')&&o.input).emit('pointerdown',{{}},0,0,{{stopPropagation(){{}}}})")
        print("clicked the training line ->", await pg.evaluate(f"{C}.page"))
        await pg.evaluate(f"{C}.page='review'; {C}.draw()")
        # Begin.
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(3000)
        print("scene:", await pg.evaluate("G.data.scene"), "| name", await pg.evaluate("G.data.name"), "| birth", await pg.evaluate("JSON.stringify(G.data.birth)"))
        print("aretai:", await pg.evaluate("JSON.stringify(G.data.aretai)"), "| favor:", await pg.evaluate("JSON.stringify(G.data.favor)"), "| silver", await pg.evaluate("G.data.silver"))
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
