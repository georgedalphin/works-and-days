"""Dec 26: a landmark herm of Hermes and the village herm take Hecate's supper by night; Hermes' offering by day."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from katabasis import go
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0")
        await go(pg, "Wild", "G.data.screens['5,0']={terrain:3,special:false,feature:'Farm path',cleared:[]}; G.data.wx=5;G.data.wy=0;G.data.entry='W';G.data.scene='Wild'")
        lab = f"{Wd}.targets.filter(t=>/offering|supper|herm/i.test(t.label||'')).map(t=>t.label)"
        print("day:", await pg.evaluate(lab))
        await pg.evaluate("G.data.clock = G.daylight + 1.5; 0")
        print("night:", await pg.evaluate(lab))
        await pg.evaluate(f"(()=>{{ G.addItem('Honey',2); const i=G.data.slots.findIndex(s=>s&&s.id==='Honey'); G.data.selected=i; window._h0=G.favor('Hecate'); {Wd}.targets.find(t=>/supper/.test(t.label||'')).act(); }})()")
        print("Hecate:", await pg.evaluate("[window._h0, G.favor('Hecate')]"), (await pg.evaluate("window._log"))[-1][:140])
        await go(pg, "Village", "G.data.scene='Village'; G.data.offered.hecateSupper=-1")
        await pg.evaluate("G.data.clock = G.daylight + 1.5; 0")
        V = "game.scene.getScene('Village')"
        print("village night:", await pg.evaluate(f"{V}.targets.filter(t=>/herm/i.test(t.label||'')).map(t=>t.label)"))
        await pg.evaluate(f"(()=>{{ const i=G.data.slots.findIndex(s=>s&&s.id==='Honey'); G.data.selected=i; window._h0=G.favor('Hecate'); {V}.targets.find(t=>/herm/i.test(t.label||'')).act(); }})()")
        print("village Hecate:", await pg.evaluate("[window._h0, G.favor('Hecate')]"), (await pg.evaluate("window._log"))[-1][:140])
        print("ERRS", errs); await b.close()
asyncio.run(main())
