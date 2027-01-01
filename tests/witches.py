"""Jan 1: Circe (lover, island wife, Circe's Changing and her wand) and Medea (the Lulling, coming away, moods and jealousy, the Cauldron, her revenge)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from holy import opt, said
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def labels(pg): return await pg.evaluate(f"({U}.talkOpts||[]).map(o=>o.label)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        # ---- Circe
        await pg.evaluate("G.data.circe = { swine: 0, rel: 9, sworn: 1 }; G.data.lifeStage = 4; 0")
        await pg.evaluate(f"{Wd}.circeTalk()"); L = await labels(pg); print("circe:", L)
        await opt(pg, "Go up with her"); await opt(pg, "Ask her to be your wife"); print("  ", (await said(pg))[:120])
        await opt(pg, "Ask her to teach you how she changes men")
        r = await pg.evaluate("[G.data.circe.lover>0, G.data.circe.wed, G.data.arts.includes('metamorphosis'), G.count('CirceWand')]"); print("  circe:", r)
        if not all(r): bad.append("circe")
        await pg.evaluate(f"{U}.closeTalk()")
        # Circe's Changing on a brigand.
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.makeCreatureAt('brigand', s.player.x+40, s.player.y); const txt=s.artDone('metamorphosis'); return [s.animals.includes(a), s.animals.some(b=>b.kind==='boar' && b.appeased), txt.slice(0,90)]; }})()""")
        print("changing:", r)
        if r[0] or not r[1]: bad.append("changing")
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.makeCreatureAt('wolf', s.player.x+50, s.player.y); const txt=s.artDone('lulling'); return [a.sleepT, txt.slice(0,60)]; }})()"""); print("lulling:", r)
        if not r[0]: bad.append("lulling")
        r = await pg.evaluate(f"(()=>{{ G.data.vitality=3; const t={Wd}.artDone('cauldron'); return [G.data.vitality, t.slice(0,60)]; }})()"); print("cauldron:", r)
        # ---- Medea
        await pg.evaluate("G.npcRec('medea').rel = 4; G.data.colchis = { task: 'done' }; 0")
        await pg.evaluate(f"{Wd}.medeaTalk()"); print("medea:", await labels(pg))
        await opt(pg, "Ask her how she would lull")
        await pg.evaluate("G.npcRec('medea').rel = 7; 0"); await pg.evaluate(f"{U}.closeTalk(); {Wd}.medeaTalk()"); await opt(pg, "Ask Medea to come away"); await opt(pg, "Travel with me")
        r = await pg.evaluate("[G.data.arts.includes('lulling'), (G.data.friends||[]).some(f=>f.id==='medea'), G.data.colchis.shut]"); print("  medea joined:", r)
        if not all(r): bad.append("medea join")
        # Home: jealousy, then a mood.
        await pg.evaluate(f"{U}.closeTalk(); G.data.colchis.jealous = {{ day: G.dayNumber, name: 'Eudora' }}; G.data.clock=3; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=90000); await pg.wait_for_timeout(4500)
        print("jealous:", (await said(pg))[:140], await labels(pg))
        await opt(pg, "Swear by Hecate")
        await pg.evaluate(f"{U}.closeTalk(); G.data.colchis.medeaDay = -1; window.MEDEA_MOOD = 1; {F}.medeaMood()"); print("mood:", (await said(pg))[:160])
        await pg.evaluate(f"{U}.closeTalk(); G.npcRec('medea').rel = 10; {F}.talkToFriend(G.data.friends.find(f=>f.id==='medea'))"); print("friend opts:", await labels(pg))
        await opt(pg, "Ask her to teach you the cauldron"); print("  cauldron learned:", await pg.evaluate("G.data.arts.includes('cauldron')"))
        # Cast her off.
        await pg.evaluate("G.data.crops['9,9'] = { id: 'Wheat', planted: G.dayNumber, growth: 1, watered: -1, withered: false }; 0")
        await pg.evaluate(f"{U}.closeTalk(); {F}.talkToFriend(G.data.friends.find(f=>f.id==='medea'))"); await opt(pg, "Part ways")
        await pg.keyboard.press("y"); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("[G.data.colchis.scorned, G.data.crops['9,9'].withered, (G.data.friends||[]).some(f=>f.id==='medea')]"); print("scorned:", r, (await said(pg))[:100])
        if not r[0] or not r[1] or r[2]: bad.append("scorn")
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
asyncio.run(main())
