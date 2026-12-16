"""The gods' champions (Dec 15): Apollo's path, end to end. The calling; the Muses' festival (the shrine at dawn;
the king's hall, refused bare-headed, then unsung, then led, Pneuma); Asclepius (Eudora; the well at dusk with two
healing salves, Oikos; the steading where a child died, Pneuma); Python's revenant (the shrine, pointing to Delphi;
the Pythia, refused unwashed, then answering; the road outside Delphi, the revenant held back until crowned in laurel
with the Paean sung, then slain); the lyre at favor 12, played, and on the altar. Shots champ_*.png."""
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
R = "G.data.champ.Apollo"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Apollo = Math.max(G.data.favor.Apollo, window._fav||6); 0")
    return await act(pg, "Village", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"  # three kind dice
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Gnosis']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Apollo = 6; G.data.favor.Hermes = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/nine women/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: the Muses' festival
        await pg.evaluate("window._fav = 6; G.data.favor.Apollo = 6; G.data.clock = 0.5; 0")
        await go(pg, "Village")
        print("t1 pray:", await at(pg, "Pray to Apollo", 0.5), "|", (await pg.evaluate(TALK))[:150])
        hall = f"(()=>{{ {U}.closeTalk(); G.data.clock = 4; {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"
        await pg.evaluate(hall); await pg.wait_for_timeout(200)
        await choose(pg, "Lead the chorus"); print(" bare-headed:", (await pg.evaluate(TALK))[:110])
        await pg.evaluate("G.data.crown = { mats: ['laurel'], until: G.absHour + 48, gains: [] }; 0"); await pg.evaluate(hall); await pg.wait_for_timeout(200)
        await choose(pg, "Lead the chorus"); print(" crowned, unsung:", (await pg.evaluate(TALK))[:110])
        if await pg.evaluate(f"{R}.trial") != 0: bad.append("led without the hymn")
        await pg.evaluate("G.data.songUsed.paean = G.dayNumber; 0"); await pg.evaluate(hall); await pg.wait_for_timeout(200)
        await pg.evaluate(KIND); await choose(pg, "Lead the chorus"); await pg.evaluate(UNKIND)
        print(" crowned, sung:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Apollo'), G.favor('Hermes')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: Asclepius
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Apollo = 8; G.data.day += 1; G.data.clock = 3; G.data.crown = null; }})()")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask about the fever"); print("t2 Eudora:", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight - 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        nm = await pg.evaluate(f"(()=>{{ const t={Vi}.targets.find(t=>t.label&&t.label.startsWith('Help Asclepius')); return t ? 'target ok' : 'none'; }})()")
        print(" at the well:", nm, "| no salves:", await at(pg, "Help Asclepius", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:100])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('pharm_healing', 2); 0")
        await pg.screenshot(path=SHOT + "champ_asclepius.png")
        await pg.evaluate(KIND)
        print(" with salves:", await at(pg, "Help Asclepius", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:240])
        await pg.evaluate(UNKIND)
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = 4; 0")
        await pg.evaluate(KIND)
        print(" the steading:", await act(pg, "Wild", "Stop Asclepius"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.count('pharm_healing')]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: Python's revenant
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Apollo = 10; G.data.day += 1; G.data.clock = 3; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Apollo for his third", 3), "|", (await pg.evaluate(TALK))[:120])
        d = await pg.evaluate(f"[G.data.anchors.delphi, {R}.vars.dir, {R}.vars.dist]"); print(" Delphi:", d)
        dx, dy = [int(v) for v in d[0].split(",")]
        found = None
        for ox, oy in [(0, 0), (1, 0), (0, 1), (1, 1)]:
            await go(pg, "Wild", dx + ox, dy + oy)
            if await pg.evaluate(f"{Wd}.targets.some(t=>t.label==='Consult the Pythia')"): found = (dx + ox, dy + oy); break
        print(" the Pythia's screen:", found)
        if not found: bad.append("no Pythia at Delphi")
        else:
            await pg.evaluate(f"(()=>{{ {Wd}.site.marks.pure = -1; {Wd}.oracle(); }})()"); await pg.wait_for_timeout(200)
            await choose(pg, "Ask the Pythia how"); print(" unwashed:", (await pg.evaluate(TALK))[:110])
            await pg.evaluate(f"(()=>{{ {Wd}.site.marks.pure = G.dayNumber; {Wd}.oracle(); }})()"); await pg.wait_for_timeout(200)
            await choose(pg, "Ask the Pythia how"); print(" washed:", (await pg.evaluate(TALK))[:240])
        v = await pg.evaluate(f"[{R}.stage, {R}.vars.hx, {R}.vars.hy, {R}.vars.dir, {R}.vars.dist]"); print(" the road:", v)
        await pg.evaluate(f"{U}.closeTalk(); G.data.crown = null; 0")
        await go(pg, "Wild", v[1], v[2])
        n0 = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).length"); print(" bare-headed, unsung, revenants:", n0)
        if n0: bad.append("rose before the laurel and the hymn")
        await pg.evaluate(f"(()=>{{ G.data.crown = {{ mats: ['laurel'], until: G.absHour + 48, gains: [] }}; {Wd}.champRecheck(); }})()"); await pg.wait_for_timeout(300)
        n1 = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).length"); print(" crowned, unsung:", n1)
        if n1: bad.append("rose before the hymn")
        await pg.evaluate(f"(()=>{{ G.data.songUsed.paean = G.dayNumber; {Wd}.champRecheck(); {Wd}.champRecheck(); }})()"); await pg.wait_for_timeout(600)
        k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" crowned and sung:", k)
        if len(k) != 1: bad.append("revenants: " + str(k))
        if k:
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(a.sprite.x, a.sprite.y-12); s.invuln=99; s.player.setPosition(a.sprite.x+60, a.sprite.y+10); G.say(''); }})()")
            await pg.wait_for_timeout(2500); await pg.screenshot(path=SHOT + "champ_python.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            print(" laid:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Apollo'), G.favor('Hermes')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Apollo = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/Play it badly/.test(x)).length; })()")
        print("the gift:", n, "| lyre:", await pg.evaluate("G.count('ApolloLyre')"))
        if not n: bad.append("no gift")
        u = await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('ApolloLyre'); return G.songOn('lyre'); })()")
        print(" lyre played:", u)
        if not u: bad.append("lyre did nothing")
        h = await pg.evaluate("(()=>{ G.data.champ.Apollo.home = true; G.data.vitality = 2; G.data.clock = G.daylight + 3; const n = G.sleep(false); return [Math.round(G.data.vitality), G.vitalityMax, n.notes.filter(x=>/wake whole/.test(x)).length]; })()")
        print(" on the altar, after a night:", h)
        if h[0] != h[1] or not h[2]: bad.append("altar lyre")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
