# Clumsy hands: crafting fails on a d12 over Techne + 7; half of each thing (rounded down) is lost, nothing made.
# 60 tries at Techne 1, 2, 3, 4, 5 (rope from fiber: 3 Fiber, so 1 is lost); a failure's message and sound.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("window.CRAFT_SURE=false; window._sfx=[]; const s0=SOUND.sfx.bind(SOUND); SOUND.sfx=(n)=>{window._sfx.push(n); s0(n)}; 0")
        r = await pg.evaluate("(()=>{ const r=window.RECIPES.find(r=>!r.at && !r.dye && !r.upgrade && r.needs.length===1 && r.needs[0][1]>=2); return JSON.stringify(r); })()")
        print("recipe:", r)
        for t in [1, 2, 3, 4, 5]:
            res = await pg.evaluate(f"""(()=>{{ const r=window.RECIPES.find(r=>!r.at && !r.dye && !r.upgrade && r.needs.length===1 && r.needs[0][1]>=2);
              const [id, n]=r.needs[0]; let fails=0, lostOk=true; G.data.aretai.Techne={t}; G.data.favor.Hephaestus=0;
              for (let i=0;i<60;i++) {{ G.data.slots=G.data.slots.map(()=>null); G.addItem(id, n); G.essence={{...G.essenceMax}}; G.data.fatigue=0;
                const outBefore=G.count(r.out); game.scene.getScene('UI').makeRecipe(r);
                if (G.count(r.out)===outBefore) {{ fails++; if (G.count(id)!==n-Math.floor(n/2)) lostOk=false; }} }}
              return fails+' of 60 failed; half lost each time: '+lostOk; }})()""")
            print(f" Techne {t}: {res}")
        print(" a failure says:", await pg.evaluate("window._log.filter(l=>/goes wrong/.test(l)).slice(-1)[0]"))
        print(" fumble sounds:", await pg.evaluate("window._sfx.filter(n=>n==='fumble').length"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
