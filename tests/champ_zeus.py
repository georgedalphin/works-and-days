"""The gods' champions (Dec 16): Zeus' path, end to end. The calling; the two strangers (Eudora; at your hearth at dusk,
refused without a cooked meal, then welcomed with a meal and wine, Phoenix); Lykaon's table (the shrine at dusk; the
king's table, Gnosis; the wolf-king held back until you're crowned in oak, then slain); the sinews of Zeus (the
shrine by night; Delphyne's cave, refused without pipes, then without the song, then lulled, Metis; the sinews
taken back to Zeus); the thunderbolt at favor 12, hurled, and on the altar (favor never fades). Shots champ_*.png."""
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
R = "G.data.champ.Zeus"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Zeus = Math.max(G.data.favor.Zeus, window._fav||6); 0")
    return await act(pg, "Village", label)
async def shore(pg, label, clock, extra=""):
    await pg.evaluate(f"G.data.favor.Zeus = Math.max(G.data.favor.Zeus, window._fav||6); 0")
    await visit(pg, 4, 0, BEACH, f"G.data.clock={clock}; {extra}")
    await pg.evaluate(f"G.data.clock = {clock}; 0")
    return await act(pg, "Wild", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Phoenix','Gnosis','Metis','Logos']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Zeus = 6; G.data.favor.Hera = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/Every door that opens to a stranger/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: the two strangers
        await pg.evaluate("window._fav = 6; G.data.favor.Zeus = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Eudora about the two strangers"); print("t1 Eudora:", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.data.clock = G.daylight - 1; for (const s of G.data.slots) if (s && ITEMS[s.id]?.kind === 'meal') s.qty = 0; G.data.slots = G.data.slots.map(s => s && s.qty > 0 ? s : null); G.addItem('Wine', 1); 0")
        await go(pg, "House"); await pg.evaluate("G.data.clock = G.daylight - 1; 0")
        print(" no meal:", await act(pg, "House", "Welcome the two strangers"), "|", (await pg.evaluate(TALK))[:100])
        if await pg.evaluate(f"{R}.trial") != 0: bad.append("welcomed without a meal")
        meal = await pg.evaluate("Object.keys(ITEMS).find(k => ITEMS[k].kind === 'meal')")
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('{meal}', 1); 0")
        await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('House'); const t=s.targets.find(t=>t.label&&t.label.startsWith('Welcome the two')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(3.5); s.cameras.main.centerOn(t.x+10, t.y-10); }} G.say(''); }})()")
        await pg.wait_for_timeout(1000); await pg.screenshot(path=SHOT + "champ_strangers.png")
        await pg.evaluate(KIND)
        print(f" with {meal} and wine:", await act(pg, "House", "Welcome the two strangers"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Zeus'), G.favor('Hera'), G.count('{meal}'), G.count('Wine')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: Lykaon's table
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Zeus = 8; G.data.day += 1; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Zeus for his second", "G.daylight - 1"), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.clock = 4; {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await pg.evaluate(KIND); await choose(pg, "Refuse the king"); await pg.evaluate(UNKIND)
        print(" the king's table:", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; G.data.crown = null; 0")
        await go(pg, "Wild", hx, hy); await pg.wait_for_timeout(1200)
        n0 = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).length"); print(" bare-headed, wolves:", n0)
        if n0: bad.append("wolf before the oak")
        await pg.evaluate(f"(()=>{{ G.data.crown = {{ mats: ['oak'], until: G.absHour + 48, gains: [] }}; {Wd}.champRecheck(); }})()"); await pg.wait_for_timeout(600)
        k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" crowned in oak:", k)
        if len(k) != 1: bad.append("wolf-king: " + str(k))
        if k:
            await pg.evaluate(f"(()=>{{ G.data.clock = 4; const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(a.sprite.x, a.sprite.y-6); s.invuln=99; s.player.setPosition(a.sprite.x+40, a.sprite.y+6); G.say(''); }})()")
            await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_lykaon.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            print(" the wolf-king:", (await pg.evaluate(TALK))[:160])
        t = await pg.evaluate(f"[{R}.trial]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: the sinews of Zeus
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Zeus = 10; G.data.day += 1; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Zeus for his third", "G.daylight + 2"), "|", (await pg.evaluate(TALK))[:120])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; G.removeItem('Syrinx', G.count('Syrinx')); G.removeItem('Aulos', G.count('Aulos')); G.removeItem('Lyre', G.count('Lyre')); 0")
        await go(pg, "Wild", hx, hy); await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" no pipes, unsung:", await act(pg, "Wild", "Pipe the dragoness"), "|", (await pg.evaluate(TALK))[:80])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Syrinx', 1); 0")
        print(" pipes, unsung:", await act(pg, "Wild", "Pipe the dragoness"), "|", (await pg.evaluate(TALK))[:80])
        if await pg.evaluate(f"{R}.trial") != 2 or await pg.evaluate("G.count('ZeusSinews')"): bad.append("lulled without the song")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.songUsed.shepherd = G.dayNumber; G.data.clock = 4; const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Pipe the dragoness')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-18, t.y-14); }} G.say(''); }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_delphyne.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); G.data.clock = G.daylight + 2; }})()")
        await pg.evaluate(KIND)
        print(" piped and sung:", await act(pg, "Wild", "Pipe the dragoness"), "|", (await pg.evaluate(TALK))[:160], "| sinews:", await pg.evaluate("G.count('ZeusSinews')"))
        await pg.evaluate(UNKIND)
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); 0")
        await go(pg, "Wild", hx, hy)
        print(" to Zeus:", await act(pg, "Wild", "Give Zeus back his sinews"), "|", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Zeus'), G.favor('Hera'), G.count('ZeusSinews')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Zeus = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/Don't drop it/.test(x)).length; })()")
        print("the gift:", n, "| bolt:", await pg.evaluate("G.count('ZeusBolt')"))
        if not n: bad.append("no gift")
        u = await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.clock = 4; const none = s.useChampGift('ZeusBolt'); const used0 = G.data.champ.Zeus.used; const w = s.makeCreatureAt('wolf', s.player.x + 40, s.player.y); const b = s.makeCreatureAt('boar', s.player.x - 40, s.player.y); s.useChampGift('ZeusBolt'); return [used0 === G.dayNumber, w.state, b.state, G.data.champ.Zeus.used === G.dayNumber]; }})()")
        print(" bolt (spent with nothing in sight?, wolf, boar, spent now?):", u)
        if u[0] or u[1] != 'dead' or u[3] is not True: bad.append("bolt: " + str(u))
        d = await pg.evaluate("(()=>{ G.data.champ.Zeus.home = true; G.data.favor.Apollo = 5; let down = 0; for (let i = 0; i < 40; i++) { G.data.clock = G.daylight + 3; G.sleep(false); if (G.favor('Apollo') < 5) down++; } return [G.favor('Apollo'), down]; })()")
        print(" bolt on the altar, Apollo 5 after 40 nights (favor, times it fell):", d)
        if d[1]: bad.append("favor faded: " + str(d))
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
