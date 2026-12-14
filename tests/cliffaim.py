"""Aiming down a cliff is truer, up one wilder (Dec 14): heightAim across a cliff step, both ways, against level ground."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from nymphs import visit
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []; found = None
        for i, t in enumerate([4, 12, 2, 8, 11, 9]):
            await visit(pg, 40 + i * 3, 20 + i, f"{{terrain:{t},special:false,feature:'x',cleared:[]}}", "")
            found = await pg.evaluate(f"""(()=>{{ const s={Wd}, r=s.relief, L=s.objects; if (!r?.any) return null;
              const open=(x,y)=>(L.getTileAt(x,y)?.index??-1)===-1 && !r.face[y*40+x];
              const lv=(x,y)=>r.lvl[y*40+x];
              for (let y=4;y<26;y++) for (let x=8;x<32;x++) if (s.cliffStep(x,y,x+1,y)===1 && [x-3,x-2,x-1,x,x+1,x+2,x+3,x+4].every(i=>open(i,y)) && [x-3,x-2,x-1].every(i=>lv(i,y)===lv(x,y)) && [x+2,x+3,x+4].every(i=>lv(i,y)===lv(x+1,y))) return [x,y];
              return null; }})()""")
            if found: break
        if not found: print("no cliff found"); bad.append("no cliff")
        else:
            x, y = found
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}, X=(t)=>t*16+8, Y={y}*16+8;
              const at=(px,tx)=>{{ s.player.setPosition(px, Y-5); return [s.levelAt(px,Y), s.levelAt(tx,Y), +s.heightAim(tx,Y).toFixed(2)]; }};
              return {{ down: at(X({x}-2), X({x}+3)), up: at(X({x}+3), X({x}-2)), levelHigh: at(X({x}-3), X({x}+0)), levelLow: at(X({x}+1), X({x}+4)) }}; }})()""")
            print("cliff at", found)
            for k, v in r.items(): print(f"  {k:10} levels you/target {v[0]}/{v[1]}  spread ×{v[2]}")
            if not r["down"][2] < min(r["levelHigh"][2], r["levelLow"][2]): bad.append("down the cliff isn't truer")
            if not r["up"][2] > max(r["levelHigh"][2], r["levelLow"][2]): bad.append("up the cliff isn't wilder")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
