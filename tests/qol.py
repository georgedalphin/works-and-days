"""Quality of life (Dec 16): right-click takes one from a stack (and the pack stays open), shift-click asks how many
(type a number, Enter); the chest moves one / as many as you say; autosave writes the day so far (and every change of
place saves); the great water jar from the kiln holds 40; the village herm takes a stone for Hermes by day."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        # the pack: right-click (a real mouse click on the cell)
        await pg.evaluate(f"(()=>{{ G.data.slots[12] = {{ id: 'Stone', qty: 10 }}; G.data.slots[13] = null; G.data.slots[14] = null; G.data.slots[15] = null; for (let i = 16; i < G.data.slots.length; i++) G.data.slots[i] = null; {U}.toggleInventory(); }})()")
        await pg.wait_for_timeout(400)
        def cell(i): return f"(()=>{{ const c = {U}.inv.cells[{i}].bg, r = game.canvas.getBoundingClientRect(), k = r.width / game.scale.width; return [r.left + (c.x + c.width / 2) * k, r.top + (c.y + c.height / 2) * k]; }})()"
        x, y = await pg.evaluate(cell(12))
        await pg.mouse.click(x, y, button="right"); await pg.wait_for_timeout(200)
        r = await pg.evaluate(f"[!!{U}.inv, {U}.held, G.data.slots[12]?.qty, {U}.held !== null ? G.data.slots[{U}.held]?.qty : null]")
        print("right-click a stack of 10 (pack open, held slot, left, held qty):", r)
        if r[0] is not True or r[2] != 9 or r[3] != 1: bad.append("right-click take one: " + str(r))
        x2, y2 = await pg.evaluate(cell(15))
        await pg.mouse.click(x2, y2); await pg.wait_for_timeout(200)
        r = await pg.evaluate(f"[G.data.slots[15]?.qty, {U}.held]"); print(" ...and click an empty place: it goes down there:", r)
        # holding a stack, right-click puts down one at a time
        await pg.mouse.click(x, y); await pg.wait_for_timeout(150)
        await pg.mouse.click(x2, y2, button="right"); await pg.wait_for_timeout(150)
        await pg.mouse.click(x2, y2, button="right"); await pg.wait_for_timeout(150)
        r = await pg.evaluate(f"[G.data.slots[12]?.qty, G.data.slots[15]?.qty, {U}.held, !!{U}.inv]"); print(" holding the 9, right-click twice on the 1:", r)
        if r[:2] != [7, 3]: bad.append("put down one: " + str(r))
        await pg.mouse.click(x, y); await pg.wait_for_timeout(150)  # set it back down
        # shift-click: how many?
        await pg.keyboard.down("Shift"); await pg.mouse.click(x, y); await pg.keyboard.up("Shift"); await pg.wait_for_timeout(300)
        ask = await pg.evaluate(f"!!{U}.countAsk"); print(" shift-click: asked how many:", ask)
        await pg.screenshot(path=SHOT + "qol_count.png")
        await pg.keyboard.press("4"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        r = await pg.evaluate(f"[G.data.slots[12]?.qty, {U}.held !== null ? G.data.slots[{U}.held]?.qty : null, !!{U}.inv, !!{U}.countAsk]"); print(" typed 4, Enter (left, held, pack open, box open):", r)
        if r[:2] != [3, 4] or not r[2] or r[3]: bad.append("shift count: " + str(r))
        await pg.evaluate(f"{U}.held = null; {U}.toggleInventory(); 0"); await pg.wait_for_timeout(200)
        # the chest: one, and as many as you say (the store directly)
        m = await pg.evaluate("(()=>{ const UI = game.scene.getScene('UI').constructor; const from = [{ id: 'Wood', qty: 12 }, null], to = [null, null, null]; UI.moveSome(from, 0, to, 1); const a = [from[0]?.qty, to[0]?.qty]; UI.moveSome(from, 0, to, 5); return [a, [from[0]?.qty, to[0]?.qty]]; })()")
        print("chest: move one, then five:", m)
        if m != [[11, 1], [6, 6]]: bad.append("chest moves: " + str(m))
        # autosave
        a = await pg.evaluate(f"(()=>{{ G.data.clock = 5.25; const t0 = performance.now(); {U}.autosave(); const ms = performance.now() - t0; const raw = Object.keys(localStorage).map(k => localStorage.getItem(k)).find(v => v && v.includes(String.fromCharCode(34) + 'clock' + String.fromCharCode(34) + ':5.25')); return [!!raw, raw ? raw.length : 0, Math.round(ms)]; }})()")
        print("autosave (written with the day so far, bytes, ms):", a)
        if not a[0]: bad.append("autosave")
        # the great jar
        j = await pg.evaluate(f"(()=>{{ G.addItem('Clay', 6); G.addItem('Fiber', 2); {U}.craftAt = 'kiln'; const R = {U}.constructor; const rec = window.RECIPES ? window.RECIPES.find(r=>r.upgrade && r.out==='jar') : null; return !!rec; }})()")
        print("the great jar recipe visible to the test:", j)
        await pg.evaluate(f"(()=>{{ {U}.openCraft('kiln'); }})()"); await pg.wait_for_timeout(300)
        lab = await pg.evaluate(f"{U}.craft ? {U}.craft.list?.map?.(r=>r.label ?? r.out) ?? null : null")
        txt = await pg.evaluate(f"(()=>{{ const out=[]; {U}.children.list.forEach(o=>{{ if (o.text) out.push(o.text); if (o.list) o.list.forEach(c=>{{ if (c.text) out.push(c.text); }}); }}); return out.filter(t=>/Great water jar/.test(t)); }})()")
        print(" at the kiln:", txt[:2])
        if not txt: bad.append("no great jar at the kiln")
        await pg.evaluate(f"{U}.closeCraft(); 0")
        await pg.evaluate("(()=>{ G.data.tools.jar = 2; })()")
        await pg.evaluate("(()=>{ const s = game.scene.getScene('Village'); })()")
        # the village herm
        await pg.evaluate("(()=>{ const s = game.scene.getScenes(true).find(s=>s.goTo); G.data.scene='Village'; s.goTo('Village'); })()"); await pg.wait_for_timeout(2500)
        h = await pg.evaluate("(()=>{ const s = game.scene.getScene('Village'); G.data.clock = 3; delete G.data.offered.herm; const f0 = G.favor('Hermes'); const t = s.targets.find(t=>t.label==='The herm'); if (!t) return 'no target'; t.act(); const f1 = G.favor('Hermes'); t.act(); return [f0, f1, G.favor('Hermes')]; })()")
        print("the village herm (favor before, after, after again):", h, "|", await pg.evaluate("window._log ? window._log.slice(-1)[0] : ''"))
        if h == "no target" or h[1] != h[0] + 1 or h[2] != h[1]: bad.append("herm: " + str(h))
        w = await pg.evaluate("(()=>{ const s = game.scene.getScene('Village'); G.data.jarWater = 0; s.useTool ? 0 : 0; return G.toolLevel('jar'); })()")
        # fill at the village well (the well's tiles: 16,14)
        f = await pg.evaluate("(()=>{ const s = game.scene.getScene('Village'); G.data.jarWater = 0; const fn = s.useAt || s.toolAt || s.applyTool; return typeof fn; })()")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
