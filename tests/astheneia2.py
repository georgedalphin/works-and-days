"""Priest: favor losses doubled; Hero: more brigands and cutthroats; old saves get the new words."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3, wx=5, wy=0)
        print("priest favor:", await pg.evaluate("""(()=>{ const out=[]; for (const a of ['Royalty','Priest']) { G.data.birth.astheneia=[a,'']; G.data.favor.Zeus=3; G.data.favorPts.Zeus=0; G.addFavor('Zeus',-6); out.push([a, G.data.favor.Zeus, G.data.favorPts.Zeus]); } return out; })()"""))
        print("hero:", await pg.evaluate(f"""(()=>{{ const s={Wd}, out=[]; for (const a of ['Royalty','Hero']) {{ G.data.birth.astheneia=[a,'']; out.push([a, +s.ambushChance.toFixed(3), +s.cutthroatChance.toFixed(2)]); }} return out; }})()"""))
        print("migrate words:", await pg.evaluate("(()=>{ const d=JSON.parse(JSON.stringify(G.data)); d.birth.astheneia=['Hero','old words']; return G.constructor.migrate(d).birth.astheneia[1]; })()"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
