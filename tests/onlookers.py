# Onlookers at a fight (Dec 21): back off to a ring, run up to watch, gawk and murmur round the fallen, then go.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
Vi = "game.scene.getScene('Village')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await go(pg, "Village", "G.data.clock=4")
        await pg.evaluate(f"(()=>{{ const s={Vi}; const P=s.walkers[0].w.constructor.prototype; const o=P.say; window._says=[]; P.say=function(t){{ window._says.push(this.folk.name+': '+t); o.call(this,t); }}; s.player.setPosition(20*16, 15*16); G.data.fatigue=0; s.invuln=0; }})()")
        dist = f"(()=>{{ const s={Vi}, w=s.watch; const cx=w?w.cx:s.player.x, cy=w?w.cy:s.player.y; return s.walkers.filter(x=>x.w.sprite.visible).map(x=>Math.round(Math.hypot(x.w.sprite.x-cx,x.w.sprite.y-cy))).sort((a,b)=>a-b).join(','); }})()"
        print("before:", await pg.evaluate(dist))
        await pg.evaluate(f"(()=>{{ const s={Vi}; s.summon('wolf'); const a=s.animals[s.animals.length-1]; a.sprite.setPosition(s.player.x+30, s.player.y); window._wolf=a; }})()")
        for t in range(6):
            await pg.wait_for_timeout(1000)
            await pg.evaluate(f"(()=>{{ const s={Vi}; G.data.vitality=G.vitalityMax; G.data.fatigue=0; const a=window._wolf; if (a.state!=='charge'&&a.state!=='recoil') a.charge(10); }})()")
            print(f"t{t+1}:", await pg.evaluate(f"{Vi}.watch?.on"), await pg.evaluate(dist))
        await pg.evaluate(f"(()=>{{ const s={Vi}; s.cameras.main.setZoom(2); }})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "onlook_fight.png")
        print("slay:", await pg.evaluate(f"(()=>{{ const s={Vi}; s.slay(window._wolf); const a=window._wolf; return [a.state, a.sprite.active, s.watch.seen.has(a), Math.round(Math.hypot(a.sprite.x-s.watch.cx,a.sprite.y-s.watch.cy)), s.brawls().length, s.time.now-s.hurtAt]; }})()"))
        for t in range(9):
            await pg.wait_for_timeout(1500)
            if t in (4,): await pg.screenshot(path=SHOT + "onlook_gawk.png")
            print(f"after {t}:", await pg.evaluate(f"[{Vi}.watch?.on, Math.round({Vi}.watch?.gawk ?? -1)]"), await pg.evaluate(f"(()=>{{ const s={Vi}, a=window._wolf; return s.walkers.filter(x=>x.w.sprite.visible).map(x=>Math.round(Math.hypot(x.w.sprite.x-a.sprite.x,x.w.sprite.y-a.sprite.y))).sort((a,b)=>a-b).slice(0,8).join(','); }})()"))
        print("says:", await pg.evaluate("window._says.slice(-14)"))
        await pg.wait_for_timeout(8000)
        print("released:", await pg.evaluate(f"[{Vi}.watch, {Vi}.walkers.filter(x=>x.w.doing==='walk').length]"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
