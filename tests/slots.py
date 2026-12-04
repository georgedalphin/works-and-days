"""Three lives and the settings: the title menu fresh; a life begun, saved and quit; the list of lives; a second life on
thread II; a third; New life with every thread full (the list, a second click to begin again); forgetting a life;
an old single save kept on thread I; the settings from the title (volumes into the sound, kept in the browser), and
from the pause menu (text size on the messages, screen shake off), closing back to the game."""
import asyncio
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"; T = "game.scene.getScene('Title')"
MENU = f"{T}.menu ? {T}.menu.list.filter(o=>o.text).map(o=>o.text.replace('❧','').trim()).join(' / ') : 'none'"
LIVES = f"{T}.lives ? {T}.lives.list.filter(o=>o.text).map(o=>o.text).join(' | ') : 'none'"
async def title(pg):
    await pg.wait_for_function(f"game.scene.isActive('Title') && {T}.menu", timeout=60000); await pg.wait_for_timeout(1200)
async def make_life(pg, name):
    await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(600)
    await pg.evaluate(f"(()=>{{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.name={name!r};c.finish();}})()")
    await pg.wait_for_function(f"{U}?.help && game.scene.getScenes(true).some(s=>s.player)", timeout=60000); await pg.wait_for_timeout(1500)
    await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; {U}.quitToTitle(true)")
    await title(pg)
async def pick_menu(pg, starts):
    await pg.evaluate(f"(()=>{{ const t={T}.menu.list.find(o=>o.text&&o.text.replace('❧','').trim().startsWith({starts!r})); t.emit('pointerdown'); }})()"); await pg.wait_for_timeout(500)
async def click_life(pg, i, forget=False):
    await pg.evaluate(f"""(()=>{{ const L={T}.lives.list; if ({str(forget).lower()}) {{ const f=L.filter(o=>o.text==='forget'); const rows=L.filter(o=>o.text&&/^I+\\./.test(o.text)); const y=rows[{i}].y; f.find(o=>Math.abs(o.y-y)<4).emit('pointerdown'); }} else {{ const boxes=L.filter(o=>o.type==='Rectangle'&&o.input); boxes[{i}].emit('pointerdown'); }} }})()"""); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e) + " @ " + (e.stack or "")[:400]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await title(pg)
        print("fresh menu:", await pg.evaluate(MENU))
        await pick_menu(pg, "New life"); await make_life(pg, "Alkimos")
        print("after one life:", await pg.evaluate(MENU))
        await pick_menu(pg, "Your lives"); print("lives:", await pg.evaluate(LIVES))
        await pg.screenshot(path="/home/claude/test/slots_lives.png")
        await click_life(pg, 1); await make_life(pg, "Chloe")
        print("slot now", await pg.evaluate("GameState.slot") if False else await pg.evaluate("localStorage.getItem('worksanddays.lastSlot')"), "| menu:", await pg.evaluate(MENU))
        await pick_menu(pg, "New life"); await make_life(pg, "Daphne")
        await pick_menu(pg, "New life"); print("all full, New life:", (await pg.evaluate(LIVES))[:300])
        await click_life(pg, 0); print("first click on I:", [t for t in (await pg.evaluate(LIVES)).split(" | ") if "Begin again" in t or "lost" in t][:1])
        await click_life(pg, 0); await pg.wait_for_timeout(300); print("second click -> creation:", await pg.evaluate("game.scene.isActive('Creation')"), "| thread I kept?", await pg.evaluate("!!localStorage.getItem('worksanddays.save.v1')"))
        await make_life(pg, "Eudoxia")
        await pick_menu(pg, "Your lives"); await click_life(pg, 2, True); await click_life(pg, 2, True)
        print("after forgetting III:", (await pg.evaluate(LIVES))[:320])
        await pg.evaluate(f"{T}.closeLives()")
        # Settings from the title.
        await pick_menu(pg, "Settings"); await pg.wait_for_timeout(400)
        print("settings open:", await pg.evaluate("game.scene.isActive('Settings')"), "| title keys off:", await pg.evaluate(f"!{T}.input.keyboard.enabled"))
        await pg.screenshot(path="/home/claude/test/slots_settings.png")
        await pg.keyboard.press("ArrowDown"); await pg.keyboard.press("ArrowLeft"); await pg.keyboard.press("ArrowLeft")  # music 8 -> 6
        print("stored:", await pg.evaluate("localStorage.getItem('worksanddays.settings')"), "| music gain", await pg.evaluate("SOUND.vol.music ? SOUND.vol.music.gain.value.toFixed(2) : 'none'"))
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        print("closed:", not await pg.evaluate("game.scene.isActive('Settings')"), "| title keys back:", await pg.evaluate(f"{T}.input.keyboard.enabled"))
        # Into a life, the pause menu's settings.
        await pick_menu(pg, "Continue")
        await pg.wait_for_function(f"{U}?.help && game.scene.getScenes(true).some(s=>s.player)", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; {U}.openPause()"); await pg.wait_for_timeout(200)
        print("pause:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"))
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label==='Settings').fn()"); await pg.wait_for_timeout(400)
        for k in ["ArrowDown"] * 4: await pg.keyboard.press(k)
        await pg.keyboard.press("ArrowRight"); await pg.keyboard.press("ArrowDown"); await pg.keyboard.press("ArrowRight")
        print("text and shake:", await pg.evaluate("JSON.parse(localStorage.getItem('worksanddays.settings'))"), "| message font", await pg.evaluate(f"{U}.log[0].style.fontSize"))
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        print("back in game: modal", await pg.evaluate(f"{U}.modal"), "| shake now", await pg.evaluate("(()=>{const c=game.scene.getScenes(true).find(s=>s.player).cameras.main; c.shake(300,0.01); return c.shakeEffect.isRunning;})()"))
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
