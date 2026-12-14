"""Tougher animals and men, and blood on the ground (Dec 14). Average blows to kill with a sickle and a spear;
splashes where blows land, pools where they fall; all of it gone in about half a minute. Shot blood.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, spawn, U, Wd
from playwright.async_api import async_playwright
BLOWS = f"""(async (kind, tool, n) => {{ const s={Wd}; const out=[]; const st={{reach:24, arc:1, recover:0.4, knock:0}};
  for (let i=0;i<n;i++) {{
    let a;
    if (kind==='brigand') {{ for (const g of [...s.ways]) s.dropWay(g); const d=s.wayDefs.find(w=>w.id==='brigands'); const g=s.spawnWay(d,false); a=g.foes[0]; for (const b of g.foes) b.routed=true; a.routed=false; {U}.closeTalk(); }}
    else a = s.makeCreature(kind, 320, 200);
    let k=0; while (a.state!=='dead' && a.sprite.active && k<60) {{ s.hitOne(a, tool, false, st); k++; a.sleepT=0; a.reeling=false; }}
    out.push(k); if (a.sprite.active && a.state!=='dead') {{ a.sprite.destroy(); }}
  }}
  return out.reduce((m,v)=>m+v,0)/n; }})"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=999; G.data.vitality=99; s.player.setPosition(320,240); }})()")
        print("kind       sickle  spear")
        for kind in (sys.argv[1:] or ["hare", "bird", "fox", "deer", "sheep", "wolf", "boar", "brigand"]):
            sk = await pg.evaluate(f"{BLOWS}('{kind}', 'sickle', 12)"); sp = await pg.evaluate(f"{BLOWS}('{kind}', 'spear', 12)")
            print(f"{kind:10} {sk:6.1f} {sp:6.1f}")
            if kind not in ("hare", "bird") and sk < 2.5: bad.append(f"{kind} still falls to a swipe or two of a sickle ({sk:.1f})")
        # blood: hit a deer a few times and kill it
        await pg.evaluate(f"(()=>{{const s={Wd}; for (const c of s.children.list.filter(o=>o.texture?.key==='blood'||o.texture?.key==='bloodpool')) c.destroy(); }})()")
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const st={{reach:24, arc:1, recover:0.4, knock:0}}; let k=0; for (const [x,y] of [[330,236],[300,226],[352,250]]) {{ const a=s.makeCreature('deer', x, y); a.sprite.setVelocity(0,0);
          while (a.state!=='dead' && k<90) {{ s.hitOne(a, 'spear', false, st); a.sprite.setPosition(x,y); k++; }} }}
          const sk=s.makeCreature('skeleton', 300, 270); for (let i=0;i<6;i++) s.hitOne(sk, 'mattock', false, st);
          const c=(key)=>s.children.list.filter(o=>o.texture?.key===key && o.active).length; return [k, c('blood'), c('bloodpool')]; }})()""")
        print("three deer: blows", r[0], "| splashes", r[1], "| pools", r[2])
        if r[2] < 1: bad.append("no pool where the deer fell (it's a 3-in-4 chance: rerun if unlucky)")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(330,240); }})()")
        await pg.wait_for_timeout(1800); await pg.screenshot(path="/home/claude/test/blood.png")
        # half a minute on, it's soaked away (time run fast)
        await pg.evaluate(f"(()=>{{const s={Wd}; s.time.timeScale=20; s.tweens.timeScale=20; }})()")
        t0 = await pg.evaluate(f"{Wd}.time.now")
        await pg.wait_for_function(f"{Wd}.time.now - {t0} > 42000", timeout=120000, polling=300)
        left = await pg.evaluate(f"{Wd}.children.list.filter(o=>(o.texture?.key==='blood'||o.texture?.key==='bloodpool') && o.active).length")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.time.timeScale=1; s.tweens.timeScale=1; }})()")
        print("blood left after ~40s:", left)
        if left: bad.append("blood didn't fade")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
