"""Visit many screens (every land, a shore, farm, village, gym, house) and report any error, with its stack."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
async def main():
    which = sys.argv[1] if len(sys.argv) > 1 else "a"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        stack = []; pg.on("pageerror", lambda e: stack.append((e.message, (e.stack or "")[:600])))
        await pg.evaluate("G.data.clock = 4; 0")
        lands = [1, 2, 3, 4, 5, 8, 9] if which == "a" else [10, 11, 12, 6, 7]
        stops = [("Wild", t, 20 + i * 2, 20) for i, t in enumerate(lands)] + ([("Farm",), ("Village",), ("Gym",), ("House",)] if which == "a" else [("Wild", 3, 40, -30), ("Wild", 4, -25, 33)])
        for st in stops:
            n0 = len(stack)
            if st[0] == "Wild":
                _, t, x, y = st
                await pg.evaluate(f"(()=>{{ G.data.screens['{x},{y}'] = undefined; delete G.data.screens['{x},{y}']; window.forceTerrain && 0; G.data.wx={x}; G.data.wy={y}; G.data.entry='W'; G.data.scene='Wild'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('Wild'); }})()")
            else:
                await pg.evaluate(f"(()=>{{ G.data.scene='{st[0]}'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('{st[0]}'); }})()")
            ok = False
            for _ in range(80):
                await pg.wait_for_timeout(300)
                if await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('{st[0]}'); return game.scene.isActive('{st[0]}') && !!s.player?.active; }})()"): ok = True; break
            await pg.wait_for_timeout(2500)  # let a few seconds of play run (flights, animals)
            info = await pg.evaluate("[G.data.wx, G.data.wy, (G.data.screens[G.data.wx+','+G.data.wy]||{}).terrain]")
            print(st, "loaded" if ok else "DID NOT LOAD", info, "| new errors:", len(stack) - n0)
            for m, s in stack[n0:n0 + 2]: print("   ERR", m, "\n  ", s.replace("\n", "\n   ")[:500])
        await b.close()
asyncio.run(main())
