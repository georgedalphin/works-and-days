"""The gods' champions (Dec 15): Hera's path, end to end. The calling at favor 6; the wedding torches (Myrrhine;
the well at dusk, refused without the lily crown, then without a freshly blessed hearth, then done); Kleobis and
Biton (the shrine at dawn, the priestess' cart at the well, Kratos, the festival in the king's hall); the giant
Porphyrion (the shrine by night, the Earth's herb found in the dark, the giant held back until the Paean is sung,
then slain); the peacock at favor 12, used, and set on the altar. Shots champ_*.png."""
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
R = "G.data.champ.Hera"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Hera = Math.max(G.data.favor.Hera, window._fav||6); 0")
    return await act(pg, "Village", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"  # three kind dice
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; G.data.aretai.Kratos = 40; G.data.aretai.Gnosis = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Hera = 6; G.data.favor.Dionysus = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/hundred doors/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: the wedding torches
        await pg.evaluate("window._fav = 6; G.data.favor.Hera = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.myrrhine)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Myrrhine what troubles her"); print("t1 Myrrhine:", (await pg.evaluate(TALK))[:140])
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.data.clock = G.daylight - 1; G.addItem('Torch', 2); {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print(" bare-headed:", await at(pg, "Lead the bride", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); G.data.crown = {{ mats: ['lily'], until: G.absHour + 48, gains: [] }}; 0")
        print(" crowned, hearth unblessed:", await at(pg, "Lead the bride", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:120])
        if await pg.evaluate(f"{R}.trial") != 0: bad.append("led without the hearth")
        await pg.evaluate(f"{U}.closeTalk(); (G.data.riteDone ??= {{}}).hearth = G.dayNumber - 1; 0")
        await pg.screenshot(path=SHOT + "champ_bride.png")
        print(" crowned, hearth blessed:", await at(pg, "Lead the bride", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:240])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Hera'), G.favor('Dionysus'), G.count('Torch')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: Kleobis and Biton
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Hera = 8; G.data.day += 1; G.data.clock = 0.5; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Hera", 0.5), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"{U}.closeTalk(); {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        await pg.evaluate(f"(()=>{{ const s={Vi}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Put yourself')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-12, t.y-14); }} }})()")
        await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + "champ_cart.png")
        await pg.evaluate(f"(()=>{{ const s={Vi}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        await pg.evaluate(KIND)
        print(" the yoke:", await at(pg, "Put yourself to the yoke", 4), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate("Math.random = window._r; 0")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, "Bring the priestess"); print(" the festival:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.count('PeacockFeather')]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: the giant Porphyrion
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Hera = 10; G.data.day += 1; G.data.clock = G.daylight + 2; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Hera", "G.daylight + 2"), "|", (await pg.evaluate(TALK))[:150])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        await pg.evaluate(KIND)
        print(" the herb:", await act(pg, "Wild", "Search for the Earth"), "|", (await pg.evaluate(TALK))[:150], "| herb:", await pg.evaluate("G.count('GaiaHerb')"))
        await pg.evaluate("Math.random = window._r; 0")
        await pg.wait_for_timeout(1000)
        g0 = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).length"); print(" before the Paean, giants:", g0, "|", await pg.evaluate("window._log ? window._log.slice(-1)[0].slice(0,120) : ''"))
        if g0: bad.append("the giant rose before the Paean")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.songUsed.paean = G.dayNumber; {Wd}.champSung('paean'); }})()"); await pg.wait_for_timeout(600)
        k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" after the Paean:", k)
        if not k: bad.append("no giant after the Paean")
        else:
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(a.sprite.x, a.sprite.y-16); s.invuln=99; s.player.setPosition(a.sprite.x-50, a.sprite.y); }})()")
            await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + "champ_giant.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            print(" slain:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Hera'), G.favor('Dionysus')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Hera = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/bride's veil/.test(x)).length; })()")
        print("the gift:", n, "| peacock:", await pg.evaluate("G.count('HeraPeacock')"))
        if not n: bad.append("no gift")
        u = await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('HeraPeacock'); return G.songOn('argus'); })()")
        print(" peacock spread:", u)
        if not u: bad.append("peacock did nothing")
        h = await pg.evaluate("(()=>{ const a = G.homeComfort; G.data.champ.Hera.home = true; return [a, G.homeComfort]; })()")
        print(" on the altar, comfort:", h)
        if h[1] - h[0] != 3: bad.append("altar comfort")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
