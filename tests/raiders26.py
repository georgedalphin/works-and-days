"""Dec 26: the raiders' camp breaks when none are a threat any more (some fled, some gave up); kills remembered across a
revisit; Lykos hears of it. The strongbox; who buys clothes."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from godthreads2 import visit, vil, start, Wd, TXT
from playwright.async_api import async_playwright
async def main():
    which = sys.argv[1:] or ["raiders", "box", "clothes"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if "raiders" in which:
            await pg.evaluate(start(10)); await vil(pg, "lykos", "Sharpening")
            v = await pg.evaluate("G.data.godThread.vars"); hx, hy = int(v["hx"]), int(v["hy"])
            await visit(pg, hx, hy, "{terrain:4,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
            n = await pg.evaluate(f"{Wd}.ways.filter(g=>g.done.raiders).map(g=>g.foes.length)"); print("raiders:", n)
            # two killed, then leave: remembered
            await pg.evaluate(f"(()=>{{ const fs={Wd}.ways.filter(g=>g.done.raiders).flatMap(g=>g.foes); for (const a of fs.slice(0,2)) {{ a.state='dead'; }} {Wd}.departing(); }})()")
            print("struck after leaving:", await pg.evaluate("G.data.godThread.vars.struck"), "| stage", await pg.evaluate("G.data.godThread.stage"))
            await visit(pg, hx, hy, "{terrain:4,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
            n = await pg.evaluate(f"{Wd}.ways.filter(g=>g.done.raiders).map(g=>g.foes.length)"); print("raiders on return (fewer):", n)
            print("Lykos stage 1:", (await vil(pg, "lykos", "About the raiders"))[-60:])
            await pg.evaluate(f"{U}.closeTalk(); 0")
            # one routed, the rest give up and walk off (not routed): broken
            await pg.evaluate(f"""(()=>{{ const bs={Wd}.ways.filter(g=>g.done.raiders); const fs=bs.flatMap(g=>g.foes); fs[0].routed=true; for (const g of bs) {{ g.phase='gaveup'; for (const a of g.foes) {{ if(!a.routed) {{ a.appeased=true; a.state='idle'; }} }} }} }})()""")
            t0 = await pg.evaluate(f"{Wd}.time.now"); await pg.wait_for_function(f"{Wd}.time.now - {t0} > 1500", timeout=60000, polling=200)
            print("stage now:", await pg.evaluate("G.data.godThread.stage"))
            print("Lykos stage 2:", await opts(pg) if False else (await vil(pg, "lykos", "Tell Lykos the raiders are broken"))[:90])
        if "box" in which:
            await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.silver=150; const p={{id:'Strongbox', where:'farm', x:20, y:12}}; G.data.placed.push(p); window._box=p; {U}.strongbox(p); }})()")
            print("box opts:", await opts(pg))
            await choose(pg, "Put in 5 gold"); print("after put:", await pg.evaluate("[G.data.silver, window._box.silver]"), "|", await opts(pg))
            await choose(pg, "Take out 1 gold"); print("after take:", await pg.evaluate("[G.data.silver, window._box.silver]"))
            await pg.screenshot(path="/home/claude/test/strongbox.png")
        if "clothes" in which:
            print("who buys:", await pg.evaluate("""(()=>{ const T=window.TRADE; return ['Cloak','Chiton','Himation','Sandals','LeatherShirt'].map(id=>id+': cloth '+T.interest('cloth',id)+', weaver '+T.interest('house:weaver',id)+', oldsoldier '+T.interest('house:oldsoldier',id)).join(' | '); })()"""))
        print("ERRS", errs); await b.close()
asyncio.run(main())
