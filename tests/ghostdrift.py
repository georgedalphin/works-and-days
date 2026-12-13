# A grieving shade drifts about where it rose: positions over 30 s of game time (spread, farthest from its start).
import asyncio, sys, math
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.clock = G.daylight + 2; const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ghosts.clear(); s.arrivals=[];
          window.GHOST_WAY='mourn'; s.player.setPosition(250,240); const a=s.makeCreature('eidolon', 380, 240); a.appeased=true; a.rolled=true; window._g=a; }})()""")
        pts = []; t0 = await pg.evaluate(f"{Wd}.time.now")
        for i in range(900):
            await pg.wait_for_timeout(100)
            x, y, t = await pg.evaluate(f"[window._g.sprite.x, window._g.sprite.y, {Wd}.time.now]")
            if i % 10 == 0: pts.append((round(x), round(y)))
            if t - t0 > 30000: break
        far = max(math.hypot(x - 380, y - 240) for x, y in pts)
        steps = [math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1]) for i in range(len(pts)-1)]
        print("positions:", pts[:12], "…"); print(f"farthest from where it rose: {far:.0f} px | moving in {sum(1 for s in steps if s > 1)} of {len(steps)} samples | way:", await pg.evaluate(f"{Wd}.ghosts.get(window._g)?.way"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
