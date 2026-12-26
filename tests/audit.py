"""Broad audit: every tab with each great deed in turn, the help pages, and each interior scene; report errors."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from katabasis import go
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
async def main():
    which = sys.argv[1] if len(sys.argv) > 1 else "ui"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        stack = []; pg.on("pageerror", lambda e: stack.append((e.message, (e.stack or "")[:500])))
        def report(tag, n0):
            print(tag, "| new errors:", len(stack) - n0)
            for m, s in stack[n0:n0 + 2]: print("   ERR", m, "\n  ", s.replace("\n", "\n   ")[:400])
        if which == "ui":
            n = await pg.evaluate("DEEDS.length")
            for i in range(-1, n):
                n0 = len(stack)
                await pg.evaluate(f"(()=>{{ const u={U}; u.help?.setVisible(false); u.modal=false; if ({i}>=0) {{ G.data.deeds = {{ ...(G.data.deeds||{{}}), step: {i}, said: {i}, base: {{}}, doneDay: -1, where: undefined }}; }} for (const t of ['self','gods','skills','lore','journal','quests','map']) {{ u.openTab(t); }} u.closeTabbed(); }})()")
                await pg.wait_for_timeout(250)
                w = await pg.evaluate(f"(()=>{{ const d=DEEDS[{i}]; return d ? d.title + ' -> ' + deedWhere(G, d) : 'none'; }})()") if i >= 0 else "none"
                report(f"deed {i}: {w}", n0)
            n0 = len(stack)
            await pg.evaluate(f"(()=>{{ const u={U}; u.help.setVisible(true); }})()"); await pg.wait_for_timeout(300)
            for k in range(4): await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(200)
            await pg.keyboard.press("Escape")
            report("help pages", n0)
        else:
            Wd = "game.scene.getScene('Wild')"
            n0 = len(stack)
            await pg.evaluate(f"G.data.anchors.cave='1,0'; G.data.screens['1,0']={{terrain:4,special:false,feature:'Stone outcrop',cleared:[]}}; G.data.wx=1;G.data.wy=0;G.data.entry='W';G.data.scene='Wild'; 0")
            await go(pg, "Wild"); report("wild 1,0", n0)
            for name, js, scene in [
                ("cave", f"{Wd}.enterCave()", "Cave"),
                ("tower", f"(()=>{{ const s={Wd}; s.enterTower('1,0:Look tower:1','Ruined watchtower', s.player.x, s.player.y, false); }})()", "Tower"),
            ]:
                n0 = len(stack)
                if name == "tower": await go(pg, "Wild", "G.data.wx=1;G.data.wy=0;G.data.entry='W';G.data.scene='Wild'")
                await pg.evaluate(js)
                try: await pg.wait_for_function(f"game.scene.isActive('{scene}') && game.scene.getScene('{scene}').player?.active", timeout=90000)
                except Exception: print("DID NOT LOAD", name)
                await pg.wait_for_timeout(3000); report(name, n0)
            for scene, pre in [("Labyrinth", "G.data.scene='Labyrinth'; G.data.entry='D'; G.data.px=-1"), ("Cyclops", "G.data.scene='Cyclops'; G.data.entry='Y'; G.data.px=-1"),
                               ("Underworld", "G.data.kata = G.data.kata || {stage: 4}; G.data.kata.ux=2; G.data.kata.uy=0; G.data.scene='Underworld'; G.data.entry='N'; G.data.px=-1"),
                               ("Gym", "G.data.scene='Gym'"), ("Village", "G.data.scene='Village'"), ("Farm", "G.data.scene='Farm'")]:
                n0 = len(stack)
                try: await go(pg, scene, pre)
                except Exception: print("DID NOT LOAD", scene)
                await pg.wait_for_timeout(2500); report(scene, n0)
        print("ERRS:", errs[:3]); await b.close()
asyncio.run(main())
