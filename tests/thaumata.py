"""Thaumatai: the creation Gift page (shot), the Z panel, an old life choosing, rest timing, and each kind of effect."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, spawn, U, Wd
from playwright.async_api import async_playwright
C = "game.scene.getScene('Creation')"
async def call(pg, tid):
    return await pg.evaluate(f"""(()=>{{ const x=G.data.thaum; if(!x.known.includes('{tid}')) x.known.push('{tid}'); x.ready['{tid}']=-1; delete x.on['{tid}']; window._log=[]; {U}.callThaum('{tid}'); return window._log.join(' | '); }})()""")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        # Creation's Gift page.
        pg0 = await b.new_page(viewport={"width": 960, "height": 640}); e0 = []
        pg0.on("pageerror", lambda e: e0.append(str(e)))
        await pg0.goto("file:///home/claude/works-and-days/dist/index.html"); await pg0.wait_for_timeout(1500)
        await pg0.mouse.click(480, 320); await pg0.wait_for_timeout(400); await pg0.keyboard.press("Enter")
        await pg0.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg0.wait_for_timeout(800)
        await pg0.keyboard.press("Enter"); await pg0.wait_for_timeout(300)
        await pg0.evaluate(f"(()=>{{const c={C}; c.name='Kallias'; c.suggestAretai(); c.page='gift'; c.draw();}})()"); await pg0.wait_for_timeout(300)
        print("top two:", await pg0.evaluate(f"{C}.topTwo()"), "gift:", await pg0.evaluate(f"{C}.gift"))
        await pg0.screenshot(path="/home/claude/test/th_creation.png")
        await pg0.evaluate(f"{C}.page='review'; {C}.draw()"); await pg0.wait_for_timeout(200); await pg0.screenshot(path="/home/claude/test/th_review.png")
        await pg0.evaluate(f"{C}.finish()"); await pg0.wait_for_timeout(3000)
        print("saved thaum:", await pg0.evaluate("JSON.stringify(G.data.thaum)"), "errors:", e0[:2]); await pg0.close()

        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0")
        # An old life: no gift yet.
        await pg.evaluate(f"G.data.thaum={{known:[],ready:{{}},on:{{}}}}; {U}.openThaum()")
        print("old life:", (await pg.evaluate(f"{U}.talkLast.title")), await pg.evaluate(f"{U}.talkOpts.length"), "choices")
        await pg.evaluate(f"{U}.talkOpts[0].fn()"); print("  chose:", await pg.evaluate("G.data.thaum.known"))
        await pg.screenshot(path="/home/claude/test/th_panel.png"); await pg.evaluate(f"{U}.closeTalk()")
        # Rest: called at day clock 3 -> ready at the next dawn.
        h0 = await pg.evaluate("G.data.currencies.Hubris")
        print("endurance:", await call(pg, "endurance"), "| stadionCost", await pg.evaluate("window.stadionCost ? stadionCost() : 'n/a'"), "Hubris +", await pg.evaluate("G.data.currencies.Hubris") - h0)
        print("  ready now?", await pg.evaluate("(()=>{ const r=G.data.thaum.ready.endurance; return [r, G.absHour, r%24===0?'dawn':'dusk']; })()"))
        await pg.evaluate(f"{U}.openThaum()"); print("  panel:", (await pg.evaluate(f"{U}.talkLast.text"))[:300].replace("\n", " ")); await pg.evaluate(f"{U}.closeTalk()")
        print("presence charm:", await call(pg, "presence"), [await pg.evaluate("charmCheck(-20).ok") for _ in range(3)] if await pg.evaluate("typeof charmCheck") != "undefined" else "")
        print("genius:", await call(pg, "genius"), "| timeScale", await pg.evaluate(f"(()=>{{ {Wd}.updateAnimals(0.016); return {Wd}.physics.world.timeScale; }})()"))
        print("prophet:", await call(pg, "prophet"))
        print("receptivity:", await call(pg, "receptivity"))
        print("leap (no water):", await call(pg, "leap"), "| leap flag", await pg.evaluate("!!G.data.thaum.on.leap"))
        # Creatures: a charging wolf to escape, deer to scare.
        await pg.evaluate(f"(()=>{{ const s={Wd}; const w=s.makeCreature('wolf', s.player.x+60, s.player.y); w.charge(8); s.makeCreature('deer', s.player.x-80, s.player.y); }})()"); await pg.wait_for_timeout(200)
        print("escape:", await call(pg, "escape"), "| wolf state", await pg.evaluate(f"{Wd}.animals.find(a=>a.kind==='wolf')?.state"))
        print("thunder:", await call(pg, "thunder"), "| deer", await pg.evaluate(f"{Wd}.animals.find(a=>a.kind==='deer')?.state"))
        # Brigands.
        await spawn(pg, "brigands"); await pg.evaluate(f"(()=>{{ const g={Wd}.ways[0]; for (const a of g.foes) {{ a.sprite.x={Wd}.player.x+70; a.sprite.y={Wd}.player.y; }} }})()")
        print("smile:", await call(pg, "smile"), "| phase", await pg.evaluate(f"{Wd}.ways[0]?.phase"))
        await spawn(pg, "brigands"); await pg.evaluate(f"(()=>{{ const g={Wd}.ways[0]; for (const a of g.foes) {{ a.sprite.x={Wd}.player.x+70; a.sprite.y={Wd}.player.y; }} }})()")
        s0 = await pg.evaluate("G.data.silver"); print("command:", await call(pg, "command"), "| silver +", await pg.evaluate("G.data.silver") - s0)
        # Burden: ten more places, then gone.
        n0 = await pg.evaluate("G.data.slots.length"); await call(pg, "burden"); n1 = await pg.evaluate("G.data.slots.length")
        await pg.evaluate("G.data.slots[G.data.slots.length-1]={id:'Stone',qty:3}; G.data.thaum.on.burden.until=0"); await pg.evaluate(f"{Wd}.thaumTick()")
        print("burden slots", n0, "->", n1, "->", await pg.evaluate("G.data.slots.length"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        # Charges: reflex, last stand, legacy, recovery.
        await call(pg, "reflex"); w = await pg.evaluate(f"{Wd}.animals.find(a=>a.kind==='wolf') ? 1 : 0")
        v0 = await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.makeCreature('wolf', s.player.x+10, s.player.y); s.invuln=0; const v=G.data.vitality; s.struck(a); return [v, G.data.vitality, G.data.thaum.on.reflex?.n]; }})()"); print("reflex:", v0, await pg.evaluate("window._log.slice(-1)[0]"))
        await call(pg, "laststand"); print("last stand:", await pg.evaluate(f"(()=>{{ {Wd}.struckDown('a test'); return [G.data.vitality, G.data.lifeThread, !!G.data.thaum.on.laststand]; }})()"), await pg.evaluate("window._log.slice(-1)[0]")[:80] if False else "")
        await call(pg, "legacy"); print("legacy:", await pg.evaluate(f"(()=>{{ G.addItem('Wood',20); G.addItem('Stone',20); G.essence={{...G.essenceMax}}; G.data.fatigue=0; const r=RECIPES.find(r=>r.out==='Club'); {U}.makeRecipe(r); const sl=G.data.slots.find(s=>s&&s.id==='Club'); return [sl?.q, !!G.data.thaum.on.legacy]; }})()"))
        await call(pg, "recovery"); print("recovery:", await pg.evaluate("(()=>{ G.data.vitality=3; G.data.fatigue=90; G.sleep(false, true); return [G.data.vitality, G.vitalityMax, Math.round(G.data.fatigue)]; })()"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
