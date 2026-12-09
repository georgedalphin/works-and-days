"""A nymphs' grotto: its nymphs (dryad, naiad, oread sprites) idling about the mouth, sampled; one wading in the pool at a time; shot grotto.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await visit(pg, 5, 4, "{terrain:2,special:false,feature:'Wild wood',cleared:[]}", "window.NYMPH_PCT=0; window.LAIR_PCT=100; window.LAIR_KIND='grotto';")
        print("lair:", await pg.evaluate(f"[G.data.screens['5,4'].lair?.id, {Wd}.lairFolk.map(f=>f.texture.key)]"))
        seen, baths = {}, 0
        start = await pg.evaluate(f"{Wd}.lairFolk.map(f=>[Math.round(f.x),Math.round(f.y)])")
        for i in range(36):
            st = await pg.evaluate(f"{Wd}.lairFolk.map(f=>f.getData('idle').st+':'+f.frame.name)")
            for x in st: seen[x] = seen.get(x, 0) + 1
            baths = max(baths, sum(1 for x in st if x.startswith("bathe")))
            if i == 18:
                await pg.evaluate(f"(()=>{{const s={Wd}, f=s.lairFolk[0]; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(f.getData('idle').hx, f.getData('idle').hy - 16); }})()")
                await pg.wait_for_timeout(200); await pg.screenshot(path="/home/claude/test/grotto.png")
            await pg.wait_for_timeout(300)
        end = await pg.evaluate(f"{Wd}.lairFolk.map(f=>[Math.round(f.x),Math.round(f.y)])")
        print("states seen:", seen); print("most bathing at once:", baths); print("moved:", start, "->", end)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
