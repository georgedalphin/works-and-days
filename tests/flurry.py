# Flurries and dashers. (1) Each kind on a still player, 3 bouts of 12 s: blows landed, and the gaps between blows
# (a flurry shows as gaps under a second). (2) A hare, a fox and a deer chased by a sprinting player (131 px/s, Aiolos 6):
# the share of 8 s spent within striking reach (22 px), five chases each.
import asyncio, sys, statistics
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def bout(pg, kind):
    await pg.evaluate(f"""(()=>{{const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ways.forEach(g=>s.dropWay(g)); s.arrivals=[];
      G.data.vitality=G.vitalityMax=999; G.data.fatigue=0; s.invuln=0; s.player.setPosition(320, 240); s.player.setVelocity(0,0);
      window._hits=[]; if (!s._s0) s._s0=s.struck.bind(s); s.struck=(a)=>{{ const before=G.data.vitality; s._s0(a); if (a===window._a && G.data.vitality<before) window._hits.push(s.time.now); G.data.vitality=999; }};
      const a=s.makeCreature('{kind}', 400, 240); a.appeased=false; a.rolled=true; a.hungerT=9999; a.charge(60); window._a=a; }})()""")
    for i in range(120):
        await pg.wait_for_timeout(100)
        await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(320 + (s.player.x-320)*0.9, 240 + (s.player.y-240)*0.9);}})()")
    return await pg.evaluate("window._hits")
async def chase(pg, kind, sp=13.1):
    await pg.evaluate(f"""(()=>{{const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.arrivals=[]; SNEAK.on=false;
      s.player.setPosition(320, 240); const a=s.makeCreature('{kind}', 380, 240); a.appeased=false; a.rolled=true; a.hungerT=9999; window._a=a; window._near=0; }})()""")
    near = 0
    for i in range(80):
        await pg.wait_for_timeout(100)
        near += await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a, p=s.player; if (!a.sprite.active) return 0; const dx=a.sprite.x-p.x, dy=a.sprite.y-p.y, d=Math.hypot(dx,dy);
          const st=Math.min(d, {sp}); p.setPosition(p.x+dx/(d||1)*st, p.y+dy/(d||1)*st); // sprinting straight at it, 131 px/s
          if (a.sprite.x<30||a.sprite.x>WW*16-30||a.sprite.y<30||a.sprite.y>WH*16-30) {{ a.sprite.setPosition(WW*8, WH*8); p.setPosition(WW*8-60, WH*8); }} // keep it on the map
          return d < 22 ? 1 : 0; }})()""")
    return near / 80
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"window.SNEAK = window.SNEAK || {{on:false}}; window.WW={Wd}.map?.width ?? 48; window.WH={Wd}.map?.height ?? 36; 0")
        for k in (sys.argv[1:] or ["wolf", "boar", "lion"]):
            if k in ("hare", "fox", "deer"):
                for sp in (13.1, 10):
                    r = [await chase(pg, k, sp) for _ in range(5)]
                    print(f"{k}: within reach, chased at {sp*10:.0f} px/s: {[round(x,2) for x in r]} mean {statistics.mean(r):.2f}")
                continue
            hits = []; gaps = []
            for _ in range(3):
                h = await bout(pg, k); hits.append(len(h)); gaps += [round((h[i+1]-h[i])/1000, 2) for i in range(len(h)-1)]
            print(f"{k}: blows per 12 s {hits} | gaps (s) {sorted(gaps)[:10]}{'…' if len(gaps)>10 else ''} | quick (<1 s): {sum(1 for g in gaps if g < 1)}")
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
