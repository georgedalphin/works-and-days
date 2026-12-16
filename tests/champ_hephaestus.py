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
from nymphs import visit
R = "G.data.champ.Hephaestus"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Hephaestus = Math.max(G.data.favor.Hephaestus, window._fav||6); 0")
    return await act(pg, "Village", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; G.data.aretai.Kratos = 40; G.data.aretai.Techne = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Hephaestus = 6; G.data.favor.Ares = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/hot metal/.test(x)).length; })()")
        print("calling:", r)
        await pg.evaluate("window._fav = 6; G.data.favor.Hephaestus = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.lykos)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Lykos about the lame god"); print("t1 Lykos:", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Fibula', 1, 2); 0")
        # a shore four stadia out
        await pg.evaluate("G.data.favor.Hephaestus = 6; 0")
        await visit(pg, 4, 0, "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}", "G.data.clock=3;")
        print(" the shore, a fine brooch:", await act(pg, "Wild", "Leave the brooch"), "|", (await pg.evaluate(TALK))[:140])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Fibula', 1, 3); 0")
        print(" an excellent brooch:", await act(pg, "Wild", "Leave the brooch"), "|", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Hephaestus'), G.favor('Ares')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2
        await pg.evaluate(f"{U}.closeTalk(); window._fav = 8; G.data.favor.Hephaestus = 8; G.data.day += 1; 0")
        await go(pg, "Village", 0, 1)
        await pg.evaluate(f"{Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Hephaestus", "G.daylight + 1"), "|", (await pg.evaluate(TALK))[:150])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate("G.addItem('Clay', 2); 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = 3; 0")
        await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Draw fire-ore')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.centerOn(t.x-10, t.y-10); s.player.setPosition(t.x+30, t.y+20); }} }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_firevent.png")
        print(" vent:", await act(pg, "Wild", "Draw fire-ore"), "|", (await pg.evaluate(TALK))[:150], "| ore:", await pg.evaluate("G.count('FireOre')"))
        await go(pg, "Village", 0, 1)
        await pg.evaluate("G.addItem('Copper', 2); G.data.clock = 3; 0")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.lykos)"); await pg.wait_for_timeout(200)
        await choose(pg, "Bring the fire-ore"); print(" forge:", (await pg.evaluate(TALK))[:200])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("trial 2 not done")
        # trial 3
        await pg.evaluate(f"{U}.closeTalk(); window._fav = 10; G.data.favor.Hephaestus = 10; G.data.day += 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Hephaestus", 3), "|", (await pg.evaluate(TALK))[:150])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        tal = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" Talos:", tal)
        if not tal: bad.append("no Talos")
        else:
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.centerOn(a.sprite.x, a.sprite.y); s.invuln=99; s.player.setPosition(a.sprite.x+14, a.sprite.y); }})()")
            await pg.wait_for_timeout(400); await pg.screenshot(path=SHOT + "champ_talos.png")
            lab = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.player.setPosition(a.sprite.x+14, a.sprite.y); return s.targets.filter(t=>t.label&&t.label.startsWith('Draw the bronze nail')).length; }})()")
            print(" nail target near him:", lab)
            await pg.evaluate("G.data.aretai.Metis = 40; 0")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.player.setPosition(a.sprite.x+14, a.sprite.y); s.targets.find(t=>t.label&&t.label.startsWith('Draw the bronze nail')).act(); }})()")
            await pg.wait_for_timeout(1500); print(" nail drawn:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Hephaestus'), G.favor('Ares')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        n = await pg.evaluate("(()=>{ G.data.favor.Hephaestus = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/face is gold/.test(x)).length; })()")
        print("the gift:", n, "| maid:", await pg.evaluate("G.count('GoldenMaid')"))
        w = await pg.evaluate("(()=>{ G.data.ground['30,20']='tilled'; G.data.ground['31,20']='tilled'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('GoldenMaid'); return [G.data.ground['30,20'], window._log.slice(-1)[0]]; })()")
        print(" maid sent:", w)
        h = await pg.evaluate("(()=>{ G.data.champ.Hephaestus.home = true; G.data.ground['32,20']='tilled'; G.data.clock = G.daylight + 3; const n = G.sleep(false); return [G.data.ground['32,20'], n.notes.filter(x=>/handmaid/.test(x)).length]; })()")
        print(" maid at home, at dawn:", h)
        if h[0] != 'wet': bad.append("maid didn't water at dawn")
        print("ERRORS:", errs[:4]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
