# Crafting costs scale with Techne (Techne 6 pays the listed cost): cloth, the boat, an aspis, fire arrows, the consecrated forge, dyeing.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        for t in [1, 2, 3, 6, 9, 12]:
            r = await pg.evaluate(f"""(()=>{{ G.data.aretai.Techne={t}; const show=(out, k=0)=>out+': '+needsOf(RECIPES.filter(r=>r.out===out)[k]).map(([id,n])=>n+' '+id).join(', ');
              return [techneCost().toFixed(2), show('Cloth'), show('Boat'), show('Aspis'), show('FireArrow'), show('HolyForge'), show('RedCloth')]; }})()""")
            print(f"Techne {t:2} ×{r[0]}:", " | ".join(r[1:]))
        # make cloth at Techne 3 with exactly 12 fiber
        await pg.evaluate(f"(()=>{{ G.data.aretai.Techne=3; G.data.slots=G.data.slots.map(s=>s&&s.id==='Fiber'?null:s); G.addItem('Fiber',12); const u={U}; u.openCraft('loom'); u.makeRecipe(RECIPES.find(r=>r.out==='Cloth')); }})()")
        print("made cloth from 12 fiber:", await pg.evaluate("[G.count('Cloth'), G.count('Fiber'), window._log.slice(-1)[0]]"))
        await pg.evaluate(f"(()=>{{ {U}.openCraft('workbench'); }})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/techne_craft.png")
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
