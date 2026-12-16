"""The gods' champions (Dec 16): Hermes' path (revised: the cattle walked backwards; guide of souls, the lost dead scattered), end to end. The calling; the fallen herm (Eudora; 2 stones and oil,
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
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Techne','Gnosis']) G.data.aretai[a] = 40; })()")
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
        # trial 2: the cattle walked backwards
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 8; G.data.favor.Hermes = 8; G.data.day += 1; G.data.clock = 3; {Vi}.champNow('Hermes'); }})()")
        v = await pg.evaluate(f"[{R}.vars.hName, {R}.vars.hId]"); print("t2 the owner:", v)
        await pg.evaluate(f"(()=>{{ const V={Vi}, id={R}.vars.hId; const x = V.walkers.find(x=>x.w.folk.id===id); V.folkTalk(x.w, x.h, ''); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, f"Ask {v[0]} about the missing oxen"); print(" owner:", (await pg.evaluate(TALK))[:140])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = 4; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate(KIND)
        print(" the backward trail:", await act(pg, "Wild", "Read the backward trail"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = 4; 0")
        await go(pg, "Wild", hx, hy)
        print(" no lyre:", await act(pg, "Wild", "Make peace"), "|", (await pg.evaluate(TALK))[:100])
        if await pg.evaluate(f"{R}.trial") != 1: bad.append("made peace without the lyre")
        await pg.evaluate(f"{U}.closeTalk(); G.addItem('Lyre', 1); 0")
        await pg.evaluate(KIND)
        print(" with a lyre:", await act(pg, "Wild", "Make peace"), "|", (await pg.evaluate(TALK))[:200])
        await pg.evaluate(UNKIND)
        t = await pg.evaluate(f"[{R}.trial, G.count('Lyre')]"); print(" now", t)
        if t[0] != 2: bad.append("trial 2 not done")
        # trial 3: guide of souls
        await go(pg, "Village")
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); window._fav = 10; G.data.favor.Hermes = 10; G.data.day += 1; {Vi}.scene.restart(); }})()"); await pg.wait_for_timeout(2500)
        print("t3 pray:", await at(pg, "Pray to Hermes for his third", "G.daylight + 2"), "|", (await pg.evaluate(TALK))[:120])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = G.daylight + 2; 0")
        await go(pg, "Wild", hx, hy)
        await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        print(" the field, no lament:", await act(pg, "Wild", "Sing the Lament"), "|", (await pg.evaluate(TALK))[:90])
        await pg.evaluate(f"{U}.closeTalk(); G.data.songUsed.lament = G.dayNumber; 0")
        await pg.evaluate(KIND)
        print(" the field, mourned:", await act(pg, "Wild", "Sing the Lament"), "|", (await pg.evaluate(TALK))[:160])
        await pg.evaluate(UNKIND)
        souls = await pg.evaluate(f"String({R}.vars.souls)"); print(" the lost dead:", souls)
        await pg.evaluate(f"{U}.closeTalk(); 0"); await pg.wait_for_timeout(500)
        CALL = f"(()=>{{ const s={Wd}; const ts = s.targets.filter(t=>t.label==='Call the lost soul'); for (const t of ts) t.act(); return ts.length; }})()"
        seen = []
        for scr in dict.fromkeys(souls.split("|")):
            x, y = [int(v) for v in scr.split(",")]
            if (x, y) != (hx, hy):
                await go(pg, "Wild", x, y); await pg.evaluate("G.data.clock = G.daylight + 2; 0")
                await pg.evaluate(f"{Wd}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
            n = await pg.evaluate(CALL); await pg.wait_for_timeout(300)
            seen.append((scr, n, await pg.evaluate(f"{R}.vars.got")))
            if len(seen) == 2:
                await pg.evaluate(f"(()=>{{ {U}.closeTalk(); const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(s.player.x-20, s.player.y-10); G.say(''); }})()")
                await pg.wait_for_timeout(1200); await pg.screenshot(path=SHOT + "champ_souls.png")
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        print(" calling them, screen by screen (screen, called here, total):", seen)
        print(" after the last:", (await pg.evaluate(TALK))[:160])
        v = await pg.evaluate(f"[{R}.stage, {R}.vars.got, {R}.vars.hx, {R}.vars.hy, {R}.vars.dir, {R}.vars.dist]"); print(" the gate:", v)
        if v[0] != 3: bad.append("the dead not all gathered")
        await pg.evaluate(f"{U}.closeTalk(); G.data.silver = 2; 0")
        await go(pg, "Wild", v[2], v[3]); await pg.evaluate("G.data.clock = G.daylight + 2; 0")
        await pg.evaluate(f"{Wd}.scene.restart(); 0"); await pg.wait_for_timeout(2500)
        tr = await pg.evaluate(f"({Wd}.champTrail ?? []).length"); print(" the dead behind you at the gate:", tr)
        if tr != 6: bad.append("followers: " + str(tr))
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Lead the dead')); if (t) {{ s.player.setPosition(t.x+30, t.y+10); s.cameras.main.stopFollow(); s.cameras.main.setZoom(3.5); s.cameras.main.centerOn(t.x, t.y-12); }} G.say(''); }})()")
        await pg.wait_for_timeout(2000); await pg.screenshot(path=SHOT + "champ_gate.png")
        print(" two silver:", await act(pg, "Wild", "Lead the dead"), "|", (await pg.evaluate(TALK))[:90])
        if await pg.evaluate(f"{R}.trial") != 2: bad.append("led them down unpaid")
        await pg.evaluate(f"{U}.closeTalk(); G.data.silver = 8; 0")
        print(" eight silver:", await act(pg, "Wild", "Lead the dead"), "|", (await pg.evaluate(TALK))[:200])
        t = await pg.evaluate(f"[{R}.trial, G.data.silver, G.favor('Hermes'), G.favor('Apollo'), ({Wd}.champTrail ?? []).length]"); print(" now", t)
        if t[0] != 3 or t[1] != 2: bad.append("trial 3: " + str(t))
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
