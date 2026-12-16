"""The gods' champions (Dec 15): Aphrodite's path, end to end. The calling at favor 6; the lovers (household talk,
the ribbon carried out to the beloved, the family won over, the well at dusk); the contest of grace (the shrine at
dusk, the king's hall); the boar of Adonis (the shrine, the great boar killed); the dove at favor 12, used, and set
on the altar. Shots champ_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
Vi = "game.scene.getScene('Village')"
TALK = f"({U}.talkLast ? {U}.talkLast.text : '')"
R = "G.data.champ.Aphrodite"
async def opts(pg): return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def choose(pg, prefix):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}+' in '+{U}.talkOpts.map(o=>o.label).join('|')); o.fn();}})()"); await pg.wait_for_timeout(200)
async def go(pg, scene, wx=None, wy=None):
    xy = f"G.data.wx={wx}; G.data.wy={wy};" if wx is not None else ""
    await pg.evaluate(f"(()=>{{ {U}.closeTalk && {U}.closeTalk(); {xy} G.data.scene='{scene}'; G.data.entry='S'; game.scene.getScenes(true).find(s=>s.goTo).goTo('{scene}'); }})()")
    for _ in range(80):
        await pg.wait_for_timeout(300)
        if await pg.evaluate(f"game.scene.isActive('{scene}') && !!game.scene.getScene('{scene}').player"): break
    await pg.wait_for_timeout(1500)
async def act(pg, scene, label):
    return await pg.evaluate(f"(()=>{{ const t = game.scene.getScene('{scene}').targets.find(t=>t.label&&t.label.startsWith({label!r})); if (!t) return 'NO TARGET: ' + game.scene.getScene('{scene}').targets.filter(t=>t.label).map(t=>t.label).join(' | '); t.act(); return 'ok'; }})()")
R = "G.data.champ.Demeter"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Demeter = Math.max(G.data.favor.Demeter, window._fav||6); 0")
    return await act(pg, "Village", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; G.data.aretai.Pneuma = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Demeter = 6; G.data.favor.Hades = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/smelling of grain/.test(x)).length; })()")
        print("calling:", r)
        if not r: bad.append("no calling")
        await pg.evaluate("window._fav = 6; 0")
        await go(pg, "Village")
        dusk = "G.daylight - 1"
        await pg.evaluate(f"G.data.clock = {dusk}; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t1 well:", await at(pg, "Speak with the old woman", dusk), "|", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('dish_kykeon', 1); 0")
        print(" kykeon:", await at(pg, "Give the old woman", dusk), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Barley', 5, 1); 0")
        print(" ordinary grain:", await at(pg, "Bring the old woman", dusk), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Barley', 5, 2); 0")
        print(" fine grain:", await at(pg, "Bring the old woman", dusk), "|", (await pg.evaluate(TALK))[:220])
        t = await pg.evaluate(f"[{R}.trial, G.count('Barley'), G.favor('Demeter'), G.favor('Hades')]"); print(" now", t)
        if t[0] != 1 or t[1] != 5: bad.append("trial 1 / fine grain")
        # trial 2
        await pg.evaluate(f"{U}.closeTalk(); window._fav = 8; G.data.favor.Demeter = 8; G.data.day += 1; G.data.clock = 3; 0")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.theron)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask about the farmer"); print("t2 Theron:", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = 3; 0")
        print(" farmer:", await act(pg, "Wild", "Speak with the starving"), "|", (await pg.evaluate(TALK))[:200])
        await pg.screenshot(path=SHOT + "champ_erysichthon.png")
        await go(pg, "Village", 0, 1)
        await pg.evaluate("G.addItem('Honey',1); G.addItem('Bread',2); G.addItem('Poplar',1); 0")
        await pg.evaluate(f"{Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print(" plead:", await at(pg, "Plead with Demeter", 0.5), "|", (await pg.evaluate(TALK))[:200])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("trial 2 not done")
        # trial 3
        await pg.evaluate(f"{U}.closeTalk(); window._fav = 10; G.data.favor.Demeter = 10; G.data.day += 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Demeter", "G.daylight + 1"), "|", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate("G.addItem('Wheat', 3); 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 1; 0")
        print(" Persephone:", await act(pg, "Wild", "Call down"), "|", (await pg.evaluate(TALK))[:240], "| seed:", await pg.evaluate("G.count('PersephoneSeed')"))
        await pg.screenshot(path=SHOT + "champ_persephone.png")
        await go(pg, "Village", 0, 1)
        await pg.evaluate(f"G.data.day += 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print(" the word:", await at(pg, "Bring Demeter", 0.5), "|", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Demeter'), G.favor('Hades')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        n = await pg.evaluate("(()=>{ G.data.favor.Demeter = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/smells of bread/.test(x)).length; })()")
        print("the gift:", n, "| ear:", await pg.evaluate("G.count('GoldenEar')"))
        if not await pg.evaluate("G.count('GoldenEar')"): bad.append("no golden ear")
        await go(pg, "Farm", 0, 0)
        g = await pg.evaluate("""(()=>{ const f=game.scene.getScene('Farm'); const x=Math.floor(f.player.x/16), y=Math.floor(f.player.y/16)+1; G.data.ground[x+','+y]='tilled'; G.data.crops[x+','+y]={id:'Millet',growth:2,dryNights:0,dryStreak:0,hourBonus:false,withered:false,picks:0}; f.useChampGift('GoldenEar'); return [G.data.crops[x+','+y].growth, window._log.slice(-1)[0].slice(0,90)]; })()""")
        print(" the ear on a crop:", g)
        if g[0] < 20: bad.append("ear didn't ripen")
        print("ERRORS:", errs[:4]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
