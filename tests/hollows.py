# The cave mouth from inside, and the little caves off landmarks: tests/hollows.py [mouth] [den] [mine]
# mouth: a cave's first level by day without a torch, by night, and level 2 (hollows_mouth_*.png).
# den / mine: a Bear den / Copper mine forced on a fresh screen, its target, inside (hollows_<kind>.png), who's home,
# waking a sleeping den, coming back out beside the landmark.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"; C = "game.scene.getScene('Cave')"
ARGS = sys.argv[1:] or ["mouth", "den", "mine"]

async def wait_cave(pg):
    for _ in range(60):
        if await pg.evaluate(f"game.scene.isActive('Cave') && !!{C}.player?.active && !{C}.cameras.main.fadeEffect.isRunning"): break
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1200)

async def into_cave(pg, level, clock, torch):
    await pg.evaluate(f"""G.data.anchors.cave='1,0'; G.data.caves['1,0']={{type:'common',boss:'appeased',hoard:false,mined:{{}}}}; G.data.clock={clock};
      G.data.light.on={str(torch).lower()}; G.data.cave={{key:'1,0',level:{level}}}; G.data.torchLit={str(torch).lower()}; G.data.entry=''; G.data.px=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('Cave')""")
    await wait_cave(pg)

async def place(pg, name, n):
    ter = await pg.evaluate(f"(()=>{{ for (const [t,L] of Object.entries(window.PLACES)) if ([...L.mundane,...L.special].includes({name!r})) return +t; }})()")
    k = f"{n},6"
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.screens['{k}']={{terrain:{ter},special:false,feature:{name!r},cleared:[]}}; window.WILDFOLK_PCT=0;
      G.data.wx={n}; G.data.wy=6; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3; G.data.fatigue=0; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player?.active"): break
    await pg.wait_for_timeout(1500)
    return k

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 1, 0)
        await pg.evaluate("G.addItem('Torch',3); window._log=window._log||[]; 0")
        if "mouth" in ARGS:
            for tag, lv, clock, torch in [("day", 1, 3, False), ("night", 1, "G.daylight+1.5", False), ("torch", 1, 3, True), ("deep", 2, 3, True)]:
                await into_cave(pg, lv, clock, torch)
                await pg.screenshot(path=f"/home/claude/test/hollows_mouth_{tag}.png")
                t = await pg.evaluate(f"{C}.targets.filter(t=>t.label).map(t=>t.label).slice(0,3).join(' / ')")
                print(f"mouth {tag}: targets {t}")
            await pg.evaluate(f"G.data.light.on=false; G.data.clock=3; {C}.climb(-1)")
            for _ in range(40):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"game.scene.isActive('Wild') && !!{Wd}.player?.active"): break
        n = 30
        for kind, name in [("den", "Bear den"), ("mine", "Copper mine")]:
            if kind not in ARGS: continue
            n += 1
            k = await place(pg, name, n)
            info = await pg.evaluate(f"(()=>{{ const s={Wd}; s.invuln=999; return s.targets.filter(t=>t.label && /den|workings|opening/.test(t.label)).map(t=>t.label+' @'+Math.round(t.x)+','+Math.round(t.y)); }})()")
            print(f"{kind}: targets {info}")
            await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label && /Crawl into|Go into the/.test(t.label)); s.animals.forEach(a=>{{a.appeased=true}}); t.act(); }})()")
            await wait_cave(pg)
            st = await pg.evaluate(f"(()=>{{ const c={C}; return JSON.stringify({{small:c.rec.small, animals:c.animals.map(a=>a.kind+(a.sleepT>0?'(asleep)':'')), loc:G.locationLabel?.() ?? ''}}); }})()")
            print(f"{kind} inside:", st)
            print("  said:", await pg.evaluate("window._log.slice(-2).join(' | ')"))
            await pg.screenshot(path=f"/home/claude/test/hollows_{kind}.png")
            await pg.evaluate(f"(()=>{{ const c={C}; c.cameras.main.setZoom(1.4); }})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f"/home/claude/test/hollows_{kind}_whole.png")
            await pg.evaluate(f"(()=>{{ const c={C}; c.cameras.main.setZoom(3); }})()")
            if kind == "den":
                woke = await pg.evaluate(f"""(async()=>{{ const c={C}; const a=c.denFolk[0]; if (!a) return 'nobody home'; c.invuln=999; const was=a.sleepT>0;
                  c.player.setPosition(a.sprite.x, a.sprite.y-40); await new Promise(r=>setTimeout(r,800)); return (was?'was asleep, ':'awake, ')+'now sleepT '+Math.round(a.sleepT)+' | '+window._log.slice(-1)[0]; }})()""")
                print("  wake:", woke)
                await pg.wait_for_timeout(1500)
                await pg.screenshot(path=f"/home/claude/test/hollows_den_woken.png")
            await pg.evaluate(f"{C}.climb(-1)")
            for _ in range(60):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"game.scene.isActive('Wild') && !!{Wd}.player?.active && {Wd}.key==='{k}'"): break
            await pg.wait_for_timeout(800)
            print(f"  out at", await pg.evaluate(f"[Math.round({Wd}.player.x), Math.round({Wd}.player.y), JSON.stringify(G.data.caves['{k}:h'].small.out)]"))
        print("errors:", errs[:5])
        await b.close()

asyncio.run(main())
