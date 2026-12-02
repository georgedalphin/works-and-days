# The traveler's pack, worn on your back in place of a cloak: ten more places while worn, kept in the pack when it's off.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        st = lambda: pg.evaluate("[G.data.slots.length, G.data.worn.back ?? null, (G.data.packStore||[]).filter(Boolean).map(s=>s.id+'x'+s.qty).join(','), G.count('Amber'), G.count('Cloak'), G.count('Pack')]")
        await pg.evaluate("G.addItem('Pack',1); G.addItem('Cloak',1); 0")
        print("start:", await st())
        await pg.evaluate(f"(()=>{{ G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Pack'); {Wd}.useNow ? {Wd}.useNow() : {Wd}.wearHeld(); }})()"); await pg.wait_for_timeout(200)
        print("pack worn:", await st(), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.evaluate("G.data.slots[35] = {id:'Amber', qty:3}; 0")
        print(" amber in its place 36:", await st())
        r = await pg.evaluate("G.unwear('back')"); print(" taken off:", r, await st())
        await pg.evaluate(f"(()=>{{ G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Cloak'); {Wd}.wearHeld(); }})()"); print(" cloak on:", await st())
        await pg.evaluate(f"(()=>{{ G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Pack'); {Wd}.wearHeld(); }})()"); print(" pack on over the cloak:", await st(), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        print(" sheet slot name:", await pg.evaluate("Object.keys(G.data.worn).join(',')"))
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(8); s.cameras.main.centerOn(s.player.x, s.player.y); s.facing=3; }})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/backpack.png", clip={"x": 400, "y": 240, "width": 160, "height": 160})
        # an old save: 40 places from the old "use it" pack, and a cloak in the old cloak place
        m = await pg.evaluate("(()=>{ const d=JSON.parse(JSON.stringify(G.data)); d.worn={body:'Chiton', cloak:'Cloak'}; d.wornQ={}; d.slots=Array(40).fill(null); d.slots[0]={id:'Wood',qty:2}; d.slots[33]={id:'Amber',qty:1}; d.packStore=undefined; const C=G.constructor; const m=(C.migrate||G.migrate).call(C, d); return [m.slots.length, JSON.stringify(m.worn), m.slots.filter(Boolean).map(s=>s.id).join(',')]; })()")
        print("old save migrated:", m)
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
