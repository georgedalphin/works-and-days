# Creatures go round trees and rocks instead of grinding against them. A wall of trunks between a charging beast and you
# (a gap at one end): counts facing flips (the old jitter), time pressed against a trunk, and whether it gets round.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)

async def go(pg, k):
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {{WILDFOLK_PCT:0, LAIR_PCT:0}}); G.data.screens['{k}']={{terrain:1,special:false,feature:'Flower meadow',cleared:[]}};
      const [x,y]='{k}'.split(',').map(Number); G.data.wx=x; G.data.wy=y; G.data.entry='W'; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
    await pg.wait_for_timeout(1500)

async def trial(pg, kind, shape, tag):
    # clear a patch, plant the obstacle (trees in column x=24, rows 14..22, or a U of trees), the beast west of it, you east
    r = await pg.evaluate(f"""(()=>{{ const s={Wd}, L=s.objects;
      for (const a of [...s.animals]) {{ a.sprite.destroy(); }} s.animals=[]; s.arrivals=[]; s.hunts=new Map(); s.ways?.forEach(g=>g.people.forEach(w=>w.sprite.destroy())); s.ways=[];
      for (let y=8;y<30;y++) for (let x=14;x<36;x++) {{ const t=L.getTileAt(x,y); if (t && t.index!==20) L.removeTileAt(x,y); }}
      const plant = (x,y,i) => L.putTileAt(i,x,y);
      if ('{shape}'==='wall') for (let y=13;y<=23;y++) plant(24,y, y%3? 7 : 62);
      if ('{shape}'==='cup') {{ for (let y=14;y<=22;y++) plant(24,y,7); for (let x=19;x<=24;x++) {{ plant(x,14,7); plant(x,22,7); }} }}
      if ('{shape}'==='rocks') for (let y=14;y<=22;y++) {{ plant(24,y,6); plant(25,y, y%2?6:-1); }}
      s.trunks?.clear(true,true); s.trunks=undefined; s.trunkAt=new Map(); s.buildTrunks(); s.dressCrags();
      s.player.setPosition(29*16+8, 18*16+8); s.player.body.setVelocity(0,0);
      G.data.vitality=24; G.data.fatigue=0; s.invuln=999;
      const a = s.makeCreature('{kind}', 21*16+8, 18*16+8); a.appeased=false; a.rolled=true; a.rerollT=99; a.hungerT=9999; a.charge(30);
      window._t = {{a, flips:0, last:a.sprite.flipX, pressed:0, minD:999, t:0}};
      return true; }})()""")
    # sample for 6 s of game time
    for i in range(30):
        await pg.wait_for_timeout(200)
        await pg.evaluate(f"""(()=>{{ const s={Wd}, T=window._t, a=T.a; if (!a.sprite.active) return; a.awayT=0; if (a.state==='flee' || a.state==='idle') {{ a.state='charge'; a.chaseT=30; }}
          if (a.sprite.flipX!==T.last) {{ T.flips++; T.last=a.sprite.flipX; }}
          const b=a.sprite.body; if (b.blocked.left||b.blocked.right||b.blocked.up||b.blocked.down||b.touching.left||b.touching.right||b.touching.up||b.touching.down) T.pressed++;
          T.minD=Math.min(T.minD, Math.hypot(a.sprite.x-s.player.x, a.sprite.y-s.player.y)); s.player.setPosition(29*16+8, 18*16+8); }})()""")
    res = await pg.evaluate("(()=>{ const T=window._t, a=T.a; return {flips:T.flips, pressedSamples:T.pressed, closest:Math.round(T.minD), state:a.state, phase:a.fightPhase, x:Math.round(a.sprite.x/16), y:Math.round(a.sprite.y/16)}; })()")
    print(f"{tag} {kind} / {shape}:", res)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        await go(pg, "2,6")
        tag = sys.argv[1] if len(sys.argv) > 1 else "new"
        for kind in ["deer", "wolf", "boar"]:
            for shape in ["wall", "cup", "rocks"]:
                await trial(pg, kind, shape, tag)
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
