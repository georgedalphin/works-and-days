"""Aion (Dec 15): the bed offers it after a month lived; the panel (aion_panel.png); a month with each long work:
apprentice (Lykos, weapon smithing), shrine (Hermes), study (one subject through), market (surplus sold on market days),
wonder (Keen Edge worked to the end at a consecrated forge). Each prints the date before and after and the account."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
H = "game.scene.getScene('House')"
async def to_house(pg):
    await pg.evaluate(f"{U}.closeTalk(); G.data.scene='House'; G.data.px=-1; G.data.py=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('House')")
    await pg.wait_for_function("game.scene.isActive('House') && !!game.scene.getScene('House').player?.active", timeout=60000); await pg.wait_for_timeout(1200)
async def month(pg, work, arg=None):
    await to_house(pg)
    await pg.evaluate(f"G.data.aion = {{ work: '{work}', arg: '' }}; G.data.clock = 1; G.data.fatigue = 0; 0")
    await pg.evaluate(f"{U}.openAion({H})"); await pg.wait_for_timeout(300)
    if arg: await pg.evaluate(f"G.data.aion.arg = {arg!r}; {U}.openAion({H})")
    ad = await pg.evaluate("JSON.stringify(G.data.aion)")
    d0 = await pg.evaluate("G.dateLabel().split(' · ')[0]")
    await pg.evaluate(f"(()=>{{ const s={U}; s.talkLast = null; s.aionPanel.destroy(); s.aionPanel = undefined; s.runAion({H}); }})()")
    await pg.wait_for_function("game.scene.isActive('House') && !!game.scene.getScene('House').player?.active", timeout=120000)
    await pg.wait_for_function(f"{U}.talkLast?.title === 'A month goes by'", timeout=60000)
    print(f"--- {work} {ad}: {d0} ->", await pg.evaluate("G.dateLabel().split(' · ')[0]"))
    print(await pg.evaluate(f"{U}.talkLast.text"))
async def main():
    which = sys.argv[1:] or ["panel", "apprentice", "shrine", "study", "market", "wonder"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.lifeStage = 4; G.data.month = 1; G.data.day = 10; Object.assign(G.data.tir.ev, {chop: 4, gather: 6, study: 4, pray: 4}); G.data.chronos = { on: ['wood', 'forage', 'pray'], days: 1, god: 'Demeter' }; G.npcRec('lykos').rel = 4; 0")
        await to_house(pg)
        print("bed opts:", await pg.evaluate(f"(()=>{{ {H}.askSleep(); return {U}.talkLast.text.slice(-120); }})()"), await opts(pg))
        if "panel" in which:
            await pg.evaluate(f"{U}.closeTalk(); G.data.aion = {{ work: 'apprentice', arg: '' }}; {U}.openAion({H})"); await pg.wait_for_timeout(500)
            await pg.screenshot(path="/home/claude/test/aion_panel.png")
            await pg.evaluate(f"{U}.aionPanel.destroy(); {U}.aionPanel = undefined; {U}.modal = false; 0")
        if "apprentice" in which:
            ex0 = await pg.evaluate("[G.ex('weaponsmith'), G.data.ex?.pts?.weaponsmith ?? 0, G.rel('lykos')]")
            await month(pg, "apprentice", "v:lykos:weaponsmith")
            ex1 = await pg.evaluate("[G.ex('weaponsmith'), G.data.ex?.pts?.weaponsmith ?? 0, G.rel('lykos')]"); print(" weaponsmith [lv, pts, Lykos]:", ex0, "->", ex1)
            if ex1[1] <= ex0[1]: bad.append("apprentice: no practice")
        if "shrine" in which:
            f0 = await pg.evaluate("G.favor('Hermes')"); await month(pg, "shrine", "Hermes"); f1 = await pg.evaluate("G.favor('Hermes')"); print(" Hermes", f0, "->", f1)
            if f1 <= f0: bad.append("shrine: no favor")
        if "study" in which:
            await pg.evaluate("G.learnTo('wolf', 1); G.data.aretai.Gnosis = 6; 0")
            k0 = await pg.evaluate("G.knownFacts('wolf').length"); await month(pg, "study", "wolf"); k1 = await pg.evaluate("G.knownFacts('wolf').length"); print(" wolf facts", k0, "->", k1)
            if k1 <= k0: bad.append("study: nothing learned")
        if "market" in which:
            await pg.evaluate("G.addItem('Millet', 30); G.addItem('Milk', 12); 0"); s0 = await pg.evaluate("G.data.silver")
            await month(pg, "market"); s1 = await pg.evaluate("G.data.silver"); print(" silver", s0, "->", s1, "| millet left", await pg.evaluate("G.count('Millet')"))
            if s1 <= s0: bad.append("market: nothing sold")
        if "wonder" in which:
            await pg.evaluate("G.data.placed.push({ id: 'HolyForge', where: 'farm', x: 22*16, y: 12*16, holy: true }); G.data.wonders.known.push('keen'); G.data.wonders.work = { wid: 'keen', item: 'sickle', done: 1, of: 3, last: -1 }; G.data.aretai.Techne = 40; G.data.aretai.Kratos = 40; G.data.aretai.Thymos = 40; 0")
            await month(pg, "wonder"); print(" sickle wonders:", await pg.evaluate("JSON.stringify(G.data.wonders.on.sickle ?? null)"), "| work", await pg.evaluate("JSON.stringify(G.data.wonders.work)"))
            if await pg.evaluate("!!G.data.wonders.work"): bad.append("wonder unfinished")
        await pg.screenshot(path="/home/claude/test/aion_account.png")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
