"""Dec 28: the farm village, milestone 4. The agora (24 paving + a stall), fountain house, stoa, temple; the town tier;
the trader and trade routes (raids); claiming a bordering stadion with a stone herm, building on it, and what it gives."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
F = "game.scene.getScene('Farm')"
LOOK = "look:{tunic:'#6f8a3a',hair:'#2a1d14',skin:'#b88a62'},extras:{}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.renown=60; G.data.screens['1,0']={terrain:2,special:false,feature:'Stone outcrop',cleared:[]}")
        await pg.evaluate(f"""(()=>{{ const H=[[30,24],[38,24],[30,31],[38,31],[44,24],[44,31],[6,31]]; for (const [x,y] of H) G.data.placed.push({{id:'Hut',where:'farm',x,y,...(x===30?{{lvl:2,form:'house'}}:{{}})}});
          const st=Array(20).fill(null); st[0]={{id:'Millet',qty:120}}; st[1]={{id:'Wood',qty:200}}; st[2]={{id:'Amphora',qty:12}}; st[3]={{id:'Cloth',qty:6}};
          G.data.placed.push({{id:'Chest',where:'house',x:3,y:5,store:st}}, {{id:'Granary',where:'farm',x:8,y:26,store:Array(40).fill(null)}}, {{id:'Altar',where:'farm',x:12,y:22}});
          G.data.placed.push({{id:'FountainHouse',where:'farm',x:27,y:15}}, {{id:'Stoa',where:'farm',x:34,y:16}}, {{id:'MarketStall',where:'farm',x:30,y:19}}, {{id:'Temple',where:'farm',x:41,y:16}});
          for (let i=0;i<24;i++) G.data.placed.push({{id:'Paving',where:'farm',x:27+(i%8),y:18+Math.floor(i/8)}});
          const k=['laborer','shepherd','potter','weaver','smith','laborer']; G.data.hamlet={{res:[],gone:[],next:9}};
          H.slice(0,6).forEach(([x,y],i)=>G.data.hamlet.res.push({{id:'r'+i,name:['Dion','Phyle','Kallias','Ione','Bion','Lyra'][i],female:i%2==1,kind:k[i],hut:x+','+y,came:1,content:7,short:0,wish:'Honey',kin:0,{LOOK}}}));
          G.data.weather='clear'; G.data.nextWeather='clear'; window.HAMLET_SURE='trader';
          G.data.sites['c1']={{kind:'fortress',name:'Tiryns',x0:6,y0:2,w:3,h:3,seed:1,found:1,terrain:12,god:'Hera',line:''}}; }})()""")
        n1 = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/town|village now|moved/i.test(n))"); print("dawn 1:", n1)
        tier = await pg.evaluate("G.data.hamlet.tier"); print("tier:", tier)
        if not any("town now" in n for n in n1) and tier != 3: bad.append("not a town")
        tr = await pg.evaluate("G.data.hamlet.res.find(r=>r.kind==='trader')?.name"); print("trader:", tr)
        if not tr: bad.append("no trader came")
        await pg.evaluate("window.HAMLET_SURE=undefined")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        # routes
        rt = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; const r=G.data.hamlet.res.find(r=>r.kind==='trader'); s.routesMenu(r); const o=u.talkOpts.find(o=>o.label.startsWith('Open a route to Tiryns')); if(!o) return 'NO ROUTE: '+u.talkOpts.map(o=>o.label).join(' | ');
          o.fn(); u.talkOpts.find(o=>o.label.startsWith('Amphora')).fn(); u.talkOpts.find(o=>o.label.startsWith('Copper')).fn(); return [JSON.stringify(G.data.hamlet.routes), (u.talkLast?.text||'').slice(0,200)]; }})()""")
        print("route:", rt)
        if isinstance(rt, str): bad.append("route menu failed")
        await pg.evaluate(f"{U}.closeTalk()")
        await pg.evaluate("window.ROUTE_RAID=false")
        n2 = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/back from|raiders|claimed/i.test(n))"); print("trip:", n2)
        if not any("back from Tiryns" in n for n in n2): bad.append("no trip")
        await pg.evaluate("G.data.hamlet.routes[0].next=G.dayNumber+1; window.ROUTE_RAID=true")
        n3 = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/raiders/i.test(n))"); print("raid:", n3)
        if not n3: bad.append("no raid")
        await pg.evaluate("window.ROUTE_RAID=false")
        # the temple: dedicate it
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        tp = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; const p=G.data.placed.find(p=>p.id==='Temple'); s.templeMenu(p); u.talkOpts[0].fn(); u.closeTalk(); return p.god; }})()"""); print("temple of:", tp)
        if not tp: bad.append("temple not dedicated")
        sm = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; s.stallMenu(G.data.placed.find(p=>p.id==='MarketStall')); const t=u.talkLast?.title+': '+(u.talkLast?.text||'').slice(0,120); u.closeTalk(); return t; }})()"""); print("stall:", sm)
        if "Your agora" not in sm: bad.append("agora not working at the stall")
        await pg.evaluate(f"(()=>{{ const s={F}; s.player.setPosition(33*16, 23*16); s.cameras.main.centerOn(s.player.x,s.player.y-40); }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "hamlet4_town.png")
        # claim the forest to the east with a stone herm
        await go(pg, "Wild", "G.data.wx=1; G.data.wy=0; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3")
        cl = await pg.evaluate(f"""(()=>{{ const s={Wd}; G.addItem('Herm',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Herm');
          for (let y=8;y<24;y++) for (let x=8;x<32;x++) if (!s.placeProblem('Herm',x,y) && !s.placeBlocked(x,y-1)) {{ s.player.setPosition(x*16+8, (y-1)*16+8); s.facing=0; s.cursorMode=false; s.tryPlace(); return [x,y,G.data.hamlet.claimed]; }}
          return 'NO SPOT: '+s.placeProblem('Herm',20,15); }})()""")
        print("claim:", cl)
        if isinstance(cl, str) or not cl[2]: bad.append("claim failed")
        await pg.evaluate(f"{U}.closeTalk()")
        hs = await pg.evaluate(f"""(()=>{{ const s={Wd}; for (let y=10;y<26;y++) for (let x=6;x<34;x++) if (!s.placeProblem('Hut',x,y)) {{ const p={{id:'Hut',where:'w:1,0',x,y}}; G.data.placed.push(p); s.spawnPlaced(p); return [x,y]; }} return null; }})()""")
        print("hut on the claimed land at:", hs)
        if not hs: bad.append("can't build on claimed land")
        n4 = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/people/i.test(n))"); print("dawn:", n4)
        if not any("claimed land" in n for n in n4): bad.append("claimed land gave nothing")
        led = await pg.evaluate(f"(()=>{{ const s={Wd}, u={U}; s.peoplePanel(); const t=u.talkLast?.text||''; u.closeTalk(); return t; }})()"); print("ledger:", led[:500])
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
