"""Who buys what: one pack of mixed goods offered to Theron's mill, the cart (and the dawn), Eudora, Lykos, Myrrhine,
the fruit stall, a midwife household, a root-cutter hut and the peddler; what each pays and what each won't take;
prices falling as you sell one buyer more of the same; the shop markup on a stall's wares."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
V = "game.scene.getScene('Village')"
PACK = "['Wheat',10],['Anemone',6],['Dittany',2],['Copper',3],['Wine',2],['Laurel',4],['Cheese',2],['Melon',3]"
async def panel(pg): return await pg.evaluate(f"{U}.market ? {U}.market.list.filter(o=>o.text).map(o=>o.text).join(' | ') : 'closed'")
async def sc(pg): return await pg.evaluate(f"{U}.market ? {U}.children.list.filter(c=>c.type==='Container'&&c.depth==={U}.market.depth+0.5).flatMap(c=>c.list.filter(o=>o.text).map(o=>o.text)).join(' | ') : ''")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        await pg.evaluate(f"(()=>{{ G.data.slots=G.data.slots.map(()=>null); for (const [id,n] of [{PACK}]) G.addItem(id,n); G.data.silver=100; G.data.clock=10; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village'); }})()")
        await pg.wait_for_function(f"{V}.scene.isActive() && {V}.stalls?.length && !{V}.leaving", timeout=90000); await pg.wait_for_timeout(1500)
        for nm, js in [("mill", f"{U}.openMarket('mill')"), ("cart", f"{U}.openMarket('cart')"),
                       ("eudora", f"{U}.openTrader('eudora','Eudora','the innkeeper','x','eudora')"), ("lykos", f"{U}.openTrader('lykos','Lykos','the smith','x','lykos')"),
                       ("myrrhine", f"{U}.openTrader('myrrhine','Myrrhine','the priestess','x','myrrhine')"), ("fruit stall", f"{U}.openStall('fruit','Chloe')"),
                       ("midwife", f"{U}.openTrader('house:midwife','Phile',\"the midwife's household\",'x')"), ("rootcutter", f"{U}.openTrader('hut:rootcutter','The root-cutter','a root-cutter woman','x')"),
                       ("peddler", f"{U}.openTrader('peddler','Simon','a peddler','x')")]:
            await pg.evaluate(f"{U}.closeMarket(); {js}"); await pg.wait_for_timeout(250)
            rows = (await sc(pg)) + "  //  " + (await panel(pg))[:120]
            print(f"{nm}: {rows[:520]}")
            if nm == "myrrhine": await pg.screenshot(path="/home/claude/test/trade_myrrhine.png")
        # Selling the miller wheat one by one: the price falls slowly (keen); anemones to the fruit stall fall faster.
        prices = await pg.evaluate("""(()=>{ const out=[]; for (let n=0;n<12;n++) out.push(window.TRADE.offer('miller','Wheat',1,n)); const f=[]; for (let n=0;n<12;n++) f.push(window.TRADE.offer('fruit','Melon',1,n)); return out.join(',')+' | melon to fruit: '+f.join(','); })()""")
        print("wheat to the miller, 1st..12th:", prices)
        await pg.evaluate(f"{U}.closeMarket(); {U}.openMarket('mill')"); await pg.wait_for_timeout(200)
        await pg.evaluate(f"(()=>{{ const t={U}.market.list.find(o=>o.text&&o.text.startsWith('Wheat')&&o.input); }})()")
        s0 = await pg.evaluate("G.data.silver")
        await pg.evaluate(f"""(()=>{{ const c={U}.market.scene.children.list.filter(c=>c.type==='Container'&&c.depth==={U}.market.depth+0.5).flatMap(c=>c.list); const t=c.find(o=>o.text&&o.text.startsWith('Wheat')&&o.input); t.emit('pointerdown'); }})()""")
        print("sold 10 wheat at the mill:", await pg.evaluate("G.data.silver") - s0, "|", await log(pg, 1))
        # The cart: leave the melons, sleep, see the dawn's pay.
        s1 = await pg.evaluate(f"{U}.closeMarket(); G.data.outbox=[{{id:'Melon',qty:3}}]; G.data.scene='House'; window._n=G.sleep(false,false); G.data.silver")
        print("cart at dawn: 3 melons (worth 14) ->", await pg.evaluate("G.data.silver") - s1, "|", await pg.evaluate("JSON.stringify(window._n).match(/The miller's cart[^\"]*/)?.[0]"))
        # A stall's wares now: Amphora worth 8.
        await pg.evaluate(f"{U}.openStall('pots','Kimon')"); await pg.wait_for_timeout(200)
        print("potter's wares:", [r for r in (await panel(pg)).split(" | ") if "left" in r][:3])
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
