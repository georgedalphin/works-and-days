"""Melee toward the click: a still deer set 20 px from you (east, then north-east, then behind you to the west); the sword
held and the mouse clicked 3 squares east (not on the deer). Hits count; behind you never; a spear reaches farther."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 1, 3, 3, 0)  # plains
        await pg.evaluate(f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0; s.arrivals=[];
          const cx=Math.floor(s.physics.world.bounds.width/32), cy=Math.floor(s.physics.world.bounds.height/32);
          for(let y=cy-4;y<=cy+4;y++) for(let x=cx-6;x<=cx+6;x++) s.objects.removeTileAt(x,y);
          s.player.setPosition(cx*16+8, cy*16+8); G.data.vitality=99; s.invuln=999; G.data.aretai.Thymos=40; G.data.aretai.Ourania=40; window._C=[cx,cy];}})()""")
        for tool, slot in [("sword", None), ("spear", None)]:
            await pg.evaluate(f"(()=>{{ if(!G.count('{tool}')) G.addItem('{tool}',1); const i=G.data.slots.findIndex(s=>s&&s.id==='{tool}'); G.data.selected=i; }})()")
            for name, dx, dy in [("east 20", 20, 0), ("north-east 18", 13, -13), ("west 20 (behind)", -20, 0), ("east 36", 36, 0)]:
                await pg.evaluate(f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0;
                  const a=s.makeCreature('deer', s.player.x+{dx}, s.player.y+{dy}); a.appeased=true; a.rolled=true; a.state='idle'; a.timer=999; a.hp=99; window._a=a; G.essence={{...G.essenceMax}}; G.data.fatigue=0;}})()""")
                await pg.wait_for_timeout(200)
                sx, sy = await pg.evaluate(f"(()=>{{const s={Wd}, c=s.cameras.main; return [(s.player.x+48-c.worldView.x)*c.zoom, (s.player.y-c.worldView.y)*c.zoom];}})()")
                hp0 = await pg.evaluate("window._a.hp")
                await pg.mouse.move(sx, sy); await pg.wait_for_timeout(100); await pg.mouse.click(sx, sy); await pg.wait_for_timeout(500)
                print(f"{tool}, deer {name}: hp {hp0} -> {await pg.evaluate('window._a.hp')} | {await log(pg, 1)}")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
