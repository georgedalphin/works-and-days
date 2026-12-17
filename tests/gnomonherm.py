"""Kronos' gnomon and the herm of Hermes (Dec 17). The bed offers only sleep; the workbench makes the gnomon (40 Stone, 12
Obsidian); the herm refused below Hermes +6, its hard roll (spoiled at a roll the usual need would pass; made at 1); both
placed on the farm; the gnomon's menu (Chronos, and Aion once a month has passed) and a day in routine from it; the map from
the tab is no road; the herm's map is, and a click carries you to the village herm. Shots gnomonherm_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Fa = "game.scene.getScene('Farm')"
async def to_farm(pg):
    await pg.evaluate("(()=>{ G.data.scene='Farm'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('Farm'); })()")
    for _ in range(60):
        await pg.wait_for_timeout(300)
        if await pg.evaluate(f"game.scene.isActive('Farm') && !!{Fa}.player?.active"): break
    await pg.wait_for_timeout(1000)
async def click_cell(pg, gx, gy):
    xy = await pg.evaluate(f"(()=>{{ const [x, y] = {U}.mapCell({gx}, {gy}), r = game.canvas.getBoundingClientRect(), k = r.width / game.canvas.width; return [r.left + x * k, r.top + y * k]; }})()")
    await pg.mouse.click(xy[0], xy[1]); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.data.day = 20; G.data.clock = 2; G.data.fatigue = 0; G.data.herms = {'0,1': {x: 300, y: 300, scene: 'Village'}}; })()")
        await to_farm(pg)
        # the bed
        await pg.evaluate("(()=>{ G.data.scene='House'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('House'); })()"); await pg.wait_for_timeout(4000)
        await pg.evaluate("game.scene.getScene('House').askSleep()")
        bed = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print("bed:", bed)
        if any("Chronos" in l or "Aion" in l for l in bed): bad.append("bed still offers Chronos/Aion")
        await pg.evaluate(f"{U}.closeTalk()")
        await to_farm(pg)
        # making them
        res = await pg.evaluate(f"""(()=>{{ const u={U}; const R=window.RECIPES; G.essence={{...G.essenceMax}}; G.data.fatigue=0;
          const g=R.find(r=>r.out==='KronosGnomon'), h=R.find(r=>r.out==='HermesHerm'); const out={{}};
          G.addItem('Stone', 40); G.addItem('Obsidian', 12); window.CRAFT_SURE=true; u.makeRecipe(g); out.gnomon=G.count('KronosGnomon')+' made; stone left '+G.count('Stone');
          G.data.favor.Hermes=4; G.addItem('Marble', 16); G.addItem('NativeSilver', 2); u.makeRecipe(h); out.favor4=window._log.slice(-1)[0]+' | marble '+G.count('Marble');
          G.data.favor.Hermes=7; window.CRAFT_SURE=false; G.data.aretai.Techne=6; window.CRAFT_ROLL=12; G.essence={{...G.essenceMax}}; G.data.fatigue=0; u.makeRecipe(h); out.hardFail=window._log.slice(-1)[0]+' | marble '+G.count('Marble');
          G.addItem('Marble', 8); G.addItem('NativeSilver', 1); window.CRAFT_ROLL=9; G.essence={{...G.essenceMax}}; G.data.fatigue=0; u.makeRecipe(h); out.roll9=window._log.slice(-1)[0].slice(-60)+' | herms '+G.count('HermesHerm');
          G.addItem('Marble', 8); G.addItem('NativeSilver', 1); window.CRAFT_ROLL=1; G.essence={{...G.essenceMax}}; G.data.fatigue=0; u.makeRecipe(h); out.roll1='herms '+G.count('HermesHerm');
          window.CRAFT_ROLL=undefined; window.CRAFT_SURE=true; return out; }})()""")
        for k, v in res.items(): print(f"  {k}: {v}")
        # place both
        await pg.evaluate(f"""(()=>{{ const s={Fa}; const tx=Math.floor(s.player.x/16), ty=Math.floor(s.player.y/16);
            G.data.placed.push({{id:'KronosGnomon', where:'farm', x:tx+3, y:ty}}); G.data.placed.push({{id:'HermesHerm', where:'farm', x:tx-3, y:ty}});
            G.removeItem('KronosGnomon',1); G.removeItem('HermesHerm',1); s.scene.restart(); }})()""")
        await pg.wait_for_timeout(5000)
        labs = await pg.evaluate(f"{Fa}.targets.map(t=>t.label).filter(l=>/gnomon|herm of Hermes/i.test(l))"); print("targets:", labs)
        await pg.evaluate(f"(()=>{{ const s={Fa}; const p=G.data.placed.find(p=>p.id==='KronosGnomon'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(p.x*16-40, p.y*16-6); }})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/gnomonherm_farm.png")
        await pg.evaluate(f"(()=>{{ const s={Fa}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        # the gnomon
        await pg.evaluate(f"{Fa}.targets.find(t=>t.label===\"Kronos' gnomon\").act()")
        g = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print("gnomon day 20:", g)
        await pg.evaluate(f"{U}.closeTalk(); G.data.day = 25; G.data.month = (G.data.month+1)%12; 0")
        await pg.evaluate(f"{Fa}.targets.find(t=>t.label===\"Kronos' gnomon\").act()")
        g2 = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print("gnomon later:", g2)
        if not any("Chronos" in l for l in g) or not any("Aion" in l for l in g2): bad.append("gnomon menu")
        await pg.screenshot(path="/home/claude/test/gnomonherm_menu.png")
        await pg.evaluate(f"{U}.talkOpts.find(o=>/Chronos/.test(o.label)).fn()"); await pg.wait_for_timeout(500)
        d0 = await pg.evaluate("G.dayNumber")
        await pg.evaluate(f"{U}.runChronos({Fa}, 1)"); await pg.wait_for_timeout(6000)
        print("a day in routine from the gnomon:", (await pg.evaluate("G.dayNumber")) - d0, "day(s); now in", await pg.evaluate("G.data.scene"), "| active", await pg.evaluate("game.scene.getScenes(true).map(s=>s.scene.key).join(',')"))
        await pg.evaluate(f"{U}.closeTalk && {U}.closeTalk(); 0")
        await pg.evaluate("(()=>{ G.data.scene='Farm'; const s=game.scene.getScene('House'); s.leaving=false; s.goTo('Farm'); })()")
        for _ in range(60):
            await pg.wait_for_timeout(300)
            if await pg.evaluate(f"game.scene.isActive('Farm') && !!{Fa}.player?.active"): break
        await pg.wait_for_timeout(1000)
        # the map by its tab: no road without the herm; with it, the road from the map, out of doors anywhere
        await pg.evaluate("G.data.favor.Hermes = 7; G.data.hermDay = -1; G.data.clock = 2; G.data.fatigue = 0; window._hp = G.data.placed.filter(p=>p.id==='HermesHerm'); G.data.placed = G.data.placed.filter(p=>p.id!=='HermesHerm'); 0")
        await pg.evaluate(f"(()=>{{ const u={U}; u.closeTalk(); if (u.dawnPanel) u.dawnPanel.destroy?.(); u.modal=false; u.openMap(); }})()"); await pg.wait_for_timeout(900)
        await click_cell(pg, 0, 1); print("no herm built, map click on the village herm -> asked?", await pg.evaluate(f"!!({U}.talkLast && /carry you/.test({U}.talkLast.text||'') && {U}.talkPanel)"), "| footer:", await pg.evaluate("window._log.length"))
        await pg.evaluate(f"{U}.closeTabbed(); {U}.closeTalk(); G.data.placed.push(...window._hp); 0"); await pg.wait_for_timeout(300)
        await pg.evaluate("G.data.favor.Hermes = 4; 0"); await pg.evaluate(f"{Fa}.targets.find(t=>t.label==='The herm of Hermes').act()")
        print("herm at favor 4:", await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.evaluate("G.data.favor.Hermes = 7; 0")
        await pg.evaluate(f"(()=>{{ const u={U}; u.closeTalk(); if (u.dawnPanel) u.dawnPanel.destroy?.(); u.modal=false; u.openMap(); }})()"); await pg.wait_for_timeout(900)
        await pg.screenshot(path="/home/claude/test/gnomonherm_road.png")
        await click_cell(pg, 0, 1); print(" asked:", (await pg.evaluate(f"({U}.talkLast && {U}.talkLast.text) || ''"))[:120].replace("\n", " "))
        await pg.keyboard.press("y")
        for _ in range(60):
            await pg.wait_for_timeout(300)
            if await pg.evaluate("G.data.scene === 'Village' && game.scene.isActive('Village')"): break
        await pg.wait_for_timeout(1000)
        print(" carried to:", await pg.evaluate("G.data.scene"), "| hermDay set", await pg.evaluate("G.data.hermDay === G.dayNumber"))
        if await pg.evaluate("G.data.scene") != "Village": bad.append("road didn't carry")
        print("errors:", errs[:3]); print("BAD:", bad or "none"); await b.close()
asyncio.run(main())
