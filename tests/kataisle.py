# The way down on its isle of cypresses (Dec 21), and Tartarus' damned, the Poinai and the Erinyes; the new props below.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go, act, pick, shot
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        import katabasis; katabasis.ERRS.append(errs)
        await pg.evaluate("G.data.favor.Hecate=3; G.data.kata={stage:2, seek:{name:'Dios',rel:'father',build:1,gait:0,bearing:0,zone:1,seed:12345}}; window._o=[]; " + f"{U}.kataWise('Hecate','The wise woman',window._o); window._o[0].fn(); 0")
        print("wise:", (await pg.evaluate(f"{U}.talkLast?.text||''"))[:260])
        deep = await pg.evaluate("G.data.anchors.deep"); print("isle at", deep, "| isle", await pg.evaluate("G.data.kata.isle"))
        x, y = [int(v) for v in deep.split(",")]
        await pg.evaluate(f"{U}.closeTalk()")
        await go(pg, "Wild", f"G.data.wx={x}; G.data.wy={y}; G.data.entry=''; G.data.px=20*16; G.data.py=22*16")
        print("site:", await pg.evaluate(f"{Wd}.site?.isle + ' / ' + {Wd}.site?.name"), "| cypresses:", await pg.evaluate(f"(()=>{{ const L={Wd}.objLayer(); let n=0; for(let y=0;y<30;y++) for(let x=0;x<40;x++) if (L.getTileAt(x,y)?.index===62) n++; return n; }})()"))
        print("targets:", await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(Boolean).join('; ')"))
        await shot(pg, "Wild", 320, 240, "kisle_isle.png", 1.5)
        await pg.evaluate(f"{U}.openMap()"); await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + "kisle_map.png"); await pg.keyboard.press("x"); await pg.wait_for_timeout(300)
        # Tartarus
        await pg.evaluate("G.data.kata.stage=5; G.data.kata.across=true; 0")
        for (tx, ty) in [(0, 3), (1, 4)]:
            await go(pg, "Underworld", f"G.data.kata.ux={tx}; G.data.kata.uy={ty}; G.data.entry='C'; G.data.px=-1")
            UW = "game.scene.getScene('Underworld')"
            print(f"tartarus {tx},{ty}: damned", await pg.evaluate(f"{UW}.damned.length"), "poinai", await pg.evaluate(f"{UW}.poinai.length"))
            await pg.evaluate("G.data.currencies.Hubris=0; 0"); await pg.wait_for_timeout(6000)
            print("  lashing:", await pg.evaluate(f"{UW}.poinai.map(p=>Math.round(Math.hypot(p.a.sprite.x-{UW}.damned[p.to].s.x-10, p.a.sprite.y-{UW}.damned[p.to].s.y+14))+(p.a.appeased?'':'!'))"))
            await shot(pg, "Underworld", 320, 240, f"kisle_tartarus_{tx}{ty}.png", 1.4)
            print("  damned:", (await act(pg, "Underworld", "tormented shade"))[:200].replace("\n", " "))
            await pg.evaluate(f"{U}.closeTalk()")
            for nm in ["Tisiphone", "Alecto", "Megaera"]:
                t = await act(pg, "Underworld", nm)
                if t != "NO TARGET": print("  ", nm, ":", t[:120].replace("\n", " ")); await pg.evaluate(f"{U}.closeTalk()")
        # hubris: the Poinai come
        await pg.evaluate(f"(()=>{{ const s={UW}; G.data.currencies.Hubris=4; const p=s.poinai[0].a; s.player.setPosition(p.sprite.x+40, p.sprite.y); }})()"); await pg.wait_for_timeout(2500)
        print("with hubris:", await pg.evaluate(f"{UW}.poinai.map(p=>p.a.state+(p.a.appeased?'':'(hunting)'))"), [l for l in await pg.evaluate("window._log.slice(-6)") if "Poine" in l][:1])
        await pg.evaluate("G.data.kata.met=[...(G.data.kata.met||[]), ...['shore','cocytus','asphodel','erebus','mourning','lethe','phlegethon','tartarus','elysium','dis'].map(t=>'land:'+t)]; G.data.aretai.Pneuma=60; 0")
        for (tx, ty, n) in [(2, 1, "landing"), (0, 0, "shore")]:
            await go(pg, "Underworld", f"G.data.kata.ux={tx}; G.data.kata.uy={ty}; G.data.entry='C'; G.data.px=-1")
            await shot(pg, "Underworld", 320, 240, f"kisle_{n}.png", 1.4)
        for t in ["erebus", "lethe", "dis", "cocytus", "mourning", "elysium"]:
            c = await pg.evaluate(f"(()=>{{ for (const r of realm(G.data.seed)) for (const c of r) if (c.t==='{t}') return [c.x,c.y]; }})()")
            await go(pg, "Underworld", f"G.data.kata.ux={c[0]}; G.data.kata.uy={c[1]}; G.data.entry='C'; G.data.px=-1")
            await shot(pg, "Underworld", 320, 240, f"kisle_{t}.png", 1.4)
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
