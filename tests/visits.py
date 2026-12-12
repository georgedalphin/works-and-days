# Village friends visit the farm: nobody below VISIT_REL; a group (a named villager, a household adult, a child) comes
# up the road together, each talked to (gifts), ambles about with kind words, goes home; someone due while you were out
# leaves their gift by the door; and 300 days' plans sampled with 4, then everyone, as friends.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Fa = "game.scene.getScene('Farm')"
opts = lambda pg: pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')")
last = lambda pg: pg.evaluate(f"{U}.talkLast?.text ?? ''")
async def pick(pg, pre):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({pre!r})); if(!o) throw new Error('no '+{pre!r}); o.fn();}})()"); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.entry='S'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fa}.player?.active", timeout=60000); await pg.wait_for_timeout(800)
        callers = await pg.evaluate("villageCallers().map(c=>[c.id, c.name, c.folk.age, c.trade?.id||''])")
        print("callers:", len(callers), callers[:8])
        adult = next(c for c in callers if c[3] and c[2] == "adult"); child = next((c for c in callers if c[2] == "child"), None)
        # sampled plans: 300 days with the four named villagers at 9, then everyone at 9
        for who in ["four", "all"]:
            r = await pg.evaluate(f"""(()=>{{ const ids = villageCallers().map(c=>c.id).filter(id => '{who}'==='all' || ['theron','lykos','eudora','myrrhine'].includes(id));
              for (const c of villageCallers()) {{ const r=G.npcRec(c.id); r.rel = ids.includes(c.id) ? 9 : 0; r.visited = -99; }}
              const s={Fa}, d0=G.data.day, m0=G.data.month, sizes={{}}; let parties=0, people=0, days=300;
              for (let i=0;i<days;i++) {{ G.data.visitPlan=undefined; G.data.clock=1; const p=s.visitPlan(); const hrs={{}}; for (const d of p.due) {{ hrs[d.hour]=(hrs[d.hour]||0)+1; G.npcRec(d.id).visited=G.dayNumber; }}
                for (const n of Object.values(hrs)) {{ sizes[n]=(sizes[n]||0)+1; parties++; people+=n; }}
                G.data.day++; if (G.data.day > G.month.days) {{ G.data.day=1; G.data.month=(G.data.month+1)%12; }} }}
              G.data.day=d0; G.data.month=m0; G.data.visitPlan=undefined;
              for (const c of villageCallers()) {{ const r=G.npcRec(c.id); r.visited=-99; }}
              return {{friends: ids.length, partiesPerWeek: +(parties/days*7).toFixed(2), peoplePerWeek: +(people/days*7).toFixed(2), partySizes: sizes}}; }})()""")
            print(f"plans ({who} at 9):", r)
        await pg.evaluate("for (const c of villageCallers()) G.npcRec(c.id).rel = 5; G.data.visitPlan=undefined; 0")
        await pg.evaluate("G.data.clock=9; 0"); await pg.wait_for_timeout(800)
        print("rel 5 plan:", await pg.evaluate("G.data.visitPlan?.due"))
        # a group, sure
        ids = ["eudora", adult[0]] + ([child[0]] if child else [])
        await pg.evaluate(f"G.data.aretai.Logos=40; for (const id of {ids}) G.npcRec(id).rel = 9; G.data.visitPlan=undefined; window.VISIT_SURE={ids}; {Fa}.player.setPosition(24*16+8, 28*16); 0")
        for _ in range(50):
            await pg.wait_for_timeout(500)
            if await pg.evaluate(f"{Fa}.visitors.length && {Fa}.visitors.every(v=>v.phase==='wait')"): break
        print("group:", await pg.evaluate(f"{Fa}.visitors.map(V=>[V.c.name, V.c.folk.age, V.phase, V.gift])"), "| msg:", await pg.evaluate("window._log.slice(-1)"))
        await pg.evaluate(f"{Fa}.cameras.main.setZoom(4)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/visit_group.png")
        for i in range(len(ids)):
            await pg.evaluate(f"{U}.closeTalk(); {Fa}.visitors[{i}].target.act()"); await pg.wait_for_timeout(300)
            print(f"[{i}] hello:", await last(pg), "| opts:", await opts(pg))
            await pick(pg, "Sit and talk"); print("    talk:", (await last(pg))[:260].replace("\n", " "))
            if "Accept" in await opts(pg): await pick(pg, "Accept"); print("    gift:", await last(pg))
        await pg.evaluate(f"{U}.closeTalk(); window._said=[]; for (const V of {Fa}.visitors) {{ const s0=V.w.say.bind(V.w); V.w.say=(t)=>{{window._said.push(V.c.name+': '+t); s0(t)}}; }} 0")
        await pg.wait_for_timeout(16000)
        print("ambling, said:", await pg.evaluate("window._said"))
        await pg.screenshot(path="/home/claude/test/visit_amble.png")
        await pg.evaluate(f"for (const V of {Fa}.visitors) V.t = 999; 0"); await pg.wait_for_timeout(600)
        await pg.evaluate(f"for (const V of {Fa}.visitors) V.t = 61; 0"); await pg.wait_for_timeout(800)
        print("gone:", await pg.evaluate(f"{Fa}.visitors.length === 0"))
        # missed: due two hours ago while you were away
        await pg.evaluate(f"window.VISIT_SURE=undefined; G.npcRec('theron').rel=10; G.npcRec('theron').visits=0; G.data.visitPlan={{day:G.dayNumber, due:[{{id:'theron', hour:G.data.clock-2, state:'due'}}]}}; 0"); await pg.wait_for_timeout(800)
        print("missed:", await pg.evaluate("window._log.slice(-1)"), "| by the door:", await pg.evaluate(f"{Fa}.pickups.filter(p=>p.left).map(p=>p.id)"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
