# Studying copper ore (tile ORE 23): in the wild and in a cave, Q names copper ore, not limestone. tests/orestudy.py
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
C = "game.scene.getScene('Cave')"
ORE = 23
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        print("wild, facing ore:", await pg.evaluate(f"(()=>{{ const s={Wd}; const [x,y]=s.facingTile(); s.objects.putTileAt({ORE}, x, y); s.cursorMode=false; return s.subjectAt(); }})()"))
        await pg.evaluate("G.data.anchors.cave='1,0'; G.data.caves['1,0']={type:'common',boss:'appeased',hoard:false,mined:{}}; G.data.cave={key:'1,0',level:1}; G.data.entry=''; G.data.px=-1; G.data.light.on=true; game.scene.getScenes(true).find(s=>s.goTo).goTo('Cave')")
        for _ in range(60):
            await pg.wait_for_timeout(500)
            if await pg.evaluate(f"game.scene.isActive('Cave') && !!{C}.player?.active"): break
        await pg.wait_for_timeout(1500)
        r = await pg.evaluate(f"(()=>{{ const c={C}; const [x,y]=c.facingTile(); c.objects.putTileAt({ORE}, x, y); c.placeCrag?.(x,y); c.cursorMode=false; G.data.fatigue=0; G.essence={{...G.essenceMax}}; const sub=c.subjectAt(); c.studyNow(); return sub; }})()")
        await pg.wait_for_timeout(1500)
        print("cave, facing ore:", r, "|", await pg.evaluate("window._log.slice(-2).join(' / ')"))
        print("copper lore tier:", await pg.evaluate("G.lore('copper')"), "| facts:", await pg.evaluate("JSON.stringify(G.data.lore.facts?.copper ?? null)"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
