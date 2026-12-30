"""Satyrs and centaurs, one by one (Dec 15): the centaurs' glade (named centaurs and centaurides; gifts loved and hated;
wine and a centaur; courtship to a wedding; the spouse at home and at dawn), and the satyrs' den you go into (the fire,
the dancers, one going wild). Very rare: never within 6 stadia. Shots wildkin_glade.png, wildkin_den.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"; Cv = "game.scene.getScene('Cave')"
SC = "game.scene.getScenes(true).find(s=>s.goTo)"
async def shot(pg, path, x, y):
    await pg.evaluate(f"(()=>{{ const s={SC}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn({x}, {y}); }})()"); await pg.wait_for_timeout(400)
    await pg.screenshot(path=path); await pg.evaluate(f"(()=>{{ const s={SC}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("window.WILD_HOME=true; 0"); bad = []
        await pg.evaluate("G.data.clock = 4; G.data.lifeStage = 4; (()=>{ let p=game.scene.getScene('Wild'); while (p && !Object.prototype.hasOwnProperty.call(p, 'maybeChallenge')) p = Object.getPrototypeOf(p); p.maybeChallenge = () => false; })(); 0")
        # rarity: near home, never; far out, seldom
        near = await pg.evaluate("(()=>{ const L=window.LAIRS_EXPORT; return [L.den.rare, L.camp.rare, L.grotto.rare ?? false]; })()")
        print("rare (den, camp, grotto):", near)
        # --- the glade
        await pg.evaluate("window.LAIR_KIND = 'camp'; 0")
        for sx in range(7, 14):
            await visit(pg, sx, 2, "{terrain:2,special:false,cleared:[]}", "G.data.clock = 4;")
            if await pg.evaluate(f"{Wd}.kinFolk.length > 0"): break
        g = await pg.evaluate(f"(()=>{{ const s={Wd}, l=s.rec.lair; return {{ id: l?.id, folk: (l?.folk||[]).map(f=>f.name+(f.female?'(f)':'')), kin: s.kinFolk.map(k=>k.img.texture.key) }}; }})()")
        print("glade:", g)
        if g["id"] != "camp" or not g["kin"]: bad.append(f"no glade: {g}")
        lx, ly = await pg.evaluate(f"[{Wd}.kinFolk[0].img.x, {Wd}.kinFolk[0].img.y]")
        await shot(pg, "/home/claude/test/wildkin_glade.png", lx + 20, ly - 20)
        T = f"{Wd}.kinFolk[0]"
        await pg.evaluate(f"(()=>{{ const k={T}; {Wd}.talkKin('centaur', k.fr); }})()"); await pg.wait_for_timeout(200)
        print(" first words:", (await pg.evaluate(f"{U}.talkLast.text"))[:120], "|", await opts(pg))
        tastes = await pg.evaluate(f"(()=>{{ const f={T}.fr; return [f.loves, f.likes, f.hates]; }})()"); print(" tastes:", tastes)
        love, hate = tastes[0][0], tastes[2][0]
        r0 = await pg.evaluate(f"{T}.fr.rel")
        await pg.evaluate(f"(()=>{{ G.data.slots[9] = {{ id: '{love}', qty: 1 }}; G.data.selected = 9; {Wd}.talkKin('centaur', {T}.fr); }})()"); await choose(pg, "Give")
        r1 = await pg.evaluate(f"{T}.fr.rel"); print(f" loved {love}: {r0} -> {r1} |", (await pg.evaluate(f"{U}.talkLast.text"))[:150])
        await pg.evaluate(f"(()=>{{ {T}.fr.giftDay = -1; G.data.slots[9] = {{ id: '{hate}', qty: 1 }}; G.data.selected = 9; {Wd}.talkKin('centaur', {T}.fr); }})()"); await choose(pg, "Give")
        r2 = await pg.evaluate(f"{T}.fr.rel"); print(f" hated {hate}: {r1} -> {r2} |", (await pg.evaluate(f"{U}.talkLast.text"))[:150])
        if not (r1 == r0 + 2 and r2 == r1 - 3): bad.append("gift hearts wrong")
        # wine: a centaur goes wild
        await pg.evaluate(f"(()=>{{ const k={Wd}.kinFolk[1] ?? {T}; window.__k = k; k.fr.giftDay = -1; k.fr.rel = 2; G.data.slots[9] = {{ id: 'Wine', qty: 1 }}; G.data.selected = 9; {Wd}.talkKin('centaur', k.fr); const o={U}.talkOpts.find(o=>o.label.startsWith('Give')); const r=Math.random; Math.random=()=>0.01; try {{ o.fn(); }} finally {{ Math.random=r; }} }})()")
        await pg.wait_for_timeout(400)
        rage = await pg.evaluate(f"(()=>{{ const s={Wd}; return [window.__k.fr.rel, window.__k.img.visible, s.animals.filter(a=>a.kind==='centaur' && a.state!=='dead').map(a=>a.state).join(',')]; }})()")
        print(" wine for a centaur:", rage, "|", [l for l in await pg.evaluate("window._log.slice(-3)")][-1][:160])
        if rage[1] or not rage[2]: bad.append("no centaur rage")
        await pg.evaluate(f"{U}.closeTalk(); 0")
        # courtship to the wedding
        await pg.evaluate(f"(()=>{{ const k={T}; k.fr.rel = 12; k.fr.sawDay = G.dayNumber; k.fr.giftDay = G.dayNumber; G.data.favor.Poseidon = 7; G.data.friends = (G.data.friends||[]).filter(f=>f.role!=='spouse'); G.addItem('Garland',1); G.addItem('Meat',2); G.data.clock = G.daylight - 1.5; {Wd}.talkKin('centaur', k.fr); }})()")
        o = await opts(pg); print(" at 12 hearts:", o)
        await pg.evaluate(f"(()=>{{ const k={T}; {U}.talkOpts.find(o=>o.label.startsWith('Ride out')).fn(); }})()")
        print(" ride out:", (await pg.evaluate(f"{U}.talkLast.text"))[:180])
        await pg.evaluate(f"(()=>{{ {Wd}.talkKin('centaur', {T}.fr); }})()")
        await choose(pg, "Ask")
        sp = await pg.evaluate("JSON.stringify(G.spouse && [G.spouse.name, G.spouse.wildkin, G.spouse.title])")
        print(" wed:", sp, "|", (await pg.evaluate(f"{U}.talkLast.text"))[:200])
        if "centaur" not in (sp or ""): bad.append("no wedding")
        notes = await pg.evaluate("(()=>{ const out=[]; for (let i=0;i<2;i++) { G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; G.data.clock=G.daylight+3; out.push(...G.sleep(false,false).notes.filter(n=>n.includes(G.spouse.name))); } return out; })()")
        print(" mornings:", notes)
        # at home
        await pg.evaluate(f"{U}.closeTalk(); G.data.clock = 4; G.data.scene='Farm'; G.data.entry='N'; G.data.px=-1; G.data.py=-1; {SC}.goTo('Farm')")
        await pg.wait_for_function("game.scene.isActive('Farm') && !!game.scene.getScene('Farm').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
        home = await pg.evaluate("game.scene.getScene('Farm').targets.filter(t=>t.label && t.label.startsWith('Speak with')).map(t=>t.label)")
        print(" on the farm:", home)
        if not home: bad.append("spouse not at home")
        # --- the den
        await pg.evaluate("window.LAIR_KIND = 'den'; 0")
        for sx in range(8, 15):
            await visit(pg, sx, -3, "{terrain:1,special:false,cleared:[]}", "G.data.clock = G.daylight + 2;")
            if await pg.evaluate(f"!!{Wd}.rec.lair"): break
        d = await pg.evaluate(f"(()=>{{ const s={Wd}, l=s.rec.lair; return {{ id: l?.id, folk: (l?.folk||[]).map(f=>f.name), out: s.kinFolk.length, door: !!s.targets.find(t=>t.label==='Go into the satyrs\\' den') }}; }})()")
        print("den outside:", d)
        if d["id"] != "den" or not d["door"]: bad.append(f"no den: {d}")
        await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Go into the satyrs\\' den').act()")
        await pg.wait_for_function(f"game.scene.isActive('Cave') && !!{Cv}.player?.active", timeout=60000); await pg.wait_for_timeout(1800)
        inside = await pg.evaluate(f"(()=>{{ const s={Cv}; return {{ kin: s.kinFolk.map(k=>k.fr.name), fire: !!s.targets.find(t=>/fire/.test(t.label||'')), log: window._log.slice(-1)[0] }}; }})()")
        print("inside:", inside)
        if not inside["kin"] or not inside["fire"]: bad.append(f"den inside empty: {inside}")
        await pg.evaluate(f"{U}.closeTalk(); window._log.length = 0; 0"); await pg.wait_for_timeout(2500)
        await shot(pg, "/home/claude/test/wildkin_den.png", 20 * 16 + 8, 8 * 16 + 4)
        await pg.evaluate(f"{Cv}.targets.find(t=>/fire/.test(t.label||'')).act()"); await pg.wait_for_timeout(200)
        print(" by the fire:", (await pg.evaluate(f"{U}.talkLast.title")), "|", await opts(pg))
        await pg.evaluate(f"{U}.closeTalk(); (()=>{{ const k={Cv}.kinFolk[0]; k.fr.rel = -2; k.fr.talkDay = -1; window.__d = k; }})()")
        await pg.evaluate(f"(()=>{{ {Cv}.talkKin('satyr', window.__d.fr); const o={U}.talkOpts.find(o=>o.label.startsWith('Fool')); window.CRAFT_ROLL=12; const r=Math.random; Math.random=()=>0.999; try {{ o.fn(); }} finally {{ Math.random=r; }} }})()")
        await pg.wait_for_timeout(200)
        w = await pg.evaluate("[window.__d.fr.rel, window.__d.fr.wildDay === G.dayNumber]"); print(" a bad word to a sore satyr:", w, "|", (await pg.evaluate("window._log.slice(-1)[0]"))[:140])
        p0 = await pg.evaluate("[window.__d.bx, window.__d.by]"); await pg.wait_for_timeout(1200); p1 = await pg.evaluate("[window.__d.bx, window.__d.by]")
        print(" wild satyr moves toward you:", p0, "->", p1)
        if not w[1] or p0 == p1: bad.append("satyr didn't go wild")
        print("ERRORS:", errs[:4]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
