"""Dec 29: Ariadne and Daedalus can be courted (talk, gifts they love), asked to come away from Crete (Ariadne once the
Minotaur is dead or she loves you; Daedalus once you have a boat), and married as companions. And two companions
(or one and your hound) ride in your boat; the rest go home to wait at the farm."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def opt(pg, prefix):
    return await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) return 'NO OPTION: '+{U}.talkOpts.map(o=>o.label).join(' | '); o.fn(); return ({U}.talkLast?.text||'').slice(-200); }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 2, 0); bad = []
        a = await pg.evaluate("G.data.anchors.knossos"); x0, y0 = map(int, a.split(","))
        await pg.evaluate(f"G.data.wx={x0+1};G.data.wy={y0+1};G.data.entry='N'; {Wd}.scene.restart()"); await pg.wait_for_timeout(9000)
        await pg.evaluate("G.data.lifeStage = Math.max(G.data.lifeStage, 4); G.addOrDrop('Amber', 1); G.data.selected = G.data.slots.findIndex(s=>s&&s.id==='Amber')")
        await pg.evaluate(f"{Wd}.ariadne()")
        print("talk:", await opt(pg, "Talk a while"))
        await pg.evaluate(f"{Wd}.ariadne()"); print("gift:", await opt(pg, "Give Ariadne"))
        r0 = await pg.evaluate("G.rel('kn_ariadne')"); print("rel", r0)
        await pg.evaluate("G.npcRec('kn_ariadne').rel = 7"); await pg.evaluate(f"{Wd}.ariadne()")
        c = await opt(pg, "Ask Ariadne to come away"); print("ask (minotaur alive, rel 7):", c)
        if "Not yet" not in c and "not yet" not in c.lower(): bad.append("Ariadne came while the Minotaur lived")
        await pg.evaluate("G.data.sites.Knossos.minotaur='slain'"); await pg.evaluate(f"{Wd}.ariadne()")
        await opt(pg, "Ask Ariadne to come away"); j = await opt(pg, "Travel with me"); print("joined:", j)
        f = await pg.evaluate("JSON.stringify((G.data.friends||[]).map(f=>[f.id,f.role,f.with,f.until]))"); print("friends:", f)
        if "kn_ariadne" not in f: bad.append("Ariadne didn't join")
        # marry her
        await pg.evaluate("G.npcRec('kn_ariadne').rel = 12; G.addOrDrop('Garland', 1); G.data.selected = G.data.slots.findIndex(s=>s&&s.id==='Garland')")
        await pg.evaluate(f"{U}.closeTalk?.(); {Wd}.talkToFriend(G.data.friends.find(f=>f.id==='kn_ariadne'))")
        m = await opt(pg, "Ask Ariadne to marry you"); print("marry:", m)
        if await pg.evaluate("G.spouse?.id") != "kn_ariadne": bad.append("not married to Ariadne")
        # Daedalus: needs a boat
        await pg.evaluate(f"{U}.closeTalk?.()")
        await pg.evaluate("G.npcRec('kn_daedalus').rel = 8"); await pg.evaluate(f"{Wd}.knDaedalus()")
        d1 = await opt(pg, "Ask Daedalus to come away"); print("daedalus, no boat:", d1)
        if "boat" not in d1: bad.append("Daedalus didn't ask for a boat")
        await pg.evaluate("G.data.placed.push({id:'Boat', where:'w:0,0', x:1, y:1})"); await pg.evaluate(f"{Wd}.knDaedalus()")
        await opt(pg, "Ask Daedalus to come away"); await opt(pg, "Travel with me")
        print("friends:", await pg.evaluate("JSON.stringify((G.data.friends||[]).map(f=>[f.id,f.role,f.with]))"))
        # the boat: Daedalus and two more followers; two seats
        await pg.evaluate("""(()=>{ for (const [i,n] of [['f1','Kleon'],['f2','Myrto']]) G.data.friends.push({id:i,name:n,female:n==='Myrto',age:'adult',look:{tunic:'#e9e1cf',hair:'#4a3324',skin:'#c98e62'},extras:{},from:'road',trade:'traveler',title:'a traveler',role:'follow',with:true,since:G.dayNumber}); })()""")
        bt = await pg.evaluate(f"""(()=>{{ const s={Wd}; window._log.length=0; s.leaveForBoat(); s.boat={{ p:{{id:'Boat',x:1,y:1}}, img: s.player }}; s.boatRidersTick(); const r=[...s.riders.keys()]; const res=[r, G.data.friends.filter(f=>f.inBoat).map(f=>f.name), G.data.friends.filter(f=>f.role==='follow'&&!f.with).map(f=>f.name), window._log.slice()]; s.boat=undefined; s.unboardRiders(); return [...res, s.riders.size, G.data.friends.some(f=>f.inBoat)]; }})()""")
        print("boat (riders, inBoat, sent home, log, riders after, any inBoat after):", bt)
        if len(bt[0]) != 2 or len(bt[2]) != 1: bad.append("boat seating wrong")
        if bt[4] != 0 or bt[5]: bad.append("riders not cleared on landing")
        print("ERRS", errs[:3]); print("BAD", bad); await b.close()
asyncio.run(main())
