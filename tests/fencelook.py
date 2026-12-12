# Fences up close: the farm's goat pen, and a farmstead's fold (zoom 4); and the fences sheet at 8x.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
Fa = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.entry='S'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fa}.player?.active", timeout=60000); await pg.wait_for_timeout(800)
        await pg.evaluate(f"(()=>{{const s={Fa}; G.data.clock=9; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(17.5*16, 17.5*16); {U}.help.setVisible(false);}})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/fence_pen.png")
        print("farm fence imgs:", await pg.evaluate(f"{Fa}.fenceImgs.length"), "frames:", await pg.evaluate(f"[...new Set({Fa}.fenceImgs.map(i=>i.frame.name))]"))
        # the sheet
        await pg.evaluate("""(()=>{ const img=game.textures.get('fences').getSourceImage(); const c=document.createElement('canvas'); c.width=img.width*6; c.height=img.height*6; c.id='sheet'; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.fillStyle='#6f8a3a'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height); c.style.cssText='position:fixed;left:0;top:0;z-index:99'; document.body.appendChild(c); })()""")
        await pg.locator("#sheet").screenshot(path="/home/claude/test/fence_sheet.png")
        # wild: a vegetable garden (now open beds), and a flock farmstead's fold
        N = [0]
        async def visit(rec, tag, centre):
            N[0] += 1; k = f"{N[0]},5"
            await pg.evaluate(f"""(()=>{{ G.data.screens['{k}']={rec}; window.WILDFOLK_PCT=0; G.data.wx={N[0]}; G.data.wy=5; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=9; game.scene.getScenes(true).find(s=>s.player).goTo('Wild'); }})()""")
            for _ in range(60):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"{Wd}.key==='{k}' && !!{Wd}.player?.active"): break
            await pg.wait_for_timeout(1200)
            c = await pg.evaluate(centre)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn({c[0]}, {c[1]}); {U}.help.setVisible(false);}})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f"/home/claude/test/fence_{tag}.png")
            print(tag, "fence imgs:", await pg.evaluate(f"{Wd}.fenceImgs.length"), "| garden depth:", await pg.evaluate(f"{Wd}.children.list.filter(o=>o.texture?.key==='v_garden').map(o=>o.depth)"))
            return c
        c = await visit("{terrain:3,special:false,feature:'Vegetable garden',cleared:[]}", "garden", f"[{Wd}.lm.x*16+8, {Wd}.lm.y*16+8]")
        # walk into the garden from below: through where its fence used to be
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.startFollow(s.player); s.player.setPosition({c[0]}, {c[1]}+80);}})()")
        await pg.keyboard.down("w"); await pg.wait_for_timeout(2500); await pg.keyboard.up("w")
        y = await pg.evaluate(f"{Wd}.player.y")
        print("walked up from", c[1]+80, "to", round(y), "(garden centre", c[1], ") | player depth over garden:", await pg.evaluate(f"{Wd}.player.depth > 2"))
        await pg.screenshot(path="/home/claude/test/fence_garden_in.png")
        await visit("{terrain:3,special:false,feature:'Wheat field',cleared:[],farm:{tx:14,ty:8,w:19,h:11,kind:'flock',second:'herbs',size:'medium',seed:7,rel:0}}", "fold", f"[(14+12)*16, (8+5)*16]")
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
