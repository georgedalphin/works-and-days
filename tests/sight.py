"""Creatures in cover: a still wolf/hare/deer/bear set in brush (cover 2), behind a tree (1) and in the open, 90 px off,
sampled 300 sightTicks each at Ourania 1, 3, 6, 9, 12 (share seen); moving; night; a charge bursting out (the message);
creatureAhead skipping a hidden one; a shot of a hidden wolf with leaves rustling (sight_*.png)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3, 3, 0)
        await pg.evaluate(f"""(()=>{{const s={Wd}; for(const a of [...s.animals]){{ a.sprite.destroy(); }} s.animals.length=0; s.arrivals=[];
          const cx=Math.floor(s.physics.world.bounds.width/32), cy=Math.floor(s.physics.world.bounds.height/32);
          for(let y=cy-4;y<=cy+4;y++) for(let x=cx-8;x<=cx+8;x++) s.objects.removeTileAt(x,y);
          s.player.setPosition(cx*16+8, cy*16+8); G.data.vitality=99; s.invuln=999; window._C=[cx,cy];}})()""")
        await pg.wait_for_timeout(500)
        async def place(kind, where, dx=6):
            return await pg.evaluate(f"""(()=>{{const s={Wd}, [cx,cy]=window._C; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0;
              for(let y=cy-2;y<=cy+2;y++) for(let x=cx+1;x<=cx+8;x++) s.objects.removeTileAt(x,y);
              const tx=cx+{dx}, ty=cy; if('{where}'==='in') s.objects.putTileAt(4, tx, ty); if('{where}'==='behind') s.objects.putTileAt(7, tx-1, ty);
              const a=s.makeCreature('{kind}', tx*16+8, ty*16+4); a.appeased=true; a.rolled=true; a.state='idle'; a.timer=999; a.sprite.setVelocity(0,0); window._a=a; return s.coverFor(a.sprite.x, a.sprite.y+4, s.player.x, s.player.y); }})()""")
        async def share(n=300, move=False):
            return await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a; let seen=0; for(let i=0;i<{n};i++){{ a.seenUntil=0; a.sightT=0; a.state='idle'; a.sprite.setPosition(a.sprite.x, a.sprite.y); a.sprite.setVelocity({ '30,0' if move else '0,0' }); s.sightTick(0.01); if(!a.hidden) seen++; }} a.sprite.setVelocity(0,0); return Math.round(100*seen/{n}); }})()""")
        print("share seen (%), 90 px off, still:")
        for kind in ["hare", "wolf", "deer", "bear", "cyclops"]:
            row = []
            for where in ["in", "behind", "open"]:
                cov = await place(kind, where)
                vals = []
                for o in [1, 3, 6, 9, 12]:
                    await pg.evaluate(f"G.data.aretai.Ourania={o}")
                    vals.append(await share())
                row.append(f"{where}(cover {cov}) " + "/".join(map(str, vals)))
            print(f"  {kind:8s}", " | ".join(row), "  (Ourania 1/3/6/9/12)")
        await place("wolf", "in"); await pg.evaluate("G.data.aretai.Ourania=3")
        print("wolf in brush, moving, Ourania 3:", await share(move=True))
        await pg.evaluate("G.data.clock = G.daylight + 2"); print("wolf in brush at night, still, Ourania 3:", await share()); await pg.evaluate("G.data.clock = 3")
        # Hidden, then the charge.
        await pg.evaluate("G.data.aretai.Ourania=1"); await place("wolf", "in")
        for _ in range(20):
            await pg.evaluate(f"(()=>{{const a=window._a; a.seenUntil=0; a.sightT=0; {Wd}.sightTick(0.01);}})()")
            if await pg.evaluate("window._a.hidden"): break
        await pg.wait_for_timeout(700)
        print("hidden:", await pg.evaluate("window._a.hidden"), "alpha", await pg.evaluate("window._a.sprite.alpha.toFixed(2)"))
        await pg.evaluate(f"{Wd}.facing=2"); print("creatureAhead while hidden:", await pg.evaluate(f"{Wd}.creatureAhead()?.kind ?? 'none'"))
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cursorMode=false;}})()")
        for _ in range(8):
            await pg.evaluate(f"{Wd}.rustle(window._a.sprite.x, window._a.sprite.y)"); await pg.wait_for_timeout(60)
        await pg.screenshot(path="/home/claude/test/sight_hidden.png")
        await pg.evaluate("window._a.appeased=false; window._a.charge(5)"); await pg.wait_for_timeout(600)
        print("charge:", await pg.evaluate("window._a.hidden"), "|", await log(pg, 1))
        # Your own cover: in brush, behind a tree, in the open (the factor on a creature's notice range), and how you look.
        hid = await pg.evaluate(f"""(()=>{{const s={Wd}, [cx,cy]=window._C, out=[]; const a=s.makeCreature('wolf', s.player.x+80, s.player.y); a.appeased=true;
          const ptx=Math.floor(s.player.x/16), pty=Math.floor((s.player.y+4)/16);
          s.objects.putTileAt(4, ptx, pty); out.push('in brush '+s.hiddenFrom(a)); s.objects.removeTileAt(ptx, pty);
          s.objects.putTileAt(7, ptx+1, pty); out.push('behind a tree '+s.hiddenFrom(a)); s.objects.removeTileAt(ptx+1, pty);
          out.push('open '+s.hiddenFrom(a)); return out.join(' | '); }})()""")
        print("you hidden from a wolf 80 px east:", hid)
        await pg.evaluate(f"(()=>{{const s={Wd}; s.objects.putTileAt(4, Math.floor(s.player.x/16), Math.floor((s.player.y+4)/16)); }})()"); await pg.wait_for_timeout(400)
        print("your alpha in brush:", await pg.evaluate(f"{Wd}.player.alpha.toFixed(2)"))
        await pg.screenshot(path="/home/claude/test/sight_you.png")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
