"""The four reworked Aretai. Sections (args): phoenix, aiolos, kardia, ourania.
phoenix: chat success rates at Phoenix 1/6/10 (chatWarmth, 300 tries), gifts (liked -> loved, disliked softened),
  prices (charmBuy/charmSell at Phoenix 3 and 9, and friendship 8), a real village chat and gift with Phoenix 1 and
  12, a traveler sharing food, robbers won over (half the toll).
aiolos: walking pace and stadion cost at Aiolos 1/3/6/10; a stadion walked (Energy before/after leaving a screen);
  PURSUIT.mult set from Aiolos.
kardia: swimming Air drain at Kardia 1 and 10; a wild gather with Kardia 40 (extra handful); tracking with a wolf
  200 px off (message and prints); a deer killed and dressed; the forager's eye on arrival.
ourania: a night's sleep with Ourania 40 tells tomorrow's weather; with Ourania -30 it doesn't."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U, spawn
V = "game.scene.getScene('Village')"
CLEAR = f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }}
  for(const g of [...s.ways]) s.dropWay(g); s.wayT=9999; s.invuln=999; G.data.fatigue=0; s.arrivals=[]; s.trackT=999; }})()"""
log = lambda pg, pat: pg.evaluate(f"window._log.filter(t=>/{pat}/.test(t)).slice(-1)[0] ?? '(none)'")

async def main():
    which = sys.argv[1:] or ["phoenix", "aiolos", "kardia", "ourania"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 4, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate(CLEAR)
        if "phoenix" in which:
            for ph in (1, 6, 10):
                r = await pg.evaluate(f"(()=>{{ G.data.aretai.Phoenix={ph}; let ok=0, warm=0; for(let i=0;i<300;i++){{ const c=window.chatWarmth(1); if(c.gain) ok++; if(c.gain>1) warm++; }} return [ok,warm]; }})()")
                g = await pg.evaluate(f"(()=>{{ G.data.aretai.Phoenix={ph}; let up=0, soft=0; for(let i=0;i<300;i++){{ if(window.giftCharm(2).d===3) up++; if(window.giftCharm(-2).d===-1) soft++; }} return [up,soft]; }})()")
                print(f"Phoenix {ph}: chats warm {r[0]/3:.0f}% (extra warm {r[1]/3:.0f}%) | liked gift -> loved {g[0]/3:.0f}%, disliked softened {g[1]/3:.0f}%", flush=True)
            for ph in (3, 9):
                pr = await pg.evaluate(f"(()=>{{ G.data.aretai.Phoenix={ph}; G.npcRec('theron').rel=0; const a=[window.charmBuy(100), window.charmSell(100)]; G.npcRec('theron').rel=8; a.push(window.charmBuy(100,'theron')); G.npcRec('theron').rel=0; return a; }})()")
                print(f"Phoenix {ph}: buy 100 -> {pr[0]}, sell 100 -> {pr[1]}, buy from a friend (8) -> {pr[2]}", flush=True)
            # A traveler who shares, and robbers won over.
            await pg.evaluate("G.data.aretai.Phoenix=40")
            await spawn(pg, "herbwoman", False); await pg.wait_for_timeout(300)
            await pg.evaluate(f"(()=>{{const s={Wd}, g=s.ways[0]; g.anchor=[g.people[0].sprite.x,g.people[0].sprite.y]; G.data.fatigue=40; delete g.done.talk; delete g.done.shared; s.talkWay(g, g.people[0]); }})()")
            await pg.evaluate(f"{U}.talkOpts.find(o=>/Pass the time/.test(o.label))?.fn()")
            print("traveler:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[-200:], "| Energy", 100 - round(await pg.evaluate("G.data.fatigue")), flush=True)
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(CLEAR)
            await spawn(pg, "brigands", False); await pg.wait_for_timeout(300)
            await pg.evaluate(f"(()=>{{const s={Wd}, g=s.ways[0]; g.cutthroat=false; G.data.silver=60; s.parley(g); }})()")
            labels = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
            print("parley options:", labels, flush=True)
            await pg.evaluate(f"{U}.talkOpts.find(o=>/Win them over/.test(o.label)).fn()"); await pg.wait_for_timeout(300)
            print("won over:", await log(pg, "Phoenix d12"), "| silver 60 ->", await pg.evaluate("G.data.silver"), flush=True)
            await pg.evaluate(CLEAR); await pg.evaluate("G.data.aretai.Phoenix=3")
        if "aiolos" in which:
            for a in (1, 3, 6, 10):
                print(f"Aiolos {a}: pace x{await pg.evaluate(f'(G.data.aretai.Aiolos={a}, window.aiolosPace())'):.2f}, stadion Energy {await pg.evaluate('window.stadionCost()'):.2f}", flush=True)
            await pg.evaluate("G.data.aretai.Aiolos=3; G.data.fatigue=0")
            f0 = await pg.evaluate("G.data.fatigue")
            await pg.evaluate(f"{Wd}.leaveFor(1, 0, 'W')"); await pg.wait_for_timeout(3500)
            await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=60000)
            print("a stadion walked: Energy", 100 - f0, "->", round(100 - await pg.evaluate("G.data.fatigue"), 2), "|", await log(pg, "stadion"), flush=True)
            await pg.evaluate("G.data.aretai.Aiolos=9"); await pg.wait_for_timeout(300)
            print("PURSUIT.mult at Aiolos 9:", await pg.evaluate(f"{Wd}.animals.length >= 0 && (()=>{{ {Wd}.updateAnimals(0.016); return window.PURSUIT.mult; }})()"), flush=True)
            await pg.evaluate(CLEAR); await pg.evaluate("G.data.aretai.Aiolos=3")
        if "kardia" in which:
            for k in (1, 10):
                d = await pg.evaluate(f"(()=>{{ G.data.aretai.Kardia={k}; const s={Wd}; G.essence.Air=G.essenceMax.Air; s.swimming=true; const a0=G.essence.Air; s.swim(1.0, 2); return a0-G.essence.Air; }})()")
                print(f"Kardia {k}: swimming costs {d:.2f} Air a second", flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.swim(0.016,0); s.player.setCrop(); }})()")
            await pg.evaluate("G.data.aretai.Kardia=40")
            await pg.evaluate(f"(()=>{{const s={Wd}; const sp=s.spots.find(x=>!x.def.cutting); if(sp) G.data.month=sp.def.months[0]; }})()")
            sp = await pg.evaluate(f"(()=>{{const s={Wd}; const p=s.picked(); const sp=s.spots.find(x=>x.def.months.includes(G.data.month)&&!x.def.cutting); if(!sp) return null; delete p[sp.k]; s.player.setPosition(sp.tx*16+8, sp.ty*16+20); G.essence={{...G.essenceMax}}; return [sp.tx, sp.ty, sp.def.id]; }})()")
            if sp:
                await pg.evaluate(f"(G.data.lore.tier['{sp[2]}']=Math.max(1, G.data.lore.tier['{sp[2]}']||0), G.data.fatigue=0, {Wd}.gather({sp[0]},{sp[1]}))")
                print("gather:", await log(pg, "gather from"), flush=True)
            # Tracking: a wolf 200 px east.
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(10*16, 15*16); const a=s.makeCreature('wolf', 10*16+200, 15*16); a.appeased=true; a.state='idle'; a.timer=99; s.trackT=0; }})()")
            await pg.wait_for_timeout(500)
            print("tracking:", await log(pg, "hunter's eye"), flush=True)
            await pg.screenshot(path="/home/claude/test/aretai_tracks.png")
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.makeCreature('deer', 10*16+20, 15*16); s.kill(a); }})()"); await pg.wait_for_timeout(1200)
            print("dressing:", await log(pg, "dress the kill"), "| hides:", await pg.evaluate(f"{Wd}.pickups.filter(p=>p.id==='Hide').map(p=>p.id+':q'+(p.q||1)+'x'+p.qty)"), "| meat:", await pg.evaluate(f"{Wd}.pickups.filter(p=>p.id==='Meat').map(p=>p.qty)"), flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.picked && (()=>{{const p=s.picked(); for(const k of Object.keys(p)) delete p[k];}})(); const sc=s.spots.find(x=>window.LORE_RARITY ? true : true); }})()")
            await pg.evaluate(f"(()=>{{const s={Wd}; const m0=G.data.month; const F=(Array.isArray(window.FORAGE)?window.FORAGE:Object.values(window.FORAGE)).find(f=>f.id==='krokos'); if(F) s.spots[0].def=F; for(let m=0;m<12;m++){{ G.data.month=m; const n=window._log.length; s.forageEye(); if(window._log.length>n) break; }} G.data.month=m0; }})()")
            print("forager's eye:", await log(pg, "eye catches"), flush=True)
            await pg.evaluate("G.data.aretai.Kardia=3")
        if "ourania" in which:
            for o in (40, -30):
                await pg.evaluate(f"(()=>{{ G.data.aretai.Ourania={o}; G.data.clock=G.daylight+3; const n=G.sleep(); window._sleep=JSON.stringify(n); }})()")
                print(f"Ourania {o}: {await pg.evaluate('(window._sleep.match(/You read the dawn sky[^\"]*/)||[\"(nothing)\"])[0]')}", flush=True)
        print("errors:", errs[:3], flush=True)
        await b.close()
asyncio.run(main())
