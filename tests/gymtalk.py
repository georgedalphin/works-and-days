# Talking at the gymnasion: an athlete (pass the time, train, ask about the games) and someone on the theater's benches
# (heard of you, what's put on), the once-a-day limits, the labels, and nothing to say to the empty track at night.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Gy = "game.scene.getScene('Gym')"
opts = lambda pg: pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')")
last = lambda pg: pg.evaluate(f"{U}.talkLast?.text ?? ''")
async def pick(pg, pre):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({pre!r})); if(!o) throw new Error('no '+{pre!r}); o.fn();}})()"); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.day = 3; G.data.clock=9; G.data.fatigue=0; G.data.currencies.Kleos=9; G.data.aretai.Logos=40; G.data.entry='W'; G.data.scene='Gym'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Gym')")
        await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('Gym') && {Gy}.player?.active", timeout=60000); await pg.wait_for_timeout(800)
        for _ in range(7):
            if await pg.evaluate(f"{Gy}.audience.length") > 0: break
            await pg.evaluate("G.data.day += 1; G.data.entry='W'; game.scene.getScene('Gym').scene.restart()"); await pg.wait_for_timeout(2500)
        print("audience:", await pg.evaluate(f"{Gy}.audience.length"))
        print("names unique:", await pg.evaluate(f"(()=>{{const n=[...{Gy}.youths,...{Gy}.audience].map(w=>w.folk.name); return n.length===new Set(n).size;}})()"))
        print("labels:", await pg.evaluate(f"{Gy}.targets.map(t=>t.label).filter(l=>l)"))
        # the athlete
        await pg.evaluate(f"(()=>{{const s={Gy}; s.gymTalk(s.youths[0], 'athlete');}})()"); await pg.wait_for_timeout(300)
        print("athlete:", await last(pg)); print("  opts:", await opts(pg))
        await pick(pg, "Pass the time"); print("  chat:", (await last(pg))[:300])
        e0 = await pg.evaluate("Math.round(G.data.clock*10)/10")
        await pick(pg, "Train with"); print("  train:", await last(pg), "| clock", e0, "->", await pg.evaluate("Math.round(G.data.clock*10)/10"), "| sprint xp", await pg.evaluate("G.ex('sprint')"))
        await pick(pg, "Ask about the games"); print("  games:", await last(pg))
        print("  opts now:", await opts(pg))
        await pg.screenshot(path="/home/claude/test/gymtalk_athlete.png")
        # the crowd
        await pg.evaluate(f"{U}.closeTalk(); (()=>{{const s={Gy}; s.gymTalk(s.audience[0], 'crowd');}})()"); await pg.wait_for_timeout(300)
        print("crowd:", await last(pg)); print("  opts:", await opts(pg))
        await pick(pg, "Ask if they've heard"); print("  heard:", await last(pg))
        await pick(pg, "Ask what the players"); print("  plays:", await last(pg))
        await pg.evaluate(f"{U}.closeTalk()")
        # at night
        await pg.evaluate("G.data.clock = G.daylight + 2; G.data.entry='W'; game.scene.getScene('Gym').scene.restart()"); await pg.wait_for_timeout(3000)
        print("night labels:", await pg.evaluate(f"{Gy}.targets.map(t=>t.label).filter(l=>l)"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
