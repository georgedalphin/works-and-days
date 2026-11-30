"""The swing, frame by frame: each hand-drawn step of each swinging item, facing each way, drawn with swingDraw at the
hand and shot at zoom 8, tiled into /home/claude/test/swing_<item>.png (rows: right, left, down, up; four steps)."""
import asyncio, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd
SHOT = "/home/claude/test/"
ITEMS = sys.argv[1:] or ["axe", "hoe", "sickle", "mattock", "sword", "Crook", "Labrys", "Club"]
ARCS = {2: [-115, -65, -15, 35], 1: [-65, -115, -165, -215], 0: [-25, 25, 70, 110], 3: [30, -20, -75, -130]}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 2, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate(f"(()=>{{const s={Wd}; for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} for(let y=12;y<19;y++) for(let x=17;x<24;x++) s.objects.putTileAt(-1,x,y); s.player.setPosition(20*16+8, 15*16+8); s.cameras.main.setZoom(8); }})()")
        await pg.wait_for_timeout(1500)
        # grab the look table through a swing (it is module-private): swingFx draws with it; we capture it by wrapping swingDraw
        await pg.evaluate(f"(()=>{{const s={Wd}; const d0=s.swingDraw.bind(s); window._looks={{}}; s.swingDraw=(g,look,f,deg,r)=>{{ window._lastLook=look; return d0(g,look,f,deg,r); }}; }})()")
        for item in ITEMS:
            await pg.evaluate(f"{Wd}.swingFx('{item}')"); await pg.wait_for_timeout(600)
            sheet = Image.new("RGB", (4 * 240, 4 * 240))
            for row, f in enumerate([2, 1, 0, 3]):
                for k, deg in enumerate(ARCS[f]):
                    await pg.evaluate(f"""(()=>{{const s={Wd}, p=s.player; s.facing={f}; p.setFrame({f}*7); window._g?.destroy();
                      const hx=[3,-3,3,-3][{f}], hy=[1,0,0,-2][{f}]; const g=s.add.graphics().setDepth({f}===3?p.depth-1:p.depth+1).setPosition(Math.round(p.x+hx), Math.round(p.y+hy));
                      window._g=g; s.swingDraw(g, window._lastLook, {f}, {deg}); }})()""")
                    await pg.wait_for_timeout(120)
                    path = SHOT + "_sw.png"
                    await pg.screenshot(path=path, clip={"x": 360, "y": 200, "width": 240, "height": 240})
                    sheet.paste(Image.open(path), (k * 240, row * 240))
            await pg.evaluate("window._g?.destroy(); window._g=null")
            sheet.save(SHOT + f"swing_{item}.png")
            print("saved", item, flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
