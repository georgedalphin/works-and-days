"""Dec 26: a remedy needs a true herb and enough virtue; tiers by total; the mortar's words; a real brew."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
MIXES = [["Milk"], ["Celery"], ["Milk", "Celery", "Barley", "Wheat"], ["Honey"], ["Honey", "Mint"], ["Yarrow", "Honey"], ["Yarrow", "Sage", "Honey"], ["Dittany", "Yarrow"], ["Garlic", "OliveOil"], ["Poppy"], ["Wine", "Celery"], ["Yarrow", "Hemlock"]]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        for m in MIXES:
            r = await pg.evaluate(f"(()=>{{ const b=brewOf({m!r}.map(id=>({{id, q:1}}))); return [b.aspect, b.total, b.base, b.why||''] }})()")
            print(" + ".join(m).ljust(36), r)
        # the mortar panel's words for a carrier-only mix, then a real brew
        await pg.evaluate(f"""(()=>{{ const u={U}; u.help?.setVisible(false); u.modal=false; for (const id of ['Milk','Celery','Yarrow','Honey']) G.addItem(id, 3); G.addItem('Mortar',1); G.pharm.taught=true; for (const id of ['Milk','Celery','Yarrow','Honey']) if(!G.pharm.tried.includes(id)) G.pharm.tried.push(id);
           const s=game.scene.getScenes(true).find(x=>x.brewCtx); u.openBrew(s.brewCtx()); u.mortar=[{{id:'Milk',q:1}}]; u.buildBrew(); }})()""")
        await pg.wait_for_timeout(400)
        print("words:", [t for t in await pg.evaluate(f"{U}.craft.list.filter(o=>o.text).map(o=>o.text)") if "herb" in t or "virtue" in t or "Makes" in t][:2])
        await pg.screenshot(path="/home/claude/test/brew_carrier.png")
        await pg.evaluate(f"(()=>{{ const u={U}; u.mortar=[{{id:'Yarrow',q:1}},{{id:'Honey',q:1}},{{id:'Milk',q:1}}]; u.buildBrew(); }})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/brew_good.png")
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; G.essence={...G.essenceMax}; G.data.fatigue=0; 0")
        await pg.evaluate(f"{U}.brew()"); await pg.wait_for_timeout(300)
        print("brewed:", (await pg.evaluate("window._log"))[-1][:220])
        print("ERRS", errs); await b.close()
asyncio.run(main())
