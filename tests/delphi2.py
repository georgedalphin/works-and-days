"""Dec 29: Delphi from the north, and Python. The top row's northern gaps get a goat track down the Shining Rocks
(no rock in it, down to the scree); Python rises (forced) from the bare ground in the SE screen, and laying her
gives Apollo's favor and Kleos."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 2, 0); bad = []
        a = await pg.evaluate("G.data.anchors.delphi"); x0, y0 = map(int, a.split(","))
        for ix in (range(3) if 'py' not in sys.argv else []):
            await pg.evaluate(f"G.data.wx={x0+ix};G.data.wy={y0};G.data.entry='S'; {Wd}.scene.restart()"); await pg.wait_for_timeout(5000)
            st = await pg.evaluate(f"(()=>{{ const s={Wd}, C=T_TILES.CLIFF; return [s.delphiStairGates, (s.delphiStairGates||[]).map(g=>{{ let ok=true; for (let y=0;y<=10;y++) {{ const free=[-1,0,1].some(d=>{{ const t=s.objects.getTileAt(g+Math.round(Math.sin(y/2.2)*1.2)+d,y); return !t || t.index!==C; }}); if(!free) ok=false; }} return ok; }}), s.gates.N]; }})()")
            print(f"top {ix}: stairs {st[0]} clear {st[1]} gates N {st[2]}")
            if st[2] and (not st[0] or not all(st[1])): bad.append(f"top {ix}: no clear stair")
            if ix == 0 and st[0]:
                await pg.evaluate(f"G.data.wx={x0+ix};G.data.wy={y0};G.data.entry='N'; G.data.entryAt={st[0][0]}; {Wd}.scene.restart()"); await pg.wait_for_timeout(5000)
                pos = await pg.evaluate(f"(()=>{{ const s={Wd}; return [Math.round(s.player.x/16), Math.round(s.player.y/16)]; }})()")
                await pg.keyboard.down("ArrowDown"); await pg.wait_for_timeout(4000); await pg.keyboard.up("ArrowDown")
                pos2 = await pg.evaluate(f"(()=>{{ const s={Wd}; return [Math.round(s.player.x/16), Math.round(s.player.y/16), G.data.wx-({x0}), G.data.wy-({y0})]; }})()")
                print("came in from the north at", pos, "walked down to", pos2)
                if pos2[1] < 9: bad.append("couldn't walk down the stair")
        await pg.evaluate(f"window.PYTHON_SURE=true; G.data.wx={x0+2};G.data.wy={y0+2};G.data.entry='N'; {Wd}.scene.restart()"); await pg.wait_for_timeout(11000)
        r = await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.delphiPython); return a ? [a.kind, a.state, Math.round(a.sprite.alpha*10)/10] : null; }})()"); print("python:", r)
        if not r: bad.append("python didn't rise")
        else:
            f0 = await pg.evaluate("G.favor('Apollo')")
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.delphiPython); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            f1 = await pg.evaluate("G.favor('Apollo')"); print("Apollo", f0, "->", f1, await pg.evaluate("window._log.slice(-3)"))
            if f1 <= f0: bad.append("no Apollo favor for Python")
        print("ERRS", errs[:3]); print("BAD", bad)
        await b.close()
asyncio.run(main())
