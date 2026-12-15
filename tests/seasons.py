"""The farm's longer year (Dec 14): crops take about a month of moist soil; a watering or a rain keeps a bed moist 3
nights; goats milk spring to autumn and are dry in winter (fresh after kidding: more); ewes are shorn once a year at
the end of spring; honey is taken in summer and in autumn, once each. G.sleep() runs the nights; no scene needed."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        # helpers in the page: run a night; set the date
        await pg.evaluate("""(()=>{
          window.night = () => { const d=G.data; d.day++; const m=MONTHS_[d.month]; if (d.day>m.days) { d.day=1; d.month=(d.month+1)%12; if (d.month===0) d.year++; } d.weather='clear'; d.nextWeather='clear'; d.forecast=[]; return G.sleep(); };
          window.setDate = (month, day) => { G.data.month=month; G.data.day=day; };
        })()""".replace("MONTHS_", "window.MONTHS_"))
        await pg.evaluate("window.MONTHS_ = Array.from({length:12}, (_, i) => ({ days: i%2 ? 29 : 30 })); 0")
        # ---- a millet crop, watered every third day: ripe in about 25 nights; one watering covers 3 nights
        r = await pg.evaluate("""(()=>{ setDate(0, 2); const k='30,30'; G.data.ground[k]='wet'; G.data.crops[k]={ id:'Millet', growth:0, picks:0, dryNights:0, dryStreak:0, planted: G.dayNumber, q:1 };
          const log=[]; let n=0;
          for (; n<60; n++) { if (n % 3 === 0) G.data.ground[k]='wet'; night(); const c=G.data.crops[k]; log.push(c.growth); if (c.withered || c.growth>=25) break; }
          return [n+1, G.data.crops[k].growth, G.data.crops[k].withered, log.slice(0,8)]; })()""")
        print("millet watered every 3rd day: ripe after", r[0], "nights | growth", r[1], "| withered", r[2], "| first nights", r[3])
        if r[2] or r[1] < 25: bad.append("millet didn't ripen with watering every third day")
        r = await pg.evaluate("""(()=>{ const k='31,30'; G.data.ground[k]='wet'; G.data.crops[k]={ id:'Millet', growth:0, picks:0, dryNights:0, dryStreak:0, planted: G.dayNumber, q:1 };
          const log=[]; for (let n=0;n<10;n++) { night(); const c=G.data.crops[k]; log.push((c.withered?'W':'')+c.growth); if (c.withered) break; }
          return log; })()""")
        print("millet watered once: nights", r)
        if r[:3] != ["1", "2", "3"] or not r[-1].startswith("W"): bad.append(f"one watering didn't give 3 moist nights and then wither: {r}")
        # ---- milk by season
        r = await pg.evaluate("""(()=>{ const g=G.data.goats[0]; g.born=undefined; g.kiddedDay=undefined; const out={};
          for (const [m, name] of [[1,'Summer'],[4,'Autumn'],[7,'Winter'],[10,'Spring']]) { setDate(m, 10); out[name]=window.milkNowT(g); }
          setDate(10, 5); g.kiddedDay=G.dayNumber-10; out.freshSpring=window.milkNowT(g); return out; })()""".replace("window.milkNowT(g)", "(G.month.season==='Winter'?'dry':(g.kiddedDay!==undefined && G.dayNumber-g.kiddedDay<=90?'fresh':'yes'))"))
        print("milk:", r)
        # and through the scene's own rule: the goat's label in winter
        await pg.evaluate("(()=>{ setDate(7, 10); })()")
        lab = await pg.evaluate("(()=>{ const s=game.scene.getScene('Farm'); const g=G.data.goats[0]; g.pettedDay=G.dayNumber; g.fed=true; g.milkedDay=-1; return s.goatLabel(g); })()")
        print(" winter label:", lab)
        if lab.startswith("Milk"): bad.append("a goat can be milked in winter")
        await pg.evaluate("(()=>{ setDate(1, 10); })()")
        lab = await pg.evaluate("(()=>{ const s=game.scene.getScene('Farm'); const g=G.data.goats[0]; g.milkedDay=-1; g.pettedDay=G.dayNumber; return s.goatLabel(g); })()")
        print(" summer label:", lab)
        if not lab.startswith("Milk"): bad.append("a goat can't be milked in summer")
        # milking in winter says she's dry; a fresh nanny gives more
        r = await pg.evaluate("""(()=>{ const s=game.scene.getScene('Farm'); const g=G.data.goats[0]; g.kiddedDay=undefined; setDate(7,10); g.milkedDay=-1; g.pettedDay=G.dayNumber; const m0=G.count('Milk');
          s.tendGoat(g, {sprite:{x:0,y:0}}); const winter=[window._log.slice(-1)[0], G.count('Milk')-m0];
          setDate(10,8); g.kiddedDay=G.dayNumber-5; g.milkedDay=-1; g.pettedDay=G.dayNumber; const m1=G.count('Milk'); s.tendGoat(g, {sprite:{x:0,y:0}});
          return [winter, [window._log.slice(-1)[0], G.count('Milk')-m1]]; })()""")
        print(" winter milking:", r[0]); print(" fresh in spring:", r[1])
        if r[0][1] != 0: bad.append("milk in winter")
        # ---- shearing: once a year, at the end of spring
        r = await pg.evaluate("""(()=>{ const s=game.scene.getScene('Farm'); const g={ name:'Leuke', tint:0xffffff, affection:6, fed:true, pettedDay:-1, milkedDay:-1, sheep:true };
          const out=[]; for (const [m, why] of [[7,'winter, full fleece'],[10,'Thargelion, full fleece']]) { setDate(m, 10); g.shornDay=G.dayNumber-300; g.pettedDay=G.dayNumber; out.push([why, s.goatLabel(g)]); }
          G.addItem('Knife',1); const w0=G.count('Wool'); setDate(10,10); g.shornDay=G.dayNumber-300; g.pettedDay=G.dayNumber; s.tendGoat(g, {sprite:{x:0,y:0}}); out.push(['sheared', G.count('Wool')-w0, window._log.slice(-1)[0]]);
          setDate(11, 20); g.pettedDay=G.dayNumber; out.push(['a month on', s.goatLabel(g)]); return out; })()""")
        for x in r: print(" shear:", x)
        if r[0][1].startswith("Shear") or not r[1][1].startswith("Shear") or r[2][1] < 6 or r[3][1].startswith("Shear"): bad.append(f"shearing rules: {r}")
        # ---- honey: summer and autumn, once each
        r = await pg.evaluate("""(()=>{ const s=game.scene.getScene('Farm'); const out=[]; s.objects ??= { getTileAt: () => null }; s.cameras ??= game.scene.getScene('Wild').cameras; const take=()=>{ G.data.clock=4; const h0=G.count('Honey'); s.tendHive(); return [G.count('Honey')-h0, window._log.slice(-1)[0].slice(0,80)]; };
          G.data.hiveDay=-1;
          setDate(10, 10); out.push(['spring', ...take()]);
          setDate(1, 10); out.push(['summer', ...take()]); setDate(2, 5); out.push(['summer again', ...take()]);
          setDate(4, 10); out.push(['autumn', ...take()]); setDate(7, 10); out.push(['winter', ...take()]); return out; })()""")
        for x in r: print(" honey:", x)
        got = [x[1] for x in r]
        if got[0] or not got[1] or got[2] or not got[3] or got[4]: bad.append(f"honey rules: {got}")
        if not got[1] > got[3]: bad.append("summer's take isn't the bigger")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
