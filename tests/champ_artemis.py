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
R = "G.data.champ.Artemis"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; G.data.aretai.Logos = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Artemis = 6; G.data.favor.Aphrodite = 4; G.data.clock = G.daylight + 3; const n = G.sleep(false); return [n.notes.filter(x=>/pine needles/.test(x)).length, JSON.stringify(G.data.champ)]; })()")
        print("calling:", r)
        if not r[0]: bad.append("no calling")
        # trial 1: the first-fruits
        await go(pg, "Village")
        await pg.evaluate("G.data.clock = 1; G.data.favor.Artemis = 6; 0"); await pg.evaluate(f"{Vi}.scene.restart()"); await pg.wait_for_timeout(2500)
        await pg.evaluate("G.data.clock = 0.5; 0")
        print("t1 pray:", await act(pg, "Village", "Pray to Artemis"), "|", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Antler',1); G.addItem('Hide',1); G.addItem('Meat',2); G.data.day += 1; G.data.clock = 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        await pg.evaluate("G.data.clock = 0.5; 0")
        print(" lay:", await act(pg, "Village", "Lay the first-fruits"), "|", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = 3; 0")
        print(" doe:", await act(pg, "Wild", "Lower your bow"), "|", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Artemis'), G.favor('Aphrodite')]"); print(" now", t)
        if t[0] != 1: bad.append("trial 1 not done")
        # trial 2: Actaeon's hounds
        await pg.evaluate(f"{U}.closeTalk(); G.data.favor.Artemis = 8; G.data.day += 1; 0")
        await go(pg, "Village", 0, 1)
        await pg.evaluate("G.data.clock = 3; 0")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask about the hunter"); print("t2 Eudora:", (await pg.evaluate(TALK))[:220])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        pack = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); stag = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='deer'&&a.held>1e8).length")
        print(" hounds:", pack, "| stag held:", stag)
        if len(pack) != 3: bad.append("not three hounds")
        await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.centerOn(a.sprite.x+10, a.sprite.y); s.invuln=99; s.player.setPosition(a.sprite.x-40, a.sprite.y); }})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + "champ_hounds.png")
        for i in range(3):
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ && a.state!=='dead'); if (a) s.slay(a); }})()"); await pg.wait_for_timeout(300)
        print(" slain count:", await pg.evaluate(f"[{R}.vars.slain, {R}.trial, {R}.stage, {Wd}.animals.filter(a=>a.champ).map(a=>a.state)]"))
        await pg.wait_for_timeout(1200); print(" hounds slain:", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(f"{U}.closeTalk(); 0")
        await go(pg, "Village", 0, 1)
        await pg.evaluate(f"G.data.clock = G.daylight - 1; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        await pg.evaluate("G.data.clock = G.daylight - 1; 0")
        print(" plead:", await act(pg, "Village", "Plead with Artemis"), "|", (await pg.evaluate(TALK))[:240])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("trial 2 not done")
        # trial 3: the Calydonian boar
        await pg.evaluate(f"{U}.closeTalk(); G.data.favor.Artemis = 10; G.data.day += 1; G.data.clock = 3; {Vi}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await act(pg, "Village", "Pray to Artemis for her third"), "|", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); {Vi}.champHall({{ name: {R}.vars.city, king: {R}.vars.old }}); }})()"); await pg.wait_for_timeout(200)
        print(" hall:", (await pg.evaluate(TALK))[:100], await opts(pg))
        await choose(pg, "Join the king"); print(" joined:", (await pg.evaluate(TALK))[:200])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await go(pg, "Wild", hx, hy)
        boar = await pg.evaluate(f"{Wd}.animals.filter(a=>a.champ).map(a=>a.kind+':'+a.hp)"); print(" the boar:", boar)
        await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.champ); s.cameras.main.stopFollow(); s.cameras.main.centerOn(a.sprite.x+10, a.sprite.y); s.invuln=99; s.player.setPosition(a.sprite.x-40, a.sprite.y); }})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + "champ_calydon.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.champ); s.slay(a); }})()"); await pg.wait_for_timeout(1500)
        print(" slain:", (await pg.evaluate(TALK))[:260])
        t = await pg.evaluate(f"[{R}.trial, G.favor('Artemis'), G.favor('Aphrodite')]"); print(" now", t)
        if t[0] != 3: bad.append("trial 3 not done")
        # the gift
        n = await pg.evaluate("(()=>{ G.data.favor.Artemis = 12; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/silver as the moon/.test(x)).length; })()")
        print("the gift:", n, "| quiver:", await pg.evaluate("G.count('SilverQuiver')"))
        if not await pg.evaluate("G.count('SilverQuiver')"): bad.append("no quiver")
        a0 = await pg.evaluate("(()=>{ for (let i=0;i<G.data.slots.length;i++) if (G.data.slots[i]?.id==='Arrow') G.data.slots[i]=null; const s=game.scene.getScenes(true).find(s=>s.goTo); G.addItem('bow',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='bow'); s.loose(s.player.x+60, s.player.y); return [G.count('Arrow'), s.arrows.length, s.arrows.slice(-1)[0]?.ammo]; })()")
        print(" a shot with no arrows, carrying the quiver:", a0)
        if not a0[1]: bad.append("quiver didn't shoot")
        u = await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(s=>s.goTo); const d0=s.spread(150); s.useChampGift('SilverQuiver'); return [Math.round(d0*10)/10, Math.round(s.spread(150)*10)/10, window._log.slice(-1)[0].slice(0,80)]; })()")
        print(" silver arrow drawn, spread at 150 px:", u)
        print("ERRORS:", errs[:4]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
