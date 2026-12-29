"""Dec 29: a human death you see moves you a quarter of a Pathos (a man slain in front of you); a beast's does not."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        async def death(kind):
            p0 = await pg.evaluate("(G.data.currencies.Pathos||0) + (G.data.pathosPart||0)")
            ok = await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.makeCreatureAt('{kind}', s.player.x+60, s.player.y); if(!a) return false; s.slay(a); return true; }})()")
            await pg.wait_for_timeout(2500)
            p1 = await pg.evaluate("(G.data.currencies.Pathos||0) + (G.data.pathosPart||0)")
            return ok, round(p1 - p0, 3)
        h = await death("hoplite"); w = await death("wolf"); print("hoplite:", h, "wolf:", w, await pg.evaluate("window._log.filter(l=>/dying/.test(l))"))
        if h != (True, 0.25): bad.append(f"hoplite {h}")
        if w[1] != 0: bad.append(f"wolf {w}")
        print("ERRS", errs[:3]); print("BAD", bad); await b.close()
asyncio.run(main())
