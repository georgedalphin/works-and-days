"""Dec 28: the farm village, milestone 3. Huts built up into houses or workshops; the granary; paving (even over the
path), benches, flower beds and stone herms near huts; the village tier and its perks (market run, prices); a
spouse's kin moving in; pulling down a house leaves more rubble."""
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
        await pg.evaluate("G.data.renown=60")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=2")
        huts = await pg.evaluate("""(()=>{ const out=[[30,20],[38,20],[30,28],[38,28],[44,13]]; for (const [x,y] of out) G.data.placed.push({id:'Hut',where:'farm',x,y}); return out; })()""")
        await pg.evaluate(f"""(()=>{{ const st=Array(20).fill(null); st[0]={{id:'Millet',qty:80}}; st[1]={{id:'Wood',qty:200}}; st[2]={{id:'Stone',qty:200}}; st[3]={{id:'Clay',qty:80}}; st[4]={{id:'Copper',qty:10}}; st[5]={{id:'Amphora',qty:6}}; st[6]={{id:'Cloth',qty:4}};
          G.data.placed.push({{id:'Chest',where:'house',x:3,y:5,store:st}}); G.data.placed.push({{id:'Kiln',where:'farm',x:6,y:4}});
          const k=['laborer','shepherd','potter','weaver']; G.data.hamlet={{res:[],gone:[],next:9}};
          [[30,20],[38,20],[30,28],[38,28]].forEach(([x,y],i)=>G.data.hamlet.res.push({{id:'r'+i,name:['Dion','Phyle','Kallias','Ione'][i],female:i%2==1,kind:k[i],hut:x+','+y,came:1,content:7,short:0,wish:'Honey',kin:0,{LOOK}}}));
          G.data.weather='clear'; G.data.nextWeather='clear'; }})()""")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=2")
        # build up: a house for Dion, a workshop for Kallias the potter
        r = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; const hp=(x,y)=>G.data.placed.find(p=>p.id==='Hut'&&p.x===x&&p.y===y);
          s.buildUp(hp(30,20),'house'); u.talkOpts.find(o=>o.label.startsWith('Build it')).fn(); const t1=u.talkLast?.text||'';
          G.data.clock=2; G.data.fatigue=0; s.buildUp(hp(30,28),'workshop'); u.talkOpts.find(o=>o.label.startsWith('Build it')).fn(); u.closeTalk();
          const o=s.placedObjs.find(o=>o.p===hp(30,20)), o2=s.placedObjs.find(o=>o.p===hp(30,28));
          return [hp(30,20).form, hp(30,28).form, o.img.texture.key, o2.img.texture.key]; }})()""")
        print("built up:", r)
        if r[:2] != ["house", "workshop"] or r[2] != "pl_House": bad.append("build up failed")
        t = await pg.evaluate("(()=>{ const m=window.HAMLET_TIER=0; return 0; })()")
        # granary, then the village
        print("tier before granary:", await pg.evaluate("G.data.hamlet.tier"))
        await pg.evaluate("G.data.placed.push({id:'Granary',where:'farm',x:8,y:30,store:Array(40).fill(null)})")
        notes = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/village|people/i.test(n))"); print("dawn:", notes)
        if not any("village now" in n for n in notes): bad.append("no village")
        if not any("2 amphorae" in n for n in notes): bad.append("workshop didn't double")
        # paving over the path; beauty near a hut
        pv = await pg.evaluate(f"""(()=>{{ const s={F}; for (let y=2;y<34;y++) for (let x=2;x<46;x++) if (s.baseGround[y][x]===s.baseGround[33][24] && !s.placeProblem('Paving',x,y)) return [x,y,s.placeProblem('Bench',x,y)]; return null; }})()""")
        print("paving on the path:", pv)
        if not pv: bad.append("paving not allowed on the path")
        bn = await pg.evaluate("(()=>{ const r=G.data.hamlet.res[1]; const b0=0; G.data.placed.push({id:'Bench',where:'farm',x:36,y:23},{id:'FlowerBed',where:'farm',x:41,y:23},{id:'Herm',where:'farm',x:34,y:17}); for(let i=0;i<6;i++) G.data.placed.push({id:'Paving',where:'farm',x:36+i,y:22}); return 0; })()")
        # the market run, from the panel
        mk = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; G.data.outbox=[]; s.peoplePanel(); const o=u.talkOpts.find(o=>o.label.startsWith('Send someone')); if(!o) return 'NO MARKET: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); return [G.data.outbox.map(s=>s.id+s.qty).join(','), (u.talkLast?.text||'').slice(0,240)]; }})()""")
        print("market:", mk)
        if isinstance(mk, str) or "Amphora" not in mk[0]: bad.append("market run failed")
        led = await pg.evaluate("(()=>{ return game.scene.getScene('UI').talkLast?.text || ''; })()")
        print("ledger head:", led.split("\n\n")[1][:200] if "\n\n" in led else led[:200])
        await pg.evaluate(f"{U}.closeTalk()")
        # a spouse's kin
        await pg.evaluate(f"(()=>{{ (G.data.friends??=[]).push({{id:'sp1',name:'Melantho',female:true,age:'adult',{LOOK},from:'village',trade:'weaver',title:'your wife',role:'spouse',since:1}}); window.HAMLET_KIN=true; G.data.renown=0; G.data.placed.push({{id:'Hut',where:'farm',x:6,y:22}}); }})()")
        kn = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/Family/.test(n))"); print("kin:", kn)
        if not kn: bad.append("no kin came")
        await pg.evaluate("window.HAMLET_KIN=false")
        # on the farm: look
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=4")
        await pg.evaluate(f"(()=>{{ const s={F}; s.player.setPosition(34*16, 25*16); s.cameras.main.centerOn(s.player.x,s.player.y); }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "hamlet3_village.png")
        # pull down the house: more rubble
        dn = await pg.evaluate(f"""(()=>{{ const s={F}; G.addItem('mattock',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='mattock'); const o=s.placedObjs.find(o=>o.p.form==='house'); if(!o) return 'NO HOUSE OBJ'; for (let i=0;i<5;i++){{ G.data.fatigue=0; G.essence={{...G.essenceMax}}; s.strikeHut(o); }} return (G.data.dropped?.farm||[]).map(d=>d.id+d.qty).join(',') + ' | ' + window._log.slice(-2).join(' / ').slice(0,300); }})()""")
        print("house rubble:", dn)
        if "Stone18" not in dn: bad.append("house rubble missing the build-up half")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
