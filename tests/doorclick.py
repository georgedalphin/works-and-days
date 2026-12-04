"""The home's door answers a click on its upper squares as well as its lower ones (cursor mode, standing below it)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
        await pg.wait_for_function(f"{U}?.help", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=60000); await pg.wait_for_timeout(2500)
        for lvl in [0, 2]:
            await pg.evaluate(f"(()=>{{ const s={F}; G.data.homeLevel={lvl}; s.player.setPosition(384, 170); s.player.body.reset(384, 170); }})()"); await pg.wait_for_timeout(400)
            out = []
            for tx, ty in [[23,11],[24,11],[23,10],[24,10],[23,9],[24,9],[23,8],[24,8]]:
                sx, sy = await pg.evaluate(f"(()=>{{ const c={F}.cameras.main, r=game.canvas.getBoundingClientRect(), k=r.width/960; return [r.left+((({tx}*16+8)-c.worldView.x)*c.zoom)*k, r.top+((({ty}*16+8)-c.worldView.y)*c.zoom)*k]; }})()")
                await pg.mouse.move(sx, sy); await pg.wait_for_timeout(120)
                t = await pg.evaluate(f"(()=>{{ const s={F}; const t=s.findTarget(); return (s.cursorMode?'':'(no cursor) ')+(t?t.label:'-'); }})()")
                out.append(f"{tx},{ty}:{t}")
            print(f"level {lvl}:", " | ".join(out))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
