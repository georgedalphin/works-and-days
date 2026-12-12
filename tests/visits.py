# Villagers who like you visit the farm: not below VISIT_REL; at 9 one comes up the road, waits, talks (a gift),
# ambles about saying kind things, and goes home; one a day.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Fa = "game.scene.getScene('Farm')"
opts = lambda pg: pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')")
last = lambda pg: pg.evaluate(f"{U}.talkLast?.text ?? ''")
async def pick(pg, pre):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({pre!r})); if(!o) throw new Error('no '+{pre!r}); o.fn();}})()"); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.entry='S'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fa}.player?.active", timeout=60000); await pg.wait_for_timeout(800)
        await pg.evaluate("G.data.clock=9; G.data.aretai.Logos=40; for (const id of ['theron','lykos','eudora','myrrhine']) G.npcRec(id).rel = 5; 0")
        await pg.evaluate(f"{Fa}.visitRollT = 0; window.VISIT_SURE='eudora'; 0"); await pg.wait_for_timeout(1500)
        print("rel 5:", await pg.evaluate(f"!!{Fa}.visitor"))
        await pg.evaluate(f"G.npcRec('eudora').rel = 9; {Fa}.visitRollT = 0; {Fa}.player.setPosition(24*16+8, 28*16); 0")
        for _ in range(40):
            await pg.wait_for_timeout(500)
            if await pg.evaluate(f"{Fa}.visitor?.phase === 'wait'"): break
        print("visitor:", await pg.evaluate(f"(()=>{{const V={Fa}.visitor; return V && [V.v.name, V.phase, V.gift, Math.round(V.w.sprite.x), Math.round(V.w.sprite.y)];}})()"), "| say:", await pg.evaluate("window._log.slice(-2)"))
        print("label:", await pg.evaluate(f"{Fa}.visitor.target.label"))
        await pg.evaluate(f"{Fa}.cameras.main.setZoom(4)"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/visit_arrive.png")
        await pg.evaluate(f"{Fa}.visitor.target.act()"); await pg.wait_for_timeout(300)
        print("hello:", await last(pg)); print("  opts:", await opts(pg))
        await pick(pg, "Sit and talk"); print("  talk:", (await last(pg))[:400])
        if "Accept" in await opts(pg):
            n0 = await pg.evaluate("JSON.stringify(G.data.slots.filter(Boolean).map(s=>s.id+':'+s.qty))")
            await pick(pg, "Accept"); print("  gift:", await last(pg))
        print("  opts after:", await opts(pg), "| phase", await pg.evaluate(f"{Fa}.visitor.phase"))
        await pg.evaluate(f"{U}.closeTalk(); window._said=[]; const w={Fa}.visitor.w, s0=w.say.bind(w); w.say=(t)=>{{window._said.push(t); s0(t)}}; 0")
        # amble: sample her distance from you and the bubbles
        ds = []
        for _ in range(20):
            await pg.wait_for_timeout(1000)
            ds.append(await pg.evaluate(f"(()=>{{const s={Fa}.visitor.w.sprite, p={Fa}.player; return Math.round(Math.hypot(s.x-p.x,s.y-p.y));}})()"))
        print("amble distances:", ds, "| said:", await pg.evaluate("window._said"))
        await pg.screenshot(path="/home/claude/test/visit_amble.png")
        await pg.evaluate(f"{Fa}.visitor.t = 999; 0"); await pg.wait_for_timeout(600)
        print("leaving:", await pg.evaluate(f"{Fa}.visitor?.phase"), await pg.evaluate(f"{Fa}.children.list.filter(o=>o.type==='Text' && o.depth===99990).map(o=>o.text)"))
        await pg.evaluate(f"{Fa}.visitor.t = 61; 0"); await pg.wait_for_timeout(800)
        print("gone:", await pg.evaluate(f"!{Fa}.visitor"), "| label gone:", await pg.evaluate(f"!{Fa}.targets.some(t=>/Eudora/.test(t.label))"))
        await pg.evaluate(f"{Fa}.visitRollT = 0; window.VISIT_SURE='eudora'; G.npcRec('theron').rel=9; 0"); await pg.wait_for_timeout(1500)
        print("again today:", await pg.evaluate(f"!!{Fa}.visitor"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
