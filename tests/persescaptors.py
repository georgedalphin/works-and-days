"""Dec 31: wherever Perses is held, his captors are there with him: a band of brigands round the hearth, to pay or fight.
Checks the letter's citadel, and one whose own fate isn't brigands (the 'ghost town' George found at Midea)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
SHOT = "/home/claude/test/"
async def go(pg, x, y):
    await pg.evaluate(f"(()=>{{G.data.wx={x};G.data.wy={y};G.data.entry='W'; const s=game.scene.getScenes(true).find(s=>s.goTo); if (s.scene.key==='Wild') s.scene.restart(); else s.goTo('Wild'); }})()"); await pg.wait_for_timeout(1800)
    await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player?.active", timeout=90000); await pg.wait_for_timeout(3500)
STATE = f"""(()=>{{ const s={Wd}, P=s.persesHere; const band=s.ways.find(g=>g.fortress); const site=s.site;
  return {{ site: site && [site.name, site.fate, !!site.cleared], perses: P ? [Math.round(P.w.sprite.x), Math.round(P.w.sprite.y)] : null,
    band: band ? [band.phase, band.foes.filter(f=>f.state!=='dead').map(f=>[Math.round(f.sprite.x), Math.round(f.sprite.y), f.sprite.visible, f.state])] : null }}; }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.PERSES=true; G.data.day=2; G.data.clock=G.daylight-1; G.data.wx=0; G.data.wy=0; game.scene.getScene('Wild').goTo('Farm')")
        await pg.wait_for_function(f"!!{U}.talkPanel", timeout=40000); await pg.wait_for_timeout(500)
        await choose(pg, "Welcome him"); await choose(pg, "Read the tablet"); await choose(pg, "Put it away")
        await pg.evaluate(f"{U}.closeTalk(); G.data.perses.step = 2; G.data.perses.trail = undefined; G.data.clock = 2; G.data.silver = 0; G.data.vitality = G.vitalityMax; 0")
        pr = await pg.evaluate("G.data.perses.b"); print("held at:", pr)
        for case in ("letter", "other fate"):
            if case == "other fate":
                # the place found first and taken for his prison, whose own fate is something else
                await pg.evaluate("(()=>{ const s = Object.values(G.data.sites).find(q => q.name === G.data.perses.b.name); if (s) { s.fate = 'ruin'; s.cleared = false; } })()")
            await go(pg, pr["x"], pr["y"])
            st = await pg.evaluate(STATE); print(f" {case}:", st)
            if not st["perses"]: bad.append(f"{case}: no Perses"); continue
            near = [f for f in (st["band"] or [None, []])[1] if abs(f[0] - st["perses"][0]) < 220 and abs(f[1] - st["perses"][1]) < 160 and f[2]]
            if len(near) < 2: bad.append(f"{case}: no captors by him")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.targets.find(t=>t.label&&t.label.includes('Perses')).act(); }})()"); await pg.wait_for_timeout(300)
            print("   talk:", (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[:160], "|", await opts(pg))
            await pg.evaluate(f"{U}.closeTalk()")
            if case == "letter":
                t = await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(2); const P=s.persesHere.w.sprite; s.cameras.main.centerOn(P.x, P.y); }})()"); await pg.wait_for_timeout(500); await pg.screenshot(path=f"{SHOT}perses_captors.png")
                await pg.evaluate(f"{Wd}.cameras.main.startFollow({Wd}.player)")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
