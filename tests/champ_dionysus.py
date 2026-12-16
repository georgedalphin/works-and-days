"""The gods' champions (Dec 16): Dionysus' path, end to end. The calling; Ikarios' gift (Theron, who teaches the
Dithyramb; the shepherds' fire at dusk, refused bare-headed, then the wine shared crowned in ivy, Phoenix); the
Tyrrhenian pirates (the shrine at dusk; the bound youth on a shore, a libation, Pneuma); the madness on the mountain
(the shrine; the king persuaded, Logos; the maenads by night, refused without ivy and the god's song, then danced
home, Kardia); the thyrsus at favor 12, struck, and on the altar (the vat). Shots champ_*.png."""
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
R = "G.data.champ.Dionysus"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Dionysus = Math.max(G.data.favor.Dionysus, window._fav||6); 0")
    return await act(pg, "Village", label)
async def shore(pg, label, clock, extra=""):
    await pg.evaluate(f"G.data.favor.Dionysus = Math.max(G.data.favor.Dionysus, window._fav||6); 0")
    await visit(pg, 4, 0, BEACH, f"G.data.clock={clock}; {extra}")
    await pg.evaluate(f"G.data.clock = {clock}; 0")
    return await act(pg, "Wild", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Kardia','Phoenix']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Dionysus = 6; G.data.favor.Hera = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/vine grows up through your bed/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: Ikarios' gift
        await pg.evaluate("window._fav = 6; G.data.favor.Dionysus = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.theron)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Theron about the god"); print("t1 Theron:", (await pg.evaluate(TALK))[:130])
        print(" learned the dithyramb:", await pg.evaluate("G.data.songs.includes('dithyramb')"))
        if not await pg.evaluate("G.data.songs.includes('dithyramb')"): bad.append("no dithyramb")
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.addItem('Wine', 2); G.data.clock = G.daylight - 1; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight - 1; 0")
        print(" bare-headed:", await act(pg, "Wild", "Share your wine"), "|", (await pg.evaluate(TALK))[:100])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.crown = {{ mats: ['ivy'], until: G.absHour + 48, gains: [] }}; const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Share your wine')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(t.x, t.y-10); }} }})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + "champ_shepherds.png")
        await pg.evaluate(KIND)
        print(" crowned in ivy:", await act(pg, "Wild", "Share your wine"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Dionysus'), G.favor('Hera'), G.count('Wine')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: the Tyrrhenian pirates
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Dionysus = 8; G.data.day += 1; G.data.crown = null; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Dionysus for his second", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Wine', 1); 0")
        await pg.evaluate("window._r2 = 0; 0")
        await shore(pg, "No such label, just to arrive", 4)
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Kneel')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-18, t.y-16); }} G.say(''); }})()")
        await pg.wait_for_timeout(1500); await pg.screenshot(path=SHOT + "champ_pirates.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        await pg.evaluate(KIND)
        print(" the bound youth:", await act(pg, "Wild", "Kneel to the youth"), "|", (await pg.evaluate(TALK))[:220])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.count('Wine')]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: the madness on the mountain
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Dionysus = 10; G.data.day += 1; G.data.clock = 3; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Dionysus for his third", 3), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await pg.evaluate(KIND); await choose(pg, "Persuade King"); await pg.evaluate(UNKIND)
        print(" the king:", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" bare-headed, unsung:", await act(pg, "Wild", "Dance with the maenads"), "|", (await pg.evaluate(TALK))[:100])
        await pg.evaluate(f"{U}.closeTalk(); G.data.crown = {{ mats: ['ivy'], until: G.absHour + 48, gains: [] }}; 0")
        print(" crowned, unsung:", await act(pg, "Wild", "Dance with the maenads"), "|", (await pg.evaluate(TALK))[:100])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("danced without the song")
        await pg.evaluate(f"{U}.closeTalk(); G.data.songUsed.dithyramb = G.dayNumber; 0")
        await pg.evaluate(KIND)
        print(" crowned, sung:", await act(pg, "Wild", "Dance with the maenads"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Dionysus'), G.favor('Hera')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Dionysus = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/rarer than you know/.test(x)).length; })()")
        print("the gift:", n, "| thyrsus:", await pg.evaluate("G.count('DionysusThyrsus')"))
        if not n: bad.append("no gift")
        u = await pg.evaluate("(()=>{ const a = [G.count('Wine'), G.count('Milk'), G.count('Honey')]; const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('DionysusThyrsus'); return [a, [G.count('Wine'), G.count('Milk'), G.count('Honey')]]; })()")
        print(" struck:", u)
        if [y - x for x, y in zip(*u)] != [1, 1, 1]: bad.append("thyrsus springs")
        # the altar: the vat works in a night (the farm's prompt for the vat)
        await go(pg, "Farm")
        v = await pg.evaluate("(()=>{ const s = game.scene.getScene('Farm'); G.data.vat = { repaired: true, must: 3, q: 1, sealed: G.dayNumber - 1 }; const before = s.vatLabel ? s.vatLabel() : null; G.data.champ.Dionysus.home = true; const after = s.vatLabel ? s.vatLabel() : null; return [before, after]; })()")
        print(" the vat, sealed a day ago (before, with the thyrsus on the altar):", v)
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
