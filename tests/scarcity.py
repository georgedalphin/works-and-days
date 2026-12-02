# Wildflowers vs the wild poppy; how many plants, glints and finds a screen holds. Run on an old build (git stash) to compare.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        print("lore:", await pg.evaluate("[window.LORE?.wildflowers?.name, window.LORE?.poppy?.name, window.LORE?.poppy?.rarity]"),
              "| flowers tile subject:", await pg.evaluate(f"(()=>{{ const s={Wd}; const L=s.objLayer(); L.putTileAt(12, 20, 20); s.player.setPosition(20*16+8, 21*16+4); s.facing=3; return s.subjectAt ? s.subjectAt() : '?'; }})()"))
        await pg.evaluate("G.data.month = 11; 0")
        tot = {"spots": 0, "scarce": 0, "glint": 0, "kinds": 0}
        n = 0
        for i, ter in enumerate([1, 1, 3, 3, 2, 2, 4, 9, 10, 1, 3, 2]):
            k = f"{i+2},7"
            await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.screens['{k}']={{terrain:{ter},special:false,feature:'Stone outcrop',cleared:[]}}; G.data.wx={i+2}; G.data.wy=7; G.data.entry='W'; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
            for _ in range(60):
                await pg.wait_for_timeout(400)
                if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
            await pg.wait_for_timeout(800)
            r = await pg.evaluate(f"(()=>{{ const s={Wd}; const ids=s.spots.map(p=>p.def.id); return {{spots: ids.length, kinds: new Set(ids).size, scarce: ids.filter(id=>window.LORE[id] && window.LORE[id].rarity!=='Common').length, glint: s.targets.some(t=>t.label==='Something glints here') ? 1 : 0, poppy: ids.includes('poppy')}}; }})()")
            for kk in tot: tot[kk] += r[kk]
            n += 1
        print(f"over {n} screens:", tot, "| per screen: spots %.1f, scarce %.2f" % (tot["spots"] / n, tot["scarce"] / n))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
