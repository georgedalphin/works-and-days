import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, spawn, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        print("spawn:", await spawn(pg, "camp"))
        await pg.evaluate(f"(()=>{{ const s={Wd}, g=s.ways[0]; s.player.setPosition(g.people[0].sprite.x+140, g.people[0].sprite.y); s.summon('boar'); const a=s.animals[s.animals.length-1]; a.sprite.setPosition(s.player.x+25, s.player.y); window._b=a; G.data.fatigue=0; }})()")
        d = f"(()=>{{ const s={Wd}, w=s.watch; if(!w) return 'none'; return s.ways[0].people.map(p=>Math.round(Math.hypot(p.sprite.x-w.cx,p.sprite.y-w.cy))).join(',')+' afraid:'+!!s.ways[0].afraid; }})()"
        for t in range(6):
            await pg.wait_for_timeout(1000)
            await pg.evaluate(f"(()=>{{ G.data.vitality=G.vitalityMax; const a=window._b; if (a.state!=='charge'&&a.state!=='recoil') a.charge(10); }})()")
            print(t, await pg.evaluate(d))
        await pg.evaluate(f"{Wd}.slay(window._b)")
        for t in range(5):
            await pg.wait_for_timeout(1500)
            print("after", t, await pg.evaluate(f"(()=>{{ const s={Wd}, a=window._b; return s.ways[0]?.people.map(p=>Math.round(Math.hypot(p.sprite.x-a.sprite.x,p.sprite.y-a.sprite.y))).join(',')+' gawk '+Math.round(s.watch?.gawk??-1); }})()"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
