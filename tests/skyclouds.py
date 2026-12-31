"""Dec 31: night-sky clouds drift smoothly one way at the day's wind, no jumping. Each 120 ms redraw (1/125 sky-hour)
should change only a small share of the sky; a windy night moves them faster than a still one."""
import asyncio, sys, base64
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
JS = """(([h0, dh, cloud, wind]) => { const u = game.scene.getScene('UI'); const grab = (h) => { __skyAt(h, cloud, wind); return u.textures.get('nightsky').getContext().getImageData(0, 0, 960, 560).data; };
  const a = grab(h0), b = grab(h0 + dh); let diff = 0, n = 0; for (let i = 0; i < a.length; i += 16) { n++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]) > 24) diff++; } return diff / n; })"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        tick = 0.12 / 15
        for wind in (0.05, 0.35, 1.0):
            d = await pg.evaluate(JS, [1.0, tick, 0.9, wind]); d10 = await pg.evaluate(JS, [1.0, tick * 10, 0.9, wind])
            print(f"wind {wind}: changed per tick {d:.3%}, per 10 ticks {d10:.3%}")
            if d > 0.06: bad.append(f"jumpy at wind {wind}")
        # frames for the eye: three moments a few seconds apart on a windy night
        imgs = []
        for h in (1.0, 1.2, 1.4):
            await pg.evaluate(f"__skyAt({h}, 0.9, 1)")
            url = await pg.evaluate("game.scene.getScene('UI').textures.get('nightsky').getSourceImage().toDataURL()")
            open(f"/home/claude/test/sky_{h}.png", "wb").write(base64.b64decode(url.split(",")[1]))
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
