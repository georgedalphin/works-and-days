"""Quests → map: each quest with a place gets "On the map" in Your quests; it opens the map centred on it, flashing."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, opts, choose
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"""(()=>{{ const u={U}; u.help?.setVisible(false); u.modal=false;
          G.data.deeds = {{ ...(G.data.deeds||{{}}), step: 3, said: 3, base: {{}}, doneDay: -1 }};
          G.data.errand = {{ kind:'lost', from:{{type:'villager', id:'theron', name:'Theron'}}, where:'-9,7', level:1, item:'LostRing', posted:G.dayNumber, due:G.dayNumber+9, state:'out', reward:{{silver:10}}, story:'a ring' }};
          G.data.screens['14,-12'] = {{ terrain: 2, special:false, cleared:[], nymph: {{ kind:'dryad', name:'Daphne', rel: 2, met: true, loves:['Honey'], likes:[], known:[], told:0 }} }};
          u.openTab('quests'); }})()""")
        await pg.wait_for_timeout(400)
        print("options:", await opts(pg))
        print("deed told:", await pg.evaluate("deedWhere(G, DEEDS[3])"), "| directions of its spot:", await pg.evaluate(f"(()=>{{ const s={U}.questSpots().find(q=>q.label.startsWith('Walls')); return s ? directions(...s.at[0]) : 'none'; }})()"))
        print("spots:", await pg.evaluate(f"JSON.stringify({U}.questSpots())"))
        await pg.screenshot(path="/home/claude/test/questmap_quests.png")
        for pre, tag in [("◎ On the map: your errand", "errand"), ("◎ On the map: Daphne", "nymph"), ("◎ On the map: Walls", "deed")]:
            await pg.evaluate(f"(()=>{{ const u={U}; u.mapClose?.(); u.closeTalk(); u.openTab('quests'); }})()"); await pg.wait_for_timeout(300)
            try: await choose(pg, pre)
            except Exception as e: print("NO OPTION", pre, e); continue
            await pg.wait_for_timeout(350); await pg.screenshot(path=f"/home/claude/test/questmap_{tag}_ping.png")
            await pg.wait_for_timeout(2600); await pg.screenshot(path=f"/home/claude/test/questmap_{tag}.png")
            print(tag, "map open:", await pg.evaluate(f"!!{U}.mapPanel"))
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        print("closed:", await pg.evaluate(f"!{U}.mapPanel"))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/questmap_plain.png")
        print("ERRS", errs); await b.close()
asyncio.run(main())
