"""Recipes: real dishes only from real combinations; hints; learning from people. Sections (args): pot, cook, bake, learn.
pot: the campfire panel with a pack of ingredients (shot recipes_pot.png); previews for plain fare, one short
  (with and without Oikos 4 for the kind hint), one too many, a known dish.
cook: plain fare from a muddle; Pease soup cooked first time (a new dish, known after), eaten (Oikos up).
bake: bread refused at the campfire, made at the hearth; then bread and milk from the bread; cheese from milk and thistle.
learn: Eudora's "Ask what's in the pot today" at friendship 0 (part of a recipe) and again next day at 3 (the rest);
  recipeTalk from a hut; the book showing known and heard-of recipes (recipes_book.png)."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U
SHOT = "/home/claude/test/"
PACK = [["Chickpeas", 4], ["Garlic", 4], ["OliveOil", 4], ["Honey", 3], ["Wheat", 6], ["Milk", 6], ["Thistle", 2], ["Meat", 3], ["Thyme", 2], ["Mint", 2], ["Barley", 2], ["Olives", 3]]
PREVIEW = f"{U}.craft.list.filter(o=>o.style&&o.style.color==='#fbe39a').map(o=>o.text).join(' ')"

async def preview(pg, pot, at="campfire"):
    return await pg.evaluate(f"(()=>{{ {U}.cookAt='{at}'; {U}.pot={pot}; {U}.buildCook(); return {PREVIEW}; }})()")

async def main():
    which = sys.argv[1:] or ["pot", "cook", "bake", "learn"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 4, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate(f"(()=>{{ for (const [k,n] of {PACK}) G.addItem(k,n); G.data.dishes=[]; G.data.heard={{}}; G.data.aretai.Oikos=3; {U}.openCook('campfire'); }})()")
        await pg.wait_for_timeout(300)
        if "pot" in which:
            await pg.screenshot(path=SHOT + "recipes_pot.png")
            print("muddle  :", await preview(pg, '["Meat","Honey","Wheat"]'), flush=True)
            print("1 short :", await preview(pg, '["Chickpeas","Garlic"]'), flush=True)
            await pg.evaluate("G.data.aretai.Oikos=5")
            print("1 short, Oikos 5:", await preview(pg, '["Chickpeas","Garlic"]'), flush=True)
            await pg.evaluate("G.data.aretai.Oikos=3")
            print("1 extra :", await preview(pg, '["Chickpeas","Garlic","OliveOil","Honey"]', "hearth"), flush=True)
            print("unknown recipe:", await preview(pg, '["Chickpeas","Garlic","OliveOil"]'), flush=True)
        if "cook" in which:
            await pg.evaluate(f"G.essence={{...G.essenceMax}}; G.data.fatigue=0")
            await preview(pg, '["Meat","Honey","Wheat"]')
            await pg.evaluate(f"{U}.cook()")
            print("muddle cooked:", await pg.evaluate("window._log.slice(-1)[0]"), "| plain fare:", await pg.evaluate("G.count('meal_plain')"), flush=True)
            await preview(pg, '["Chickpeas","Garlic","OliveOil"]')
            await pg.evaluate(f"G.essence={{...G.essenceMax}}; {U}.cook()")
            print("pease soup:", await pg.evaluate("window._log.slice(-2).join(' || ')"), flush=True)
            print("known now:", await pg.evaluate("G.data.dishes"), "| preview again:", await preview(pg, '["Chickpeas","Garlic","OliveOil"]'), flush=True)
            o0 = await pg.evaluate("G.data.aretai.Oikos")
            await pg.evaluate(f"(()=>{{ {U}.closeCraft ? {U}.closeCraft() : null; const i=G.data.slots.findIndex(s=>s&&s.id==='dish_etnos'); G.data.selected=i; }})()")
            await pg.evaluate("window.eatHeld ? window.eatHeld() : null")
            print("Oikos", o0, "->", await pg.evaluate("G.data.aretai.Oikos"), "|", await pg.evaluate("window._log.slice(-1)[0]"), flush=True)
        if "bake" in which:
            await pg.evaluate(f"G.data.dishes.push('Bread'); G.essence={{...G.essenceMax}}; G.data.fatigue=0")
            print("bread at the campfire:", await preview(pg, '["Wheat","Wheat"]'), flush=True)
            await pg.evaluate(f"{U}.cook()"); print("  bread now:", await pg.evaluate("G.count('Bread')"), flush=True)
            await preview(pg, '["Wheat","Wheat"]', "hearth"); await pg.evaluate(f"{U}.cook()")
            print("at the hearth:", await pg.evaluate("window._log.slice(-1)[0]"), "| bread:", await pg.evaluate("G.count('Bread')"), flush=True)
            await preview(pg, '["Bread","Milk"]'); await pg.evaluate(f"G.essence={{...G.essenceMax}}; {U}.cook()")
            print("bread and milk:", await pg.evaluate("window._log.slice(-2).join(' || ')"), flush=True)
            await preview(pg, '["Milk","Milk","Thistle"]'); await pg.evaluate(f"G.essence={{...G.essenceMax}}; {U}.cook()")
            print("cheese:", await pg.evaluate("window._log.slice(-2).join(' || ')"), "| cheese:", await pg.evaluate("G.count('Cheese')"), flush=True)
        if "learn" in which:
            await pg.evaluate(f"{U}.craft?.destroy(); {U}.craft=undefined; {U}.modal=false")
            # A hut's hospitality with a sure recipe talk (chance forced high via Oikos)
            await pg.evaluate("G.data.aretai.Oikos=60")
            out = await pg.evaluate("window.recipeTalk ? window.recipeTalk({who:'The one who cooked', topics:'fisher', chance:1, pron:'they'}) : 'no recipeTalk on window'")
            print("hut:", out.strip(), flush=True)
            await pg.evaluate("G.data.aretai.Oikos=3")
            await pg.evaluate(f"G.data.clock=5; {Wd}.goTo('Village')")
            Vi = "game.scene.getScene('Village')"
            await pg.wait_for_function(f"{Vi}.scene.isActive() && {Vi}.player", timeout=60000)
            await pg.wait_for_timeout(800)
            for rel in (0, 3):
                await pg.evaluate(f"(()=>{{ G.npcRec('eudora').rel={rel}; G.data.askedRumor.eudoraPot=-1; {Vi}.targets.find(t=>/Eudora/.test(t.label)).act(); }})()")
                await pg.wait_for_timeout(200)
                opts = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
                if "Ask what's in the pot today" not in opts: print("no pot option:", opts); break
                await pg.evaluate(f"{U}.talkOpts.find(o=>o.label===\"Ask what's in the pot today\").fn()")
                await pg.wait_for_timeout(200)
                print(f"Eudora at {rel}:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:400], flush=True)
                print("  heard:", await pg.evaluate("JSON.stringify(G.data.heard)"), "known:", await pg.evaluate("G.data.dishes"), flush=True)
            await pg.evaluate(f"{U}.closeTalk(); {U}.openCook('hearth')"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=SHOT + "recipes_book.png")
        print("errors:", errs[:3], flush=True)
        await b.close()

asyncio.run(main())
