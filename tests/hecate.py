"""Hecate's wise women keep their own crossroads, none within two stadia of another (most nights she is there);
Noumenia is the last night of the month, not the night of the first."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        key = await pg.evaluate(f"{Wd}.key")
        res = await pg.evaluate(f"""(()=>{{ const s={Wd}, r=s.rec, [x,y]=s.key.split(',').map(Number), out=[];
          r.crossroads = true;
          const near = (x+2)+','+y, far = (x+3)+','+y;
          for (const [k, label] of [[near,'another 2 away'],[far,'another 3 away'],[null,'none known']]) {{
            for (const kk of [near, far]) delete G.data.screens[kk];
            if (k) G.data.screens[k] = {{ terrain: 3, hecateHome: true }};
            r.hecateHome = undefined; r.hecateNight = 0; s.setupSites();
            out.push(label + ': home ' + r.hecateHome);
          }}
          let nights = 0; for (let i=0;i<200;i++) {{ r.hecateNight = 0; G.data.day = (G.data.day % 28) + 1; s.setupSites(); if (r.hecateNight === G.dayNumber) nights++; }}
          out.push('present ' + nights + ' of 200 nights at her own crossroads');
          r.hecateHome = false; nights = 0; for (let i=0;i<50;i++) {{ r.hecateNight = 0; G.data.day = (G.data.day % 28) + 1; s.setupSites(); if (r.hecateNight === G.dayNumber) nights++; }}
          out.push('present ' + nights + ' of 50 nights at another crossroads');
          return out.join(' | '); }})()""")
        print(res)
        nou = await pg.evaluate(f"""(()=>{{ const s={Wd}, out=[]; G.data.month=0;
          for (const [d, c] of [[1,2],[1,G.daylight+2],[15,G.daylight+2],[G.month.days,2],[G.month.days,G.daylight+2]]) {{ G.data.day=d; G.data.clock=c; out.push('day '+d+(c>G.daylight?' night':' day')+': '+s.artCtx().noumenia); }}
          return out.join(' | '); }})()""")
        print("Noumenia:", nou)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
