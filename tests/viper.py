"""The viper: how often it's seen (300 sight checks at Ourania 3/6/9, 40 and 100 px off, on open ground, still);
walking toward one (the strike at two squares, the warning, the blow on a player who stands); backing off after;
no second strike for a while."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 8, 3, 3, 0)  # the desert
        await pg.evaluate(f"""(()=>{{ const s={Wd}; G.data.month=0; for (const a of [...s.animals]) {{ a.sprite.destroy(); }} s.animals.length=0; s.arrivals=[]; s.fauna=[];
          const L=s.objects; for (let y=8;y<24;y++) for (let x=8;x<34;x++) L.removeTileAt(x,y);
          s.player.setPosition(20*16, 16*16); s.invuln=0; G.data.fatigue=0; G.data.vitality=G.vitalityMax; window._A=null; 0; }})()""")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.makeCreature('snake', 26*16, 16*16); window._v=s.animals.find(a=>a.kind==='snake'); window._v.timer=99; window._v.sprite.body.setVelocity(0,0); 0; }})()")
        for our in [3, 6, 9]:
            row = []
            for d in [40, 100]:
                n = await pg.evaluate(f"""(()=>{{ const s={Wd}, v=window._v; G.data.aretai.Ourania={our}; v.ambushT=999; v.state='idle'; v.timer=99; v.sprite.body.setVelocity(0,0);
                  v.sprite.setPosition(s.player.x+{d}, s.player.y); let seen=0; for (let i=0;i<300;i++) {{ v.sightT=0; v.seenUntil=0; v.hidden=true; s.sightTick(0.01); if(!v.hidden) seen++; }} return seen; }})()""")
                row.append(f"{d}px {n}/300")
            print(f"Ourania {our}:", " | ".join(row))
        rate = await pg.evaluate(f"""(()=>{{ const s={Wd}, v=window._v, out=[]; window._quiet=true;
          for (const c of [3, G.daylight+2]) {{ G.data.clock=c; let n=0; for (let i=0;i<300;i++) {{ v.state='idle'; v.ambushT=0; if (s.aggressionRoll(v)) n++; }} out.push((c<G.daylight?'day ':'night ')+n+'/300'); }}
          G.data.clock=3; v.state='idle'; v.timer=99; v.fightPhase='close'; v.sprite.body.setVelocity(0,0); return out.join(' | '); }})()""")
        print("strikes when it rolls:", rate)
        # Walk toward it: step 4 px a frame-ish by teleporting the player, letting the scene run.
        await pg.evaluate("(()=>{ const v=window._v; v.ambushT=0; v.state='idle'; v.timer=99; v.spotSaid=false; G.data.aretai.Ourania=3; window._log=[]; })()")
        hit = await pg.evaluate(f"""(async()=>{{ const s={Wd}, v=window._v; const vit0=G.data.vitality; let at=null;
          for (let x=v.sprite.x-90; x<v.sprite.x-14; x+=3) {{ s.player.setPosition(x, v.sprite.y); s.player.body.reset(x, v.sprite.y); await new Promise(r=>setTimeout(r,60)); if (v.state==='charge' && at===null) {{ at=Math.round(v.sprite.x - x); break; }} }}
          const ph=v.fightPhase; for (let i=0;i<40;i++) {{ await new Promise(r=>setTimeout(r,50)); if (G.data.vitality<vit0) break; }}
          return [at, ph, vit0, G.data.vitality, G.data.fatigue]; }})()""")
        print("struck at distance (px):", hit[0], "| phase then:", hit[1], "| Vitality", hit[2], "->", hit[3], "| Energy used", hit[4])
        print("messages:", await log(pg, 4))
        # Back away; then come close again at once: no second strike yet.
        res = await pg.evaluate(f"""(async()=>{{ const s={Wd}, v=window._v; s.invuln=99;
          for (let i=0;i<30;i++) {{ const x=s.player.x-4; s.player.setPosition(x, s.player.y); s.player.body.reset(x, s.player.y); await new Promise(r=>setTimeout(r,50)); }}
          const seq=[]; for (let i=0;i<8;i++) {{ seq.push(v.state+'@'+Math.round(Math.hypot(v.sprite.x-s.player.x, v.sprite.y-s.player.y))); const x=s.player.x-4; s.player.setPosition(x, s.player.y); s.player.body.reset(x, s.player.y); await new Promise(r=>setTimeout(r,250)); }}
          const st1=seq.join(' '); v.state='idle'; v.timer=99;
          s.player.setPosition(v.sprite.x-24, v.sprite.y); s.player.body.reset(v.sprite.x-24, v.sprite.y); await new Promise(r=>setTimeout(r,600));
          return [st1, v.state, v.ambushT.toFixed(1)]; }})()""")
        print("after backing off:", res[0], "| close again soon after:", res[1], "(cooldown left", res[2], "s)")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
