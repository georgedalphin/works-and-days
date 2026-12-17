"""One tab strip (Dec 17): You, The gods, Expertise, Journal, Quests, Map. Tab right round from P, Shift+Tab back, ← →
(not on the map, where they pan), each screen's own key from another, each tab clicked with the mouse, the same key closes,
Esc on the map; never two open at once. Shots tabs_<id>.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        now = lambda: pg.evaluate(f"(()=>{{ const u={U}; const open=[u.sheet?'sheet':'', u.mapPanel?'map':'', u.loreBook?'lore':'', u.talkPanel?'talk':'', u.inv?'inv':''].filter(Boolean); return u.tabNow()+(open.length>1?' TWO OPEN '+open.join('+'):''); }})()")
        async def key(k, wait=450):
            await pg.keyboard.press(k); await pg.wait_for_timeout(wait); return await now()
        print("P:", await key("p"))
        seq = [await key("Tab", 600) for _ in range(7)]; print("Tab x6:", seq)
        seq = [await key("Shift+Tab", 600) for _ in range(7)]; print("Shift+Tab x6:", seq)
        print("→ → :", await key("ArrowRight"), await key("ArrowRight"))
        # to the map, then ← should pan, not switch
        print("M from Expertise:", await key("m", 700))
        await pg.wait_for_timeout(300)
        print("← on the map:", await key("ArrowLeft"), "| Shift+Tab on the map:", await key("Shift+Tab", 600))
        for k in ["j", "o", "f", "m", "k", "g", "p"]:
            print(f"key {k}:", await key(k, 650))
        print("P again closes:", repr(await key("p")))
        # clicks on each tab, from the journal
        await key("j", 600)
        for name in ["Quests", "Map", "You", "The gods", "Expertise", "Knowledge", "Journal"]:
            await pg.wait_for_timeout(300)
            xy = await pg.evaluate(f"""(()=>{{ const u={U}; const root=u.sheetPanel||u.mapPanel||u.loreBook||u.talkPanel; const t=root.list.find(o=>o.type==='Text'&&o.text.startsWith({name!r}+'  ')); if(!t) return null;
                const r=game.canvas.getBoundingClientRect(), k=r.width/game.canvas.width; return [r.left+(t.x+t.width/2)*k, r.top+(t.y+t.height/2)*k]; }})()""")
            if not xy: print("  no tab", name); continue
            await pg.mouse.click(xy[0], xy[1]); await pg.wait_for_timeout(700)
            cur = await now(); print(f"  clicked {name}:", cur)
            await pg.screenshot(path=f"/home/claude/test/tabs_{cur.split(' ')[0]}.png")
        await key("m", 700); print("Esc on the map:", repr(await key("Escape", 500)), "modal", await pg.evaluate(f"{U}.modal"))
        # a villager's talk is not tabbed: P there does nothing to it
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.theron)"); await pg.wait_for_timeout(300)
        print("talking to Theron, tabNow:", repr(await pg.evaluate(f"{U}.tabNow()")))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
