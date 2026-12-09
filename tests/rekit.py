"""Lost starting tools: Lykos sells plain ones (only those you have nowhere), a bought one is plain again, the forge and kiln make them, the potter sells the jar."""
import asyncio
from playwright.async_api import async_playwright
import sys; sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, U, opts, choose
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); print("setup ok", flush=True)
        await pg.evaluate("G.data.silver = 100; G.data.tools.axe = 2; G.npcRec('lykos').rel = 0; 0")
        await pg.evaluate(f"{U}.closeTalk(); {U}.talkTo(VILLAGERS['lykos'])"); await pg.wait_for_timeout(300)
        print("with the whole kit:", [o for o in (await opts(pg)).split(' / ') if 'new' in o])
        # lose the axe and the spear; put the mattock in a chest on the farm
        await pg.evaluate("for (const id of ['axe','spear','mattock']) G.removeItem(id, 1); G.data.placed.push({id:'Chest', where:'farm', x:20, y:20, store:[{id:'mattock',qty:1},...Array(19).fill(null)]}); 0")
        await pg.evaluate(f"{U}.closeTalk(); {U}.talkTo(VILLAGERS['lykos'])"); await pg.wait_for_timeout(300)
        print("axe and spear lost, mattock in a chest:", [o for o in (await opts(pg)).split(' / ') if 'new' in o])
        await choose(pg, "Buy a new axe")
        print("bought:", await pg.evaluate("[G.count('axe'), G.toolLevel('axe'), G.data.silver]"), "|", (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[:160])
        # the forge: a new spear, a new sickle while one is kept (level untouched)
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Copper', 5); G.addItem('Wood', 20); G.essence = {{...G.essenceMax}}; G.data.fatigue = 0; 0")
        r = await pg.evaluate(f"(()=>{{ const R = window.RECIPES.find(r=>r.out==='spear' && r.at==='forge'); {U}.craftAt='forge'; {U}.makeRecipe(R); return [G.count('spear'), R.label]; }})()")
        print("forge spear:", r)
        await pg.evaluate("G.data.tools.axe = 2; 0")
        r = await pg.evaluate(f"(()=>{{ G.essence = {{...G.essenceMax}}; const R = window.RECIPES.find(r=>r.out==='axe' && !r.upgrade); {U}.makeRecipe(R); return [G.count('axe'), G.toolLevel('axe')]; }})()")
        print("a second axe while one is kept (level stays 2):", r)
        await pg.evaluate("G.removeItem('axe', 2); G.data.tools.axe = 2; 0")
        r = await pg.evaluate(f"(()=>{{ G.essence = {{...G.essenceMax}}; G.addItem('Copper', 3); const R = window.RECIPES.find(r=>r.out==='axe' && !r.upgrade); {U}.makeRecipe(R); return [G.count('axe'), G.toolLevel('axe')]; }})()")
        print("an axe after losing the reworked one (level 1):", r)
        r = await pg.evaluate(f"(()=>{{ G.essence = {{...G.essenceMax}}; G.removeItem('jar',1); G.addItem('Clay', 6); const R = window.RECIPES.find(r=>r.out==='jar'); {U}.makeRecipe(R); return [G.count('jar'), R.at]; }})()")
        print("kiln jar:", r)
        # the potter
        await pg.evaluate("G.removeItem('jar', 5); game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')"); await pg.wait_for_timeout(6000)
        await pg.wait_for_function("game.scene.isActive('Village')", timeout=60000); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(f"""(()=>{{ const Vi = game.scene.getScene('Village'); const w = Vi.walkers.find(x=>x.h.trade.id==='potter' && x.w.age!=='child' && x.w.age!=='elder') ?? Vi.walkers.find(x=>x.h.trade.id==='potter'); if(!w) return 'no potter'; Vi.talkToFolk(w.w, w.h); return {U}.talkOpts.map(o=>o.label).join(' / '); }})()""")
        print("potter's household:", r)
        if r != 'no potter':
            try:
                await choose(pg, "Buy a jar"); print("shop:", await opts(pg))
                await choose(pg, "Water jar"); print("jar bought from the household:", await pg.evaluate("G.count('jar')"))
            except Exception as e: print("shop step:", e)
        await pg.evaluate(f"{U}.closeTalk(); G.removeItem('jar', 5); 0")
        r = await pg.evaluate(f"""(()=>{{ const Vi = game.scene.getScene('Village'); const t = Vi.targets.find(t=>/potter/.test(t.label)); if(!t) return 'no stall target'; t.act();
          const texts = [{U}.market, ...{U}.children.list.filter(c=>c.type==='Container')].flatMap(c=>c.list ?? []).filter(o=>o.text && /Water jar/.test(o.text));
          const row = texts.find(o=>o.input); if (!row) return 'no jar row: ' + texts.map(o=>o.text).join('|');
          const s0 = G.data.silver; row.emit('pointerdown', {{}}, 0, 0, {{stopPropagation(){{}}}}); return [row.text, G.count('jar'), s0 - G.data.silver]; }})()""")
        print("potter's stall:", r)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
