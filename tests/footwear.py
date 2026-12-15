"""Footwear (Dec 15): barefoot, a stone underfoot now and then stops you short (stumbleT); sandals spare you; boots push
through brush quicker (bushSpeed)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def walk(pg, secs=3):
    x0 = await pg.evaluate(f"{Wd}.player.x")
    await pg.keyboard.down("d"); await pg.wait_for_timeout(secs * 1000); await pg.keyboard.up("d"); await pg.wait_for_timeout(200)
    return round(await pg.evaluate(f"{Wd}.player.x") - x0)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await visit(pg, 3, 0, "{terrain:4,special:false,cleared:[]}")
        await pg.evaluate("G.data.worn.feet = null; G.data.fatigue = 0; 0")
        res = {}
        for label, feet, sure in [("barefoot, stumbling often", None, 40), ("sandals", "Sandals", 40), ("barefoot, usual", None, 1)]:
            await pg.evaluate(f"(()=>{{ G.data.worn.feet = {repr(feet) if feet else 'null'}; window.STUMBLE_SURE = {sure}; const s={Wd}; s.player.setPosition(6*16, 15*16); s.stumbleT = 0; }})()")
            await pg.evaluate(f"(()=>{{ window.__st = 0; window.__vs = [], window.__vn = []; const s={Wd}; window.__tm = setInterval(()=>{{ const v=Math.hypot(s.player.body.velocity.x, s.player.body.velocity.y); if (s.stumbleT > 0.05) {{ window.__vs.push(v); if (s.stumbleT > 0.4) window.__st++; }} else if (v > 1) window.__vn.push(v); }}, 30); }})()")
            d = await walk(pg, 3); n, vs, vn = await pg.evaluate("clearInterval(window.__tm), [window.__st, window.__vs, window.__vn]")
            avg = lambda a: round(sum(a) / len(a)) if a else None
            res[label] = (avg(vs), avg(vn)); print(f"{label}: stumbles {n}, speed while stumbling {avg(vs)}, otherwise {avg(vn)}")
        print(" first-stumble words:", [l for l in await pg.evaluate("window._log") if "underfoot" in l][:1])
        st, ok = res["barefoot, stumbling often"]
        if st is None or ok is None or st >= ok * 0.5: bad.append("stumbles didn't slow you")
        # brush with and without boots
        bs = await pg.evaluate(f"""(()=>{{ const s={Wd}, k=Object.keys(BUSHES_T||{{}}); return null; }})()""") if False else None
        sp = await pg.evaluate(f"""(()=>{{ const s={Wd}, tx=Math.floor(s.player.x/16), ty=Math.floor((s.player.y+5)/16), t=s.layer.getTileAt(tx,ty,true); const old=t.index; const bush=window.__bush; t.index = bush; const out=[]; for (const f of [null,'Sandals','Boots']) {{ G.data.worn.feet=f; out.push(s.bushSpeed(0.016, true).toFixed(2)); }} t.index=old; return out; }})()""".replace("window.__bush", "Object.keys(window.BUSHES_EXPORT).map(Number)[0]"))
        print("bush speed (barefoot, sandals, boots):", sp)
        if not float(sp[2]) > float(sp[1]): bad.append("boots no quicker in brush")
        # by terrain: broken rock (badlands 11, heights 12) trips bare feet far more than valley earth (1) or marsh (5)
        counts = {}
        for terr in (1, 5, 11, 12):
            await visit(pg, 3 + terr, 2, f"{{terrain:{terr},special:false,cleared:[]}}")
            await pg.evaluate(f"G.data.worn.feet = null; window.STUMBLE_SURE = 3; window.__st = 0; window.__tm = setInterval(()=>{{ if ({Wd}.stumbleT > 0.4) window.__st++; }}, 30); 0")
            for _ in range(3):
                await pg.keyboard.down("d"); await pg.wait_for_timeout(1500); await pg.keyboard.up("d")
                await pg.keyboard.down("a"); await pg.wait_for_timeout(1500); await pg.keyboard.up("a")
            counts[terr] = await pg.evaluate("clearInterval(window.__tm), window.__st")
        print("stumbles by terrain (rate x3, ~9 s):", counts)
        if counts[11] + counts[12] <= counts[1] + counts[5]: bad.append("rock no worse than earth")
        print("ERRORS:", errs[:4]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
