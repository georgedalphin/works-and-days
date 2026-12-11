# Ambrosia, Kleos from hunting, Pathos: how often they come. tests/rewards.py
# kharis: 200 merit a day for 14 days (gifts by day: at most 2 a week, never two within 2 days); a god knowing you by name.
# hunt: boars one by one (no whole Kleos till the 4th), a lion, the telling at the inn (the part left over kept).
# pathos: shade offerings (a quarter each), the weekly cap of 3, a wedding past the cap.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        r = await pg.evaluate("""(()=>{ const out=[]; const d0=G.data.day; let a0=G.data.currencies.Ambrosia;
          for (let i=0;i<14;i++) { for (let j=0;j<20;j++) G.merit(10,'testing'); out.push(G.data.currencies.Ambrosia-a0); a0=G.data.currencies.Ambrosia; G.data.day++; if (G.data.day>G.month.days) { G.data.day=1; G.data.month=(G.data.month+1)%12; } }
          return out.join(','); })()""")
        print("kharis: gifts per day over 14 days of 200 merit:", r)
        r = await pg.evaluate("""(()=>{ const a=G.data.currencies.Ambrosia; G.data.knownByName.Ares=false; G.data.favor.Ares=3; G.data.favorPts.Ares=0; for (let i=0;i<10;i++) G.addFavor('Ares',1); return [G.data.favor.Ares, G.data.currencies.Ambrosia-a, G.data.kharis.pts]; })()""")
        print("known by name: favor, Ambrosia gained, kharis pts:", r)
        r = await pg.evaluate("""(()=>{ window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; G.data.untold=[]; const out=[];
          for (let i=0;i<5;i++) { G.huntTale('boar','boar'); out.push(G.untoldWhole); }
          G.huntTale('lion','lion'); out.push(G.untoldWhole); return out.join(',')+' | '+JSON.stringify(G.data.untold)+' | '+window._log.slice(-2).join(' / '); })()""")
        print("hunt: whole Kleos after each of 5 boars, then a lion:", r)
        r = await pg.evaluate("""(()=>{ const U=game.scene.getScene('UI'); const k=G.data.currencies.Kleos; G.data.toldDay=-1; G.data.aretai.Logos=40;
          const v=window.VILLAGERS.eudora; U.talkTo(v); const o=U.talkOpts.find(o=>/Tell of your deeds/.test(o.label)); if (!o) return 'no option'; o.fn();
          return [G.data.currencies.Kleos-k, JSON.stringify(G.data.untold)]; })()""")
        print("told at the inn: Kleos gained, left:", r)
        r = await pg.evaluate("""(()=>{ G.data.pathosWeek=undefined; G.data.pathosPart=0; const p=G.data.currencies.Pathos, out=[];
          for (let i=0;i<20;i++) { G.moved(0.25,'the dead you feed'); out.push(G.data.currencies.Pathos-p); }
          G.moved(1,'you were married',true); out.push(G.data.currencies.Pathos-p); return out.join(','); })()""")
        print("pathos after 20 shade offerings, then a wedding:", r)
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
