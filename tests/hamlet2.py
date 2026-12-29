"""Dec 28: the farm village, milestone 2. Cheese (craft and the shepherd); the weaver, smith and priestess; suppliants
at the door; an invitation on the road; work spots by day; pulling a hut down with five blows of the mattock."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, spawn, U, Wd, G0
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3); bad = []
        # --- the road: pass the time, then offer a hut (one empty hut, placed in data)
        await pg.evaluate("G.data.placed.push({id:'Hut',where:'farm',x:8,y:30}); G.data.aretai.Phoenix=12; G.data.renown=60")
        print("traveler spawned", await spawn(pg, "traveler"))
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, u={U}, g={G0}; g.done.talk=G.dayNumber; s.talkWay(g, g.people[0]); const o=u.talkOpts.find(o=>o.label.startsWith('Offer')); if(!o) return 'NO OFFER: '+u.talkOpts.map(o=>o.label).join(' | '); const nm=g.people[0].folk.name; o.fn(); return [nm, (G.data.hamlet?.res||[]).map(r=>r.name+':'+r.kind+':'+r.from)]; }})()""")
        print("road invite:", r)
        if isinstance(r, str) or not r[1] or r[0] not in r[1][0]: bad.append("road invite failed")
        await pg.evaluate("G.data.hamlet.res=[]; G.data.placed=G.data.placed.filter(p=>p.id!=='Hut')")
        # --- on the farm: huts, stations, stores
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        spots = await pg.evaluate(f"""(()=>{{ const s={F}, out=[]; for (let y=13;y<33 && out.length<4;y++) for (let x=4;x<44 && out.length<4;x++) if(!s.placeProblem('Hut',x,y)) {{ const p={{id:'Hut',where:'farm',x,y}}; G.data.placed.push(p); s.spawnPlaced(p); out.push([x,y]); }} return out; }})()""")
        print("huts at:", spots)
        if len(spots) < 1: bad.append(f"only {len(spots)} huts placed")
        await pg.evaluate("[[40,31],[4,22]].forEach(([x,y])=>G.data.placed.push({id:'Hut',where:'farm',x,y}))"); spots += [[40,31],[4,22]]
        await pg.evaluate("""(()=>{ const st=Array(20).fill(null); st[0]={id:'Millet',qty:60}; st[1]={id:'Wood',qty:60}; st[2]={id:'Wool',qty:9}; st[3]={id:'Copper',qty:4}; st[4]={id:'Milk',qty:6};
          G.data.placed.push({id:'Chest',where:'house',x:3,y:5,store:st});
          G.data.placed.push({id:'Loom',where:'farm',x:6,y:4}); G.data.placed.push({id:'Forge',where:'farm',x:9,y:4}); G.data.placed.push({id:'Altar',where:'farm',x:12,y:4});
          G.data.favor.Athena=5; G.data.weather='clear'; G.data.nextWeather='clear';
          G.addItem('spear',1); const s=G.data.slots.find(s=>s&&s.id==='spear'); s.w=30; })()""")
        for k in ["weaver", "smith", "priestess"]:
            await pg.evaluate(f"window.HAMLET_SURE='{k}'"); await pg.evaluate("G.sleep(false,false)")
        res = await pg.evaluate("G.data.hamlet.res.map(r=>r.name+':'+r.kind+(r.god?':'+r.god:''))"); print("residents:", res)
        if len(res) < 3: bad.append("new kinds didn't all come")
        await pg.evaluate("window.HAMLET_SURE=undefined; window.HAMLET_SUPP=true")
        a0 = await pg.evaluate("G.favor('Athena')")
        notes = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/people|bough/i.test(n))"); print("dawn:", notes)
        work = " ".join(notes)
        if "wove" not in work: bad.append("weaver didn't weave")
        if "offering to" not in work: bad.append("priestess made no offering")
        if "bough" not in work: bad.append("no suppliant")
        if await pg.evaluate("G.data.slots.find(s=>s&&s.id==='spear').w") is not None: bad.append("smith didn't mend")
        print("spear wear now:", await pg.evaluate("G.data.slots.find(s=>s&&s.id==='spear').w"), "Athena", a0, "->", await pg.evaluate("G.favor('Athena')"))
        # --- the shepherd's cheese
        await pg.evaluate("G.data.placed.push({id:'Hut',where:'farm',x:44,y:8})")
        await pg.evaluate("window.HAMLET_SUPP=false; (()=>{ const p=G.data.placed.filter(p=>p.id==='Hut').find(p=>!G.data.hamlet.res.some(r=>r.hut===p.x+','+p.y)); G.data.hamlet.res.push({id:'resS',name:'Dryas',female:false,kind:'shepherd',hut:p.x+','+p.y,came:1,content:8,short:0,wish:'Honey',kin:0,look:{tunic:'#6f8a3a',hair:'#2a1d14',skin:'#b88a62'},extras:{}}); })()")
        for i in range(2): await pg.evaluate("G.sleep(false,false)")
        ch = await pg.evaluate("G.data.placed.find(p=>p.id==='Chest'&&p.x===3).store.filter(s=>s&&s.id==='Cheese').reduce((n,s)=>n+s.qty,0)"); print("cheese in the chest:", ch)
        if ch < 1: bad.append("shepherd made no cheese")
        rc = await pg.evaluate("ITEMS.Cheese && game.scene.getScene('UI') && JSON.stringify((window.RECIPES_ALL||[]).length)")
        hand = await pg.evaluate("(()=>{ G.data.slots=G.data.slots.map(s=>s); G.addItem('Milk',3); G.addItem('Figs',1); return !!ITEMS.Cheese; })()")
        print("Cheese item exists:", hand)
        # --- by day: work spots; the suppliant at the door (fresh one)
        await pg.evaluate("G.data.placed.push({id:'Hut',where:'farm',x:42,y:20}); G.data.renown=0"); spots += [[42,20]]
        await pg.evaluate("window.HAMLET_SUPP=true"); await pg.evaluate("G.sleep(false,false)"); await pg.evaluate("window.HAMLET_SUPP=false")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        ws = await pg.evaluate(f"G.data.hamlet.res.map(r=>r.kind+':'+JSON.stringify({F}.workSpot(r)))"); print("work spots:", ws)
        sup = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Talk to the suppliant')); if(!t) return 'NO SUPPLIANT'; t.act(); const o=u.talkOpts.map(o=>o.label).join(' | '); const tk=u.talkOpts.find(o=>o.label.startsWith('Take')); const n0=G.data.hamlet.res.length; if(tk) tk.fn(); return [o, G.data.hamlet.res.length - n0, G.data.hamlet.supp.done]; }})()""")
        print("suppliant:", sup)
        if isinstance(sup, str) or sup[1] != 1 or sup[2] != "taken": bad.append("suppliant not taken in")
        await pg.evaluate(f"{U}.closeTalk()")
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=SHOT + "hamlet2_farm.png")
        # --- pulling a hut down: five blows; the household comes out; rubble; they move or leave
        n0 = await pg.evaluate("G.data.hamlet.res.length"); h0 = await pg.evaluate("G.data.placed.filter(p=>p.id==='Hut').length")
        dn = await pg.evaluate(f"""(()=>{{ const s={F}; G.addItem('mattock',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='mattock'); G.data.fatigue=0;
          const r=G.data.hamlet.res[0]; r.kin=2; const o=s.placedObjs.find(o=>o.p.id==='Hut'&&o.p.x+','+o.p.y===r.hut); const said=[];
          for (let i=0;i<5;i++){{ G.essence={{...G.essenceMax}}; s.strikeHut(o); said.push(window._log[window._log.length-1].slice(0,140)); G.data.fatigue=0; }}
          return [said, G.data.placed.filter(p=>p.id==='Hut').length, (G.data.dropped?.farm||[]).map(d=>d.id+d.qty).join(','), r.name, G.data.hamlet.res.includes(r) ? 'moved to '+r.hut : 'left']; }})()""")
        for l in dn[0]: print("  ", l)
        print("huts left:", dn[1], "rubble:", dn[2], dn[3], dn[4])
        if dn[1] != h0 - 1: bad.append("hut not pulled down")
        if "Wood15" not in dn[2]: bad.append("no rubble")
        if "comes out" not in dn[0][0]: bad.append("no one came out on the first blow")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
