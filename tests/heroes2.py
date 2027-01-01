"""Jan 1: heroes stand a little taller (and you, after 12 Ambrosia used); Heracles wears his lion skin; Theseus, Perseus and Hippolyta."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from heroes import bring, labels
from holy import opt, said
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def close(pg, hid, name):
    await pg.evaluate(f"(()=>{{ const s={Wd}, H=s.heroHere.find(h=>h.def.id==='{hid}'); s.player.setPosition(H.spr.x+22, H.spr.y); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(H.spr.x+10, H.spr.y); }})()")
    await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT + name)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; heroesNow(); 0")
        r = await pg.evaluate(f"[{Wd}.player.scaleY, (()=>{{ G.data.currencies.Ambrosia = 20; G.data.ambUsed = 11; }})()]")
        print("player scale before:", r[0])
        for hid in ["heracles", "theseus", "perseus", "hippolyta"]:
            await bring(pg, hid); await pg.wait_for_timeout(4000)
            H = f"{Wd}.heroHere.find(h=>h.def.id==='{hid}')"
            r = await pg.evaluate(f"[{H}?.spr.scaleY, {H}?.state]"); print(hid, "scale, doing:", r)
            if not r[0] or r[0] < 1.1: bad.append(f"{hid} size")
            await pg.evaluate(f"{Wd}.heroTalk({H})"); print("  hello:", (await said(pg))[-150:]); await pg.evaluate(f"{U}.closeTalk()")
            await pg.evaluate(f"{Wd}.heroTalk({H})"); c = [l for l in await labels(pg) if l.startswith("Challenge")]; print("  contest:", c)
            await opt(pg, "Challenge"); print("  ", (await said(pg))[:110])
            await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroFight({H}, false)"); await pg.wait_for_timeout(300)
            soaked = await pg.evaluate(f"(()=>{{ const a={H}.foe; let t=0; for (let i=0;i<40;i++) t+= {Wd}.foeSoak(a, 4); return Math.round(t/40*100)/100; }})()"); print("  a 4-blow, on average, does:", soaked)
            await pg.evaluate(f"(()=>{{ const a={H}.foe; a.hp = a.hp * 0.25; }})()"); await pg.wait_for_timeout(500)
            print("  yielded:", await pg.evaluate(f"!{H}.foe && G.data.heroes['{hid}'].beatAt > 0"), (await pg.evaluate("window._log.slice(-1)[0]"))[:90])
            await close(pg, hid, f"hero_{hid}.png")
        # The player grows.
        await pg.evaluate("(()=>{ const f=game.scene.getScene('UI'); })(); 0")
        await pg.evaluate("(()=>{ G.data.ambUsed = 11; })()")
        r = await pg.evaluate(f"(()=>{{ const fn = window.__ambUse; return typeof fn; }})()")
        r = await pg.evaluate(f"(()=>{{ const before={Wd}.player.scaleY; window.__amb(1); return [before, {Wd}.player.scaleY, window._log.slice(-1)[0].slice(0,80)]; }})()")
        print("player grows:", r)
        if r[1] < 1.1: bad.append("player size")
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
asyncio.run(main())
