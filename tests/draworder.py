# Draw order in the village (you go behind a thing only when your feet are level with its foot or higher;
# the kitchen gardens are flat beds, so you are always drawn over them),
# and the message history (L).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Vi = "game.scene.getScene('Village')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.entry='N'; G.data.scene='Village'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')")
        for _ in range(60):
            if await pg.evaluate(f"!!{Vi}.player && game.scene.isActive('Village') && {Vi}.hens && {Vi}.hens.length"): break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(1500)
        # the herb garden and a hen: feet just below their foot, level, and above
        rows = await pg.evaluate(f"""(()=>{{ const s={Vi}; s.physics.world.pause(); const out=[];
          const g = s.children.list.find(o=>o.texture && o.texture.key==='v_garden');
          const h = s.hens[0]; s.tweens.killTweensOf(h.img); s.hens.forEach(x=>x.t=999);
          for (const [name,o] of [['garden',g],['hen',h.img]]) for (const dy of [-6,-1,0,1,6]) {{
            s.player.setPosition(o.x, o.y - 8 + dy); s.player.setDepth(s.player.y);
            out.push(name+' feet '+(dy>0?'+':'')+dy+': '+(s.player.depth > o.depth ? 'in front' : 'behind')); }}
          return out; }})()""")
        for r in rows: print(r)
        await pg.evaluate(f"(()=>{{const s={Vi}; s.physics.world.resume(); const g=s.children.list.find(o=>o.texture && o.texture.key==='v_garden'); s.player.setPosition(g.x+4, g.y+2); s.cameras.main.setZoom(4); }})()")
        await pg.wait_for_timeout(800); await pg.screenshot(path="/home/claude/test/draworder_front.png")
        await pg.evaluate(f"(()=>{{const s={Vi}; const g=s.children.list.find(o=>o.texture && o.texture.key==='v_garden'); s.player.setPosition(g.x+4, g.y-12); }})()")
        await pg.wait_for_timeout(800); await pg.screenshot(path="/home/claude/test/draworder_behind.png")
        await pg.evaluate(f"{Vi}.cameras.main.setZoom(3)")
        # history
        await pg.evaluate("for (let i=0;i<5;i++) G.say('A test line '+i); G.say('Twice.'); G.say('Twice.')")
        await pg.keyboard.press("l"); await pg.wait_for_timeout(600)
        print("history:", await pg.evaluate(f"JSON.stringify({U}.talkLast).slice(0,400)"))
        await pg.screenshot(path="/home/claude/test/history.png")
        await pg.keyboard.press("l"); await pg.wait_for_timeout(300)
        print("closed:", await pg.evaluate(f"!{U}.talkPanel"))
        # the history is kept in the save: save, reload, Continue
        n0 = await pg.evaluate("G.save(); G.history.length")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480,320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        for _ in range(60):
            if await pg.evaluate(f"!!(window.G && {U} && {U}.help)"): break
            await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(2000)
        print("history before", n0, "after reload", await pg.evaluate("G.history.length"), "| has the test lines:", await pg.evaluate("G.history.some(h=>h.text==='A test line 3') && G.history.find(h=>h.text==='Twice.').n"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
