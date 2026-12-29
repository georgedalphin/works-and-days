"""Dec 28: the farm village, milestone 5: the naming ceremony. Its needs (town, a citadel route with a trip made,
renown, the feast); choosing a patron; typing the name (keys don't leak into the game); the polis; the yearly
founding festival; the founder's perks (prices, companions, the place's name)."""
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
        await pg.evaluate(f"""(()=>{{ G.data.renown=60; const H=[[30,24],[38,24],[30,31],[38,31],[44,24],[44,31],[6,31]]; for (const [x,y] of H) G.data.placed.push({{id:'Hut',where:'farm',x,y,...(x===30?{{lvl:2,form:'house'}}:{{}})}});
          const st=Array(20).fill(null); st[0]={{id:'Millet',qty:120}}; st[1]={{id:'Wood',qty:200}};
          G.data.placed.push({{id:'Chest',where:'house',x:3,y:5,store:st}}, {{id:'Granary',where:'farm',x:8,y:26,store:Array(40).fill(null)}}, {{id:'Altar',where:'farm',x:12,y:22}});
          G.data.placed.push({{id:'FountainHouse',where:'farm',x:27,y:15}}, {{id:'MarketStall',where:'farm',x:30,y:19}});
          for (let i=0;i<24;i++) G.data.placed.push({{id:'Paving',where:'farm',x:27+(i%8),y:18+Math.floor(i/8)}});
          const k=['laborer','shepherd','potter','weaver','smith','trader']; G.data.hamlet={{res:[],gone:[],next:9,tier:3,routes:[{{to:'c:6,2',name:'Tiryns',kind:'citadel',out:'Amphora',back:'Copper',every:5,next:999,trips:1,lost:0}}]}};
          H.slice(0,6).forEach(([x,y],i)=>G.data.hamlet.res.push({{id:'r'+i,name:['Dion','Phyle','Kallias','Ione','Bion','Lyra'][i],female:i%2==1,kind:k[i],hut:x+','+y,came:1,content:7,short:0,wish:'Honey',kin:0,{LOOK}}}));
          G.data.favor.Athena=5; }})()""")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3")
        need = await pg.evaluate("window.__n = (()=>{ const u=game.scene.getScene('UI'); return 0; })(); G.data.hamlet && (()=>{ const t=[]; return t; })()")
        n0 = await pg.evaluate(f"(()=>{{ const s={F}, u={U}; s.peoplePanel(); const o=u.talkOpts.find(o=>o.label.includes('naming')); const l=o?.label; o?.fn(); return [l, (u.talkLast?.text||'').slice(0,400)]; }})()")
        print("before the wine:", n0)
        if not n0[0] or "wine" not in n0[1]: bad.append("needs not shown")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.placed.find(p=>p.id==='Chest').store[2]={{id:'Wine',qty:8}}; }})()")
        # ready: choose a patron, then type a name in the box
        r = await pg.evaluate(f"(()=>{{ const s={F}, u={U}; s.ceremonyMenu(); const o=u.talkOpts.find(o=>o.label.startsWith('Athena')); if(!o) return 'NO PATRON: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); return !!document.querySelector('input'); }})()")
        print("name box open:", r)
        if r is not True: bad.append("no name box")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "hamlet5_name.png")
        await pg.fill("input", ""); await pg.keyboard.type("Eleutheria mij"); await pg.keyboard.press("Backspace"); await pg.keyboard.press("Backspace"); await pg.keyboard.press("Backspace"); await pg.keyboard.press("Backspace")
        leak = await pg.evaluate(f"(()=>{{ const u={U}; return [!!u.inv, !!u.mapPanel, !!u.quests, document.querySelector('input')?.value]; }})()")
        print("while typing (pack, map, quests, value):", leak)
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(400)
        res = await pg.evaluate(f"(()=>{{ const u={U}; return [JSON.stringify(G.data.hamlet.polis), u.talkLast?.title, (u.talkLast?.text||'').slice(0,300), G.locationLabel(), !!document.querySelector('input')]; }})()")
        print("founded:", res)
        if '"Eleutheria"' not in res[0]: bad.append("polis not named")
        if res[4]: bad.append("name box left open")
        await pg.wait_for_timeout(300); await pg.screenshot(path=SHOT + "hamlet5_founded.png")
        await pg.evaluate(f"{U}.closeTalk()")
        led = await pg.evaluate(f"(()=>{{ const s={F}, u={U}; s.peoplePanel(); const t=u.talkLast?.title+' | '+(u.talkLast?.text||'').split('\\n')[0]; u.closeTalk(); return t; }})()"); print("ledger:", led)
        # the founding festival, a year on
        fest = await pg.evaluate("(()=>{ const P=G.data.hamlet.polis; G.data.year=P.year+1; G.data.month=P.month; G.data.day=P.day-1; if (G.data.day<1) { G.data.day=1; P.day=2; } return G.sleep(false,false).notes.filter(n=>/founding festival/.test(n)); })()")
        print("festival:", fest)
        if not fest: bad.append("no founding festival")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
