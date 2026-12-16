"""The thief's trade (Dec 15): pockets (the lift), stalls, break-ins, rustling, road robbery, the fence, graves,
being caught (double restitution, doors shut), stolen goods known where they were taken.
Sections: lift pocket stall house rustle road fence grave. Shots thief_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd, spawn
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
Vi = "game.scene.getScene('Village')"
LOG = "window._log.slice(-1)[0]"
TALK = f"({U}.talkLast ? {U}.talkLast.text : '')"
async def opts(pg): return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def choose(pg, prefix):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}+' in '+{U}.talkOpts.map(o=>o.label).join('|')); o.fn();}})()"); await pg.wait_for_timeout(150)

async def go(pg, scene):
    await pg.evaluate(f"(()=>{{ {U}.closeTalk && {U}.closeTalk(); G.data.scene='{scene}'; G.data.entry='S'; game.scene.getScenes(true).find(s=>s.goTo).goTo('{scene}'); }})()")
    for _ in range(60):
        await pg.wait_for_timeout(300)
        if await pg.evaluate(f"game.scene.isActive('{scene}') && !!game.scene.getScene('{scene}').player"): break
    await pg.wait_for_timeout(800)

async def main():
    which = sys.argv[1:] or ["lift", "pocket", "stall", "house", "rustle", "road", "fence", "grave"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.maybeChallengeOff = true; 0")
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; })()")
        sneak = "(()=>{ const s=game.scene.getScenes(true).find(s=>s.goTo); if (!s.player.texture.key.endsWith('_c')) s.toggleSneak(); G.essence.Water = 999; })()"
        if "lift" in which:
            # the real game: shown, then eased off with Esc
            await pg.evaluate(f"window._lift=null; {U}.playLift({{who:'Kleon', skill:6, alert:1}}, r=>window._lift=r)")
            await pg.wait_for_timeout(900); await pg.screenshot(path=SHOT + "thief_lift.png")
            await pg.keyboard.press("Escape"); await pg.wait_for_timeout(600)
            r = await pg.evaluate("window._lift"); print("lift eased off:", r)
            if r != "off": bad.append("lift didn't ease off")
            # left alone, the mark turns
            await pg.evaluate(f"window._lift=null; {U}.playLift({{who:'Kleon', skill:3, alert:6}}, r=>window._lift=r)")
            for _ in range(40):
                await pg.wait_for_timeout(250)
                if await pg.evaluate("window._lift"): break
            r = await pg.evaluate("window._lift"); print("lift left alone:", r)
            if r != "fail": bad.append("unease never filled")
        if "pocket" in which:
            await go(pg, "Village")
            await pg.evaluate("G.data.clock = 3; G.data.aretai.Metis = 9; 0")
            await pg.evaluate(sneak)
            setw = f"""(()=>{{ const V={Vi}; const m=V.walkers.map(x=>x.w).find(w=>w.folk.age!=='child'&&w.sprite.visible); m.wait=99; m.doing='idle'; m.facing=0; m.sprite.setVelocity(0,0); V.player.setPosition(m.sprite.x, m.sprite.y-12); return m.folk.name; }})()"""
            # hide the other onlookers for a clean lift
            await pg.evaluate(f"(()=>{{ const V={Vi}; window._onl = V.onlookers; V.onlookers = () => []; }})()")
            name = await pg.evaluate(setw)
            s0 = await pg.evaluate("G.data.silver"); h0 = await pg.evaluate("G.data.favorPts?.Hermes ?? 0")
            await pg.evaluate(f"window.LIFT_SURE='deft'; {Vi}.tryPocket()"); await pg.wait_for_timeout(200)
            s1 = await pg.evaluate("G.data.silver"); print(f"pocket {name}:", s1 - s0, "silver |", await pg.evaluate(LOG))
            if s1 <= s0 and "purse" not in (await pg.evaluate(LOG) or ""): bad.append("no silver from a pocket")
            again = await pg.evaluate(f"(()=>{{ {Vi}.tryPocket(); return window._log.slice(-1)[0]; }})()")
            print(" again:", again)
            # from the front: refused
            await pg.evaluate(f"(()=>{{ const V={Vi}; const m=V.walkers.map(x=>x.w).filter(w=>w.folk.age!=='child'&&w.sprite.visible)[1]; m.wait=99; m.doing='idle'; m.facing=3; V.player.setPosition(m.sprite.x, m.sprite.y-12); }})()")
            await pg.evaluate(f"window.LIFT_SURE='clean'; {Vi}.tryPocket()"); print(" from the front:", await pg.evaluate(LOG))
            # caught: fail on a third
            await pg.evaluate(f"(()=>{{ const V={Vi}; const m=V.walkers.map(x=>x.w).filter(w=>w.folk.age!=='child'&&w.sprite.visible)[2]; m.wait=99; m.doing='idle'; m.facing=0; V.player.setPosition(m.sprite.x, m.sprite.y-12); }})()")
            await pg.evaluate(f"window.LIFT_SURE='fail'; G.data.silver = 3; {Vi}.tryPocket()"); await pg.wait_for_timeout(200)
            t = await pg.evaluate(TALK); print(" caught:", t[:300])
            await pg.screenshot(path=SHOT + "thief_caught.png")
            if "Thief" not in t or not await pg.evaluate("G.data.theft.banned.village > G.dayNumber"): bad.append("not caught / not banned")
            await pg.evaluate(f"{U}.closeTalk()")
            await pg.evaluate(f"(()=>{{ G.data.clock=3; {U}.talkTo(window.VILLAGERS.theron); }})()"); await pg.wait_for_timeout(150)
            sh = await pg.evaluate(TALK); print(" Theron now:", sh[:140])
            if "Thief" not in sh and "door" not in sh and "Not you" not in sh: bad.append("Theron still talks")
            await pg.evaluate(f"{U}.closeTalk(); {Vi}.onlookers = window._onl; G.data.theft.banned = {{}}; window.LIFT_SURE=undefined; 0")
        if "stall" in which:
            if not await pg.evaluate("game.scene.isActive('Village')"): await go(pg, "Village")
            await pg.evaluate(f"(()=>{{ G.data.clock = 3; G.data.aretai.Metis = 40; const V={Vi}; window._onl = V.onlookers; V.onlookers = () => []; }})()")
            await pg.evaluate(sneak)
            r = await pg.evaluate(f"""(()=>{{ const V={Vi}; const st=V.stalls[0]; st.eye = 0.5; st.away = true; V.liftStall('pots', 'the potter', st); const sl=G.data.slots.find(s=>s&&s.from); return [window._log.slice(-1)[0], sl && sl.id, sl && sl.from]; }})()""")
            print("stall, his back turned:", r)
            if not r[1] or r[2] != "village": bad.append("no stolen ware from a stall")
            r2 = await pg.evaluate(f"""(()=>{{ const V={Vi}; const st=V.stalls[1]; st.eye = 8; st.away = false; V.liftStall('fruit', 'the fruit-seller', st); return {TALK}; }})()""")
            print(" stall, he's watching:", r2[:160])
            if "Hands off" not in r2: bad.append("watched stall didn't catch")
            await pg.evaluate(f"{U}.closeTalk(); G.data.theft.banned = {{}}; 0")
            # sold where it was taken: known (Metis low makes it certain)
            k = await pg.evaluate(f"""(()=>{{ G.data.aretai.Metis = -30; const sl=G.data.slots.find(s=>s&&s.from); const u={U}; const r = u.knownStolen(sl, 'miller', 'Theron', 'theron'); return [r, {TALK}]; }})()""")
            print(" sold to Theron:", k[0], "|", k[1][:200])
            if not k[0]: bad.append("stolen ware not known in its village")
            f = await pg.evaluate(f"""(()=>{{ const sl={{id:'Amphora', qty:1, from:'village'}}; return [{U}.knownStolen(sl, 'fence', 'x'), ]; }})()""")
            if f[0]: bad.append("the fence asked questions")
            await pg.evaluate(f"{U}.closeTalk(); {Vi}.onlookers = window._onl; G.data.theft.banned = {{}}; G.data.aretai.Metis = 9; 0")
        if "house" in which:
            if not await pg.evaluate("game.scene.isActive('Village')"): await go(pg, "Village")
            await pg.evaluate("G.data.clock = G.daylight + 2; G.data.aretai.Metis = 40; G.data.theft && (G.data.theft.sus = {}); G.addItem('HookKey', 1); 0")
            await pg.evaluate(sneak)
            lab = await pg.evaluate(f"{Vi}.targets.filter(t=>t.label&&t.label.startsWith('Break into')).map(t=>t.label)")
            print("break-in targets at night:", lab)
            if len(lab) < 3: bad.append("too few break-in targets")
            await pg.evaluate(f"{Vi}.targets.find(t=>t.label&&t.label.startsWith('Break into')&&t.label.endsWith('house')).act()"); await pg.wait_for_timeout(150)
            print(" door:", (await pg.evaluate(TALK))[:120], await opts(pg))
            await pg.screenshot(path=SHOT + "thief_door.png")
            await choose(pg, "Lift the bolt"); print(" in:", (await pg.evaluate(TALK))[:120])
            for step in ["Feel about", "Open the strongbox", "Slip out"]:
                if not any(o.startswith(step) for o in await opts(pg)): break
                await choose(pg, step); print(f" {step}:", (await pg.evaluate(TALK))[:200])
            stolen = await pg.evaluate("G.data.slots.filter(s=>s&&s.from).map(s=>s.id+':'+s.qty)")
            print(" stolen now:", stolen, "| broke:", await pg.evaluate("JSON.stringify(G.data.theft.broke)"))
            await pg.evaluate(f"{U}.closeTalk(); G.data.theft.banned = {{}}; 0")
            # by day, no
            day = await pg.evaluate(f"(()=>{{ G.data.clock=3; return {Vi}.targets.filter(t=>t.label&&t.label.startsWith('Break into')).length; }})()")
            if day: bad.append("break-in offered by day")
        if "rustle" in which or "road" in which or "fence" in which or "grave" in which:
            await go(pg, "Wild")
        if "rustle" in which:
            await pg.evaluate(f"(()=>{{ const r=G.data.screens[G.data.wx+','+G.data.wy]; r.farm={{tx:14,ty:8,w:13,h:9,kind:'flock',size:'small',seed:5,rel:0}}; r.hut=null; G.data.clock=G.daylight+2; G.data.goats=[]; {Wd}.scene.restart(); }})()")
            await pg.wait_for_timeout(2500)
            await pg.evaluate(sneak)
            n = await pg.evaluate(f"{Wd}.farmGoats.length"); lab = await pg.evaluate(f"{Wd}.targets.filter(t=>t.label==='Drive off their flock').length")
            print("fold:", n, "beasts, target", lab)
            if not lab: bad.append("no rustle target")
            await pg.evaluate(f"G.data.aretai.Kardia=40; G.data.aretai.Metis=40; {Wd}.rustle()"); await pg.wait_for_timeout(150)
            print(" fold:", (await pg.evaluate(TALK))[:120], await opts(pg))
            await choose(pg, "Take two"); print(" quiet:", (await pg.evaluate(TALK))[:160])
            hp0 = await pg.evaluate("G.favor('Hermes')")
            await choose(pg, "Walk them backward"); print(" backward:", (await pg.evaluate(TALK))[:260])
            gs = await pg.evaluate("G.data.goats.map(g=>g.name+(g.sheep?'(ewe)':'')+':'+g.stolen)")
            print(" your fold now:", gs, "| left there:", await pg.evaluate(f"{Wd}.farmGoats.length"), "| Hermes", hp0, "->", await pg.evaluate("G.favor('Hermes')"))
            if len(gs) != 2: bad.append("rustled beasts not in your fold")
            # the morning: a plain trail is followed (forced plain 3 and certain by Math? use the rule many times on copies)
            fol = await pg.evaluate("""(()=>{ const k=Object.keys(G.data.theft.rustled)[0]; let n=0; const saved=JSON.stringify(G.data); for (let i=0;i<40;i++){ G.data=JSON.parse(saved); G.data.theft.rustled[k].plain=3; G.data.theft.rustled[k].day=G.dayNumber-1; G.data.theft.rustled[k].settled=false; const before=G.data.goats.length; G.sleep(false); if (G.data.goats.length < before) n++; } G.data=JSON.parse(saved); return n; })()""")
            print(" a plain trail followed at dawn:", fol, "of 40")
            if fol < 18 or fol > 38: bad.append(f"trail followed {fol}/40")
            await pg.evaluate(f"{U}.closeTalk(); G.data.theft.banned = {{}}; G.data.clock = 3; 0")
        if "road" in which:
            await pg.evaluate("G.data.clock = 3; 0")
            ok = await spawn(pg, "traveler")
            await pg.evaluate(f"(()=>{{ const g={Wd}.ways[0]; for (const p of g.people) p.hold=99; }})()")
            await pg.evaluate(f"{Wd}.talkWay({Wd}.ways[0], {Wd}.ways[0].people[0])"); await pg.wait_for_timeout(150)
            print("road options:", await opts(pg))
            await pg.evaluate("G.data.aretai.Thymos = 40; 0")
            await choose(pg, "Demand their purse"); print(" demand:", await opts(pg))
            s0 = await pg.evaluate("G.data.silver"); hb = await pg.evaluate("G.data.currencies.Hubris")
            await choose(pg, "Threaten them"); t = await pg.evaluate(TALK)
            print(" threatened:", t[:200], "| silver +", await pg.evaluate("G.data.silver") - s0, "| Hubris", hb, "->", await pg.evaluate("G.data.currencies.Hubris"))
            if await pg.evaluate("G.data.silver") <= s0 and "hand it over" not in t: bad.append("robbery took nothing")
            await pg.evaluate(f"{U}.closeTalk(); 0")
        if "fence" in which:
            await pg.evaluate("G.addStolen('Amphora', 2, 'village'); G.addItem('Amphora', 1); 0")
            ok = await spawn(pg, "peddler")
            await pg.evaluate(f"(()=>{{ const g={Wd}.ways[0]; for (const p of g.people) p.hold=99; }})()")
            await pg.evaluate(f"{Wd}.talkWay({Wd}.ways[0], {Wd}.ways[0].people[0])"); await pg.wait_for_timeout(150)
            o = await opts(pg); print("peddler:", [x for x in o if "explain" in x])
            if not any("explain" in x for x in o): bad.append("no fence at the peddler")
            await choose(pg, "Show him things"); await pg.wait_for_timeout(300)
            rows = await pg.evaluate(f"[{U}.market, ...{U}.children.list.filter(o=>o.type==='Container')].flatMap(c=>c ? c.list.filter(o=>o.text).map(o=>o.text) : []).filter(t=>/Amphora/.test(t))")
            print(" fence rows:", rows)
            await pg.screenshot(path=SHOT + "thief_fence.png")
            await pg.evaluate(f"{U}.closeMarket(); 0")
        if "grave" in which:
            await pg.evaluate("G.data.clock = G.daylight + 2; G.addItem('mattock',1); 0")
            h0 = await pg.evaluate("G.favor('Hades')")
            await pg.evaluate(f"{Wd}.robGrave()"); print("grave:", await pg.evaluate(LOG), "| Hades", h0, "->", await pg.evaluate("G.favor('Hades')"))
            await pg.evaluate(f"{Wd}.robGrave()"); print(" again:", await pg.evaluate(LOG))
        print("ERRORS:", errs[:4]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
