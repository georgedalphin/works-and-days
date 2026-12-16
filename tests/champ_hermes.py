"""The gods' champions (Dec 16): Hermes' path, end to end. The calling; the fallen herm (Eudora; 2 stones and oil,
Kratos); guide of souls (the shrine at dusk; the unburied traveller by night, refused without the Lament, then
without an obol, then buried, Pneuma, 1 silver paid); Ares in the bronze jar (the shrine by night; the giants' jar,
refused without a hook-key, then the bolt lifted, Techne with locks); the winged sandals at favor 12.
Shots champ_*.png."""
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
R = "G.data.champ.Hermes"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Hermes = Math.max(G.data.favor.Hermes, window._fav||6); 0")
    return await act(pg, "Village", label)
async def shore(pg, label, clock, extra=""):
    await pg.evaluate(f"G.data.favor.Hermes = Math.max(G.data.favor.Hermes, window._fav||6); 0")
    await visit(pg, 4, 0, BEACH, f"G.data.clock={clock}; {extra}")
    await pg.evaluate(f"G.data.clock = {clock}; 0")
    return await act(pg, "Wild", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Techne']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Hermes = 6; G.data.favor.Apollo = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/broad traveller's hat/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: the fallen herm
        await pg.evaluate("window._fav = 6; G.data.favor.Hermes = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Eudora what the travellers"); print("t1 Eudora:", (await pg.evaluate(TALK))[:130])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.addItem('Stone', 2); G.addItem('OliveOil', 1); G.data.clock = 4; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Raise the fallen')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-18, t.y-8); }} G.say(''); }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_herm.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        await pg.evaluate(KIND)
        print(" the herm:", await act(pg, "Wild", "Raise the fallen herm"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Hermes'), G.favor('Apollo'), G.count('Stone'), G.count('OliveOil')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: guide of souls
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Hermes = 8; G.data.day += 1; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Hermes for his second", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:120])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; G.data.silver = 0; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" no lament:", await act(pg, "Wild", "Bury the traveller"), "|", (await pg.evaluate(TALK))[:100])
        await pg.evaluate(f"{U}.closeTalk(); G.data.songUsed.lament = G.dayNumber; 0")
        print(" sung, penniless:", await act(pg, "Wild", "Bury the traveller"), "|", (await pg.evaluate(TALK))[:100])
        if await pg.evaluate(f"{R}.trial") != 1: bad.append("buried without the fare")
        await pg.evaluate(f"{U}.closeTalk(); G.data.silver = 5; 0")
        await pg.evaluate(KIND)
        print(" sung, with an obol:", await act(pg, "Wild", "Bury the traveller"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.data.silver]"); print(" now", t)
        if t[0] != 2 or t[1] != 4: bad.append("trial 2: " + str(t))
        # trial 3: Ares in the bronze jar
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Hermes = 10; G.data.day += 1; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Hermes for his third", "G.daylight + 2"), "|", (await pg.evaluate(TALK))[:120])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; G.removeItem('HookKey', G.count('HookKey')); 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" no hook-key:", await act(pg, "Wild", "Steal Ares"), "|", (await pg.evaluate(TALK))[:100])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.addItem('HookKey', 1); const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Steal Ares')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-18, t.y-14); }} G.say(''); }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_jar.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        await pg.evaluate(KIND)
        print(" with a hook-key:", await act(pg, "Wild", "Steal Ares"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Hermes'), G.favor('Apollo'), G.count('HookKey')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Hermes = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/highest praise/.test(x)).length; })()")
        print("the gift:", n, "| sandals:", await pg.evaluate("G.count('HermesSandals')"))
        if not n: bad.append("no gift")
        u = await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('HermesSandals'); return G.songOn('talaria'); })()")
        print(" sandals bound on:", u)
        if not u: bad.append("sandals did nothing")
        # how fast you walk with them on: a second of walking right
        sp = await pg.evaluate(f"(async()=>{{ const s={Wd}; const x0 = s.player.x; s.input.keyboard.emit; const k = s.keys ?? s.k; return [typeof s.player.body?.velocity?.x]; }})()")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
