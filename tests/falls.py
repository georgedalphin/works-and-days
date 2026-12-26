"""Dec 26: skulls where you fell (world and map, older ones fainter); the time panel throbs before you drop at night."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from katabasis import go
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(320, 240); s.struckDown('a test blow'); }})()")
        await pg.wait_for_timeout(1500); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(800)
        print("falls:", await pg.evaluate("JSON.stringify(G.data.falls)"))
        # two older falls on the same ground, a little apart
        await pg.evaluate("G.data.falls.push({key:'w:3,0', x:360, y:250, day:G.dayNumber-3, by:'the wolf'}, {key:'w:3,0', x:290, y:270, day:G.dayNumber-9, by:'the boar'}); 0")
        await go(pg, "Wild", "G.data.wx=3;G.data.wy=0;G.data.entry='W';G.data.scene='Wild'; G.data.clock=3; G.data.vitality=G.vitalityMax")
        await pg.wait_for_timeout(1500)
        print("skulls:", await pg.evaluate(f"{Wd}.children.list.filter(o=>o.texture?.key==='fallskull').map(o=>[o.x,o.y,o.alpha])"))
        print("targets:", await pg.evaluate(f"{Wd}.targets.filter(t=>t.label==='Where you fell').length"))
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(330, 290); s.cameras.main.setZoom(5); }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/falls_world.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); const u={U}; u.help?.setVisible(false); u.modal=false; u.openMap(); }})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/falls_map.png")
        await pg.evaluate(f"{U}.mapClose?.()")
        # the throb: half an hour before collapse
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; G.data.clock = G.collapseClock - 0.5; 0")
        cols = []
        for i in range(8):
            await pg.wait_for_timeout(170)
            cols.append(await pg.evaluate(f"[{U}.hudBox.fillColor.toString(16), {U}.timeText.style.color]"))
            if i == 3: await pg.screenshot(path="/home/claude/test/falls_throb.png", clip={"x":0,"y":0,"width":440,"height":120})
        print("throb:", cols)
        print("said:", [t for t in await pg.evaluate("window._log") if "eyes" in t])
        await pg.evaluate("G.data.clock = 3; 0"); await pg.wait_for_timeout(300)
        print("day:", await pg.evaluate(f"[{U}.hudBox.fillColor.toString(16), {U}.throbbing]"))
        print("ERRS", errs); await b.close()
asyncio.run(main())
