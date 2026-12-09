"""Stand-up fights, sampled: you strike whenever the beast is in reach (recovery and Fire permitting), never dodge or
shield. Damage you'd take and the time to kill, with a plain spear and no armor, then a kopis and full bronze."""
import asyncio, json, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
KINDS = sys.argv[1:] or ["wolf", "boar", "bear", "lion"]
KITS = {"spear, no armor": ("spear", {}), "kopis, bronze": ("Kopis", {"head": "Corinthian", "armor": "Cuirass", "legs": "Greaves"})}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok; Thymos", await pg.evaluate("G.data.aretai.Thymos"), "Vitality", await pg.evaluate("G.vitalityMax"), flush=True)
        for kit, (tool, worn) in KITS.items():
            for kind in KINDS:
                await pg.evaluate(f"""(()=>{{const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ways.forEach(g=>s.dropWay(g)); s.arrivals=[];
                  const cx=Math.floor(s.physics.world.bounds.width/32), cy=Math.floor(s.physics.world.bounds.height/32);
                  for(let y=cy-6;y<=cy+6;y++) for(let x=cx-8;x<=cx+8;x++) s.objects.removeTileAt(x,y);
                  s.player.setPosition(cx*16+8, cy*16+8); G.data.worn={{...G.data.worn, head:null, armor:null, legs:null, shield:null, ...{json.dumps(worn)}}};
                  if(!G.count('{tool}')) G.addItem('{tool}',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='{tool}');
                  G.data.vitality=G.vitalityMax; G.data.fatigue=0; G.essence={{...G.essenceMax}}; s.invuln=0; s.swingReady=0;
                  window._taken=0; if (!s._h0) {{ s._h0 = G.heal.bind(G); }} G.heal=(n)=>{{ if (n<0) window._taken-=n; s._h0(n); G.data.vitality=Math.max(G.data.vitality, 1); }};
                  const a=s.makeCreature('{kind}', s.player.x+70, s.player.y); a.rolled=true; a.hungerT=9999; a.appeased=false; a.charge(999); window._a=a; window._t0=performance.now(); }})()""")
                res = None
                for i in range(300):
                    await pg.wait_for_timeout(100)
                    r = await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a; if (a.state==='dead') return ['dead', (performance.now()-window._t0)/1000, window._taken];
                      if (a.state!=='charge' && a.state!=='recoil') a.charge(999);
                      const d=Math.hypot(a.sprite.x-s.player.x, a.sprite.y-s.player.y); s.faceToward(a.sprite.x, a.sprite.y); if (d < ({{spear:48,Kopis:26}}["{tool}"] ?? 26) + 5) s.tryStrike('{tool}');
                      s.player.setPosition(s.player.x+(window._px??s.player.x)*0, s.player.y); return null; }})()""")
                    if r: res = r; break
                if not res: res = ["alive", 30, await pg.evaluate("window._taken"), await pg.evaluate("window._a.hp")]
                print(f"{kit:16} {kind:5}: {res[0]} after {res[1]:.0f}s, Vitality taken {res[2]}" + (f", its hp left {res[3]}" if len(res) > 3 else ""), flush=True)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
