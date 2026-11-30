"""The opening help, scrolling and / ; the HUD moving down when you walk up under it; the new exits from the farm (west,
north) and the village (west) and back; and the lands next door to home being farmland, woodland or hills.
Sections (args): help, hud, exits, ring. Screenshots: /home/claude/test/ring_help_*.png, ring_hud_*.png, ring_*gate.png."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import U, Wd
SHOT = "/home/claude/test/"
Fa = "game.scene.getScene('Farm')"; Vi = "game.scene.getScene('Village')"
ACTIVE = "game.scene.getScenes(true).find(s=>s.goTo)"

async def new_game(b):
    pg = await b.new_page(viewport={"width": 960, "height": 640})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e) + " @ " + (e.stack or "")[:400]))
    await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
    await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
    if await pg.evaluate("game.scene.isActive('Creation')"): await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
    await pg.wait_for_function(f"game.scene.getScene('UI')?.help && {ACTIVE}?.player", timeout=90000); await pg.wait_for_timeout(1500)
    return pg, errs

async def goto_scene(pg, name, setup_js=""):
    await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; {U}.closeTalk(); {setup_js}; G.data.scene='{name}'; {ACTIVE}.goTo('{name}')")
    await pg.wait_for_function(f"game.scene.isActive('{name}') && game.scene.getScene('{name}').player && !game.scene.getScene('{name}').leaving", timeout=90000)
    await pg.wait_for_timeout(1500); await pg.evaluate(f"{U}.closeTalk()")

async def walk_off(pg, scene, x_js, y_js, expect):
    await pg.evaluate(f"(()=>{{const s=game.scene.getScene('{scene}'); s.player.setPosition({x_js}, {y_js}); }})()")
    await pg.wait_for_function(f"game.scene.isActive('{expect}') && game.scene.getScene('{expect}').player && !game.scene.getScene('{expect}').leaving", timeout=90000)
    await pg.wait_for_timeout(1500); await pg.evaluate(f"{U}.closeTalk()")

async def main():
    which = sys.argv[1:] or ["help", "hud", "exits", "ring"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await new_game(b)
        if "help" in which:
            print("help open at the start:", await pg.evaluate(f"{U}.help.visible"), flush=True)
            await pg.screenshot(path=SHOT + "ring_help_top.png")
            await pg.mouse.move(480, 320)
            for _ in range(8): await pg.mouse.wheel(0, 300); await pg.wait_for_timeout(60)
            await pg.wait_for_timeout(200)
            await pg.screenshot(path=SHOT + "ring_help_bottom.png")
            await pg.keyboard.press("ArrowUp"); await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=SHOT + "ring_help_page2.png")
            await pg.keyboard.press("/"); await pg.wait_for_timeout(200)
            print(" / closes:", not await pg.evaluate(f"{U}.help.visible"), "| modal", await pg.evaluate(f"{U}.modal"), flush=True)
            await pg.keyboard.press("/"); await pg.wait_for_timeout(200)
            print(" / opens:", await pg.evaluate(f"{U}.help.visible"), flush=True)
            await pg.keyboard.press("Escape"); await pg.wait_for_timeout(200)
            print(" Esc closes:", not await pg.evaluate(f"{U}.help.visible"), flush=True)
        if "hud" in which:
            await goto_scene(pg, "Farm", "G.data.entry='S'")
            await pg.evaluate(f"{Fa}.player.setPosition(6*16, 3*16)"); await pg.wait_for_timeout(1500)
            print("HUD at the top-left of the farm: flipped", await pg.evaluate(f"{U}.hudFlip"), "| left y", await pg.evaluate(f"{U}.hudL.y"), "right y", await pg.evaluate(f"{U}.hudR.y"), flush=True)
            await pg.evaluate("G.say('A message, to see where messages go while the panels are down.')"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=SHOT + "ring_hud_down.png")
            await pg.evaluate(f"{Fa}.player.setPosition(24*16, 20*16)"); await pg.wait_for_timeout(1500)
            print(" in the middle: flipped", await pg.evaluate(f"{U}.hudFlip"), flush=True)
            await pg.screenshot(path=SHOT + "ring_hud_up.png")
        if "exits" in which:
            await goto_scene(pg, "Farm", "G.data.entry='S'")
            await walk_off(pg, "Farm", "4", "23*16+8", "Wild")
            print("farm west ->", await pg.evaluate("[G.data.wx, G.data.wy, G.data.screens[G.data.wx+','+G.data.wy].terrain].join(',')"), "| at", await pg.evaluate(f"[{Wd}.player.x|0, {Wd}.player.y|0].join(',')"), flush=True)
            await walk_off(pg, "Wild", "40*16-4", f"{Wd}.player.y", "Farm")
            print(" back east -> Farm at", await pg.evaluate(f"[{Fa}.player.x/16|0, {Fa}.player.y/16|0].join(',')"), flush=True)
            await pg.evaluate(f"(()=>{{const f={Fa}; f.cameras.main.stopFollow(); f.cameras.main.centerOn(8*16, 23*16);}})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "ring_westgate.png")
            await pg.evaluate(f"{Fa}.cameras.main.startFollow({Fa}.player)")
            await walk_off(pg, "Farm", "27*16+8", "3", "Wild")
            print("farm north ->", await pg.evaluate("[G.data.wx, G.data.wy, G.data.screens[G.data.wx+','+G.data.wy].terrain].join(',')"), flush=True)
            await walk_off(pg, "Wild", f"{Wd}.player.x", "30*16-4", "Farm")
            print(" back south -> Farm at", await pg.evaluate(f"[{Fa}.player.x/16|0, {Fa}.player.y/16|0].join(',')"), flush=True)
            await pg.evaluate(f"(()=>{{const f={Fa}; f.cameras.main.stopFollow(); f.cameras.main.centerOn(27*16, 6*16);}})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "ring_northgate.png")
            await pg.evaluate(f"{Fa}.cameras.main.startFollow({Fa}.player)")
            await goto_scene(pg, "Village", "G.data.entry='N'")
            await walk_off(pg, "Village", "3", "15*16+8", "Wild")
            print("village west ->", await pg.evaluate("[G.data.wx, G.data.wy, G.data.screens[G.data.wx+','+G.data.wy].terrain].join(',')"), flush=True)
            await walk_off(pg, "Wild", "40*16-4", f"{Wd}.player.y", "Village")
            print(" back east -> Village at", await pg.evaluate(f"[{Vi}.player.x/16|0, {Vi}.player.y/16|0].join(',')"), flush=True)
            await pg.evaluate(f"(()=>{{const f={Vi}; f.cameras.main.stopFollow(); f.cameras.main.centerOn(8*16, 15*16);}})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "ring_villagewest.png")
        if "ring" in which:
            # Every ring screen, rolled fresh from wild lands (as if coming home from far away), several times over.
            counts = {}
            for trial in range(2):
                for key in ["1,0", "-1,0", "0,-1", "1,1", "-1,1", "0,2"]:
                    x, y = key.split(",")
                    await pg.evaluate(f"delete G.data.screens['{key}']; G.data.lastTerrain = [8, 11, 5, 9][{trial}]; G.data.rumors = G.data.rumors.filter(r=>r.key!=='{key}')")
                    await goto_scene(pg, "Wild", f"G.data.wx={x}; G.data.wy={y}; G.data.entry='N'; G.data.seed = G.data.seed + 7")
                    t = await pg.evaluate(f"G.data.screens['{key}'].terrain")
                    counts[t] = counts.get(t, 0) + 1
            print("ring terrains over 12 rolls:", counts, "(2 woodland, 3 farmland, 4 hills)", flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
