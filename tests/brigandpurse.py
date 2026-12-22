# Brigands by the purse you carry (Dec 21): more of them, slings, swords and armor; all your silver, some hidden on a Metis roll; Hephaestus and broken tools.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, spawn, opts, choose, U, Wd
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
G0 = f"{Wd}.ways.find(g=>g.def.id==='brigands')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 4, 0)
        await pg.evaluate(f"{Wd}.player.setPosition(12*16, 15*16); G.data.fatigue=0; 0")
        for silver in [0, 200, 500]:
            rows = []
            for i in range(8):
                await pg.evaluate(f"G.data.silver={silver}; 0"); await spawn(pg, "brigands")
                rows.append(await pg.evaluate(f"(()=>{{const g={G0}; return g.rich+':'+g.foes.map(a=>a.folk.extras.pole+(a.armor?'/a'+a.armor:'')).join(',');}})()"))
            print(f"silver {silver}:", " | ".join(rows), flush=True)
        # the parley with a fat purse, and a look at them
        await pg.evaluate("G.data.silver=500; 0"); await spawn(pg, "brigands")
        await pg.evaluate(f"(()=>{{const g={G0}, p={Wd}.player; g.cutthroat=false; g.foes.forEach((a,i)=>a.sprite.setPosition(p.x+30+i*14, p.y+(i%2)*12)); {Wd}.parley(g); }})()")
        print("parley:", (await pg.evaluate(f"{U}.talkLast.text"))[-260:].replace("\n", " "))
        print("options:", await opts(pg))
        await pg.screenshot(path=SHOT + "brig_parley.png")
        await pg.evaluate(f"(()=>{{const g={G0}, s={Wd}; g.phase='paid'; for (const a of g.foes) {{ a.appeased=true; a.state='idle'; a.timer=99; a.sprite.setVelocity(0,0); }} }})()")
        await pg.evaluate(f"{U}.closeTalk(); (()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(6); s.cameras.main.centerOn(s.player.x+55, s.player.y);}})()"); await pg.wait_for_timeout(700)
        await pg.screenshot(path=SHOT + "brig_band.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
        # hiding: sure, then hopeless
        for met in [40, -30]:
            await pg.evaluate(f"G.data.silver=200; G.data.aretai.Metis={met}; G.data.vitality=G.vitalityMax; 0"); await spawn(pg, "brigands")
            await pg.evaluate(f"(()=>{{const g={G0}; g.cutthroat=false; {Wd}.parley(g); }})()")
            await choose(pg, "Hand it over, with some hidden"); await pg.wait_for_timeout(300)
            print(f"hide at Metis {met}: silver now", await pg.evaluate("G.data.silver"), "|", await pg.evaluate("window._log.filter(l=>/Metis d12/.test(l)).slice(-1)[0]"))
        await pg.evaluate("G.data.aretai.Metis=3; 0")
        # plain handing over takes all
        await pg.evaluate("G.data.silver=120; 0"); await spawn(pg, "brigands")
        await pg.evaluate(f"(()=>{{const g={G0}; g.cutthroat=false; {Wd}.parley(g); }})()"); await choose(pg, "Hand over your purse")
        print("hand over:", await pg.evaluate("G.data.silver"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        # the sling in a fight
        await pg.evaluate("G.data.silver=10; G.data.vitality=G.vitalityMax; 0"); await spawn(pg, "brigands")
        await pg.evaluate(f"(()=>{{ const s={Wd}; window._shots=0; const o=s.shootAt.bind(s); s.shootAt=(a,t,am)=>{{ window._shots++; window._lastAmmo=am; o(a,t,am); }}; }})()")
        await pg.evaluate(f"(()=>{{const g={G0}, s={Wd}, p=s.player; g.cutthroat=false; for (const a of g.foes.slice(1)) {{ s.animals.splice(s.animals.indexOf(a),1); a.sprite.destroy(); }} g.foes=[g.foes[0]]; const a=g.foes[0]; a.folk.extras.pole='sling'; a.sprite.setPosition(p.x+120, p.y); {U}.closeTalk(); s.brigandsAttack(g,'Test.'); }})()")
        n = 0
        for _ in range(16):
            await pg.wait_for_timeout(700); await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=0; G.data.vitality=G.vitalityMax; const a={G0}.foes[0]; if (Math.hypot(a.sprite.x-s.player.x,a.sprite.y-s.player.y)<80) a.sprite.setPosition(s.player.x+120, s.player.y); }})()")
        hits = await pg.evaluate("window._log.filter(l=>/sling stone/i.test(l))")
        print("sling:", len(hits), hits[:2], "| shots", await pg.evaluate("[window._shots, window._lastAmmo]"), "| slinger", await pg.evaluate(f"(()=>{{const a={G0}.foes[0], s={Wd}; return [a.state, Math.round(Math.hypot(a.sprite.x-s.player.x,a.sprite.y-s.player.y)), {G0}.phase];}})()"))
        # armor soaks
        print("soak (armor 3, a 2-blow hit):", await pg.evaluate(f"(()=>{{const a={G0}.foes[0]; a.armor=3; return {Wd}.foeSoak(a,2);}})()"), await pg.evaluate("window._log.filter(l=>/is armored/.test(l)).slice(-1)[0]"))
        # Hephaestus: a tool worn to nothing
        print("broke:", await pg.evaluate("(()=>{ const i=G.data.slots.findIndex(s=>s&&s.id==='hoe'); G.wearSlot(i, 1000); return window._log.slice(-3); })()"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
