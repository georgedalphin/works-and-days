"""Sheet tabs and disfavor text (Dec 17): P, then Tab, Tab, Tab (back to You), Shift+Tab, ← →, a tab clicked with the mouse;
the gods sheet with Hera −3, Hermes −5, Artemis −2, Apollo +2 (third column words, hover text). Shots sheettabs_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("(()=>{ Object.assign(G.data.favor, {Hera:-3, Hermes:-5, Artemis:-2, Apollo:2, Hephaestus:-1, Zeus:7}); })()")
        sh = lambda: pg.evaluate(f"{U}.sheet")
        await pg.keyboard.press("p"); await pg.wait_for_timeout(400); seq=[await sh()]
        await pg.screenshot(path="/home/claude/test/sheettabs_self.png")
        for k in ["Tab", "Tab", "Tab", "Shift+Tab", "ArrowLeft", "ArrowRight", "ArrowRight"]:
            await pg.keyboard.press(k); await pg.wait_for_timeout(350); seq.append(f"{k}->{await sh()}")
        print("keys:", seq, "| inventory open?", await pg.evaluate(f"!!{U}.inv"))
        # click the 'The gods' tab with the mouse
        xy = await pg.evaluate(f"(()=>{{ const t={U}.sheetPanel.list.find(o=>o.type==='Text'&&o.text.startsWith('The gods  F')); const r=game.canvas.getBoundingClientRect(), k=r.width/game.canvas.width; return [r.left+(t.x+t.width/2)*k, r.top+(t.y+t.height/2)*k]; }})()")
        await pg.mouse.click(xy[0], xy[1]); await pg.wait_for_timeout(400); print("clicked tab ->", await sh())
        await pg.screenshot(path="/home/claude/test/sheettabs_gods.png")
        rows = await pg.evaluate(f"{U}.sheetPanel.list.filter(o=>o.type==='Text').map(o=>o.text).filter(t=>/less|more|harder|farther|fewer|sooner|worse|easier|closer|Grace|grace/.test(t))")
        for r in rows: print("  ", r)
        hov = await pg.evaluate(f"(()=>{{ const n={U}.sheetPanel.list.find(o=>o.type==='Text'&&o.text==='Hermes'); n.emit('pointerover'); return {U}.sheetPanel.list.filter(o=>o.type==='Text').find(o=>/^Hermes: /.test(o.text)).text; }})()")
        print("hover Hermes:", hov.replace("\n", " / "))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
