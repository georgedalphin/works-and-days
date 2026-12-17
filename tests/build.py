"""Build A and B (Dec 17): creation's "Who are you?" page with each chosen (the Build row of two pictures, clicked with
the mouse), the life begun with build B (saved), the player and village women drawn in it. Shots build_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{ const c = game.scene.getScene('Creation'); c.startGuide ? c.startGuide() : 0; c.page = 'name'; c.name = 'Kallias'; c.draw(); })()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/build_creation_a.png")
        # click build B's picture with the mouse
        xy = await pg.evaluate("(()=>{ const c = game.scene.getScene('Creation'); const im = c.children.list.flatMap(o => o.list ?? [o]).find(o => o.texture && o.texture.key === 'creation_build_b'); const r = game.canvas.getBoundingClientRect(), k = r.width / game.canvas.width; return [r.left + im.x * k, r.top + im.y * k]; })()")
        await pg.mouse.click(xy[0], xy[1]); await pg.wait_for_timeout(400)
        print("chosen:", await pg.evaluate("game.scene.getScene('Creation').look.build"))
        await pg.screenshot(path="/home/claude/test/build_creation_b.png")
        await pg.evaluate("(()=>{ const c = game.scene.getScene('Creation'); for (const a of Object.keys(c.aretai)) c.aretai[a] = 3; c.finish(); })()"); await pg.wait_for_timeout(3500)
        print("saved:", await pg.evaluate("G.data.look"))
        await pg.evaluate("(()=>{ G.data.scene = 'Village'; const s = game.scene.getScenes(true).find(s => s.goTo); s.leaving = false; s.goTo('Village'); })()"); await pg.wait_for_timeout(3000)
        await pg.keyboard.press("h"); await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{ const s = game.scene.getScene('Village'); s.player.setPosition(330, 260); s.cameras.main.setZoom(4); s.cameras.main.centerOn(330, 250); })()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="/home/claude/test/build_village.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
