"""The HUD on coming out of the house: traced frame by frame, it must stay up (hudFlip false, hudL.y 0) while the camera glides in."""
import asyncio, sys
sys.path.insert(0, '/home/claude/works-and-days/tests')
from playwright.async_api import async_playwright
import importlib.util
spec = importlib.util.spec_from_file_location("hr", "/home/claude/works-and-days/tests/homering.py")
src = open("/home/claude/works-and-days/tests/homering.py").read().replace("asyncio.run(main())", "")
ns = {}; exec(compile(src, "hr", "exec"), ns)
U = ns["U"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await ns["new_game"](b)
        print("scene", await pg.evaluate("G.data.scene"), "flip", await pg.evaluate(f"{U}.hudFlip"), "hudL.y", await pg.evaluate(f"{U}.hudL.y"))
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false")
        await pg.evaluate("window._trace=[]; const u=game.scene.getScene('UI'); const f0=u.placeHud.bind(u); u.placeHud=()=>{ f0(); const p=u.playScene(); let sy=null; if(p&&p.player){const c=p.cameras.main; sy=Math.round((p.player.y-c.worldView.y)*c.zoom)+','+Math.round((p.player.x-c.worldView.x)*c.zoom);} window._trace.push((p?p.scene.key:'-')+' '+u.hudFlip+' '+Math.round(u.hudL.y)+' '+sy); }; 0")
        await pg.wait_for_timeout(1000)
        print(await pg.evaluate("window._trace.slice(-3)"))
        # leave the house
        await pg.evaluate("window._trace=[]; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_timeout(6000)
        t = await pg.evaluate("window._trace")
        prev=None
        for x in t:
            if x!=prev: print(x)
            prev=x
        await b.close()
asyncio.run(main())
