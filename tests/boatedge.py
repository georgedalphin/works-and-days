# Arriving by boat at a north edge where the river runs right up to the edge: you're set on water off the edge's row,
# and stay on this map (the bug: set on row 0, then rowed straight back). Then you can still row out north after a moment.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.favor.Poseidon = 12; 0")
        key0 = await pg.evaluate(f"{Wd}.key")
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, o=s.objects; s.open.N = true;
          for (let y=0;y<10;y++) for (let x=18;x<23;x++) {{ o.putTileAt(x===18||x===22?42:20, x, y); s.removeTrunk(x,y); }}
          s.player.setPosition(20*16+8, 1.5*16); G.data.boatCarry = true;
          const ok = s.landBoat(); const p = G.data.placed.find(q=>q.id==='Boat' && q.where===s.placeKey());
          s.spawnPlaced?.(p); const bo = s.placedObjs.find(q=>q.p===p); if (bo) s.boardBoat(bo, true);
          return [ok, p && [p.x, p.y], Math.round(s.player.x), Math.round(s.player.y), !!s.boat]; }})()""")
        print("landed:", r)
        await pg.wait_for_timeout(2500)
        print("still here after 2.5 s:", await pg.evaluate(f"{Wd}.key") == key0, "| y", await pg.evaluate(f"Math.round({Wd}.player.y)"))
        # row north off the edge: it should take you on now
        await pg.keyboard.down("w"); await pg.wait_for_timeout(2500); await pg.keyboard.up("w")
        await pg.wait_for_timeout(1500)
        print("rowed north:", await pg.evaluate("[G.data.wx, G.data.wy, G.data.scene]"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
