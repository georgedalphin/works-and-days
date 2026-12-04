"""Lists that scroll when they're long: the miller's pithos (20 stacks; the wheel over it; the last taken back) and
the seeds with ten orders; the lore book's subjects (60 known; the last one chosen) and a long subject's facts; the
cooking pot's ingredients (30); the mortar's herbs (25); a stall's wares and what they're after; a talk with 14
choices (the last one chosen); the wonders' things (12). Shots scrolls_*.png."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
SC = f"{U}.scrollers.map(o=>Math.round(o.x)+','+Math.round(o.y)+' '+Math.round(o.w)+'x'+Math.round(o.h)+' @'+o.offset).join(' ; ')"
async def shot(pg, n): await pg.screenshot(path=f"/home/claude/test/scrolls_{n}.png")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        await pg.evaluate(f"{U}.closeTalk(); {U}.help.setVisible(false); {U}.modal=false")
        # The cart: 20 stacks in the pithos, 10 orders.
        await pg.evaluate("""(()=>{ const ids=Object.keys(ITEMS).filter(id=>ITEMS[id].value && ITEMS[id].kind==='material').slice(0,20); G.data.outbox=ids.map(id=>({id,qty:2})); G.data.orders=Object.keys(ITEMS).filter(id=>id.startsWith('seed_')).slice(0,10).map(id=>({id,qty:5})); })()""")
        await pg.evaluate(f"{U}.openMarket('cart')"); await pg.wait_for_timeout(300)
        print("cart scrollers:", await pg.evaluate(SC)); await shot(pg, "cart")
        pit = await pg.evaluate(f"(()=>{{ const s={U}.scrollers.find(o=>o.x<400 && o.y>200); return s ? [s.x+40, s.y+20] : null; }})()")
        if pit:
            await pg.mouse.move(pit[0], pit[1]); await pg.mouse.wheel(0, 2000); await pg.wait_for_timeout(200)
            print("after the wheel over the pithos:", await pg.evaluate(SC))
            n0 = await pg.evaluate("G.data.outbox.length")
            await pg.evaluate(f"""(()=>{{ const s={U}.scrollers.find(o=>o.x<400 && o.y>200); const c={U}.children.list.filter(c=>c.type==='Container'&&Math.abs(c.x-s.x)<1&&c.list.length).find(c=>c.list.length>=20); const last=c.list.filter(o=>o.text&&o.input).pop(); last.emit('pointerdown'); }})()""")
            await pg.wait_for_timeout(200); print("last pithos stack taken back:", n0, "->", await pg.evaluate("G.data.outbox.length"))
        await pg.evaluate(f"{U}.closeMarket()")
        # The lore book: 60 subjects.
        await pg.evaluate("(()=>{ const ids=Object.keys(LORE).slice(0,60); for (const id of ids) G.learnTo(id, 1); G.learnTo('hare', 3); })()")
        await pg.evaluate(f"{U}.openLore('hare')"); await pg.wait_for_timeout(300)
        print("lore scrollers:", await pg.evaluate(SC)); await shot(pg, "lore")
        await pg.mouse.move(150, 300); await pg.mouse.wheel(0, 5000); await pg.wait_for_timeout(200)
        await pg.evaluate(f"""(()=>{{ const s={U}.scrollers[0]; const c={U}.children.list.filter(c=>c.type==='Container'&&Math.abs(c.x-s.x)<1).find(c=>c.list.length>40); const last=c.list.filter(o=>o.text&&o.input).pop(); window._last=last.text; last.emit('pointerdown'); }})()""")
        await pg.wait_for_timeout(300); print("chose the last subject:", await pg.evaluate("window._last"), "->", await pg.evaluate(f"{U}.loreSel"), "| list stays scrolled:", await pg.evaluate(f"{U}.scrollMem['lore:list']"))
        await pg.evaluate(f"{U}.closeLore()")
        # Cooking with 30 things, the mortar with 25.
        await pg.evaluate("(()=>{ G.data.slots=G.data.slots.map(()=>null); for (const id of Object.keys(INGREDIENTS).filter(id=>ITEMS[id]).slice(0,30)) G.addItem(id,2); })()")
        await pg.evaluate(f"{U}.openCook('hearth')"); await pg.wait_for_timeout(300)
        print("cook scrollers:", await pg.evaluate(SC)); await shot(pg, "cook")
        await pg.evaluate(f"{U}.craft?.destroy(); {U}.craft=undefined; {U}.modal=false")
        await pg.evaluate("(()=>{ G.data.slots=G.data.slots.map(()=>null); for (const id of Object.keys(HERBS).filter(id=>ITEMS[id]).slice(0,25)) G.addItem(id,2); })()")
        await pg.evaluate(f"{U}.openBrew({Wd}.brewCtx())"); await pg.wait_for_timeout(300)
        print("brew scrollers:", await pg.evaluate(SC)); await shot(pg, "brew")
        await pg.evaluate(f"{U}.craft?.destroy(); {U}.craft=undefined; {U}.modal=false")
        # A stall.
        await pg.evaluate(f"{U}.openStall('cloth','Gorgo')"); await pg.wait_for_timeout(300)
        print("stall scrollers:", await pg.evaluate(SC)); await shot(pg, "stall")
        await pg.evaluate(f"{U}.closeMarket()")
        # A talk with 14 choices.
        await pg.evaluate(f"{U}.showTalk('Many choices','a test','Pick one.', Array.from({{length:13}},(_,i)=>({{label:'Choice '+(i+1), fn:()=>{{window._picked=i+1}}}})))"); await pg.wait_for_timeout(300)
        print("talk scrollers:", await pg.evaluate(SC)); await shot(pg, "talk")
        await pg.mouse.move(300, 560); await pg.mouse.wheel(0, 3000); await pg.wait_for_timeout(200)
        await pg.evaluate(f"""(()=>{{ const c={U}.children.list.filter(c=>c.type==='Container').find(c=>c.list.some(o=>o.text==='13.  Choice 13')); c.list.find(o=>o.text==='13.  Choice 13').emit('pointerdown'); }})()""")
        print("picked:", await pg.evaluate("window._picked")); await pg.evaluate(f"{U}.closeTalk()")
        # Wonders with 12 things.
        await pg.evaluate("(()=>{ G.data.slots=G.data.slots.map(()=>null); for (const id of ['axe','sickle','mattock','hoe','spear','sword','Kopis','Club','Labrys','Kynee','LeatherShirt','Greaves','Aspis']) G.addItem(id,1); G.data.wonders.known=['keen','warding']; })()")
        await pg.evaluate(f"{U}.openWonders({Wd}.wonderCtx('home'))"); await pg.wait_for_timeout(300)
        print("wonder scrollers:", await pg.evaluate(SC)); await shot(pg, "wonders")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
