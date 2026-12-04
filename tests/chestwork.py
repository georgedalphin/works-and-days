"""Work from the chests close by: a chest on the farm beside you holds herbs, food, fresh laurel, copper and oil; with
an empty pack, the mortar, the pot, the weaving and a wonder (Keen Edge) see them and take from them; a rite's
component too."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e) + " " + (e.stack or "")[:300]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
        await pg.wait_for_function(f"{U}?.help", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=60000); await pg.wait_for_timeout(2500)
        await pg.evaluate(f"""(()=>{{ const s={F}; const st=Array(20).fill(null); const put=(id,qty,q)=>{{ st[st.indexOf(null)]={{id,qty,...(q?{{q}}:{{}})}}; }};
          put('Yarrow',3); put('Sage',2); put('Meat',2); put('Wheat',3); put('Laurel',2); put('Copper',2); put('OliveOil',2); put('Honey',2);
          G.data.placed.push({{id:'Chest', where:'farm', x:Math.floor(s.player.x/16)+1, y:Math.floor(s.player.y/16), store:st}});
          G.data.slots=G.data.slots.map(()=>null); G.markFresh('Laurel'); G.data.fatigue=0; G.essence={{...G.essenceMax}};
          G.pharm.taught=true; G.data.weaveTaught=true; G.data.wonders.known=['keen']; window._chest=st; }})()""")
        ui = U
        print("near chests:", await pg.evaluate(f"{ui}.nearChests().length"), "| Yarrow near", await pg.evaluate(f"{ui}.countNear('Yarrow')"))
        # The mortar.
        await pg.evaluate(f"{ui}.openBrew({F}.brewCtx())"); await pg.wait_for_timeout(300)
        rows = await pg.evaluate(f"{ui}.children.list.filter(c=>c.type==='Container').flatMap(c=>c.list).filter(o=>o.text&&/Yarrow|Sage/.test(o.text)).map(o=>o.text).join(' | ')")
        print("mortar shows:", rows[:160])
        await pg.evaluate(f"(()=>{{ const u={ui}; u.mortar=[{{id:'Yarrow',q:1}},{{id:'Yarrow',q:1}}]; u.brew(); }})()"); await pg.wait_for_timeout(200)
        print("brewed: yarrow left in the chest", await pg.evaluate("window._chest.filter(s=>s&&s.id==='Yarrow').reduce((n,s)=>n+s.qty,0)"), "| remedy in pack", await pg.evaluate("G.data.slots.filter(s=>s&&s.id.startsWith('pharm_')).map(s=>s.id+' x'+s.qty).join(',')"))
        await pg.evaluate(f"{ui}.craft?.destroy(); {ui}.craft=undefined; {ui}.modal=false; G.data.fatigue=0; G.essence={{...G.essenceMax}}")
        # The pot.
        await pg.evaluate(f"{ui}.openCook('campfire')"); await pg.wait_for_timeout(300)
        print("pot shows:", await pg.evaluate(f"{ui}.children.list.filter(c=>c.type==='Container').flatMap(c=>c.list).filter(o=>o.text&&/^(Meat|Wheat|Honey) /.test(o.text)).map(o=>o.text).join(' | ')"))
        await pg.evaluate(f"(()=>{{ const u={ui}; u.pot=['Meat','Wheat']; u.cook(); }})()"); await pg.wait_for_timeout(200)
        print("cooked: meat left in the chest", await pg.evaluate("window._chest.filter(s=>s&&s.id==='Meat').reduce((n,s)=>n+s.qty,0)"), "| dish in pack", await pg.evaluate("G.data.slots.filter(s=>s).map(s=>s.id).join(',')"))
        await pg.evaluate(f"{ui}.craft?.destroy(); {ui}.craft=undefined; {ui}.modal=false; G.data.fatigue=0; G.essence={{...G.essenceMax}}")
        # Weaving a laurel crown.
        await pg.evaluate(f"{ui}.openWeave({F}.weaveCtx())"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"(()=>{{ const u={ui}; u.weaveKind='crown'; u.weaveSel=['laurel']; u.weave(); }})()"); await pg.wait_for_timeout(200)
        print("wove: laurel left in the chest", await pg.evaluate("window._chest.filter(s=>s&&s.id==='Laurel').reduce((n,s)=>n+s.qty,0)"), "| crown", await pg.evaluate("JSON.stringify(G.data.crown?.mats ?? null)"))
        await pg.evaluate(f"{ui}.craft?.destroy(); {ui}.craft=undefined; {ui}.modal=false; G.data.fatigue=0; G.essence={{...G.essenceMax}}")
        # A wonder: Keen Edge on the axe, from the chest's copper and oil.
        await pg.evaluate("G.addItem('axe',1)")
        await pg.evaluate(f"{ui}.openWonders({F}.wonderCtx('home'))"); await pg.wait_for_timeout(300)
        plan = await pg.evaluate("JSON.stringify((()=>{ const p=window.UIScene.wonderPlan(window.WONDERS.keen, game.scene.getScene('Farm').wonderCtx('home'), ''); return {have:p.haveComps, comps:p.comps}; })())")
        print("keen edge plan:", plan)
        await pg.evaluate(f"(()=>{{ const u={ui}; u.wSel='axe'; u.wWid='keen'; u.beginWonder(); }})()"); await pg.wait_for_timeout(300)
        print("worked: copper left", await pg.evaluate("window._chest.filter(s=>s&&s.id==='Copper').reduce((n,s)=>n+s.qty,0)"), "oil left", await pg.evaluate("window._chest.filter(s=>s&&s.id==='OliveOil').reduce((n,s)=>n+s.qty,0)"), "| on the axe", await pg.evaluate("JSON.stringify(G.data.wonders.on.axe ?? null)"))
        await pg.evaluate(f"{ui}.craft?.destroy(); {ui}.craft=undefined; {ui}.modal=false")
        # A rite's component from the chest.
        print("rite component honey from the chest:", await pg.evaluate("window.UIScene.compHave({item:'Honey'})"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
