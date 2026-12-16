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
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; G.data.aretai.Phoenix = 40; })()")
        # --- the calling
        r = await pg.evaluate("(()=>{ G.data.favor.Aphrodite = 6; G.data.favor.Artemis = 4; G.data.clock = G.daylight + 3; const n = G.sleep(false); return [n.notes.filter(x=>/marked you/.test(x)).length, JSON.stringify(G.data.champ)]; })()")
        print("calling:", r)
        if not r[0]: bad.append("no calling at favor 6")
        # --- trial 1: the lovers
        await go(pg, "Village")
        await pg.evaluate(f"G.data.favor.Aphrodite = 6; G.data.clock = 3; {Vi}.champNow('Aphrodite'); 0")  # (favor can drift overnight)
        v = await pg.evaluate(f"JSON.stringify({R}.vars)"); print("drawn:", v)
        await pg.evaluate(f"(()=>{{ const V={Vi}, id={R}.vars.hId; const x = V.walkers.find(x=>x.w.folk.id===id); V.folkTalk(x.w, x.h, ''); }})()"); await pg.wait_for_timeout(200)
        o = await opts(pg); print("talk options:", [x for x in o if "mind" in x])
        await choose(pg, "Something's on your mind"); print(" told:", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]"); print(" the beloved at", hx, hy, "| ribbon:", await pg.evaluate("G.count('LoveRibbon')"))
        await go(pg, "Wild", hx, hy)
        print(" out there:", await act(pg, "Wild", "Give"), "|", (await pg.evaluate(TALK))[:160])
        await pg.screenshot(path=SHOT + "champ_beloved.png")
        await go(pg, "Village", 0, 1)
        await pg.evaluate("G.data.clock = 3; G.addItem('Honey', 1); G.addItem('Wine', 1); 0")
        await pg.evaluate(f"(()=>{{ const V={Vi}, id={R}.vars.hId; const x = V.walkers.find(x=>x.w.folk.id===id); V.folkTalk(x.w, x.h, ''); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, "Speak to"); print(" the family:", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.data.clock = G.daylight - 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print(" at the well:", await act(pg, "Village", "Bring the lovers"), "|", (await pg.evaluate(TALK))[:240])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Aphrodite'), G.favor('Artemis')]"); print(" trial now", t)
        await pg.screenshot(path=SHOT + "champ_well.png")
        if t[0] != 1: bad.append("trial 1 not done")
        # --- trial 2: the contest of grace
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.favor.Aphrodite = 8; G.data.day += 1; G.data.clock = G.daylight - 1; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("trial 2, shrine:", await act(pg, "Village", "Pray to Aphrodite"), "|", (await pg.evaluate(TALK))[:200])
        city = await pg.evaluate(f"{R}.vars.city"); print(" city:", city)
        await pg.evaluate("G.addItem('Myrtle', 3); G.addItem('Garland', 1); 0")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Wd}.champHall({{ name: {R}.vars.city, king: 'Proitos' }}); }})()".replace(Wd, Vi)); await pg.wait_for_timeout(200)
        print(" hall:", await opts(pg))
        await choose(pg, "Enter the contest"); print(" contest:", (await pg.evaluate(TALK))[:240])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("trial 2 not done")
        # --- trial 3: the boar of Adonis
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.favor.Aphrodite = 10; G.data.day += 1; G.data.clock = 3; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("trial 3, shrine:", await act(pg, "Village", "Pray to Aphrodite"), "|", (await pg.evaluate(TALK))[:160])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        boar = await pg.evaluate(f"(()=>{{ const a={Wd}.animals.find(a=>a.champ); return a ? [a.kind, a.hp, Math.round(a.sprite.x), Math.round(a.sprite.y)] : null; }})()")
        print(" the great boar:", boar)
        if not boar: bad.append("no great boar")
        else:
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.centerOn(a.sprite.x+10, a.sprite.y); s.player.setPosition(a.sprite.x-30, a.sprite.y); s.invuln=99; }})()")
            await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + "champ_boar.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
            print(" slain:", (await pg.evaluate(TALK))[:260])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Aphrodite'), G.favor('Artemis')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # --- the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Aphrodite = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/doves/.test(x)); })()")
        print("the gift:", [x[:160] for x in n], "| dove:", await pg.evaluate("G.count('AphroditeDove')"))
        if not await pg.evaluate("G.count('AphroditeDove')"): bad.append("no dove")
        u = await pg.evaluate(f"(()=>{{ const s=game.scene.getScenes(true).find(s=>s.goTo); s.useChampGift('AphroditeDove'); const a = window._log.slice(-1)[0]; s.useChampGift('AphroditeDove'); return [a, window._log.slice(-1)[0], G.songOn('charm2')]; }})()")
        print(" used:", u)
        al = await pg.evaluate(f"(()=>{{ {U}.openAltar('home'); return {U}.talkOpts.map(o=>o.label).filter(l=>/dove/.test(l)); }})()"); print(" altar:", al)
        await choose(pg, "Set Aphrodite's dove");
        rel = await pg.evaluate("(()=>{ const r=G.npcRec('theron'); const a=r.relPts ?? 0; G.addRel('theron', 2); return [a, r.relPts]; })()"); print(" friendship moments with the dove home (+2 given):", rel)
        print(" quests:", await pg.evaluate(f"(()=>{{ {U}.closeTalk(); return game.scene.getScenes(true).find(s=>s.goTo).champHint('Aphrodite'); }})()"))
        print("ERRORS:", errs[:4]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
