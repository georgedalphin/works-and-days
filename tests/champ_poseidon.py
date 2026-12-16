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
R = "G.data.champ.Poseidon"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Poseidon = Math.max(G.data.favor.Poseidon, window._fav||6); 0")
    return await act(pg, "Village", label)
async def shore(pg, label, clock, extra=""):
    await pg.evaluate(f"G.data.favor.Poseidon = Math.max(G.data.favor.Poseidon, window._fav||6); 0")
    await visit(pg, 4, 0, BEACH, f"G.data.clock={clock}; {extra}")
    await pg.evaluate(f"G.data.clock = {clock}; 0")
    return await act(pg, "Wild", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; G.data.aretai.Kardia = 40; G.data.aretai.Logos = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Poseidon = 6; G.data.favor.Athena = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/salt on your lips/.test(x)).length; })()")
        print("calling:", r)
        await pg.evaluate("window._fav = 6; G.data.favor.Poseidon = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask about the white bull"); print("t1 Eudora:", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); 0")
        print(" bull, bare-headed:", await shore(pg, "Lead the white bull", 0.5), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"{U}.closeTalk(); G.data.crown = {{ mats: ['pine'], until: G.absHour + 48, gains: [] }}; G.data.clock = 0.5; 0")
        await pg.screenshot(path=SHOT + "champ_whitebull.png")
        await pg.evaluate("window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0")  # the dice, kind
        print(" bull, crowned in pine:", await act(pg, "Wild", "Lead the white bull"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate("Math.random = window._r; 0")
        t = await pg.evaluate(f"[{R}.trial, G.favor('Poseidon'), G.favor('Athena')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2
        await pg.evaluate(f"{U}.closeTalk(); window._fav = 8; G.data.favor.Poseidon = 8; G.data.day += 1; 0")
        await go(pg, "Village", 0, 1)
        await pg.evaluate(f"{Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t2 pray:", await at(pg, "Pray to Poseidon", 3), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); 0")
        print(" wreck:", await shore(pg, "Help the shipwrecked", 3), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"{U}.closeTalk(); 0"); await pg.wait_for_timeout(400)
        print(" swim, no song:", await act(pg, "Wild", "Sing to the sea"), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"{U}.closeTalk(); G.data.songUsed.rowers = G.dayNumber; 0")
        print(" swim, after the Rowers' chant:", await act(pg, "Wild", "Sing to the sea"), "|", (await pg.evaluate(TALK))[:200])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("trial 2 not done")
        # trial 3
        await pg.evaluate(f"{U}.closeTalk(); window._fav = 10; G.data.favor.Poseidon = 10; G.data.day += 1; 0")
        await go(pg, "Village", 0, 1)
        await pg.evaluate(f"{Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Poseidon", 3), "|", (await pg.evaluate(TALK))[:150])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, "Make the king pay"); print(" the king pays:", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(f"{U}.closeTalk(); 0")
        try: r = await shore(pg, "xx", 3)
        except Exception as e: print("VISIT FAILED", errs[:3]); raise
        print(" impure on the shore:", await pg.evaluate("window._log.slice(-2).join(' | ').slice(0,200)"), "| beast:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).length"))
        await visit(pg, 4, 0, BEACH, "G.data.clock=3; G.data.songBuff.pure = G.absHour + 12;")
        k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" pure: the ketos", k)
        if not k: bad.append("no ketos when pure")
        else:
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); {U}.closeTalk(); s.cameras.main.setZoom(6); s.cameras.main.centerOn(a.sprite.x, a.sprite.y-6); s.invuln=99; a.sprite.body && a.sprite.body.setVelocity(0,0); s.player.setPosition(a.sprite.x-40, a.sprite.y); }})()")
            await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + "champ_ketos.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            print(" slain:", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Poseidon'), G.favor('Athena')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        n = await pg.evaluate("(()=>{ G.data.favor.Poseidon = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/temper/.test(x)).length; })()")
        print("the gift:", n, "| trident:", await pg.evaluate("G.count('Trident')"))
        u = await pg.evaluate("(()=>{ G.essence.Water = 0; const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('Trident'); return [Math.round(G.essence.Water), G.songOn('row')]; })()")
        print(" trident struck:", u)
        if not await pg.evaluate("G.count('Trident')"): bad.append("no trident")
        print("ERRORS:", errs[:4]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
