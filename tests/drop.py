# Setting things down from your pack: Drop one / Drop all in the inventory, not picked straight back up,
# taken up again by walking over them, and still there after leaving the screen and coming back.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.addItem('Stone', 5); G.addItem('Marble', 2)")
        si = await pg.evaluate("G.data.slots.findIndex(s=>s&&s.id==='Stone')")
        await pg.keyboard.press("i"); await pg.wait_for_timeout(400)
        await pg.evaluate(f"{U}.inv.drops[1].emit('pointerdown')"); print("nothing picked:", await pg.evaluate(f"{U}.inv.info.text"))
        await pg.evaluate(f"{U}.clickSlot({si})"); await pg.wait_for_timeout(200)
        print("buttons lit:", await pg.evaluate(f"{U}.inv.drops.map(t=>t.style.color).join(' ')"))
        await pg.evaluate(f"{U}.inv.drops[0].emit('pointerdown')"); await pg.wait_for_timeout(200)
        print("drop one:", await pg.evaluate("window._log.slice(-1)[0]"), "| left in pack", await pg.evaluate("G.count('Stone')"), "| still picked:", await pg.evaluate(f"{U}.held"))
        await pg.screenshot(path="/home/claude/test/drop_inventory.png")
        await pg.evaluate(f"{U}.inv.drops[1].emit('pointerdown')"); await pg.wait_for_timeout(200)
        print("drop all:", await pg.evaluate("window._log.slice(-1)[0]"), "| left in pack", await pg.evaluate("G.count('Stone')"))
        await pg.keyboard.press("i"); await pg.wait_for_timeout(1500)
        print("on the ground:", await pg.evaluate(f"JSON.stringify({Wd}.pickups.filter(p=>p.left).map(p=>[p.id,p.qty]))"), "| still in pack after standing on them:", await pg.evaluate("G.count('Stone')"))
        print("saved:", await pg.evaluate(f"JSON.stringify(G.data.dropped[{Wd}.groundKey()])"))
        await pg.screenshot(path="/home/claude/test/drop_ground.png")
        # leave east and come back
        await pg.evaluate(f"(()=>{{const s={Wd}; s.leaveFor(s.rec.wx+1, s.rec.wy, 'W');}})()") if False else None
        key = await pg.evaluate(f"{Wd}.groundKey()")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(s.objLayer().tilemap.widthInPixels-4, s.player.y); }})()"); await pg.wait_for_timeout(9000)
        print("moved to:", await pg.evaluate(f"{Wd}.groundKey()"))
        await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(4, s.player.y); }})()"); await pg.wait_for_timeout(9000)
        back = await pg.evaluate(f"{Wd}.groundKey()")
        print("back at:", back, "same:", back == key, "| lying there:", await pg.evaluate(f"JSON.stringify({Wd}.pickups.filter(p=>p.left).map(p=>[p.id,p.qty,Math.round(p.img.x),Math.round(p.img.y)]))"))
        # walk over them
        await pg.evaluate(f"(()=>{{const s={Wd}; const p=s.pickups.find(p=>p.left); s.player.setPosition(p.img.x, p.img.y-4); }})()"); await pg.wait_for_timeout(1200)
        print("picked up:", await pg.evaluate("G.count('Stone')"), "| record now:", await pg.evaluate(f"JSON.stringify(G.data.dropped[{Wd}.groundKey()])"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
