"""Dec 31: people reckon distances from their own home: villagers from the village, farm and hut folk from theirs,
those met at their own place from 'here'; wanderers (and your journal) from your farm."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        r = await pg.evaluate("""[directions(3, 2), directions(3, 2, {x: 0, y: 1, ours: 'the village'}), directions(5, 4, {x: 3, y: 2, ours: 'my hut'}), directions(3, 2, {x: 3, y: 2, ours: 'here'})]""")
        for x in r: print(" ", x)
        if r != ["three stadia east and two stadia south of your farm", "three stadia east and one stadion south of the village", "two stadia east and two stadia south of my hut", "right here"]: bad.append("directions wording")
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; 0")
        await visit(pg, 4, 2, "{terrain:10,special:false,feature:'Plains',cleared:[]}", ""); await pg.wait_for_timeout(2000)
        h = await pg.evaluate("fromHere('our hut')"); print(" from here in the wild:", h)
        if h != {"x": 4, "y": 2, "ours": "our hut"}: bad.append("fromHere")
        stories = await pg.evaluate("""(()=>{ const out = []; for (const [g, k] of [[{ id: 'f', type: 'farm', name: 'Alkis', farmKey: '4,2' }, 'lost'], [{ id: 'h', type: 'hut', name: 'Doris', hutKey: '4,2' }, 'lost'], [{ id: 'r', type: 'road', name: 'a traveller' }, 'lost']]) { window.ERRAND_KIND = k; const e = makeErrand(g); out.push(e ? e.story : null); } window.ERRAND_KIND = undefined; return out; })()""")
        for s in stories: print(" errand:", (s or "")[:160])
        if not (stories[0] and "of my farm" in stories[0] or "right here" in (stories[0] or "")): bad.append("farm errand not from their farm")
        if not (stories[1] and ("of my hut" in stories[1] or "right here" in stories[1])): bad.append("hut errand not from their hut")
        if not (stories[2] and "of your farm" in stories[2]): bad.append("road errand not from your farm")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
