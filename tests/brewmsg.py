# The mortar: brewing with the real mouse; with Earth spent, the refusal shows under the window (shots brew_fresh/brew_spent.png).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.addItem('Mortar',1); G.addItem('Yarrow',3); G.addItem('Sage',2); G.data.selected = G.data.slots.findIndex(s=>s&&s.id==='Mortar'); 0")
        S = "game.scene.getScenes(true).find(s=>s.brewCtx)"
        for trial in ["fresh", "spent"]:
            if trial == "spent": await pg.evaluate("G.essence.Fire = 0; G.essence.Earth = 0; 0")
            else: await pg.evaluate("G.essence={...G.essenceMax}; G.data.fatigue=0; 0")
            await pg.evaluate(f"{U}.openBrew({S}.brewCtx())"); await pg.wait_for_timeout(300)
            # click the first two herb rows, then the button, with the real mouse
            for name in ["Yarrow", "Yarrow"]:
                pos = await pg.evaluate(f"(()=>{{ const t={U}.craft.list.find(o=>o.text && o.text.startsWith('{name}')); const m=t.getBounds(); return [m.centerX, m.centerY]; }})()")
                await pg.mouse.click(pos[0], pos[1]); await pg.wait_for_timeout(200)
            print(trial, "mortar:", await pg.evaluate(f"JSON.stringify({U}.mortar)"))
            pos = await pg.evaluate(f"(()=>{{ const t={U}.craft.list.find(o=>o.text && o.text.includes('Grind and brew')); const m=t.getBounds(); return [m.centerX, m.centerY, t.input?.enabled]; }})()")
            print("  button at", pos)
            await pg.evaluate("window._log=[]")
            await pg.mouse.click(pos[0], pos[1]); await pg.wait_for_timeout(500)
            print("  after click mortar:", await pg.evaluate(f"JSON.stringify({U}.mortar)"), "| log:", await pg.evaluate("window._log"))
            await pg.screenshot(path=f"/home/claude/test/brew_{trial}.png")
            await pg.evaluate(f"{U}.closeCraft ? {U}.closeCraft() : {U}.craft.destroy()")
        print(errs); await pg.close()
asyncio.run(main())
