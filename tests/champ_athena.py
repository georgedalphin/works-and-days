"""The gods' champions (Dec 15): Athena's path, end to end. The calling; Arachne's pride (the weaver; the well at
dusk, a plain peplos refused, a fine one woven against her, Oikos); the burned olive (the shrine at dawn; the
citadel's hall, refused without the Crop Blessing, then planted, Oikos); the Kindly Ones (the shrine, the elders'
vote, Logos; the Erinyes by night, refused bare-headed, then calmed crowned in olive with honey and milk); the owl
at favor 12, its counsel and its place on the altar (craft quality). Shots champ_*.png."""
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
R = "G.data.champ.Athena"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Athena = Math.max(G.data.favor.Athena, window._fav||6); 0")
    return await act(pg, "Village", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"  # three kind dice
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Gnosis']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Athena = 6; G.data.favor.Poseidon = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/loom as tall/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: Arachne's pride
        await pg.evaluate("window._fav = 6; G.data.favor.Athena = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"G.data.favor.Athena = 6; {Vi}.champNow('Athena'); 0")
        v = await pg.evaluate(f"[{R}.vars.hName, {R}.vars.hId, {R}.vars.bSex]")
        trade = await pg.evaluate(f"(()=>{{ const V={Vi}, id={R}.vars.hId; const x = V.walkers.find(x=>x.w.folk.id===id); return x ? x.h.trade.id : 'no walker'; }})()")
        print("the weaver:", v, trade)
        if trade != "weaver": bad.append("not a weaver: " + str(trade))
        await pg.evaluate(f"(()=>{{ const V={Vi}, id={R}.vars.hId; const x = V.walkers.find(x=>x.w.folk.id===id); V.folkTalk(x.w, x.h, ''); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, f"Ask {v[0]} about the tapestry"); print("t1 the weaver:", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.addItem('Peplos', 1, 1); {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print(" a plain peplos:", await at(pg, "Weave against", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Peplos', 1, 2); 0")
        await pg.screenshot(path=SHOT + "champ_weaver.png")
        await pg.evaluate(KIND)
        print(" a fine peplos:", await at(pg, "Weave against", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:240])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Athena'), G.favor('Poseidon')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: the burned olive
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Athena = 8; G.data.day += 1; G.data.clock = 0.5; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Athena", 0.5), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.addItem('OliveSprig', 3); G.data.clock = 4; {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, "Plant the blessed"); print(" unblessed:", (await pg.evaluate(TALK))[:150])
        if await pg.evaluate(f"{R}.trial") != 1: bad.append("planted without the rite")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); (G.data.riteDone ??= {{}}).crop = G.dayNumber; {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await pg.evaluate(KIND)
        await choose(pg, "Plant the blessed"); print(" blessed:", (await pg.evaluate(TALK))[:220])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.count('OliveSprig')]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: the Kindly Ones
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Athena = 10; G.data.day += 1; G.data.clock = 3; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Athena", 3), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await pg.evaluate(KIND)
        await choose(pg, "Speak for"); print(" the vote:", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; G.addItem('Honey', 1); G.addItem('Milk', 1); 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" bare-headed:", await act(pg, "Wild", "Speak to the Erinyes"), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.crown = {{ mats: ['olive'], until: G.absHour + 48, gains: [] }}; const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Speak to the Erinyes')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x, t.y-14); s.player.setPosition(t.x-30, t.y); s.invuln=99; }} }})()")
        await pg.wait_for_timeout(800); await pg.screenshot(path=SHOT + "champ_erinys.png")
        await pg.evaluate(KIND)
        print(" crowned in olive:", await act(pg, "Wild", "Speak to the Erinyes"), "|", (await pg.evaluate(TALK))[:220])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Athena'), G.favor('Poseidon'), G.count('Honey'), G.count('Milk')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Athena = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/helmet in her lap/.test(x)).length; })()")
        print("the gift:", n, "| owl:", await pg.evaluate("G.count('AthenaOwl')"))
        if not n: bad.append("no gift")
        q = await pg.evaluate("(()=>{ const UI = game.scene.getScene('UI').constructor; G.data.aretai.Techne = 1; const base = []; for (let i = 0; i < 40; i++) base.push(UI.craftQuality().q); const s = game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('AthenaOwl'); const owl = []; for (let i = 0; i < 40; i++) owl.push(UI.craftQuality().q); G.data.songBuff.owl = 0; G.data.champ.Athena.home = true; const home = []; for (let i = 0; i < 40; i++) home.push(UI.craftQuality().q); return [Math.min(...base), Math.min(...owl), Math.min(...home), G.songOn('owl')]; })()")
        print(" craft quality, lowest of 40 (plain, owl's counsel, owl on the altar):", q)
        if q[1] < 2 or q[2] < 2: bad.append("owl did nothing")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
