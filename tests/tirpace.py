import asyncio
from playwright.async_api import async_playwright
U="game.scene.getScene('UI')"; F="game.scene.getScene('Farm')"; V="game.scene.getScene('Village')"; Wd="game.scene.getScene('Wild')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width":960,"height":640})
        errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480,320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("game.scene.isActive('Creation')"):
            await pg.evaluate("(()=>{const c=game.scene.getScene('Creation'); for(const a of Object.keys(c.aretai))c.aretai[a]=3; c.finish();})()"); await pg.wait_for_timeout(1800)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3; G.data.weather='clear'")
        await pg.evaluate("game.scene.getScene('House').goTo('Farm')"); await pg.wait_for_timeout(2500)
        texts = lambda: pg.evaluate(f"{U}.talkPanel ? {U}.talkPanel.list.filter(o=>o.type==='Text').map(o=>o.text) : []")
        click = lambda lab: pg.evaluate(f"(()=>{{const t={U}.talkPanel.list.find(o=>o.type==='Text'&&o.text.includes({lab!r})); if(!t) return 'NO '+{lab!r}+' in '+{U}.talkPanel.list.filter(o=>o.type==='Text').map(o=>o.text).join(' / '); t.emit('pointerdown'); return {U}.talkPanel.list.filter(o=>o.type==='Text').map(o=>o.text).join(' / '); }})()")
        talk = lambda: pg.evaluate(f"(()=>{{ {U}.closeTalk(); {F}.targets.find(t=>t.label&&(t.label.includes('Tiresias')||t.label.includes('old man'))).act(); return {U}.talkPanel.list.filter(o=>o.type==='Text').map(o=>o.text).join(' / '); }})()")
        # Walk up to him: he calls out.
        pos = await pg.evaluate(f"[{F}.tir.s.x, {F}.tir.s.y]"); print("he sits at", pos, "spot", await pg.evaluate("G.data.tir.spot"))
        await pg.evaluate(f"{F}.player.setPosition({pos[0]+20},{pos[1]+6}); {F}.tir.callAt=0"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/tir_call.png")
        print("first:", (await talk())[:300])
        await pg.screenshot(path="/home/claude/test/tir_intro.png")
        r = await click("Welcome him"); print("welcome:", r[:500])
        await pg.screenshot(path="/home/claude/test/tir_ask1.png")
        # 1: water
        print("not ready:", (await talk())[:200])
        await pg.evaluate("G.data.jarWater=3"); r = await talk(); print("ready opts:", r[-160:])
        print("done1:", (await click("Pour him a cup"))[:300], "| jar", await pg.evaluate("G.data.jarWater"))
        # 2: flowers (asked at once: the first three come straight away)
        print("ask2:", (await click("Ask if there's anything"))[:200])
        await pg.evaluate("G.addItem('Flowers',1)"); await talk(); print("done2:", (await click("Put the flowers"))[:200])
        # 3: till three, sow one (real code paths: setGround and plant)
        await click("Ask if there's anything")
        season = await pg.evaluate("G.month.season"); print("season", season)
        await pg.evaluate(f"(()=>{{const f={F}; for(const x of [28,29,30]) f.setGround(x,13,'tilled'); G.addItem('seed_Millet',2); G.addItem('seed_Mint',2); f.plant(28,13, G.month.season==='Summer'?'seed_Millet':'seed_Mint'); }})()")
        await pg.wait_for_timeout(300)
        print("journal line:", await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {U}.openJournal(); return {U}.talkPanel.list.filter(o=>o.type==='Text').map(o=>o.text)[2].split('\\n')[1]; }})()"))
        await pg.screenshot(path="/home/claude/test/tir_journal.png")
        day0 = await pg.evaluate("G.dayNumber")
        await talk(); print("done3:", (await click("Tell him"))[:240])
        # No waiting: on the same day, he asks the next thing at once, and so on through the whole round.
        print("same day, can ask?", await pg.evaluate(f"{U}.tirCanAsk()"))
        print("ask4:", (await click("Ask if there's anything"))[:200])
        N = await pg.evaluate("window.TIRESIAS ? window.TIRESIAS.length : 0")
        # hand in every later task the same day by forcing each check true (the steps' own checks are covered by tiresias.py)
        res = await pg.evaluate("""(()=>{ const u=game.scene.getScene('UI'), f=game.scene.getScene('Farm'), t=G.data.tir, out=[];
          for (let k=0;k<40 && window.TIRESIAS[t.step];k++){
            if (!u.tirCanAsk() && t.said!==t.step) { out.push('BLOCKED at '+t.step); break; }
            if (t.said!==t.step) u.tirAsk();
            const st=window.TIRESIAS[t.step], c0=st.check; st.check=()=>[true,'done'];
            u.closeTalk(); f.targets.find(x=>x.label&&(x.label.includes('Tiresias')||x.label.includes('old man'))).act();
            const o=u.talkOpts.find(o=>o.label.startsWith(st.give??'Tell him')) ?? u.talkOpts.find(o=>/^Tell him|^Give|^Pour|^Put|^Show|^Hand/.test(o.label));
            st.check=c0; if(!o){ out.push('no hand-in at '+t.step+': '+u.talkOpts.map(o=>o.label).join(' | ')); break; }
            o.fn(); out.push(t.step);
          } return out.join(','); })()""")
        print("handed in:", res, "of", N, "| days passed", (await pg.evaluate("G.dayNumber")) - day0)
        print("last words:", (await pg.evaluate(f"{U}.talkLast ? JSON.stringify({U}.talkLast).slice(0,200) : ''")))
        await pg.screenshot(path="/home/claude/test/tirpace_end.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
