"""The gods' champions (Dec 16): Ares' path, end to end. The calling; Fear and Rout (Lykos; the war-shrine by night,
refused bare-headed, then stood crowned in white poplar, Thymos); the dragon's teeth (the shrine at dawn; three
tooth-robbers at Ares' dead dragon, slain; the teeth sown, Metis); the duel of champions (the shrine; the king
persuaded, Logos; on the plain outside the city, the enemy's champion held back until the Paean, then slain); the
helmet at favor 12, worn, and on the altar. Shots champ_*.png."""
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
R = "G.data.champ.Ares"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Ares = Math.max(G.data.favor.Ares, window._fav||6); 0")
    return await act(pg, "Village", label)
async def shore(pg, label, clock, extra=""):
    await pg.evaluate(f"G.data.favor.Ares = Math.max(G.data.favor.Ares, window._fav||6); 0")
    await visit(pg, 4, 0, BEACH, f"G.data.clock={clock}; {extra}")
    await pg.evaluate(f"G.data.clock = {clock}; 0")
    return await act(pg, "Wild", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Thymos','Metis','Logos','Kratos']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Ares = 6; G.data.favor.Hephaestus = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/ones I like stay anyway/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: Fear and Rout
        await pg.evaluate("window._fav = 6; G.data.favor.Ares = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.lykos)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Lykos about the war-shrine"); print("t1 Lykos:", (await pg.evaluate(TALK))[:120])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.data.clock = G.daylight + 2; G.data.crown = null; 0")
        await go(pg, "Wild", hx, hy); await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" bare-headed:", await act(pg, "Wild", "Stand your ground"), "|", (await pg.evaluate(TALK))[:90])
        await pg.evaluate(f"{U}.closeTalk(); G.data.crown = {{ mats: ['poplar'], until: G.absHour + 48, gains: [] }}; 0")
        await pg.evaluate(KIND)
        print(" crowned in poplar:", await act(pg, "Wild", "Stand your ground"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.favor('Ares'), G.favor('Hephaestus')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: the dragon's teeth
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Ares = 8; G.data.day += 1; G.data.crown = null; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Ares for his second", 0.5), "|", (await pg.evaluate(TALK))[:120])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = 4; 0")
        await go(pg, "Wild", hx, hy); await pg.wait_for_timeout(1500)
        k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" the tooth-robbers:", k)
        if len(k) != 3: bad.append("robbers: " + str(k))
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.invuln = 99; for (const a of s.animals.filter(a=>a.champ)) s.slay(a); }})()"); await pg.wait_for_timeout(1500)
        print(" robbers down:", (await pg.evaluate(TALK))[:140])
        await pg.evaluate(f"{U}.closeTalk(); 0"); await pg.wait_for_timeout(500)
        await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Sow the dragon')); if (t) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-20, t.y-8); }} G.say(''); }})()")
        await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_drakon.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        await pg.evaluate(KIND)
        print(" the teeth sown:", await act(pg, "Wild", "Sow the dragon"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: the duel of champions
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Ares = 10; G.data.day += 1; G.data.clock = 3; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Ares for his third", 3), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await pg.evaluate(KIND); await choose(pg, "Offer yourself"); await pg.evaluate(UNKIND)
        print(" the king:", (await pg.evaluate(TALK))[:200])
        v = await pg.evaluate(f"[{R}.vars.cx, {R}.vars.cy, {R}.vars.hx, {R}.vars.hy, {R}.vars.dist, {R}.vars.dir]"); print(" city at, duel at:", v)
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = 4; 0")
        await go(pg, "Wild", v[2], v[3]); await pg.wait_for_timeout(1200)
        n0 = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).length"); print(" unsung, champions on the plain:", n0)
        if n0: bad.append("champion before the paean")
        await pg.evaluate(f"(()=>{{ G.data.songUsed.paean = G.dayNumber; {Wd}.champRecheck(); }})()"); await pg.wait_for_timeout(600)
        k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" after the paean:", k)
        if len(k) != 1: bad.append("champion: " + str(k))
        if k:
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(a.sprite.x, a.sprite.y-14); s.invuln=99; s.player.setPosition(a.sprite.x+40, a.sprite.y+6); G.say(''); }})()")
            await pg.wait_for_timeout(1500); await pg.screenshot(path=SHOT + "champ_duel.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            print(" the duel:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Ares'), G.favor('Hephaestus')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Ares = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/It suits you/.test(x)).length; })()")
        print("the gift:", n, "| helmet:", await pg.evaluate("G.count('AresHelm')"))
        if not n: bad.append("no gift")
        u = await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('AresHelm'); const a = G.songOn('aresHelm'); const v0 = G.vitalityMax; G.data.champ.Ares.home = true; return [a, v0, G.vitalityMax]; })()")
        print(" helmet on, Vitality max before and with it on the altar:", u)
        if not u[0] or u[2] - u[1] != 6: bad.append("helmet: " + str(u))
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
