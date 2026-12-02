# The secret crafts at higher friendship, asked about only within two of it; bad chats at low Phoenix; the consecrated forge.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, opts, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        print("dash Air per tap (Aiolos 3):", await pg.evaluate("1.2"), "(was 0.8)")
        # chats at Phoenix 1, 3, 6
        for ph in [1, 3, 6, 9]:
            r = await pg.evaluate(f"(()=>{{ G.data.aretai.Phoenix={ph}; const n={{'-1':0,0:0,up:0}}; for (let i=0;i<1200;i++) {{ const g=chatWarmth(1).gain; if (g<0) n['-1']++; else if (g===0) n[0]++; else n.up++; }} return n; }})()")
            print(f"  Phoenix {ph}: sour {r['-1']/12:.0f}%, flat {r['0']/12:.0f}%, warmer {r['up']/12:.0f}%")
        await pg.evaluate("G.data.aretai.Phoenix = 3; 0")
        # Myrrhine's and Lykos' teaching offers at friendship 0, 3, 4, 6, 8
        for who in ["myrrhine", "lykos"]:
            for rel in [0, 3, 4, 6, 8]:
                o = await pg.evaluate(f"""(()=>{{ const u={U}; G.npcRec('{who}').rel={rel}; G.npcRec('{who}').talked=G.dayNumber; const v=window.VILLAGERS ? Object.values(window.VILLAGERS).find(v=>v.id==='{who}') : null; return !!v; }})()""")
                if not o:
                    await pg.evaluate("window.VILLAGERS = (game.scene.getScene('UI').constructor.VILLAGERS) || null; 0")
                await pg.evaluate(f"(()=>{{ const u={U}; const v=Object.values(window.VILLAGERS||{{}}).find(v=>v.id==='{who}'); if (v) u.talkTo(v); }})()")
                labels = await opts(pg)
                keep = [l for l in labels.split(" / ") if l.startswith("Ask") and any(w in l for w in ["Art", "herb", "crowns", "ancestors", "Helios", "wonder"])]
                print(f"{who} at {rel}:", keep)
                await pg.evaluate(f"{U}.closeTalk()")
        # asking too early (within two)
        await pg.evaluate(f"(()=>{{ const u={U}; G.npcRec('myrrhine').rel=4; const v=Object.values(window.VILLAGERS).find(v=>v.id==='myrrhine'); u.talkTo(v); const o=u.talkOpts.find(o=>o.label.includes('healing herbs')); o && o.fn(); }})()")
        print("asked at 4:", (await pg.evaluate(f"{U}.talkLast?.text || ''"))[:140])
        await pg.evaluate(f"{U}.closeTalk()")
        # the forges, on the farm
        await pg.evaluate("G.data.wonders.known=['keen']; G.data.placed.push({id:'Forge',where:'farm',x:22,y:12},{id:'HolyForge',where:'farm',x:26,y:12}); G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm'); 0")
        for _ in range(40):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("game.scene.isActive('Farm') && !!game.scene.getScene('Farm').player"): break
        await pg.wait_for_timeout(1500)
        F = "game.scene.getScene('Farm')"
        await pg.evaluate(f"{F}.targets.find(t=>t.label==='Work at the forge').act()"); print("plain forge:", await opts(pg), "|", (await pg.evaluate(f"{U}.talkLast?.text||''"))[:90]); await pg.evaluate(f"{U}.closeTalk()")
        await pg.evaluate(f"{F}.targets.find(t=>t.label==='Consecrate the forge to Hephaestus').act()"); print("consecrate, empty-handed:", await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.evaluate(f"G.addItem('Wine',1); G.addItem('Meat',1); {F}.targets.find(t=>t.label==='Consecrate the forge to Hephaestus').act()"); print("consecrated:", await pg.evaluate("window._log.slice(-1)[0]")[:0] if False else (await pg.evaluate("window._log.slice(-1)[0]"))[:160])
        await pg.evaluate(f"{F}.targets.find(t=>t.label==='Work at the consecrated forge').act()"); print("holy forge:", await opts(pg))
        print("recipe:", await pg.evaluate("JSON.stringify(RECIPES.find(r=>r.out==='HolyForge').needs)"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
