# What the pack can't hold lands at your feet (and seeds wait in the cart): crafting, gathering, a god's gift, the dawn's seeds,
# with a full pack; then picked up once there's room.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
LOG = "window._log.slice(-1)[0]"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        fill = "G.data.slots = G.data.slots.map((s,i)=> s && ['Wood','Stone','Fiber'].includes(s.id) ? s : {id:'LostRing', qty:1}); G.data.beasts = []"
        ground = f"JSON.stringify((G.data.dropped||{{}})[{Wd}.groundKey()]||[])"
        await pg.evaluate(f"G.addItem('Wood', 9); G.addItem('Stone', 9); G.addItem('Fiber', 9); {fill}")
        print("slots free:", await pg.evaluate("G.data.slots.filter(s=>!s).length"))
        # crafting: something from wood with the pack full (a recipe whose inputs are in the first slots)
        r = await pg.evaluate("""(()=>{ const r=window.RECIPES.find(r=>!r.at && r.needs.every(([id,n])=>G.count(id)>=n) && r.out!=='Wood'); if(!r) return 'none'; game.scene.getScene('UI').makeRecipe(r); return r.out; })()""")
        await pg.wait_for_timeout(300)
        print("crafted", r, "->", await pg.evaluate(LOG))
        print(" on the ground:", await pg.evaluate(ground))
        # gathering
        await pg.evaluate(f"""(()=>{{const s={Wd}, sp=s.spots[0]; G.data.lore.tier[sp.def.id]=1; G.data.month=sp.def.months[0]; G.essence={{...G.essenceMax}}; G.data.fatigue=0; s.gather(sp.tx, sp.ty, null);}})()""")
        await pg.wait_for_timeout(200); print("gathered ->", await pg.evaluate("window._log.slice(-2).join(' | ')"))
        # a god's gift through addOrDrop
        await pg.evaluate("G.addOrDrop('Grapes', 6)"); await pg.wait_for_timeout(200)
        print(" on the ground now:", await pg.evaluate(f"(()=>{{const s={Wd}; return s.pickups.filter(p=>p.left).map(p=>p.id+'×'+p.qty).join(', ');}})()"))
        await pg.screenshot(path="/home/claude/test/spill_ground.png")
        # seeds at dawn, pack full: they wait in the cart
        await pg.evaluate("G.data.orders=[{id:'seed_Millet', qty:5}]; G.data.outbox=[]")
        ok = await pg.evaluate("(()=>{ try { G.sleep(); return 'slept'; } catch(e) { return 'error '+e.message; } })()")
        print("dawn:", ok, "| outbox:", await pg.evaluate("JSON.stringify(G.data.outbox)"))
        # make room and walk over it
        await pg.evaluate("G.data.slots = G.data.slots.map(s => s && s.id==='LostRing' ? null : s)")
        await pg.evaluate(f"(()=>{{const s={Wd}; for (const p of s.pickups) if (p.left) p.hold=false; const p=s.pickups.find(p=>p.left); s.player.setPosition(p.img.x, p.img.y-4);}})()"); await pg.wait_for_timeout(800)
        print("picked up:", await pg.evaluate(LOG), "| left on the ground:", await pg.evaluate(ground))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
