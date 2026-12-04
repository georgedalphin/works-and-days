"""The hut's door: walking up into it (W held) no longer takes you in; E at the door does."""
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
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=60000); await pg.wait_for_timeout(2500)
        door = await pg.evaluate(f"(()=>{{ const t={F}.targets.find(t=>t.label==='Enter the hut'); return [t.x, t.y]; }})()")
        await pg.evaluate(f"(()=>{{ const s={F}; s.player.setPosition({door[0]}, {door[1]}+30); s.player.body.reset({door[0]}, {door[1]}+30); }})()")
        await pg.keyboard.down("w"); await pg.wait_for_timeout(2500); await pg.keyboard.up("w"); await pg.wait_for_timeout(800)
        print("walked into the door: farm active", await pg.evaluate(f"{F}.scene.isActive()"), "| house active", await pg.evaluate("game.scene.isActive('House')"), "| player y", await pg.evaluate(f"Math.round({F}.player.y)"), "door y", door[1])
        print("target label now:", await pg.evaluate(f"{F}.focus?.label ?? {F}.nearest?.label ?? '?'"))
        await pg.keyboard.press("e"); await pg.wait_for_timeout(4000)
        print("pressed E: house active", await pg.evaluate("game.scene.isActive('House')"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
