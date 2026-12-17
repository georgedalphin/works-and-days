"""The tortoise (Dec 17, George: an ordinary animal, a slow hare): no "Pick up" target; frightened it plods toward reeds
(a reed patch put 6 squares off), at about 13 px/s; seen in the open vs in the reeds (Ourania 3, 300 sight rolls each);
never charges; killed with the sword (blows counted), drops the shell and meat. Shot tortoise_reeds.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"""(()=>{{ const s={Wd}; const L=s.objects; const px=Math.floor(s.player.x/16), py=Math.floor(s.player.y/16);
            for (let y=py-4;y<=py+4;y++) for (let x=px-2;x<=px+12;x++) L.removeTileAt(x,y);
            for (let y=py-1;y<=py+1;y++) for (let x=px+8;x<=px+11;x++) L.putTileAt(31, x, y);
            s.animals.filter(a=>a.kind!=='tortoise').forEach(a=>{{ a.sprite.setPosition(-999,-999); a.state='gone'; }});
            window._t = s.makeCreature('tortoise', s.player.x + 50, s.player.y); window._t.appeased=false; }})()""")
        reeds = await pg.evaluate("T => 0") if False else None
        print("reed tile index used:", await pg.evaluate(f"{Wd}.objects.getTileAt(Math.floor({Wd}.player.x/16)+8, Math.floor({Wd}.player.y/16)).index"))
        print("a 'Pick up' target?", await pg.evaluate(f"{Wd}.targets.some(t=>/tortoise/i.test(t.label||''))"))
        # frighten it
        x0 = await pg.evaluate("[window._t.sprite.x, window._t.sprite.y]")
        await pg.evaluate("window._t.bolt(game.scene.getScene('Wild').player); 0")
        await pg.wait_for_timeout(3000)
        x1 = await pg.evaluate("[window._t.sprite.x, window._t.sprite.y, window._t.state]")
        print(f"bolted: from {x0[0]:.0f},{x0[1]:.0f} to {x1[0]:.0f},{x1[1]:.0f} ({x1[2]}); toward the reeds at x≈{await pg.evaluate(f'(Math.floor({Wd}.player.x/16)+8)*16')}")
        if x1[0] <= x0[0]: bad.append("didn't head for the reeds")
        await pg.wait_for_timeout(6000)
        print(" 6 s more:", await pg.evaluate(f"(()=>{{ const a=window._t, t={Wd}.objects.getTileAt(Math.floor(a.sprite.x/16), Math.floor((a.sprite.y+4)/16)); return [Math.round(a.sprite.x), Math.round(a.sprite.y), t?t.index:-1, a.state]; }})()"))
        # sight: open vs reeds
        await pg.evaluate(f"window._px = [{Wd}.player.x, {Wd}.player.y]; 0")
        for where, our in [("open", 3), ("reeds", 3), ("reeds", 6), ("reeds", 9)]:
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}, a=window._t; G.data.aretai.Ourania=OUR; const px=window._px[0], py=window._px[1];
                a.sprite.setPosition(where==='open' ? px+70 : (Math.floor(px/16)+9)*16+8, py); if (where!=='open') s.player.setPosition(a.sprite.x-60, py); a.sprite.setVelocity(0,0); a.state='idle'; a.timer=99;
                let seen=0; for (let i=0;i<300;i++){{ a.hidden=true; a.seenUntil=0; a.sightT=0; s.sightTick(1.3); if(!a.hidden) seen++; }} return seen; }})()""".replace("where==='open'", f"'{where}'==='open'").replace("where!=='open'", f"'{where}'!=='open'").replace("OUR", str(our)))
            print(f" seen in the {where} at Ourania {our}: {r}/300")
        # never charges
        ch = await pg.evaluate(f"(()=>{{ const s={Wd}, a=window._t; let c=0; for(let i=0;i<200;i++){{ a.state='idle'; s.aggressionRoll && s.aggressionRoll(a, 20); if (a.state==='charge') c++; }} return c; }})()")
        print("charges in 200 rolls:", ch)
        # kill it
        n = await pg.evaluate(f"""(()=>{{ const s={Wd}, a=window._t; a.sprite.setPosition(s.player.x+14, s.player.y); a.hidden=false; a.sprite.setAlpha(1); a.state='idle'; s.facing=2; G.addItem('sword',1);
            const i=G.data.slots.findIndex(x=>x&&x.id==='sword'); G.data.selected=i; let k=0, hp=[]; for (; k<10 && a.state!=='dead'; k++) {{ s.swingReady=0; G.data.fatigue=0; G.essence={{...G.essenceMax}}; s.tryStrike('sword'); hp.push(a.hp); }} return [k, a.state, hp.join(','), window._log.slice(-4).join(' | ').slice(0,300)]; }})()""")
        await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(800)
        drops = await pg.evaluate(f"JSON.stringify({Wd}.pickups.slice(-4).map(p=>Object.keys(p).filter(k=>typeof p[k]!=='object').map(k=>k+'='+p[k]).join(' ')))") + " | targets: " + await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(l=>/tortoise|shell|carcass|Dress/i.test(l||'')).join(' / ')")
        print("blows to kill:", n, "| left on the ground:", drops)
        await pg.screenshot(path="/home/claude/test/tortoise_reeds.png")
        print("errors:", errs[:3]); print("BAD:", bad or "none"); await b.close()
asyncio.run(main())
