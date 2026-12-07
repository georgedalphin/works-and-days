"""Chronos, days in routine: the bed before a week has passed (no routine yet) and after; the planning board with
routines learned (a ripe field, a flock, the hive, an axe, a mattock, Theron a friend); choosing until the Earth
runs out (the refusal); two days passed from the evening (what came in, the account, the date); a fox breaking the
run off at dusk (you're on the farm, the fox comes); a festival day stopping the run. Shots chronos_*.png."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from playwright.async_api import async_playwright
Hs = "game.scene.getScene('House')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e) + " " + (e.stack or "")[:300]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
        await pg.wait_for_function(f"{U}?.help && game.scene.isActive('House') && {Hs}.player", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=G.daylight+1.5")
        await pg.evaluate(f"{Hs}.askSleep()"); await pg.wait_for_timeout(200)
        print("day", await pg.evaluate("G.dayNumber"), "bed:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"), "|", (await pg.evaluate(f"{U}.talkLast.text")).split("\n")[-1])
        await pg.evaluate(f"{U}.closeTalk()")
        # A week on, with the work learned and things to do.
        await pg.evaluate("""(()=>{ G.data.day=9; Object.assign(G.data.tir.ev,{harvest:3,milk:3,hive:1,gather:6,chop:3,quarry:3,pray:3,study:3});
          G.data.crops['12,8']={id:'Millet',growth:6,dryNights:0,dryStreak:0,hourBonus:false,withered:false,picks:0}; G.data.crops['13,8']={id:'Mint',growth:2,dryNights:0,dryStreak:0,hourBonus:false,withered:false,picks:0}; G.data.crops['14,8']={id:'Millet',growth:1,dryNights:2,dryStreak:2,hourBonus:false,withered:true,picks:0};
          G.data.ground['12,8']='tilled'; G.data.ground['13,8']='tilled'; G.data.ground['14,8']='tilled';
          G.data.goats=[{name:'Aix',tint:0xffffff,affection:6,fed:true,pettedDay:-1,milkedDay:-1},{name:'Melia',tint:0xffffff,affection:3,fed:true,pettedDay:-1,milkedDay:-1,sheep:true,shornDay:-99}];
          G.data.hiveDay=-10; G.addItem('axe',1); G.addItem('mattock',1); G.addItem('Knife',1); G.addItem('Fiber',4); G.npcRec('theron').rel=3; G.learnTo('hare',1); G.learnTo('oak',1); window._p=JSON.stringify(G.essenceMax); })()""")
        print("essence pools:", await pg.evaluate("window._p"))
        await pg.evaluate(f"{Hs}.askSleep()"); await pg.wait_for_timeout(200)
        print("bed now:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"))
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Pass days')).fn()"); await pg.wait_for_timeout(300)
        rows = lambda: pg.evaluate(f"{U}.children.list.filter(c=>c.type==='Container').flatMap(c=>c.list).filter(o=>o.text&&/^[☐☑]/.test(o.text)).map(o=>o.text).join(' | ')")
        print("routines:", await rows())
        async def click(prefix):
            await pg.evaluate(f"(()=>{{ const t={U}.children.list.filter(c=>c.type==='Container').flatMap(c=>c.list).find(o=>o.text&&o.text.includes({prefix!r})&&/^[☐☑]/.test(o.text)); t.emit('pointerdown'); }})()"); await pg.wait_for_timeout(150)
        for r in ["Tend the fields", "Keep the flock", "Tend the hive", "Forage near home"]: await click(r)
        print("after four Earth routines:", await rows())
        print("refusal:", await pg.evaluate(f"{U}.chronosPanel.list.filter(o=>o.text&&o.text.startsWith('Not enough')).map(o=>o.text).join('')"))
        for r in ["Cut wood", "Visit Theron", "Pray at the household altar", "Study what you"]: await click(r)
        print("chosen:", await pg.evaluate("JSON.stringify(G.data.chronos.on)"))
        await pg.evaluate(f"(()=>{{ const t={U}.chronosPanel.list.find(o=>o.text==' 2 '); t.emit('pointerdown'); }})()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/home/claude/test/chronos_plan.png")
        d0 = await pg.evaluate("G.dayNumber")
        await pg.evaluate("Math.random = (r=>()=>r())(Math.random)")  # (no stub: just keeping the shape)
        await pg.evaluate(f"(()=>{{ G.data.goats.forEach(g=>g.fed=true); }})()")
        await pg.evaluate(f"(()=>{{ const t={U}.chronosPanel.list.find(o=>o.text&&o.text.startsWith('Pass ')); t.emit('pointerdown'); }})()"); await pg.wait_for_timeout(3500)
        print("days passed:", d0, "->", await pg.evaluate("G.dayNumber"), "| scene", await pg.evaluate("G.data.scene"))
        print("account:\n" + (await pg.evaluate(f"{U}.talkLast?.text ?? '(none)'"))[:1600])
        print("pack:", await pg.evaluate("G.data.slots.filter(s=>s).map(s=>s.id+' x'+s.qty).join(', ')"))
        await pg.screenshot(path="/home/claude/test/chronos_account.png")
        await pg.evaluate(f"{U}.closeTalk()")
        # The fox: one day with the fox certain (by trying until it comes).
        foxed = False
        for i in range(12):
            await pg.evaluate("G.data.clock=G.daylight+1.5; G.data.scene='House'")
            await pg.evaluate(f"(()=>{{ G.data.chronos.days=1; game.scene.getScene('UI').runChronos({Hs}, 1); }})()"); await pg.wait_for_timeout(2500)
            if await pg.evaluate("game.scene.isActive('Farm')"):
                foxed = True; break
            await pg.evaluate(f"{U}.closeTalk()")
            await pg.wait_for_function(f"game.scene.isActive('House') && {Hs}.player", timeout=30000)
        if foxed:
            await pg.wait_for_timeout(2500)
            print("fox run:", (await pg.evaluate(f"{U}.talkLast.text")).split("\n")[-1][:160], "| on the farm at", await pg.evaluate("G.data.clock.toFixed(1)"), "daylight", await pg.evaluate("G.daylight"), "| fox:", await pg.evaluate("!!game.scene.getScene('Farm').fox"))
            await pg.screenshot(path="/home/claude/test/chronos_fox.png")
        else: print("no fox in 12 days (8% a day)")
        # A festival tomorrow stops the run.
        f = await pg.evaluate("(()=>{ const f=villageFests()[0]; return f ? [f.month, f.day, f.name] : null; })()")
        if f:
            await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.month={f[0]}; G.data.day={f[1]}-1; G.data.clock=G.daylight+1.5; G.data.scene='House'; game.scene.getScene('UI').runChronos(game.scene.getScenes(true).find(s=>s.player), 3); }})()"); await pg.wait_for_timeout(3000)
            print("festival:", f[2], "| stopped:", [l for l in (await pg.evaluate(f"{U}.talkLast.text")).split("\n") if "keeps the" in l][:1], "| date", await pg.evaluate("G.data.day"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
