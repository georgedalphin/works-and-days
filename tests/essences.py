"""The Essences drawn as their three Aretai: the creation Aretai page (essences_creation.png), the review's line, and
the self sheet P (essences_sheet.png), then an Aretai raised with Ambrosia and the pool deepening."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width":960,"height":640}); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480,320); await pg.wait_for_timeout(300); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(1200)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation'); c.page='aretai'; c.draw();})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/essences_creation.png")
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation'); c.page='review'; c.draw();})()"); await pg.wait_for_timeout(400)
        print("review:", await pg.evaluate("game.scene.getScene('Creation').root.list.filter(o=>o.text).map(o=>o.text).filter(t=>/Earth \\d/.test(t))"))
        await b.close()
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs2 = await setup(b, 10, 3)
        await pg.evaluate(f"G.data.currencies.Ambrosia = 20; {U}.openSheet('self')"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/essences_sheet.png")
        r = await pg.evaluate(f"""(()=>{{ const before=G.essenceMax.Earth; const t=[{U}.children.list, ...{U}.children.list.filter(c=>c.list).map(c=>c.list)].flat().find(o=>o.text && /\\+1:/.test(o.text) && o.input); if(!t) return 'no button'; t.emit('pointerdown'); return [before, G.essenceMax.Earth, window._log.slice(-1)[0]]; }})()""")
        print("raised:", r)
        print("errors:", errs[:3], errs2[:3]); await b.close()
asyncio.run(main())
