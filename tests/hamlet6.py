"""Dec 29: residents' requests and their own lives. A request (a bench by the door) asked, shown, met; illness and
sitting with them; a death with the household carrying on under a husband or wife; old age; a wedding between two
households (a hut empties); a child born, grown, and into an empty hut; family walking about by day."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
F = "game.scene.getScene('Farm')"
LOOK = "look:{tunic:'#6f8a3a',hair:'#2a1d14',skin:'#b88a62'},extras:{}"
YEAR = 354
SLEEP = "(()=>{ G.data.scene='House'; return G.sleep(false,false).notes; })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"""(()=>{{ G.data.renown=0; const H=[[30,24],[38,24],[30,31],[38,31]]; for (const [x,y] of H) G.data.placed.push({{id:'Hut',where:'farm',x,y}});
          const st=Array(20).fill(null); st[0]={{id:'Millet',qty:300}}; st[1]={{id:'Wood',qty:300}}; G.data.placed.push({{id:'Chest',where:'house',x:3,y:5,store:st}});
          G.data.hamlet={{res:[],gone:[],next:9}}; const k=['laborer','weaver'];
          [[30,24],[38,24]].forEach(([x,y],i)=>G.data.hamlet.res.push({{id:'r'+i,name:['Dion','Ione'][i],female:i==1,kind:k[i],hut:x+','+y,came:1,content:8,short:0,wish:'Honey',kin:0,bornDay:G.dayNumber-(25+i)*{YEAR},reqNext:99999,{LOOK}}}));
          G.data.weather='clear'; G.data.nextWeather='clear'; }})()""")
        # a request
        await pg.evaluate("(()=>{ G.data.hamlet.res[0].reqNext=0; window.RES_REQ='bench'; })()")
        n = await pg.evaluate(SLEEP); rq = [x for x in n if "ask of you" in x]; print("request:", rq)
        if not rq: bad.append("no request")
        await pg.evaluate("window.RES_REQ=undefined")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        t = await pg.evaluate(f"(()=>{{ const s={F}, u={U}; s.residentTalk(G.data.hamlet.res[0]); const o=u.talkOpts.find(o=>o.label==='About what you asked'); const sub=(u.talkLast?.text||'').slice(-120); if(!o) return 'NO OPTION'; o.fn(); const t=(u.talkLast?.text||'').slice(0,120); u.closeTalk(); return [sub,t]; }})()"); print("talk:", t)
        if isinstance(t, str): bad.append("no request option")
        await pg.evaluate("G.data.placed.push({id:'Bench',where:'farm',x:33,y:25})")
        n = await pg.evaluate(SLEEP); dl = [x for x in n if "delighted" in x]; print("met:", dl, "content", await pg.evaluate("G.data.hamlet.res[0].content"))
        if not dl: bad.append("request not met")
        # a wedding
        await pg.evaluate("window.RES_WED=true")
        n = await pg.evaluate(SLEEP); wd = [x for x in n if "wedding" in x.lower()]; print("wedding:", [x[:200] for x in wd])
        await pg.evaluate("window.RES_WED=false")
        st = await pg.evaluate("G.data.hamlet.res.map(r=>r.name+'+'+(r.partner?.name||'-'))"); print("households:", st)
        if len(st) != 1 or "-" in st[0]: bad.append("wedding didn't merge households")
        # a child, grown and moved out
        await pg.evaluate("window.RES_BABY=true")
        n = await pg.evaluate(SLEEP); bb = [x for x in n if "born to" in x]; print("baby:", bb)
        await pg.evaluate("window.RES_BABY=false")
        if not bb: bad.append("no baby")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        await pg.evaluate(f"(()=>{{ const y=G.data.hamlet.res[0].young[0]; y.bornDay-=5*{YEAR}; }})()")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        await pg.wait_for_timeout(900)
        wk = await pg.evaluate(f"{F}.resWalk.map(e=>e.w.folk.name+(e.key?':'+e.key:''))"); print("walking:", wk)
        if len(wk) < 3: bad.append("family not walking")
        await pg.evaluate(f"(()=>{{ const s={F}, h=G.data.placed.find(p=>p.id==='Hut'&&p.x===30&&p.y===24); s.player.setPosition((h.x+1)*16, (h.y+1)*16+34); s.cameras.main.centerOn(s.player.x,s.player.y); }})()")
        await pg.wait_for_timeout(800); await pg.screenshot(path=SHOT + "hamlet6_family.png")
        await pg.evaluate(f"(()=>{{ const y=G.data.hamlet.res[0].young[0]; y.bornDay-=14*{YEAR}; }})()")
        n = await pg.evaluate(SLEEP); gr = [x for x in n if "is grown" in x]; print("grown:", gr)
        if not gr: bad.append("grown child didn't move out")
        # illness: sit with them; then worse untended: the household goes on under the partner
        await pg.evaluate("window.RES_SICK=true")
        n = await pg.evaluate(SLEEP); print("sick:", [x for x in n if "laid up" in x][:2])
        await pg.evaluate("window.RES_SICK=false")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        sw = await pg.evaluate(f"(()=>{{ const s={F}, u={U}; G.essence={{...G.essenceMax}}; const r=G.data.hamlet.res.find(r=>r.partner); s.residentTalk(r); const o=u.talkOpts.find(o=>o.label.startsWith('Sit with')); if(!o) return 'NO SIT: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); const t=(u.talkLast?.text||'').slice(0,100); u.closeTalk(); return t; }})()"); print("sit:", sw)
        if sw.startswith("NO SIT"): bad.append("can't sit with the sick")
        h0 = await pg.evaluate("(()=>{ const r=G.data.hamlet.res.find(r=>r.partner); r.sick={since:G.dayNumber,sev:3,what:'a fever'}; if (r.partner) r.partner.sick=undefined; window.RES_WORSE=true; return r.name; })()")
        n = await pg.evaluate(SLEEP); dd = [x for x in n if "died" in x]; print("death:", [x[:200] for x in dd])
        await pg.evaluate("window.RES_WORSE=false")
        st2 = await pg.evaluate("G.data.hamlet.res.map(r=>r.name+'+'+(r.partner?.name||'-'))"); print("after:", h0, "->", st2)
        if not dd or "goes on under" not in dd[0]: bad.append("household didn't go on under the partner")
        # old age, alone: the hut empties
        await pg.evaluate(f"(()=>{{ const r=G.data.hamlet.res.find(r=>!r.partner && r.name!==''); const o=G.data.hamlet.res.find(x=>x.from&&x.from.includes('son')||x.from&&x.from.includes('daughter')); (o||r).bornDay=G.dayNumber-85*{YEAR}; window.RES_OLD=true; }})()")
        n = await pg.evaluate(SLEEP); ol = [x for x in n if "old age" in x]; print("old age:", [x[:200] for x in ol])
        await pg.evaluate("window.RES_OLD=false")
        if not ol: bad.append("no death of old age")
        led = await pg.evaluate(f"(()=>{{ const s={F}, u={U}; s.peoplePanel(); const t=u.talkLast?.text||''; u.closeTalk(); return t; }})()"); print("ledger:", led[:400])
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
