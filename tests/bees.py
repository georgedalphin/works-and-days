"""Starting kit (no bow); the bow at the merchant; beehives: the recipe, placed empty, a swarm caught at the farm (no basket, then basket and torch), hived, comb after ten days, a swarm lost overnight, a swarm bought at a bee farm (shots)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(800)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation'); c.name='Kallias'; c.suggestAretai(); c.finish();})()")
        await pg.wait_for_function(f"{U}?.help", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{{window._log.push(t); s0(t)}}; 0")
        print("start kit:", await pg.evaluate("G.data.slots.filter(Boolean).map(s=>s.id+(s.qty>1?'x'+s.qty:''))"))
        print("merchant wares sample:", await pg.evaluate("(()=>{ const st = window.TRADE ? 1 : 0; return st; })()"))
        await pg.evaluate("G.data.clock=3; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=60000); await pg.wait_for_timeout(2000)
        # Make and place a beehive.
        r = await pg.evaluate(f"""(()=>{{ const s={F}; for (const [i,n] of [['Fiber',20],['Clay',10],['Wax',4],['Wood',10]]) G.addItem(i,n); G.essence={{...G.essenceMax}}; G.data.fatigue=0;
          const r=RECIPES.find(r=>r.out==='Beehive'); {U}.makeRecipe(r); const have=G.count('Beehive');
          const p={{id:'Beehive', where:'farm', x:Math.floor(s.player.x/16)+2, y:Math.floor(s.player.y/16)}}; G.data.placed.push(p); s.spawnPlaced(p);
          const o=s.placedObjs.find(o=>o.p===p); return [have, o.t.label, o.img.frame.name]; }})()""")
        print("made & placed:", r)
        # Spring; the farm swarm.
        await pg.evaluate("G.data.month=10; G.data.farmSwarm=G.dayNumber; game.scene.getScene('Farm').scene.restart()"); await pg.wait_for_timeout(4000)
        lbl = await pg.evaluate(f"{F}.targets.map(t=>t.label).filter(l=>/swarm|hive/i.test(l))"); print("targets:", lbl)
        await pg.screenshot(path="/home/claude/test/bees_farm.png")
        def act(part): return pg.evaluate(f"(()=>{{ G.essence={{...G.essenceMax}}; G.data.fatigue=0; window._log=[]; const t={F}.targets.find(t=>t.label.includes({part!r})); if(!t) return 'no target'; t.act(); return window._log.join(' | '); }})()")
        print("no basket:", await act("swarmed"))
        await pg.evaluate("G.addItem('Basket',1); G.addItem('Torch',1); G.data.aretai.Kardia=40")
        await pg.evaluate("(()=>{ const i=G.data.slots.findIndex(s=>s&&s.id==='Torch'); G.data.selected=i; G.data.light.on=true; G.data.light.which='Torch'; })()")
        print("with basket & torch:", await act("swarmed"), "| swarm", await pg.evaluate("G.count('BeeSwarm')"))
        print("hive it:", await act("Hive the swarm"))
        o = f"{F}.placedObjs.find(o=>o.p.id==='Beehive')"
        print("after:", await pg.evaluate(f"[{o}.t.label, {o}.img.frame.name, {o}.p.hived]"))
        await pg.evaluate(f"{o}.p.hived -= 10"); print("ten days on:", await pg.evaluate(f"{o}.t.label"), "|", await act("Take honey"))
        print("hives:", await pg.evaluate("G.hives()"))
        # A swarm left overnight.
        await pg.evaluate("G.addItem('BeeSwarm',1); G.data.scene='House'"); n = await pg.evaluate("(()=>{ G.sleep(); return [G.count('BeeSwarm'), window._log.filter(n=>/swarm/i.test(n))]; })()"); print("overnight:", n)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
