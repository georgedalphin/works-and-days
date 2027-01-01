"""Jan 1: the Clashing Rocks (crush, pass, stand still, Colchis found), Colchis' grove and the Hesperides' garden on their isles, rocks in rivers."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
SEA = "{terrain:6,special:false,feature:'',cleared:[]}"
async def main():
    which = sys.argv[1:] or ["rocks", "isles", "river"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; G.data.nextWeather='clear'; window.CALM_SEA=true; 0")
        isl = await pg.evaluate("namedIsles(G.data.seed).filter(n=>['Colchis','the Garden of the Hesperides','Erytheia'].includes(n.name)).map(n=>[n.name,n.x0,n.y0])")
        print("far isles", isl)
        k = await pg.evaluate("symplegadesKey()"); print("rocks at", k)
        col = next((i for i in isl if i[0] == "Colchis"), None)
        if not k or not col: bad.append("placement")
        if col: print("colchis hidden before:", await pg.evaluate(f"!isleAt(G.data.seed,{col[1]},{col[2]})"))
        if "rocks" in which and k:
            x, y = map(int, k.split(","))
            await visit(pg, x, y, SEA)
            r = await pg.evaluate(f"(()=>{{ const s={Wd}; return [!!s.sym, s.sym && Math.round(s.sym.sFace-s.sym.nFace)]; }})()"); print("sym here, gap", r)
            if not r[0]: bad.append("no rocks")
            # Crush: in the middle of the band as they close.
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.boat={{p:{{id:'Boat',hull:100}}}}; s.sym.phase='open'; s.sym.t=0; s.sym.hold=0.5; s.sym.enter=-1; s.player.setPosition(21*16, 15*16); }})()")
            await pg.wait_for_timeout(2500)
            h = await pg.evaluate(f"[{Wd}.boat?.p.hull, Math.round({Wd}.player.x), window._log.slice(-1)[0]]"); print("after the clash:", h)
            if not h[0] or h[0] >= 100: bad.append("no crush")
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(1.5)"); await pg.wait_for_timeout(300); await pg.screenshot(path=SHOT + "symplegades.png")
            # Through: wait for them to open, then go across the band.
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.boat.p.hull=100; s.sym.phase='part'; s.sym.t=2.1; s.player.setPosition(15*16, 15*16); }})()"); await pg.wait_for_timeout(400)
            for i in range(14):
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.sym.hold=99; s.player.setPosition(s.player.x+16, 15*16); }})()"); await pg.wait_for_timeout(120)
            r = await pg.evaluate(f"[G.data.symplegades, !!isleAt(G.data.seed,{col[1]},{col[2]}), window._log.slice(-1)[0].slice(0,160)]"); print("passed:", r)
            if not r[0].get("passed") or not r[1]: bad.append("pass")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.sym.hold=0; }})()"); await pg.wait_for_timeout(1500)
            st = await pg.evaluate(f"[{Wd}.sym.phase, Math.round({Wd}.sym.sFace-{Wd}.sym.nFace)]"); print("still after:", st)
            if st[0] != "open": bad.append("rocks still move")
        if "isles" in which:
            await pg.evaluate("G.data.symplegades={passed:1,seen:true}")
            for n in isl:
                if n[0] == "Erytheia": continue
                await visit(pg, n[1], n[2], "undefined")
                r = await pg.evaluate(f"(()=>{{ const s={Wd}; return [s.site?.name, s.site?.isle, !!s.serpent, G.data.anchors.fleece, G.data.anchors.hesperides, s.targets.filter(t=>t.label).map(t=>t.label).slice(0,8)]; }})()")
                print(n[0], r)
                if not r[2]: bad.append(n[0] + " serpent")
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(20*16, 21*16); s.cameras.main.setZoom(1.6); }})()"); await pg.wait_for_timeout(600)
                await pg.screenshot(path=SHOT + ("colchis.png" if n[0] == "Colchis" else "hesperides_isle.png"))
                tl = await pg.evaluate("foretellLair ? 1 : 0") if False else None
        if "river" in which:
            await pg.evaluate("window.RIVER_ROCKS=1")
            keys = await pg.evaluate("Object.keys(G.data.rivers).filter(k=>!G.data.screens[k]).slice(0,30)")
            found = 0
            for key in keys[:6]:
                x, y = map(int, key.split(","))
                await visit(pg, x, y, f"{{terrain:3,special:false,feature:'',cleared:[]}}")
                n = await pg.evaluate(f"{Wd}.riverRocks.length")
                print("river", key, "rocks", n)
                if n:
                    found += 1
                    await pg.evaluate(f"(()=>{{ const s={Wd}, [x,y]=s.riverRocks[0]; s.player.setPosition(x*16+8, y*16-30); s.cameras.main.setZoom(3); }})()"); await pg.wait_for_timeout(600)
                    await pg.screenshot(path=SHOT + "riverrocks.png"); break
            if not found: bad.append("no river rocks")
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
asyncio.run(main())
