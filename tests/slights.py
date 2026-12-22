# Small wrongs that wear the gods' favor down (Dec 21), and their anger reaching you at home.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 1, 0)
        fav = lambda: pg.evaluate("Object.fromEntries(Object.entries(G.data.favorPts||{}).filter(([,v])=>v))")
        print("pts before:", await fav())
        # neglect at dawn: a cold hearth, a dead field, a festival missed
        print("dawn:", await pg.evaluate("""(()=>{ const d=G.data; d.lifeStage=4; d.tendedHearthDay=''; d.hearthKey=''; d.hearthLast=G.dayNumber-6;
          d.crops['3,3']={id:Object.keys(d.crops).length?d.crops[Object.keys(d.crops)[0]].id:'Millet',growth:1,dryNights:0,dryStreak:0,hourBonus:false,withered:true,picks:0,diedDay:G.dayNumber-6};
          return G.divineDawn().filter(l=>/marks it/.test(l)); })()"""))
        # the festival hook: walk the calendar a day at a time for one year's festivals, keeping none
        got = await pg.evaluate("""(()=>{ const d=G.data, out=[]; const startDay=G.dayNumber;
          for (let i=0;i<120;i++) { d.day++; if (d.day>30) { d.day=1; d.month=(d.month+1)%12; }
            for (const l of G.divineDawn()) if (/came and went/.test(l)) out.push(d.month+'/'+d.day+': '+l.slice(0,90)); }
          return out; })()""")
        print("festivals missed:", len(got)); [print("  ", g) for g in got[:4]]
        # friendships souring, and the cap of once a day for each kind
        print("sour:", await pg.evaluate(f"(()=>{{ const a=G.favorPts?.Aphrodite; {U}.changeRel('theron',-1); {U}.changeRel('eudora',-1); return window._log.filter(l=>/marks it/.test(l)).slice(-2); }})()"))
        # the crossroads, by day and by night; fleeing a fight
        await go(pg, "Wild", "G.data.wx=1; G.data.wy=0; G.data.entry=''")
        print("herm:", await pg.evaluate(f"(()=>{{ const s={Wd}; s.rec.crossroads=true; G.data.offered.herm=-1; s.departing(); return window._log.slice(-1)[0]; }})()"))
        print("night:", await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.clock=20.5; G.data.offered.hecateSupper=-1; s.departing(); return window._log.slice(-1)[0]; }})()"))
        print("word:", await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.clock=20.5; G.data.divine.day['sl:crossnight']=-1; G.data.offered.hecateWord=-1; s.atHerm(); s.departing(); return window._log.slice(-3); }})()"))
        print("fled:", await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.clock=10; s.rec.crossroads=false; const a=s.animals.find(a=>a.sprite.active); if(!a) return 'no beast'; a.hp=2; a.state='charge'; a.sprite.setPosition(s.player.x+40,s.player.y); s.departing(); return window._log.slice(-1)[0]; }})()"))
        print("again same day (capped):", await pg.evaluate("G.slight('Ares','fled','x')===''"))
        # anger at home, every god
        res = await pg.evaluate("""(()=>{ const f0=G.data.fatigue; const o={}; for (const g of ['Aphrodite','Artemis','Demeter','Hephaestus','Poseidon','Hera','Athena','Apollo','Dionysus','Hermes','Ares','Zeus','Hades','Hecate']) o[g]=G.angerAtHome(g).slice(0,110); G.data.fatigue=f0; return o; })()""")
        for k, v in res.items(): print(f"  {k}: {v}")
        print("pts after:", await fav())
        await pg.evaluate("G.data.favor.Hera=-12; G.data.favorPts.Hera=-78; 0")
        print("standing:", await pg.evaluate(f"{U}.constructor.standing('Hera')"))
        await pg.wait_for_timeout(2500); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(3000); await pg.evaluate("G.data.fatigue=0; G.data.favor.Hera=-12; G.data.favorPts.Hera=-78; 0")
        await pg.evaluate(f"(()=>{{ const u={U}; u.openSheet('gods'); const t=u.children.list.flatMap(c=>c.list||[c]).find(o=>o.text==='Hera'); t?.emit('pointerover'); }})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + "slights_gods.png")
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
