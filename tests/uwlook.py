# One shot of each land below (no first-sight moments over them), and a contact sheet: /home/claude/test/uwlook_*.png, uwlook_sheet.png.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
LANDS = ["shore", "cocytus", "asphodel", "erebus", "mourning", "lethe", "phlegethon", "tartarus", "elysium", "dis"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        import katabasis; katabasis.ERRS.append(errs)
        await pg.evaluate("G.data.kata={stage:5, across:true, seek:{name:'Dios',rel:'father',build:1,gait:0,bearing:0,zone:1,seed:12345}, met:" + str(["land:" + t for t in LANDS]) + "}; G.data.aretai.Pneuma=60; 0")
        for t in (sys.argv[1:] or LANDS):
            c = await pg.evaluate(f"(()=>{{ for (const r of realm(G.data.seed)) for (const c of r) if (c.t==='{t}' && !c.entry) return [c.x,c.y]; }})()")
            await go(pg, "Underworld", f"G.data.kata.ux={c[0]}; G.data.kata.uy={c[1]}; G.data.entry='C'; G.data.px=-1")
            await pg.evaluate("(()=>{ const s=game.scene.getScene('Underworld'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1.5); s.cameras.main.centerOn(320,240); game.scene.getScene('UI').children.list.forEach(o=>{ if(o.depth<20 && o.type==='Text') o.setVisible(false); }); })()")
            await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT + f"uwlook_{t}.png")
        print("ERRORS:", errs)
        await b.close()
    from PIL import Image
    ims = [Image.open(SHOT + f"uwlook_{t}.png").crop((0, 0, 960, 640)).resize((480, 320)) for t in LANDS]
    S = Image.new("RGB", (960, 1600))
    for i, im in enumerate(ims): S.paste(im, ((i % 2) * 480, (i // 2) * 320))
    S.save(SHOT + "uwlook_sheet.png")
asyncio.run(main())
