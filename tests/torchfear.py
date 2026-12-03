"""A swung lit torch: hare, deer, wolf, boar, bear and a brigand 40 px east of you, the torch swung that way (mouse
click): who flees and for how long (12 s less their Aggression); a charging wolf turned, still off after 3 s, free to
notice you again once its fear ends; a wolf behind you untouched."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 1, 3, 3, 0)
        await pg.evaluate(f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0; s.arrivals=[];
          const cx=Math.floor(s.physics.world.bounds.width/32), cy=Math.floor(s.physics.world.bounds.height/32);
          for(let y=cy-6;y<=cy+6;y++) for(let x=cx-8;x<=cx+8;x++) s.objects.removeTileAt(x,y);
          s.player.setPosition(cx*16+8, cy*16+8); G.data.vitality=99; s.invuln=999; G.data.aretai.Ourania=40;
          G.addItem('Torch',3); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Torch'); G.data.light.on=true; G.data.light.torch=120;}})()""")
        click = lambda: pg.evaluate(f"(()=>{{const s={Wd}, c=s.cameras.main; return [(s.player.x+40-c.worldView.x)*c.zoom, (s.player.y-c.worldView.y)*c.zoom];}})()")
        for kind in ["hare", "deer", "wolf", "boar", "bear", "brigand"]:
            await pg.evaluate(f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0;
              const a=s.makeCreature('{kind}', s.player.x+40, s.player.y); a.appeased=true; a.rolled=true; a.state='idle'; a.timer=999; a.hp=99; window._a=a; G.essence={{...G.essenceMax}}; G.data.fatigue=0;}})()""")
            await pg.wait_for_timeout(150)
            x, y = await click(); await pg.mouse.move(x, y); await pg.mouse.click(x, y); await pg.wait_for_timeout(300)
            r = await pg.evaluate(f"(()=>{{const a=window._a; return [a.state, a.feared?Math.round((a.fearUntil-{Wd}.time.now)/1000):0, a.def.aggression];}})()")
            print(f"{kind:8s} state {r[0]:6s} afraid {r[1]} s (aggression {r[2]}) | {await log(pg, 1)}")
        # A charging wolf.
        await pg.evaluate(f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0;
          const a=s.makeCreature('wolf', s.player.x+40, s.player.y); a.hp=99; a.charge(30); window._a=a; G.essence={{...G.essenceMax}};
          const b=s.makeCreature('wolf', s.player.x-40, s.player.y); b.appeased=true; b.rolled=true; b.state='idle'; b.timer=999; window._b=b;}})()""")
        await pg.wait_for_timeout(200)
        x, y = await click(); await pg.mouse.click(x, y); await pg.wait_for_timeout(200)
        print("charging wolf:", await pg.evaluate("window._a.state"), "| wolf behind you:", await pg.evaluate("window._b.state + ' feared ' + !!window._b.feared"))
        await pg.wait_for_timeout(3000)
        print("3 s later:", await pg.evaluate(f"window._a.state + ', ' + Math.round(Math.hypot(window._a.sprite.x-{Wd}.player.x, window._a.sprite.y-{Wd}.player.y)) + ' px off'"))
        await pg.evaluate(f"window._a.fearUntil = {Wd}.time.now"); await pg.wait_for_timeout(500)
        print("fear over:", await pg.evaluate("[window._a.feared, window._a.rolled]"))
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
