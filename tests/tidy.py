"""Organizing: shift-click splits (pack and chest), stacks join, Put away matching, Sort; the chest needs no copper; shelves of wood (12 places) placed, opened, counted at home."""
import asyncio, json
from playwright.async_api import async_playwright
import sys; sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, U
SHIFT = "{event:{shiftKey:true}}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); print("setup ok", flush=True)
        await pg.evaluate("game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')"); await pg.wait_for_function("game.scene.isActive('Farm')", timeout=60000); await pg.wait_for_timeout(1500)
        pk = "G.data.slots.map((s,i)=>s?`${i}:${s.id}x${s.qty}`:'').filter(Boolean).join(' ')"
        print("recipes:", await pg.evaluate("JSON.stringify(window.RECIPES.filter(r=>r.out==='Chest'||r.out==='Shelves').map(r=>[r.out,r.needs]))"))
        await pg.evaluate("G.data.slots.fill(null, 6); G.addItem('Wood', 30); G.addItem('Stone', 9); G.addItem('Fiber', 4); 0")
        print("pack:", await pg.evaluate(pk))
        # inventory: shift-click splits
        await pg.evaluate(f"{U}.toggleInventory()"); await pg.wait_for_timeout(300)
        wi = await pg.evaluate("G.data.slots.findIndex(s=>s&&s.id==='Wood')")
        await pg.evaluate(f"{U}.inv.cells[{wi}].bg.emit('pointerdown', {SHIFT})"); print("split wood:", await pg.evaluate(pk))
        j = await pg.evaluate("G.data.slots.findIndex((s,i)=>s&&s.id==='Wood'&&i!=%d)" % wi)
        await pg.evaluate(f"{U}.inv.cells[{j}].bg.emit('pointerdown', {{event:{{}}}}); {U}.inv.cells[{wi}].bg.emit('pointerdown', {{event:{{}}}})"); print("joined back:", await pg.evaluate(pk))
        await pg.screenshot(path="/home/claude/test/tidy_inv.png"); await pg.evaluate(f"{U}.toggleInventory()")
        # make shelves and a chest (no copper)
        r = await pg.evaluate(f"(()=>{{ const out=[]; for (const id of ['Shelves','Chest']) {{ G.essence={{...G.essenceMax}}; G.data.fatigue=0; {U}.makeRecipe(window.RECIPES.find(r=>r.out===id)); out.push(G.count(id)); }} return out; }})()")
        print("made shelves, chest:", r, "copper:", await pg.evaluate("G.count('Copper')"))
        # place the shelves beside you
        await pg.evaluate("(()=>{const s=game.scene.getScene('Farm'); const tx=Math.floor(s.player.x/16)+1, ty=Math.floor(s.player.y/16); s.clearObject?.(tx,ty); const p={id:'Shelves',where:'farm',x:tx,y:ty,store:Array(12).fill(null)}; G.data.placed.push(p); s.spawnPlaced(p); window._sh=p;})()")
        await pg.wait_for_timeout(300)
        lab = await pg.evaluate("game.scene.getScene('Farm').targets.filter(t=>/shelves/.test(t.label)).map(t=>t.label)")
        print("target:", lab)
        await pg.evaluate("game.scene.getScene('Farm').targets.find(t=>/shelves/.test(t.label)).act()"); await pg.wait_for_timeout(300)
        print("open?", await pg.evaluate(f"[!!{U}.chestOf, !!{U}.market, !!{U}.dialog, !!{U}.loreBook, !!{U}.craft, {U}.talkPanel ? 'talk' : '']"))
        if not await pg.evaluate(f"!!{U}.chestOf"): await pg.evaluate(f"{U}.closeTalk?.(); {U}.craft?.destroy?.(); {U}.craft = undefined; {U}.openChest(window._sh, 'The shelves')")
        # put some stone on the shelves, then 'put away matching' for the rest, split on the shelf, sort
        si = await pg.evaluate("G.data.slots.findIndex(s=>s&&s.id==='Stone')")
        await pg.evaluate(f"(()=>{{ const sh=window._sh.store; {U}.chestOf.store; G.data.slots[{si}].qty=9; const t=G.data.slots.findIndex(s=>!s); G.data.slots[t]={{id:'Stone',qty:5}}; 0; }})()")
        await pg.evaluate(f"{U}.chestOf.store[0] = {{id:'Stone', qty:1}}; {U}.chestOf.store[3] = {{id:'Wood', qty:2}}; {U}.chestOf.store[5] = {{id:'Stone', qty:3}}; {U}.buildChest()")
        print("before:", await pg.evaluate(pk), "| shelf:", await pg.evaluate("JSON.stringify(window._sh.store.map(s=>s&&s.id+s.qty))"))
        btns = await pg.evaluate(f"{U}.chestPanel.list.filter(o=>o.text&&o.input).map(o=>o.text)"); print("buttons:", btns)
        await pg.evaluate(f"{U}.chestPanel.list.find(o=>o.text==='[ Put away matching ]').emit('pointerdown')")
        print("after put away:", await pg.evaluate(pk), "| shelf:", await pg.evaluate("JSON.stringify(window._sh.store.map(s=>s&&s.id+s.qty))"))
        await pg.evaluate(f"{U}.chestPanel.list.find(o=>o.text==='[ Sort ]').emit('pointerdown')")
        print("sorted:", await pg.evaluate("JSON.stringify(window._sh.store.map(s=>s&&s.id+s.qty))"))
        # shift-click the first shelf box (boxes are rectangles with input, in order: shelf then pack)
        await pg.evaluate(f"{U}.chestPanel.list.filter(o=>o.type==='Rectangle'&&o.input)[0].emit('pointerdown', {SHIFT})")
        print("split on the shelf:", await pg.evaluate("JSON.stringify(window._sh.store.map(s=>s&&s.id+s.qty))"))
        await pg.screenshot(path="/home/claude/test/tidy_shelves.png")
        print("homeStock Stone (pack + shelves):", await pg.evaluate("[game.scene.getScene('Farm').homeStock?.('Stone'), G.count('Stone')]"))
        await pg.evaluate(f"{U}.closeChest()")
        print("pick up full shelves:", await pg.evaluate("(()=>{ const t=game.scene.getScene('Farm').targets.find(t=>/shelves/.test(t.label)); return t?.alt ? 'alt' : 'n/a'; })()"))
        await pg.evaluate("(()=>{const s=game.scene.getScene('Farm'); s.cameras.main.setZoom(4); s.cameras.main.startFollow(s.player);})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/tidy_farm.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
