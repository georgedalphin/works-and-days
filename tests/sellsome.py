"""Dec 27: sell less than all of a stack, at the mill, the cart and a stall."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
CLICK = f"""(label)=>{{ const u={U}; const all=[]; const walk=(c)=>{{ for (const o of c.list) {{ if (o.list) walk(o); else if (o.text===label) all.push(o); }} }}; walk(u.children); if (!all.length) return false; all[0].emit('pointerdown'); return true; }}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        for mode in ["mill", "cart"]:
            await pg.evaluate(f"(()=>{{ G.data.slots.fill(null); G.data.outbox=[]; G.addItem('Wheat', 12); G.data.silver=0; const u={U}; u.market?.destroy(); u.market=undefined; u.openMarket('{mode}'); }})()")
            await pg.wait_for_timeout(200)
            ok = await pg.evaluate(f"({CLICK})('some')"); await pg.wait_for_timeout(150)
            if mode == "mill": await pg.screenshot(path="/home/claude/test/sellsome_mill.png")
            await pg.keyboard.press("4"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(200)
            r = await pg.evaluate("[G.count('Wheat'), G.data.silver, G.data.outbox.map(o=>o.id+':'+o.qty).join(), !!game.scene.getScene('UI').market]")
            print(mode, ok, r)
            if r[0] != 8 or not r[3]: bad.append(f"{mode}: {r}")
            if mode == "mill" and r[1] <= 0: bad.append("mill paid nothing")
            if mode == "cart" and r[2] != "Wheat:4": bad.append(f"cart pithos {r[2]}")
            await pg.evaluate(f"(()=>{{ const u={U}; u.closeMarket ? u.closeMarket() : (u.market.destroy(), u.market=undefined, u.modal=false); }})()")
        await pg.evaluate(f"(()=>{{ G.data.slots.fill(null); G.addItem('Wheat', 12); G.data.silver=0; const u={U}; u.market?.destroy(); u.market=undefined; u.openTrader('merchant','Kleon','a merchant','\"Well?\"'); }})()")
        await pg.wait_for_timeout(200)
        ok = await pg.evaluate(f"({CLICK})('some')"); await pg.wait_for_timeout(150)
        await pg.keyboard.press("5"); await pg.wait_for_timeout(50)
        await pg.screenshot(path="/home/claude/test/sellsome_stall.png")
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(200)
        r = await pg.evaluate("[G.count('Wheat'), G.data.silver, game.scene.getScene('UI').stall?.said]")
        print("stall", ok, r)
        if r[0] != 7 or r[1] <= 0: bad.append(f"stall {r}")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
