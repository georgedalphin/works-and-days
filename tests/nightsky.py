"""Dec 29: the night sky behind the dawn screen, through the year (night_<month>.png), and a cloudy night."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        # (in the house, so waking needs no screen to be rebuilt in the wild)
        for (mo, day, wx, tag) in [(0, 10, "clear", "summer"), (3, 14, "clear", "autumn"), (6, 15, "clear", "winter"), (10, 2, "clear", "spring"), (4, 8, "cloudy", "cloudy")]:
            await pg.evaluate(f"""(()=>{{ G.data.month={mo}; G.data.day={day}; G.data.weather='{wx}'; G.data.nextWeather='{wx}'; const u={U}; u.closeTalk(); u.sleep(game.scene.getScene('Wild'), false); }})()""")
            await pg.wait_for_timeout(3200)
            info = await pg.evaluate(f"(()=>{{ const u={U}; const t=u.children.list.filter(o=>o.type==='Text' && o.depth===31).pop(); return t ? t.text.split('\\n').filter(l=>/night sky|stars|Pleiades|Dog Star|Arcturus|Orion|Hesiod/.test(l)).join(' | ') : 'no text'; }})()")
            print(tag, f"(month {mo}, day {day}):", info)
            if tag != "cloudy" and "night sky" not in info: bad.append(f"no sky line {tag}")
            await pg.screenshot(path=f"/home/claude/test/night_{tag}.png")
            if tag == "winter":
                lab = lambda: pg.evaluate(f"{U}.children.list.filter(o=>o.type==='Text' && o.depth===30.3).map(o=>[o.text.slice(0,12), Math.round(o.x)])")
                a = await lab(); await pg.wait_for_timeout(6000); c = await lab()
                ms = await pg.evaluate("(()=>{ const t0=performance.now(); for (let i=0;i<10;i++) window.__drawSky(); return Math.round((performance.now()-t0)/10*10)/10; })()")
                print("labels then:", a, "| 6 s later:", c, "| ms per redraw:", ms)
                if not any(x[1] > y[1] for x, y in zip(c, a)): bad.append("sky doesn't turn west")
                await pg.screenshot(path=f"/home/claude/test/night_{tag}_later.png")
            await pg.keyboard.press("Space"); await pg.wait_for_timeout(2500)
            await pg.wait_for_function(f"!{U}.modal", timeout=60000); await pg.wait_for_timeout(1500)
        print("BAD:", bad); print("ERRORS:", errs); await b.close()
asyncio.run(main())
