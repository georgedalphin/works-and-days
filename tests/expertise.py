"""Expertises: the creation page (shot), what reaches the save, practice (daily limit, level, the Arete's cap),
the hooks (study odds, songs, cooking, the bow, melee target), the G sheet (shot) and buying a level, an old save's archery."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U, Wd
from playwright.async_api import async_playwright
C = "game.scene.getScene('Creation')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(1000)
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        # A Hunting-trained Young Adult from the Library.
        await pg.evaluate(f"(()=>{{const c={C}; c.name='Kallias'; c.picks[3]=1; c.picks[1]=5; c.suggestAretai(); c.res={{Wealth:5,Health:4,Stealth:3}}; c.page='skills'; c.draw();}})()"); await pg.wait_for_timeout(300)
        print("pool", await pg.evaluate(f"{C}.exPool()"), "left", await pg.evaluate(f"{C}.exLeft()"), "block:", await pg.evaluate(f"{C}.pageBlock('skills')"))
        await pg.screenshot(path="/home/claude/test/ex_creation_empty.png")
        await pg.evaluate(f"{C}.suggestEx(); {C}.draw()"); await pg.wait_for_timeout(200)
        print("suggested:", await pg.evaluate(f"JSON.stringify({C}.exPts)"), "free Hunting:", await pg.evaluate(f"{C}.exFree('hunting')"), "left", await pg.evaluate(f"{C}.exLeft()"), "block:", repr(await pg.evaluate(f"{C}.pageBlock('skills')")))
        await pg.screenshot(path="/home/claude/test/ex_creation.png")
        await pg.evaluate(f"{C}.page='review'; {C}.draw()"); await pg.wait_for_timeout(200); await pg.screenshot(path="/home/claude/test/ex_review.png")
        await pg.evaluate(f"{C}.finish()")
        await pg.wait_for_function(f"{U}?.help", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{{window._log.push(t); s0(t)}}; 0")
        print("saved ex:", await pg.evaluate("JSON.stringify(G.data.ex.lv)"), "Kardia", await pg.evaluate("G.data.aretai.Kardia"), "ex(hunting)", await pg.evaluate("G.ex('hunting')"))
        # Practice: a day's limit, then a level, then the cap.
        r = await pg.evaluate("""(()=>{ const o=[]; G.data.aretai.Oikos=3; G.data.ex.lv.cooking=0; G.data.ex.pts.cooking=0;
          for(let i=0;i<10;i++) G.practice('cooking',1); o.push(['one day, 10 tries', G.data.ex.pts.cooking]);
          for(let d=0;d<8;d++){ G.data.day++; for(let i=0;i<5;i++) G.practice('cooking',1); }
          o.push(['8 more days', G.data.ex.lv.cooking, G.data.ex.pts.cooking]);
          G.practice('cooking',200,true); o.push(['taught 200 (Oikos 3: cap 2)', G.data.ex.lv.cooking, G.ex('cooking')]);
          G.data.aretai.Oikos=2; o.push(['Oikos falls to 2', G.ex('cooking')]); G.data.aretai.Oikos=3; return o; })()""")
        for x in r: print("  ", x)
        print("  messages:", [m for m in await pg.evaluate("window._log") if "Cooking" in m])
        # Hooks.
        h = await pg.evaluate(f"""(()=>{{ const o={{}}; const s={U};
          o.cook=[UIScene.cookSkill()]; G.data.ex.lv.cooking=0; o.cook.push(UIScene.cookSkill());
          G.data.aretai.Pneuma=6; const m={{id:'x',god:'Apollo',hard:0}}; G.data.ex.lv.music=0; o.song=[UIScene.songSkill(m)]; G.data.ex.lv.music=3; o.song.push(UIScene.songSkill(m));
          const ps=game.scene.getScenes(true).find(x=>x.spread); G.data.aretai.Ourania=6; G.data.ex.lv.archery=0; o.bow=[ps.spread(130).toFixed(1)]; G.data.ex.lv.archery=5; o.bow.push(ps.spread(130).toFixed(1));
          G.data.ex.lv.mercantile=0; o.buy=[charmBuy(100)]; G.data.aretai.Metis=6; G.data.ex.lv.mercantile=4; o.buy.push(charmBuy(100));
          return o; }})()""")
        print("hooks (without, with):", h)
        await pg.evaluate("G.data.aretai.Gnosis=6; G.data.ex.lv.zoology=3; G.data.lore.studied={}; window._log=[]")
        await pg.evaluate("window.study ? 0 : 0")
        # The sheet.
        await pg.evaluate("G.data.currencies.Ambrosia=8; G.data.aretai.Kratos=6"); await pg.keyboard.press("g"); await pg.wait_for_timeout(400)
        print("sheet open:", await pg.evaluate(f"{U}.sheet"))
        await pg.screenshot(path="/home/claude/test/ex_sheet.png")
        bought = await pg.evaluate(f"""(()=>{{ const t={U}.sheetPanel.list.filter(o=>o.text==='+1: 2 Ambrosia' && o.input); const i=EXPERTISES_IDX=0; t[0].emit('pointerdown'); return [G.data.currencies.Ambrosia, window._log.slice(-1)[0]]; }})()""")
        print("bought:", bought)
        await pg.keyboard.press("g"); await pg.wait_for_timeout(200); print("sheet closed:", await pg.evaluate(f"{U}.sheet === ''"))
        # An old save's archery practice.
        print("migrate archeryXp 140, Ourania 4:", await pg.evaluate("(()=>{ const d=JSON.parse(JSON.stringify(G.data)); delete d.ex; d.archeryXp=140; d.aretai.Ourania=4; const m=G.constructor.migrate(d); return JSON.stringify([m.ex.lv.archery, m.ex.pts.archery]); })()"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
