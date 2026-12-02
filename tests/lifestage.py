"""Life Stage: choosing one in creation refits the Aretai to its points and redraws the figure at its age; a sheet of the
four builds (lifestage_looks.png: child, youth, adult, elder, every facing and pose, large); beginning a life as a Child
carries its Life Thread, Vitality and age into the save; Aphrodite's Guard (brigands won't strike a child); Apollo's Feet
(an Adolescent walks faster)."""
import asyncio, base64, io, sys
from PIL import Image
from playwright.async_api import async_playwright
sys.path.insert(0, "/home/claude/works-and-days/tests")
SHOT = "/home/claude/test/"
C = "game.scene.getScene('Creation')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(800)
        await pg.evaluate(f"{C}.startGuide(); {C}.page='stage'; {C}.draw()")
        sheets = []
        for i, nm in [(0, "child"), (1, "youth"), (5, "adult"), (8, "elder")]:
            await pg.evaluate(f"{C}.setStage({i})"); await pg.wait_for_timeout(150)
            left = await pg.evaluate(f"{C}.pointsLeft()"); tot = await pg.evaluate(f"Object.values({C}.aretai).reduce((a,b)=>a+b,0)")
            print(nm, "| stage", await pg.evaluate(f"{C}.ls.name"), "| aretai total", tot, "left", left)
            url = await pg.evaluate("game.textures.get('player').getSourceImage().toDataURL()")
            sheets.append(Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGBA"))
            if nm == "elder": await pg.screenshot(path=SHOT + "lifestage_page_elder.png")
        # The sheet: the first 7 poses of each facing, for each build, at 6x on parchment.
        POSES = sheets[0].width // 64; S = 6
        out = Image.new("RGBA", (16 * 4 * 7 * S + 40, (16 * S + 12) * 4), (200, 186, 150, 255))
        for r, sh in enumerate(sheets):
            for f in range(4):
                for pose in range(7):
                    fr = sh.crop(((f * POSES + pose) * 16, 0, (f * POSES + pose) * 16 + 16, 16)).resize((16 * S, 16 * S), Image.NEAREST)
                    out.alpha_composite(fr, ((f * 7 + pose) * 16 * S + f * 10, r * (16 * S + 12) + 6))
        out.save(SHOT + "lifestage_looks.png")
        # Begin as a Child.
        await pg.evaluate(f"{C}.setStage(0)")
        await pg.evaluate(f"(()=>{{const c={C}; c.res={{Wealth:4,Health:4,Stealth:4}}; c.finish();}})()"); await pg.wait_for_timeout(2500)
        print("save: stage", await pg.evaluate("G.data.lifeStage"), "| thread", await pg.evaluate("G.data.lifeThread"), "of", await pg.evaluate("G.data.threadMax"),
              "| vitality", await pg.evaluate("G.data.vitality"), "/", await pg.evaluate("G.vitalityMax"), "| age", await pg.evaluate("G.age"), "| aretai sum", await pg.evaluate("Object.values(G.data.aretai).reduce((a,b)=>a+b,0)"))
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0")
        sc = "game.scene.getScene('House')"
        v0 = await pg.evaluate("G.data.vitality")
        await pg.evaluate(f"{sc}.struck({{kind:'brigand', sprite:{{x:{sc}.player.x+20, y:{sc}.player.y}}}})")
        print("child struck by a brigand: vitality", v0, "->", await pg.evaluate("G.data.vitality"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.evaluate(f"G.data.lifeStage=4; {sc}.invuln=0; {sc}.struck({{kind:'brigand', sprite:{{x:{sc}.player.x+20, y:{sc}.player.y}}}})")
        print("young adult struck: vitality ->", await pg.evaluate("G.data.vitality"))
        await pg.evaluate("G.data.aretai.Aiolos=6")
        a4 = await pg.evaluate("aiolosPace()"); await pg.evaluate("G.data.lifeStage=2"); a2 = await pg.evaluate("aiolosPace()")
        print(f"pace at Aiolos 6: young adult {a4:.2f}, adolescent {a2:.2f}")
        await pg.evaluate("G.data.lifeStage=0; dressPlayer(game.scene.getScene('House'))"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "lifestage_child_house.png")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
