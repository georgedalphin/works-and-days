# Herms never stand in water, nor right at its edge: dryStand on a carved pool, then Coastal road visits on fresh shore screens.
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0,'tests'); from wayfarers import setup, U, Wd
CHECK = f"""(()=>{{ const s={Wd}, o=s.objects, out=[]; for (const im of s.children.list) if (im.texture?.key==='herm') {{
  const tx=Math.floor(im.x/16), ty=Math.floor((im.y-2)/16); let wet=0, near=99;
  for (let j=-4;j<=4;j++) for (let i=-4;i<=4;i++) {{ const w=waterKindAt(tx+i,ty+j); if (w) near=Math.min(near, Math.max(Math.abs(i),Math.abs(j))); }}
  out.push({{tx,ty, onWater: waterKindAt(tx,ty)>0, nearestWater: near}}); }} return out;
  function waterKindAt(x,y){{ const t=o.getTileAt(x,y)?.index; return t===20||t===42?1:0; }} }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        # a pool over where the crossroads herm would stand (21,14)
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, o=s.objects; for(let y=11;y<18;y++) for(let x=17;x<26;x++){{ o.putTileAt((y===11||y===17||x===17||x===25)?42:20,x,y); s.removeTrunk(x,y);}}
           return [s.dryStand(21,14), s.dryStand(30,25)]; }})()""")
        print("dryStand in a pool (21,14) ->", r[0], "| on open ground (30,25) ->", r[1])
        n = 0
        for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 6):
            n += 1; k = f"{n},5"
            await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.screens['{k}']={{terrain:7,special:false,feature:'Coastal road',cleared:[]}}; window.WILDFOLK_PCT=0;
              G.data.wx={n}; G.data.wy=5; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3; game.scene.getScenes(true).find(s=>s.player).goTo('Wild'); }})()""")
            for _ in range(50):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"{Wd}.key==='{k}' && !!{Wd}.player?.active"): break
            await pg.wait_for_timeout(1200)
            print(k, "lm", await pg.evaluate(f"{Wd}.lm ? [{Wd}.lm.x,{Wd}.lm.y] : null"), "herms:", await pg.evaluate(CHECK))
            if i == 0:
                await pg.evaluate(f"(()=>{{const s={Wd}; const h=s.children.list.find(im=>im.texture?.key==='herm'); if(h) s.player.setPosition(h.x, h.y+30); s.cameras.main.setZoom(3);}})()")
                await pg.wait_for_timeout(600); await pg.screenshot(path="/home/claude/test/herm_shore.png")
        # the landmark path: a pool dug under the last herm, then its props recomputed
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, o=s.objects, lm=s.lm, h=lm.def.props.find(p=>p[0]==='herm'); const hx=lm.x+h[1], hy=lm.y+h[2];
           for(let y=hy-2;y<=hy+2;y++) for(let x=hx-3;x<=hx+3;x++) o.putTileAt(20,x,y);
           const m=s.lmProps().find(p=>p[0]==='herm'); return [[hx,hy],[lm.x+m[1],lm.y+m[2]]]; }})()""")
        print("landmark herm in a dug pool:", r[0], "->", r[1])
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
