"""Farmsteads in the Cultivated Farmlands: the odds of one on a screen; each kind (small and middling) laid out and
screenshotted (/home/claude/test/farm_<kind>.png); calling at the house: the table, the farm gate, lending a hand
three times, and what they teach a friend."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, log, U, Wd
SHOT = "/home/claude/test/"

async def restart(pg):
    await pg.evaluate(f"G.data.scene='Wild'; {U}.closeTalk(); {Wd}.scene.restart()")
    await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player && !{Wd}.leaving", timeout=90000)
    await pg.wait_for_timeout(1500)

async def opts(pg): return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def choose(pg, prefix):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}); o.fn();}})()"); await pg.wait_for_timeout(250)
async def said(pg): return await pg.evaluate(f"{U}.talkLast?.text")

async def main():
    which = sys.argv[1:] or ["odds", "kinds", "visit"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3, 3, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        if "odds" in which:
            n = 0; kinds = {}
            for i in range(30):
                await pg.evaluate(f"(()=>{{ const r={Wd}.rec; r.farm=undefined; r.hut=null; {Wd}.setupFarmstead(); }})()")
                f = await pg.evaluate(f"{Wd}.rec.farm && ({Wd}.rec.farm.kind + ':' + {Wd}.rec.farm.size + ({Wd}.rec.farm.second ? '+' + {Wd}.rec.farm.second : ''))")
                if f: n += 1; kinds[f] = kinds.get(f, 0) + 1
            print(f"farms on 30 rolls of a farmland screen: {n} ({kinds})", flush=True)
            await restart(pg)
        if "kinds" in which:
            for kind, size, second in [("flock", "small", None), ("herbs", "small", None), ("grain", "medium", "flock"), ("orchard", "medium", "bees"), ("bees", "small", None)]:
                w, h = (19, 11) if size == "medium" else (13, 9)
                sec = f"'{second}'" if second else "undefined"
                await pg.evaluate(f"{Wd}.rec.farm = {{tx: 14, ty: 8, w: {w}, h: {h}, kind: '{kind}', size: '{size}', second: {sec}, seed: 12345, rel: 0}}; {Wd}.rec.hut = null")
                await restart(pg)
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition((14+{w}/2)*16, (8+{h}+2)*16); const c=s.cameras.main; c.stopFollow(); c.setZoom(2); c.centerOn((14+{w}/2)*16, (8+{h}/2)*16);}})()")
                await pg.wait_for_timeout(1200)
                await pg.screenshot(path=SHOT + f"farm_{kind}.png")
                print(kind, size, second or "", "| folk", await pg.evaluate(f"{Wd}.farmFolk.map(w=>w.folk.name+'('+w.folk.age+')').join(', ')"), "| goats", await pg.evaluate(f"{Wd}.farmGoats.length"), "|", await log(pg, 1), flush=True)
                await pg.evaluate(f"{Wd}.cameras.main.setZoom(3).startFollow({Wd}.player)")
        if "visit" in which:
            await pg.evaluate(f"{Wd}.rec.farm = {{tx: 14, ty: 8, w: 13, h: 9, kind: 'herbs', size: 'small', seed: 777, rel: 0}}; {Wd}.rec.hut = null; G.data.silver = 50")
            await restart(pg)
            t = await pg.evaluate(f"{Wd}.targets.filter(t=>t.label).map(t=>t.label).filter(l=>/farm|Talk/.test(l)).join(' / ')")
            print("targets:", t, flush=True)
            await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Call at the farmhouse').act()"); await pg.wait_for_timeout(300)
            print("greeting:", await pg.evaluate(f"{U}.talkLast?.title + ' | ' + {U}.talkLast?.sub + ' | ' + {U}.talkLast?.text"), flush=True)
            print(" options:", await opts(pg), flush=True)
            await pg.evaluate("G.data.fatigue = 50; G.data.aretai.Logos = 40")
            await choose(pg, "Sit at their table"); print(" table:", (await said(pg))[:300], "| energy", 100 - await pg.evaluate("G.data.fatigue"), flush=True)
            o = [x for x in await opts(pg) if x.startswith("Buy")]
            await choose(pg, o[0]); print(" bought:", await said(pg), "| silver", await pg.evaluate("G.data.silver"), flush=True)
            for d in range(3):
                await pg.evaluate(f"{Wd}.rec.farm.helped = -1; G.data.fatigue = 0; G.data.clock = 3; {Wd}.targets.find(t=>t.label==='Call at the farmhouse').act()")
                await choose(pg, "Lend a hand"); print(f" hand {d+1}:", (await said(pg))[:260], flush=True)
            print(" options now:", await opts(pg), flush=True)
            await pg.evaluate(f"G.pharm.taught = false; {Wd}.targets.find(t=>t.label==='Call at the farmhouse').act()")
            await choose(pg, "Ask them about their work"); print(" taught:", (await said(pg))[:300], "| pharm taught", await pg.evaluate("G.pharm.taught"), flush=True)
            # night: knock
            await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2"); await pg.wait_for_timeout(500)
            print("night:", await pg.evaluate(f"{Wd}.targets.filter(t=>t.label).map(t=>t.label).filter(l=>/farm|Talk/.test(l)).join(' / ')"), flush=True)
        print("ERRORS:", errs[:3])
        await b.close()
asyncio.run(main())
