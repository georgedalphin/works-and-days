# The trading lists scroll: 24 kinds of goods at the mill, the cart and the fruit-seller's stall (scrolled to the bottom,
# the last row sold); the help's pages with balanced columns.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if await pg.evaluate(f"{U}.help.visible"): await pg.keyboard.press("h")
        # the help: each page, and how tall each column's text is
        await pg.keyboard.press("h"); await pg.wait_for_timeout(300)
        for page in range(1, 4):
            await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(300)
            hs = await pg.evaluate(f"(()=>{{ const t={U}.help.list.filter(o=>o.visible && o.type==='Text' && o.y>40 && o.y<70 && o.text.length>200); return t.map(o=>Math.round(o.height)).join(' / '); }})()")
            print(f"help page {page+1}: column heights {hs}")
            await pg.screenshot(path=f"/home/claude/test/help_page{page+1}.png")
        await pg.keyboard.press("h"); await pg.wait_for_timeout(200)
        # 24 kinds of goods
        await pg.evaluate("""(()=>{ const ids=Object.keys(window.FORAGE).map(k=>window.FORAGE[k].item).filter((v,i,a)=>a.indexOf(v)===i && (window.ITEMS_V||1)); G.data.slots=G.data.slots.map(()=>null); let n=0; for (const k of Object.values(window.FORAGE)) { if (n>=24) break; if (G.count(k.item)) continue; G.addItem(k.item, 3); n++; } })()""")
        print("kinds in pack:", await pg.evaluate("G.data.slots.filter(s=>s).length"))
        for mode in ["mill", "cart"]:
            await pg.evaluate(f"{U}.openMarket('{mode}')"); await pg.wait_for_timeout(300)
            print(f"{mode}: scroller", await pg.evaluate(f"!!{U}.scroller"), "| rows", await pg.evaluate(f"{U}.scroller ? {U}.scroller.root===({U}).market : false"))
            await pg.mouse.move(300, 300); await pg.mouse.wheel(0, 2000); await pg.wait_for_timeout(300)
            print("  offset after the wheel:", await pg.evaluate(f"{U}.scroller && {U}.scroller.offset"))
            await pg.screenshot(path=f"/home/claude/test/scroll_{mode}.png")
            before = await pg.evaluate("G.data.slots.filter(s=>s).length")
            # click the last row (it must be clickable now)
            clicked = await pg.evaluate(f"""(()=>{{ const u={U}; const conts=u.children.list.filter(c=>c.type==='Container' && c.mask); const c=conts[conts.length-1]; const rows=c.list.filter(o=>o.input && o.input.enabled); const last=rows[rows.length-1]; if(!last) return 'none'; const t=last.text; last.emit('pointerdown'); return t; }})()""")
            await pg.wait_for_timeout(300)
            print("  sold the bottom row:", clicked, "| kinds before/after:", before, await pg.evaluate("G.data.slots.filter(s=>s).length"), "| offset kept:", await pg.evaluate(f"{U}.scroller && {U}.scroller.offset"))
            await pg.evaluate(f"{U}.closeMarket()"); await pg.wait_for_timeout(200)
        await pg.evaluate("G.data.outbox=[]; G.data.slots=G.data.slots.map(()=>null); let n=0; for (const [id, d] of Object.entries(window.ITEMS)) { if (n>=26) break; if ((d.kind==='crop' || ['Anemone','Hyacinth','Narcissus','Violets','Iris','Lily','Figs','Grapes','Olives','Pomegranate','Apples','Pears','Quince','Medlar','Myrtle'].includes(id)) && (d.value??0)>0) { G.addItem(id, 2); n++; } }")
        print("stall goods in pack:", await pg.evaluate("G.data.slots.filter(s=>s).length"))
        await pg.evaluate(f"{U}.openStall('fruit', 'Kleo')"); await pg.wait_for_timeout(300)
        print("stall: scroller", await pg.evaluate(f"!!{U}.scroller"))
        await pg.mouse.move(700, 300); await pg.mouse.wheel(0, 2000); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/scroll_stall.png")
        print("  offset:", await pg.evaluate(f"{U}.scroller && {U}.scroller.offset"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
