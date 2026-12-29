"""Dec 29: everyone at Delphi (and Knossos) can be talked to; every strange thing tells what it is; each target covers
its thing's picture (facing the Pythia from anywhere at her porch finds her)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def go(pg, anchor, ix, iy):
    a = await pg.evaluate(f"G.data.anchors.{anchor}"); x0, y0 = map(int, a.split(","))
    await pg.evaluate(f"{U}.closeTalk(); G.data.wx={x0+ix};G.data.wy={y0+iy};G.data.entry='N'; {Wd}.scene.restart()")
    await pg.wait_for_function(f"!!{Wd}.player?.active && G.data.wx==={x0+ix} && G.data.wy==={y0+iy}", timeout=120000); await pg.wait_for_timeout(9000)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 2, 0); bad = []
        await go(pg, "delphi", 1, 1)
        # the Pythia: stand at several spots before her porch, facing up
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, t=s.targets.find(t=>t.label==='Consult the Pythia'), out=[];
          for (const dy of [4, 14, 24]) for (const dx of [-12, 0, 12]) {{ s.player.setPosition(t.x+dx, t.y+dy); s.facing=3; out.push(s.findTarget()?.label ?? '-'); }}
          return out; }})()""")
        print("before the Pythia:", r)
        if r.count("Consult the Pythia") < 7: bad.append("pythia hard to find")
        # every figure talks, every lore thing tells
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, u={U}, out=[];
          for (const t of s.targets.filter(t=>/^Talk to |^Look at /.test(t.label))) {{ t.act(); out.push([t.label, (u.talkOpts||[]).map(o=>o.label).join('/'), !!u.talkPanel]); u.closeTalk(); }}
          return out; }})()""")
        for x in r: print("  ", x)
        if any(not x[2] for x in r) or len(r) < 12: bad.append("talk/lore missing")
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, u={U}; const t=s.targets.find(t=>t.label==='Talk to Eumolpos'); t.act(); const a=u.talkOpts.map(o=>o.label);
          u.talkOpts.find(o=>o.label==='Pass the time').fn(); const b=u.talkOpts.map(o=>o.label); const rel=G.rel('sn_dlpriest1'); u.talkOpts[0].fn(); const c=u.talkOpts.map(o=>o.label); u.closeTalk(); return [a,b,rel,c]; }})()""")
        print("Eumolpos:", r)
        if "Pass the time" in r[1] or r[2] < 0: bad.append("pass the time")
        await go(pg, "knossos", 1, 1)
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, u={U}, out=[];
          for (const t of s.targets.filter(t=>/^Talk to |^Look at /.test(t.label))) {{ t.act(); out.push(t.label + (u.talkPanel ? '' : ' (NO PANEL)')); u.closeTalk(); }}
          return out; }})()""")
        print("Knossos middle:", r)
        if not r or any("NO PANEL" in x for x in r): bad.append("knossos lore")
        print("BAD:", bad); print("ERRORS:", errs); await b.close()
asyncio.run(main())
