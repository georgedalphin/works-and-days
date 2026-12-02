# Darker nights, by the moon, and firelight cutting through them: a torch held, a campfire. Shots night_*.png and a sheet.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.evaluate("G.addItem('Torch',2); 0")
        S = "game.scene.getScenes(true).find(s=>s.player)"
        shots = []
        for name, clock, moon, torch in [("dusk", "G.daylight+0.4", "Full moon", False), ("full", "G.daylight+2.5", "Full moon", False), ("new", "G.daylight+2.5", "New moon", False), ("new_torch", "G.daylight+2.5", "New moon", True)]:
            await pg.evaluate(f"""(()=>{{ Object.defineProperty(G, 'moon', {{ get: () => '{moon}', configurable: true }}); G.data.clock={clock};
              G.data.selected = {'G.data.slots.findIndex(s=>s&&s.id==="Torch")' if torch else 'G.data.slots.findIndex(s=>!s)'}; }})()"""); await pg.wait_for_timeout(700)
            a = await pg.evaluate(f"(()=>{{ const u={U}; return [u.shade.fillAlpha, u.nightRT.visible] }})()")
            await pg.screenshot(path=f"/home/claude/test/night_{name}.png"); shots.append((name, a))
        print(shots)
        W = Image.new("RGB", (960, 640))
        for i, (n, _) in enumerate(shots): W.paste(Image.open(f"/home/claude/test/night_{n}.png").resize((480, 320)), ((i % 2) * 480, (i // 2) * 320))
        W.save("/home/claude/test/night_sheet.png"); print("ERRORS:", errs); await b.close()
asyncio.run(main())
