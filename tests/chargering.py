"""The held blow's ring round your head (quarter, half, almost, full twice), then the Vitality pie under you (full: none;
hurt to 60%, fading, gone; hurt to 25% at two moments of its throb). Shots chargering_*.png, cropped round you."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
from PIL import Image
Wd = "game.scene.getScene('Wild')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3)
        await pg.evaluate(f"(()=>{{const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; if(!G.count('sword')) G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='sword'); s.cameras.main.setZoom(6); }})()")
        await pg.wait_for_timeout(500)
        # freeze the clock of the charge to sample exact moments
        shots = []
        for tag, held in [("quarter", 140), ("half", 280), ("almost", 480), ("full_a", 600), ("full_b", 830)]:
            await pg.evaluate(f"(()=>{{const s={Wd}; s.chargeBy='key'; s.chargeAt=performance.now()-{held}; }})()")
            await pg.keyboard.down(" ")  # keep the key held so it isn't let go
            await pg.evaluate(f"(()=>{{const s={Wd}; s.chargeAt=performance.now()-{held}; }})()")
            await pg.wait_for_timeout(40)
            path = f"/home/claude/test/chargering_{tag}.png"; await pg.screenshot(path=path)
            await pg.keyboard.up(" "); await pg.evaluate(f"{Wd}.chargeAt=0"); await pg.wait_for_timeout(500)
            shots.append(path)
        for tag, setup_js, wait in [("vit_full", "G.data.vitality=G.vitalityMax", 300), ("hurt_60", "G.data.vitality=Math.round(G.vitalityMax*0.6)", 120), ("fading", "", 2100), ("gone", "", 900), ("hurt_25a", "G.data.vitality=Math.round(G.vitalityMax*0.25)", 120), ("hurt_25b", "", 450)]:
            await pg.evaluate(f"(()=>{{const s={Wd}; {setup_js}; }})()"); await pg.wait_for_timeout(wait)
            path = f"/home/claude/test/chargering_{tag}.png"; await pg.screenshot(path=path); shots.append(path)
        sx, sy = await pg.evaluate(f"(()=>{{const s={Wd}, c=s.cameras.main, p=s.player; return [Math.round((p.x-c.worldView.x)*c.zoom), Math.round((p.y-c.worldView.y)*c.zoom)]; }})()")
        ims = [Image.open(x).crop((sx - 100, sy - 110, sx + 100, sy + 130)) for x in shots]
        sheet = Image.new("RGB", (200 * len(ims), 240))
        for i, im in enumerate(ims): sheet.paste(im, (200 * i, 0))
        sheet.save("/home/claude/test/chargering_sheet.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
