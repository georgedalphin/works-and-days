"""Dec 27: rowing off every edge of an open-sea map (George: can't leave ocean maps east or west by boat)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from nymphs import visit
from playwright.async_api import async_playwright
KEY = {"W": "a", "E": "d", "N": "w", "S": "s"}
SEA = "{terrain:6,special:false,cleared:[]}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.favor.Poseidon = 12; G.data.weather='clear'; G.data.nextWeather='clear'; 0")
        for side in ["W", "E", "N", "S"]:
            await visit(pg, 9, 9, SEA, "G.data.boatCarry = true;")
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.arrivedAt=-1e9; const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop();
              if (!s.boat && p0) {{ s.spawnPlaced?.(p0); const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }}
              const o=s.objects; return [s.isSea, !!s.boat, Math.round(s.player.x), Math.round(s.player.y), JSON.stringify(s.open), s.physics.world.bounds.x, s.physics.world.bounds.width, o.layer.width]; }})()""")
            print(side, "start", r)
            await pg.keyboard.down(KEY[side])
            for _ in range(30):
                await pg.wait_for_timeout(500)
                pos = await pg.evaluate(f"[G.data.wx, G.data.wy, Math.round({Wd}.player.x), Math.round({Wd}.player.y), Math.round({Wd}.player.body.velocity.x), Math.round({Wd}.player.body.velocity.y)]")
                if (pos[0], pos[1]) != (9, 9): break
            await pg.keyboard.up(KEY[side])
            print(side, "→", pos, "moved" if (pos[0], pos[1]) != (9, 9) else "STUCK")
            if (pos[0], pos[1]) == (9, 9): bad.append(side)
            await pg.wait_for_timeout(1500)
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
