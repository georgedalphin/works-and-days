# Small rocks block only where the stone sits: walk past one straight on, along its edge, and half on.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"""(()=>{{ const s={Wd}, L=s.objLayer();
          for (let y=6;y<22;y++) for (let x=12;x<30;x++) {{ if (L.getTileAt(x,y)) {{ L.putTileAt(-1,x,y); s.removeTrunk(x,y); }} }}
          s.animals.forEach(a=>a.sprite.destroy()); s.animals=[];
          L.putTileAt(6, 20, 14);           // a stone
          const z=s.add.zone(20*16+8, 14*16+10.5, 8, 5); s.physics.add.existing(z,true); s.trunks.add(z); s.trunkAt.set('20,14', z);
          window._stone = {{x:20*16+8, y:14*16}}; }})()""")
        await pg.screenshot(path="/home/claude/test/rocks_scene.png")
        for dx in [0, 4, 6, 8, -8, 10]:
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(_stone.x+{dx}, _stone.y-30); s.player.setVelocity(0,0); G.data.fatigue=0;}})()")
            await pg.wait_for_timeout(200)
            await pg.keyboard.down("s")
            for _ in range(40):
                await pg.wait_for_timeout(100)
                if await pg.evaluate(f"{Wd}.player.y > _stone.y+30"): break
            await pg.keyboard.up("s")
            y = await pg.evaluate(f"Math.round({Wd}.player.y - _stone.y)"); x = await pg.evaluate(f"Math.round({Wd}.player.x - _stone.x)")
            print(f"offset {dx:+}: {'passed' if y > 20 else 'stopped'} (feet at {y+8} px from the tile top, x {x:+})")
            if dx == 8:
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(_stone.x+8, _stone.y+6); s.player.setVelocity(0,0); s.cameras.main.setZoom(6);}})()")
                await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/rocks_edge.png")
                await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)")
        print("SOLID has the stone:", await pg.evaluate(f"{Wd}.objLayer().getTileAt(20,14).collides"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
