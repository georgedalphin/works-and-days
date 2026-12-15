"""Dreams and the dawn screen (Dec 15): many nights of dreams (variety, words only, some about your own people); and the
dawn screen wraps its lines and fits the screen, the dream set apart. Shots dawn_dream.png, dawn_long.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.npcRec('eudora').rel = 5; G.data.favor.Demeter = 5; 0")
        ds = await pg.evaluate("""(()=>{ const out=[]; for (let i=0;i<600;i++) { G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; G.data.lastDream=undefined; G.data.fatigue=0; G.sleep(false,false); if (G.data.lastDream) out.push(G.data.lastDream); } return out; })()""")
        uniq = set(ds); print(f"{len(ds)} dreams in 600 nights, {len(uniq)} different")
        for d in list(uniq)[:12]: print("  ", d)
        mech = [d for d in uniq if "(" in d or "+" in d or "favor" in d.lower()]
        if mech: bad.append(f"mechanics in dreams: {mech[:2]}")
        if len(uniq) < 0.4 * len(ds): bad.append("too little variety")
        print(" personal:", [d for d in uniq if "Eudora" in d or "Demeter" in d][:3])
        # the dawn screen: go to bed with a dream forced, and a long list of news
        H = "game.scene.getScene('House')"
        await pg.evaluate(f"{U}.closeTalk(); G.data.scene='House'; G.data.px=-1; G.data.py=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('House')")
        await pg.wait_for_function(f"game.scene.isActive('House') && !!{H}.player?.active", timeout=60000); await pg.wait_for_timeout(1200)
        await pg.evaluate("(()=>{ const s0=G.sleep.bind(G); G.sleep=(...a)=>{ const r=s0(...a); G.data.lastDream='You dream of a well so deep that the bucket comes up full of stars.'; r.notes.push(G.data.lastDream, 'You read the dawn sky: tomorrow will bring a storm, wind off the sea and hail on the barley if the god is angry, so bring in what you can before noon. (Ourania d12 3, needed 1–5)', 'Lykos sends word that the bronze you asked for is ready, and that he wants paying in grain, not silver, this time, because silver is no use to a man with a forge to feed.', 'Your goats got into the vegetable garden in the night and ate the leeks.'); return r; }; })(); G.data.clock = G.daylight + 3; 0")
        await pg.evaluate(f"{U}.sleepNow ? 0 : 0")
        fn = await pg.evaluate(f"Object.getOwnPropertyNames(Object.getPrototypeOf({U})).filter(n=>/sleep|Sleep|bed/.test(n)).join(',')"); print("ui sleep fns:", fn)
        await pg.evaluate(f"{H}.askSleep(); 0"); await pg.wait_for_timeout(300)
        o = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"); print("bed:", o)
        await pg.evaluate(f"{U}.talkOpts.find(o=>/^Sleep/.test(o.label)).fn()"); await pg.wait_for_timeout(2500)
        info = await pg.evaluate(f"(()=>{{ const t={U}.children.list.filter(o=>o.type==='Text' && o.depth===31).pop(); return t ? [t.width, t.height, t.style.fontSize, t.text.split('\\n').length] : null; }})()")
        print("dawn text [w, h, size, lines]:", info)
        if not info or info[0] > 960 - 100 or info[1] > 640 - 30: bad.append(f"dawn text overflows: {info}")
        await pg.screenshot(path="/home/claude/test/dawn_long.png")
        print("ERRORS:", errs[:4]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
