"""A hound holding a deer at bay: how long, and the two shifting together along the line between them; nothing left offset after."""
import asyncio
from playwright.async_api import async_playwright
import sys; sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3); print("setup ok", flush=True)
        await pg.evaluate("(()=>{ const h=window.newBeast('hound', G.dayNumber-60, []); h.follow=true; G.data.beasts=[h]; })()")
        await pg.wait_for_timeout(1500)
        await pg.evaluate(f"(()=>{{const s={Wd}; for(let y=8;y<22;y++) for(let x=10;x<30;x++) s.objects.putTileAt(-1,x,y); s.player.setPosition(20*16, 15*16); s.player.setVelocity(0,0); for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} }})()")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.summon('deer'); const a=s.animals[s.animals.length-1]; window._deer=a; a.sprite.setPosition(s.player.x-90, s.player.y-30); a.state='idle'; a.timer=99; a.rolled=true; const h=[...s.herd.values()][0]; h.goal=undefined; h.huntT=0; }})()")
        for i in range(20):
            await pg.wait_for_timeout(300)
            if await pg.evaluate("window._deer.held > 0"): break
        print("held:", await pg.evaluate("window._deer.held.toFixed(2)"))
        rows = []
        t0 = await pg.evaluate("performance.now()")
        for i in range(40):
            r = await pg.evaluate(f"(()=>{{const h=[...{Wd}.herd.values()][0], d=window._deer; return [performance.now(), h.sprite.x.toFixed(1), h.sprite.y.toFixed(1), d.sprite.x.toFixed(1), d.sprite.y.toFixed(1), h.tugOff ?? 0, d.held.toFixed(2), !!h.tugOf];}})()")
            rows.append(r)
            if i == 6: await pg.screenshot(path="/home/claude/test/tug.png")
            await pg.wait_for_timeout(120)
        held_rows = [r for r in rows if r[7]]
        print("held for (wall s):", round((held_rows[-1][0]-held_rows[0][0])/1000, 1) if held_rows else 0, "samples", len(held_rows))
        for r in rows[:14]: print(" ", r[1:])
        print("offsets seen:", sorted(set(r[5] for r in held_rows)), "| after:", rows[-1][1:])
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
