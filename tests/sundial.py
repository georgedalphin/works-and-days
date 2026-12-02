# Crafting from chests close by (UIScene.nearChests/haveNear/takeNear); the sundial (made at the workbench from a chest's
# stone, placed on the farm, read at hours, its shadow frame); the HUD's day arc and the sunset glow (shots sundial_*.png).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("(()=>{ G.data.scene='Farm'; G.data.entry=''; G.data.px=24*16; G.data.py=22*16; game.scene.getScenes(true).find(s=>s.player).goTo('Farm'); })()")
        for _ in range(40):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("game.scene.isActive('Farm') && !!game.scene.getScene('Farm').player?.active"): break
        await pg.wait_for_timeout(1000)
        await pg.evaluate("window._log=[]; 0")
        # a chest beside you holding stone; copper in your pack; no stone in your pack
        await pg.evaluate(f"""(()=>{{ const s={F}; const [tx,ty]=[Math.floor(s.player.x/16)+2, Math.floor(s.player.y/16)];
          G.data.slots=G.data.slots.map(sl=>sl && sl.id==='Stone' ? null : sl); G.addItem('Copper',1);
          const st=Array(12).fill(null); st[0]={{id:'Stone',qty:5}}; st[3]={{id:'Stone',qty:4}};
          const p={{id:'Chest', where:'farm', x:tx, y:ty, store:st}}; G.data.placed.push(p); s.spawnPlaced(p); }})()""")
        await pg.evaluate(f"{U}.openCraft('workbench')"); await pg.wait_for_timeout(300)
        row = await pg.evaluate(f"(()=>{{ const t={U}.craft.list.concat({U}.scroller?.root?{U}.scroller.content?.list||[]:[]).find(o=>o.text&&o.text.startsWith('Sundial')); return t ? t.text+' | interactive '+!!t.input : 'no row' }})()")
        sub = await pg.evaluate(f"{U}.craft.list.find(o=>o.text&&o.text.startsWith('Click'))?.text")
        print("craft subtitle:", sub); print("sundial row:", row)
        await pg.evaluate(f"(()=>{{ G.essence={{...G.essenceMax}}; G.data.fatigue=0; {U}.makeRecipe(window.RECIPES.find(r=>r.out==='Sundial')); }})()"); await pg.wait_for_timeout(200)
        print("made:", await pg.evaluate("window._log.slice(-1)[0]"), "| sundials", await pg.evaluate("G.count('Sundial')"), "| chest stone left", await pg.evaluate("G.data.placed.find(p=>p.id==='Chest').store.reduce((n,s)=>n+(s&&s.id==='Stone'?s.qty:0),0)"), "| copper", await pg.evaluate("G.count('Copper')"))
        await pg.evaluate(f"{U}.closeCraft ? {U}.closeCraft() : 0")
        # far from the chest: not counted
        await pg.evaluate(f"(()=>{{ const s={F}; s.player.x -= 200; }})()")
        print("15 tiles away, chests close by:", await pg.evaluate(f"{U}.nearChests().length"))
        await pg.evaluate(f"(()=>{{ const s={F}; s.player.x += 200; }})()")
        # place the sundial and read it
        await pg.evaluate(f"""(()=>{{ const s={F}; const [tx,ty]=[Math.floor(s.player.x/16)-2, Math.floor(s.player.y/16)]; G.removeItem('Sundial',1);
          const p={{id:'Sundial', where:'farm', x:tx, y:ty}}; G.data.placed.push(p); s.spawnPlaced(p); window._sd=p; }})()""")
        for clock in [0.5, 3.1, 6.0, 9.6, 11.4, 13.0]:
            await pg.evaluate(f"G.data.clock={clock}; game.scene.getScene('Farm').sundialT=0; 0"); await pg.wait_for_timeout(1300)
            img = await pg.evaluate(f"(()=>{{ const s={F}; return s.sundials[0]?.frame.name }})()")
            await pg.evaluate(f"{F}.readSundial()"); await pg.wait_for_timeout(100)
            print(f"  clock {clock} (daylight {await pg.evaluate('G.daylight')}): frame {img} | {await pg.evaluate('window._log.slice(-1)[0]')}")
            if clock in (3.1, 11.4, 13.0):
                await pg.evaluate(f"(()=>{{ const s={F}, c=s.cameras.main; c.stopFollow(); c.centerOn(window._sd.x*16+8, window._sd.y*16); }})()"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=f"/home/claude/test/sundial_{clock}.png")
                await pg.evaluate(f"(()=>{{ const s={F}; s.cameras.main.startFollow(s.player); }})()")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
