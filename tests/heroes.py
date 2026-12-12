"""The twelve ready-made lives at the start: the opening page (heroes_intro.png), Enter to the heroes (heroes_none.png),
each of the twelve applied (points all spent, its Aretai as the rules give them, its gift and gods), two detail shots,
the best three Aretai as the rules give them, the stage the default; then the Hunter begun: name page, review (heroes_review.png), and the life: Aretai, gift, kit, the save's hero."""
import asyncio
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
C = "game.scene.getScene('Creation')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e) + " " + (e.stack or "")[:300]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=SHOT + "heroes_intro.png")
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(400)
        print("page after Enter:", await pg.evaluate(f"{C}.page"))
        await pg.screenshot(path=SHOT + "heroes_none.png")
        for i in range(12):
            await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(150)
            r = await pg.evaluate(f"""(()=>{{ const c={C}; const h=window.HEROES[c.heroSel]; const fin=window.HERO_ARETAI.map(a=>c.aretai[a]+c.bonus(a));
              return [h.id, c.pointsLeft(), c.resLeft(), c.exLeft(), (fin.join(',')===h.aretai.join(',') ? 'aretai exact' : 'aretai DIFFER '+fin.join(',')), (()=>{{ const e=fin[0]+fin[1]+fin[2], w=fin[3]+fin[4]+fin[5], a=fin[6]+fin[7]+fin[8], f=fin[9]+fin[10]+fin[11]; return 'pools E'+e+' W'+w+' A'+a+' F'+f; }})(), 'stage '+c.stage, 'kit '+h.kit.map(([id,n])=>(window.HERO_ITEMS[id]?'':'MISSING ')+n+' '+id).join(', '), c.gift===h.gift ? 'gift ok' : 'gift '+c.gift, JSON.stringify(c.exPts), JSON.stringify(c.res)]; }})()""")
            print(" ", r)
            if r[0] in ("hunter", "priest"): await pg.screenshot(path=SHOT + f"heroes_{r[0]}.png")
        # the Hunter: click its card twice (second click begins)
        await pg.evaluate(f"{C}.heroSel = 1; {C}.applyHero(window.HEROES[1]); {C}.hero = undefined; {C}.draw()")
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(400)
        print("after Enter on the Hunter:", await pg.evaluate(f"{C}.page"), "| hero", await pg.evaluate(f"{C}.hero?.id"))
        for _ in range(16): await pg.keyboard.press("Backspace")
        await pg.keyboard.type("Orion"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(400)
        print("then:", await pg.evaluate(f"{C}.page"))
        await pg.screenshot(path=SHOT + "heroes_review.png")
        await pg.keyboard.press("Enter")
        await pg.wait_for_function("window.G && G.data && G.data.name==='Orion'", timeout=30000); await pg.wait_for_timeout(2000)
        print("life:", await pg.evaluate("JSON.stringify({hero:G.data.hero, stage:G.data.lifeStage, Kardia:G.data.aretai.Kardia, Aiolos:G.data.aretai.Aiolos, gift:G.data.thaum.known, favor:G.data.favor, ex:G.data.ex.lv, silver:G.data.silver, bow:G.count('bow'), arrows:G.count('Arrow'), jav:G.count('Javelin'), flaw:G.data.birth.hamartia[0]})"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
