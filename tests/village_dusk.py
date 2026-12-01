"""Village folk going home at dusk: each walks to their door and goes in, and stays in (no flickering in and out).
Counts visibility flips per walker over ~4 s once dusk falls (clock = daylight - 0.3)."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd
V = "game.scene.getScene('Village')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 4, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate(f"G.data.clock=5; {Wd}.goTo('Village')")
        await pg.wait_for_function(f"{V}.scene.isActive() && {V}.player", timeout=60000)
        await pg.wait_for_timeout(1500)
        # Put everyone a step from their door, then let dusk fall; freeze the clock there.
        await pg.evaluate(f"""(()=>{{const v={V}; v.walkers.forEach(({{w}})=>{{w.sprite.setPosition(w.home[0]+20,w.home[1]+6); w.doing='idle'; w.wait=0; w.talkWith=undefined;}});
          window._clk=G.daylight-0.3; G.data.clock=window._clk; window._hold=setInterval(()=>{{G.data.clock=window._clk;}},16);
          window._flip={{}}; window._in={{}}; let n=0; const prev={{}};
          const f=()=>{{ for(const {{w}} of v.walkers) {{ const k=w.folk.name, vis=w.sprite.visible; if(prev[k]!==undefined && prev[k]!==vis) window._flip[k]=(window._flip[k]??0)+1; prev[k]=vis; window._in[k]=!vis; }} if(++n<400) requestAnimationFrame(f); }}; f(); }})()""")
        await pg.wait_for_timeout(9000)
        flips = await pg.evaluate("window._flip"); inside = await pg.evaluate("window._in")
        n = await pg.evaluate(f"{V}.walkers.length")
        bad = {k: c for k, c in flips.items() if c > 1}
        print(f"walkers {n}, gone in {sum(1 for v in inside.values() if v)}, flickering (more than one flip): {bad or 'none'}")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
