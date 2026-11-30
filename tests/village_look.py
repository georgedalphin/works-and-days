import asyncio, sys
from playwright.async_api import async_playwright
U="game.scene.getScene('UI')"; V="game.scene.getScene('Village')"
SHOT="/home/claude/test/"
async def main():
    clock = float(sys.argv[1]) if len(sys.argv) > 1 else 10
    tag = sys.argv[2] if len(sys.argv) > 2 else "day"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width":960,"height":640})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)+" @ "+(e.stack or "")[:600]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480,320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("game.scene.isActive('Creation')"): await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()"); await pg.wait_for_timeout(1800)
        await pg.evaluate(f"G.data.clock={clock} >= 20 ? G.daylight + 2 : {clock}; G.data.entry='N'; {U}.help.setVisible(false); {U}.modal=false; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')")
        await pg.wait_for_timeout(4000)
        await pg.evaluate(f"(()=>{{const c={V}.cameras.main; c.stopFollow(); c.setZoom(1.5); c.centerOn(320,240); game.scene.getScene('UI').scene.setVisible(false); }})()")
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=SHOT+f"village_{tag}_full.png")
        await pg.evaluate(f"(()=>{{const c={V}.cameras.main; c.setZoom(3); c.centerOn(330,240); }})()")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=SHOT+f"village_{tag}_square.png")
        await pg.evaluate(f"(()=>{{const c={V}.cameras.main; c.setZoom(3); c.centerOn(160,370); }})()")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=SHOT+f"village_{tag}_inn.png")
        print("houses:", await pg.evaluate(f"{V}.households.map(h=>h.house.tx+','+h.house.ty+' '+h.house.key).join(' | ')"))
        print("errors", errs[:3])
        await b.close()
asyncio.run(main())
