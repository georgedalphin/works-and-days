"""Dec 28: the farm village, milestone 1 (hamlet.ts). Huts stand well apart; an empty hut draws a household whose
kind's condition is met; each dawn they eat from the chests and work (a laborer waters); spirits follow the stores,
their wish and the ground about the hut; decorations show it; want drives the least content away; the ledger."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        # a spot for a hut, then one too close, then one far enough
        spot = await pg.evaluate(f"""(()=>{{ const s={F}; for (let y=14;y<32;y++) for (let x=4;x<44;x++) if(!s.placeProblem('Hut',x,y)) return [x,y]; return null; }})()""")
        print("free spot:", spot)
        if not spot: bad.append("no spot for a hut")
        x, y = spot
        await pg.evaluate(f"(()=>{{ const s={F}; const p={{id:'Hut',where:'farm',x:{x},y:{y}}}; G.data.placed.push(p); s.spawnPlaced(p); }})()")
        near = await pg.evaluate(f"{F}.hutSpacing({x+6 if x>=24 else x-6},{y+3})"); print("too close:", near)
        if not near or "Too close" not in near: bad.append("spacing not enforced")
        far = await pg.evaluate(f"{F}.hutSpacing({x+11 if x>=24 else x-11},{y+3})"); print("far enough (spacing only):", far)
        if far: bad.append("spacing too strict")
        # stores: a chest with food and wood; 9 plantings (laborer's condition)
        await pg.evaluate("""(()=>{ const st=Array(20).fill(null); st[0]={id:'Millet',qty:30}; st[1]={id:'Wood',qty:30}; st[2]={id:'Figs',qty:3};
          G.data.placed.push({id:'Chest',where:'house',x:3,y:5,store:st});
          for (let i=0;i<9;i++){ const k=`${30+i},28`; G.data.ground[k]='tilled'; G.data.crops[k]={id:'Millet',growth:0,dryNights:0,dryStreak:0,hourBonus:false,withered:false,picks:0}; }
          G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=['clear','clear','clear','clear','clear','clear','clear']; window.HAMLET_SURE='laborer'; })()""")
        n1 = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/hut|people|storehouse/i.test(n))"); print("dawn 1:", n1)
        res = await pg.evaluate("(G.data.hamlet?.res||[]).map(r=>r.name+':'+r.kind+':'+r.content)"); print("residents:", res)
        if len(res) != 1 or "laborer" not in res[0]: bad.append("no laborer came")
        await pg.evaluate("G.data.nextWeather='clear'; G.data.forecast=['clear','clear','clear','clear','clear']")
        before = await pg.evaluate("G.data.placed.find(p=>p.id==='Chest'&&p.x===3).store.slice(0,3).map(s=>s&&s.qty)")
        n2 = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/hut|people|storehouse/i.test(n))"); print("dawn 2:", n2)
        after = await pg.evaluate("G.data.placed.find(p=>p.id==='Chest'&&p.x===3).store.slice(0,3).map(s=>s&&s.qty)"); print("chest millet/wood/figs:", before, "->", after)
        wet = await pg.evaluate("Object.values(G.data.ground).filter(v=>v==='wet').length"); print("wet beds:", wet)
        if wet < 8: bad.append("laborer didn't water")
        if not any("watered" in n for n in n2): bad.append("no work note")
        # back on the farm by day: the walker, the decorations, talk, ledger
        await pg.evaluate("G.data.hamlet.res[0].content=9")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        await pg.wait_for_timeout(800)
        st = await pg.evaluate(f"[{F}.resWalk.length, {F}.hamImgs.map(i=>i.texture.key).join(',')]"); print("walkers, decor:", st)
        if st[0] != 1: bad.append("no resident walking")
        if "hd_tools" not in st[1] or "hd_bed" not in st[1]: bad.append("decor missing")
        await pg.evaluate(f"(()=>{{ const s={F}, h=G.data.placed.find(p=>p.id==='Hut'); s.player.setPosition((h.x+1)*16, (h.y+1)*16+30); s.cameras.main.centerOn(s.player.x,s.player.y); }})()")
        await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + "hamlet_hut.png")
        t = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; let last=''; const st=u.showTalk.bind(u); u.showTalk=(a,b,c,o)=>{{ last=a+' | '+b+' | '+c; return st(a,b,c,o); }};
          const r=G.data.hamlet.res[0]; s.residentTalk(r); const o1=u.talkOpts.map(o=>o.label).join(' / ');
          u.talkOpts.find(o=>o.label.startsWith('How are')).fn(); const how=last;
          u.talkOpts.find(o=>o.label.startsWith('Ask for')).fn(); const ask=last;
          u.talkOpts.find(o=>o.label==='Your people').fn(); const led=last; u.closeTalk();
          return [o1, how, ask, led, r.wishKnown]; }})()""")
        for s in t: print("  ", str(s)[:400])
        if not t[4]: bad.append("wish not learned")
        if "household" not in t[3]: bad.append("ledger empty")
        if "fiber" not in t[2].lower(): bad.append("ask gave nothing")
        # can't take down an occupied hut
        await pg.evaluate(f"(()=>{{ const s={F}; const o=s.placedObjs.find(o=>o.p.id==='Hut'); s.pickUp(o); }})()")
        if not await pg.evaluate("G.data.placed.some(p=>p.id==='Hut')"): bad.append("occupied hut taken up")
        # the empty storehouse: warnings, then they go
        await pg.evaluate("(()=>{ for (const p of G.data.placed) if (p.store) p.store.fill(null); })()")
        gone = None
        for i in range(8):
            ns = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/storehouse|gone/i.test(n))")
            if i == 0: print("short dawn:", ns[:1])
            if any("has gone" in n for n in ns): gone = i + 1; print("left on dawn", gone, ":", [n for n in ns if "has gone" in n][0][:160]); break
        if not gone: bad.append("never left despite want")
        # month account line
        await pg.evaluate("(()=>{ const p=G.data.placed.find(p=>p.id==='Hut'); G.data.hamlet.res.push({...JSON.parse(JSON.stringify(G.data.hamlet.gone.length? {id:'resX',name:'Testa',female:true,kind:'potter',hut:p.x+','+p.y,came:1,content:6,short:0,wish:'Honey',kin:0,look:{tunic:'#fff',hair:'#000',skin:'#c98e62'},extras:{}} : {}))}); })()")
        acct = await pg.evaluate(f"""(()=>{{ const u={U}; let said=''; const st=u.showTalk.bind(u); u.showTalk=(a,b,c,...r)=>{{ said+=' '+c; return st(a,b,c,...r); }}; u.runAion(game.scene.getScenes(true).find(s=>s.goTo)); return new Promise(r=>setTimeout(()=>r(said),1200)); }})()""")
        pl = [l for l in acct.split("\n") if l.startswith("Your people")]; print("account:", pl)
        if not pl: bad.append("no people line in the month account")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
