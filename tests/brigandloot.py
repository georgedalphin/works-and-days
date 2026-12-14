"""A slain brigand leaves one thing where he fell (Dec 14): his weapon, a few coins, cheap armour, or an oddment.
A routed one throws down his weapon, and there it lies. Shot brigandloot.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, spawn, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=999; G.data.vitality=99; s.player.setPosition(320,240); }})()")
        seen = {}
        for i in range(10):
            await pg.evaluate(f"(()=>{{const s={Wd}; for (const p of s.pickups) p.img.destroy(); s.pickups=[]; for (const c of s.children.list.filter(o=>o.texture?.key==='glint')) c.destroy(); }})()")
            ok = await spawn(pg, "brigands", False); await pg.wait_for_timeout(300)
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}, g=s.ways[0]; const out=[]; const rout=s.rout; s.rout=()=>{{}};
              for (const a of g.foes) {{ const n0=s.pickups.length, gl0=s.children.list.filter(o=>o.texture?.key==='glint' && o.active).length; s.kill(a);
                const got=s.pickups.slice(n0).map(p=>p.id+'×'+p.qty), coins=s.children.list.filter(o=>o.texture?.key==='glint' && o.active).length-gl0;
                out.push([a.folk.extras.pole, got.join(','), coins]); }}
              s.rout=rout; return out; }})()""")
            for pole, got, coins in r:
                n = (1 if got else 0) + coins
                if got and "," in got: n = 2
                key = got.split("×")[0] if got else ("coins" if coins else "nothing")
                seen[key] = seen.get(key, 0) + 1
                if n != 1: bad.append(f"{pole}: left {got!r} and {coins} coins")
            print(i, r)
        print("all loot seen:", dict(sorted(seen.items(), key=lambda kv: -kv[1])))
        # pick up a coin pouch: walk onto it
        await spawn(pg, "brigands", False); await pg.wait_for_timeout(300)
        s0 = await pg.evaluate("G.data.silver")
        await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.ways[0].foes[0]; s.dropCoins(5, 300, 260); s.player.setPosition(300, 254); }})()"); await pg.wait_for_timeout(1200)
        print("coins picked up:", await pg.evaluate("G.data.silver") - s0, "|", await pg.evaluate("window._log.slice(-1)[0]"))
        if await pg.evaluate("G.data.silver") - s0 != 5: bad.append("coins not picked up")
        # a routed brigand throws down his weapon
        await spawn(pg, "brigands", False); await pg.wait_for_timeout(300)
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, g=s.ways[0], a=g.foes[0]; const n0=s.pickups.length; s.rout(g, a); return [a.folk.extras.pole, s.pickups.slice(n0).map(p=>p.id)]; }})()""")
        print("routed:", r)
        if not r[1]: bad.append("routed brigand dropped nothing")
        # what it looks like: a fallen brigand and his loot
        await spawn(pg, "brigands", False); await pg.wait_for_timeout(300)
        xy = await pg.evaluate(f"""(()=>{{ const s={Wd}, a=s.ways[0].foes[0]; s.player.setPosition(a.sprite.x-30, a.sprite.y); const x=a.sprite.x, y=a.sprite.y; s.kill(a); return [x,y]; }})()""")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn({xy[0]},{xy[1]}); }})()")
        await pg.wait_for_timeout(300); await pg.evaluate(f"{U}.closeTalk()"); await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/brigandloot.png")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
