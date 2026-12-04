"""The village market: the three daily stalls (buy, sell one and all, prices falling as you sell), the stock running
out, then market day: two more stalls, the crowd, the word at dawn. Screenshots to /home/claude/test/market_*.png."""
import asyncio, sys
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"; V = "game.scene.getScene('Village')"
SHOT = "/home/claude/test/"
SET_DAY = "(d)=>{ while (G.dayNumber % 7 !== d) { G.data.day++; if (G.data.day > G.month.days) { G.data.day = 1; G.data.month = (G.data.month + 1) % 12; } } }"

async def go_village(pg):
    await pg.evaluate("G.data.clock=10; G.data.entry='N'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')")
    await pg.wait_for_function(f"{V}.scene.isActive() && {V}.stalls?.length && !{V}.leaving", timeout=90000)
    await pg.wait_for_timeout(1500)

async def panel(pg):
    return await pg.evaluate(f"{U}.market ? [...{U}.market.list, ...{U}.children.list.filter(c=>c.type==='Container'&&c.depth==={U}.market.depth+0.5).flatMap(c=>c.list)].filter(o=>o.text).map(o=>o.text).join(' | ') : 'closed'")

async def click_row(pg, starts):
    return await pg.evaluate(f"""(()=>{{ const t=[...{U}.market.list, ...{U}.children.list.filter(c=>c.type==='Container'&&c.depth==={U}.market.depth+0.5).flatMap(c=>c.list)].find(o=>o.text && o.text.startsWith({starts!r}) && o.input); if(!t) return false; t.emit('pointerdown'); return true; }})()""")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e) + " @ " + (e.stack or "")[:400]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("game.scene.isActive('Creation')"): await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()"); await pg.wait_for_timeout(1800)
        await pg.wait_for_function(f"{U}?.help", timeout=60000)
        await pg.evaluate(f"window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{{window._log.push(t); s0(t)}}; {U}.help.setVisible(false); {U}.modal=false; 0")
        await pg.evaluate(f"({SET_DAY})(1); G.data.silver=200; G.addItem('Clay',8); G.addItem('Hide',3); G.addItem('Olives',4); G.addItem('Amber',1)")
        await go_village(pg)
        print("ordinary day:", await pg.evaluate("G.dayNumber % 7"), "| stalls", await pg.evaluate(f"{V}.stalls.length"), "| crowd", await pg.evaluate(f"{V}.crowd.length"), "| targets", await pg.evaluate(f"{V}.targets.filter(t=>t.label.startsWith('Trade with')).map(t=>t.label).join(' / ')"), flush=True)
        await pg.screenshot(path=SHOT + "market_day0.png")
        for sid in ["pots", "fruit", "cloth"]:
            await pg.evaluate(f"(()=>{{ const t={V}.targets.find(t=>t.label.endsWith(STALLS_TRADE['{sid}'])); }})" if False else "0")
        # the potter
        await pg.evaluate(f"{V}.targets.find(t=>t.label.endsWith('the potter')).act()"); await pg.wait_for_timeout(400)
        print("potter:", (await panel(pg))[:700], flush=True)
        await pg.screenshot(path=SHOT + "market_potter.png")
        s0 = await pg.evaluate("G.data.silver")
        print(" buy an amphora:", await click_row(pg, "Amphora"), "silver", s0, "->", await pg.evaluate("G.data.silver"), "| amphorae", await pg.evaluate("G.count('Amphora')"), flush=True)
        p1 = await panel(pg); print(" clay row before:", [r for r in p1.split(" | ") if r.startswith("Clay ×")], flush=True)
        await click_row(pg, "Clay ×"); p2 = await panel(pg)
        print(" sold one clay:", [r for r in p2.split(" | ") if r.startswith("Clay ×")], "|", [r for r in p2.split(" | ") if "counts out" in r], flush=True)
        await pg.evaluate(f"""(()=>{{ const t=[...{U}.market.list, ...{U}.children.list.filter(c=>c.type==='Container'&&c.depth==={U}.market.depth+0.5).flatMap(c=>c.list)].find(o=>o.text==='all' && o.input); t.emit('pointerdown'); }})()""")
        print(" sold all clay:", [r for r in (await panel(pg)).split(" | ") if "counts out" in r], "| clay left", await pg.evaluate("G.count('Clay')"), "| sold today", await pg.evaluate("JSON.stringify(G.data.market.sold)"), flush=True)
        # buy out the lamps
        for i in range(8): await click_row(pg, "Lamp")
        print(" lamps after buying out:", [r for r in (await panel(pg)).split(" | ") if r.startswith("Lamp")], flush=True)
        await pg.evaluate(f"{U}.closeMarket()")
        await pg.evaluate(f"{V}.targets.find(t=>t.label.endsWith('the fruit-seller')).act()"); await pg.wait_for_timeout(300)
        print("fruit-seller (", await pg.evaluate("G.month.season"), "):", (await panel(pg))[:600], flush=True)
        await pg.evaluate(f"{U}.closeMarket()")
        await pg.evaluate(f"{V}.targets.find(t=>t.label.endsWith('the clothier')).act()"); await pg.wait_for_timeout(300)
        print("clothier:", (await panel(pg))[:600], flush=True)
        await pg.evaluate(f"{U}.closeMarket()")
        # night: shut, no targets
        await pg.evaluate("G.data.clock = G.daylight + 2"); await pg.wait_for_timeout(600)
        print("night targets:", await pg.evaluate(f"{V}.targets.filter(t=>t.label.startsWith('Trade with')).length"), "| keepers visible", await pg.evaluate(f"{V}.stalls.map(s=>s.keeper.visible).join(',')"), flush=True)
        # market day: sleep into it for the dawn word, then the village
        await pg.evaluate(f"G.data.clock=10; ({SET_DAY})(2); window._notes = G.divineDawn ? null : null; 0")
        await pg.evaluate(f"({SET_DAY})(3)")
        print("dawn word:", await pg.evaluate("G.divineDawn().filter(n=>n.includes('market')).join(' | ')"), flush=True)
        await go_village(pg)
        print("market day:", await pg.evaluate("G.dayNumber % 7"), "| stalls", await pg.evaluate(f"{V}.stalls.length"), "| crowd", await pg.evaluate(f"{V}.crowd.length"), "|", await pg.evaluate("window._log.filter(t=>t.startsWith('Market day')).join('')")[:80] if False else "", await pg.evaluate("window._log.filter(t=>t.startsWith('Market day')).length"), flush=True)
        await pg.evaluate(f"(()=>{{const c={V}.cameras.main; c.stopFollow(); c.centerOn(340,250);}})()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=SHOT + "market_day.png")
        await pg.evaluate(f"{V}.targets.find(t=>t.label.endsWith('the merchant')).act()"); await pg.wait_for_timeout(300)
        print("merchant:", (await panel(pg))[:600], flush=True)
        await pg.screenshot(path=SHOT + "market_merchant.png")
        await pg.evaluate(f"{U}.closeMarket()")
        await pg.evaluate(f"{V}.targets.find(t=>t.label.endsWith('the fishmonger')).act()"); await pg.wait_for_timeout(300)
        print("fishmonger:", (await panel(pg))[:500], flush=True)
        await pg.evaluate(f"{U}.closeMarket()")
        print("ERRORS:", errs[:3])
        await b.close()
asyncio.run(main())
