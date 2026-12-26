"""The month's threads, Pyanepsion to Skirophorion (Dec 15): Hephaestus' tripod, Poseidon's wreck, Hera's cuckoo, Athena's
robe, Apollo's paean, Dionysus' goat-song, Hermes' goats, Ares' raiders, Zeus' usurper and the year's reckoning.
Sections: heph poseidon hera athena apollo dionysus hermes ares zeus. Shots thread_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit as _visit
async def visit(pg, *a):
    await pg.evaluate(f"{U}.closeTalk(); 0"); await _visit(pg, *a)
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"; V = "game.scene.getScene('Village')"
LOG = "window._log.slice(-1)[0]"
TXT = f"{U}.talkLast.text"
NIGHT = "(()=>{ G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; return G.sleep().notes; })()"
def start(month, day=3): return f"G.data.godThread=null; G.data.threadLog=[]; G.data.month={month}; G.data.day={day}; G.data.clock=4; G.data.fatigue=0; G.data.vitality=G.vitalityMax; 0"
async def vil(pg, who, pick=None):
    await pg.evaluate(f"{U}.closeTalk(); G.data.currencies.Kleos = 0; {U}.talkTo(VILLAGERS.{who})"); await pg.wait_for_timeout(150)
    o = await opts(pg)
    if pick:
        if pick not in o: print("   !! no", pick, "in:", o[-300:], "| panel:", (await pg.evaluate(TXT))[:200], "| thread:", await pg.evaluate("JSON.stringify(G.data.godThread)"))
        await choose(pg, pick); return (await pg.evaluate(TXT))
    return o
async def to_scene(pg, key, extra=""):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='{key}'; {extra} game.scene.getScenes(true).find(s=>s.goTo).goTo('{key}')")
    await pg.wait_for_function(f"game.scene.isActive('{key}') && !!game.scene.getScene('{key}').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
def tgt(scene, label): return f"{scene}.targets.find(t=>t.label && t.label.startsWith({label!r}))"
async def main():
    which = sys.argv[1:] or ["heph", "poseidon", "hera", "athena", "apollo", "dionysus", "hermes", "ares", "zeus"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"G.data.lifeStage = 3; G.data.currencies.Kleos = 0; window.CRAFT_SURE = true; (()=>{{ let p={Wd}; while (p && !Object.prototype.hasOwnProperty.call(p, 'maybeChallenge')) p = Object.getPrototypeOf(p); p.maybeChallenge = () => false; }})(); 0")
        def short(t, n=130): return (t or "").replace("\n", " ")[:n]
        if "heph" in which:
            await pg.evaluate(start(3))
            o = await vil(pg, "lykos"); print("Lykos:", o)
            if "Your hand" not in o: bad.append("heph: no hook")
            print(" ", short(await vil(pg, "lykos", "Your hand")))
            print(" short:", short(await vil(pg, "lykos", "About the tripod")))
            await pg.evaluate("G.addItem('Copper', 4); G.addItem('Wood', 6); 0")
            print(" give:", short(await vil(pg, "lykos", "Give Lykos")))
            print(" same day:", short(await vil(pg, "lykos", "Work the bellows"), 80))
            await pg.evaluate(NIGHT); await pg.evaluate("G.data.aretai.Techne = -30; G.data.fatigue = 0; 0")
            print(" fail:", short(await vil(pg, "lykos", "Work the bellows"), 200)[-90:])
            await pg.evaluate(NIGHT); await pg.evaluate("G.data.aretai.Techne = 40; G.data.fatigue = 0; 0")
            print(" forge:", short(await vil(pg, "lykos", "Work the bellows"), 200)[-90:], "| tripod", await pg.evaluate("G.count('Tripod')"))
            print(" Myrrhine early:", short(await vil(pg, "myrrhine", "About the Chalkeia"), 100))
            await pg.evaluate("G.data.day = 29; 0")
            print(" Chalkeia:", short(await vil(pg, "myrrhine", "Set the tripod"), 400)[-150:])
            if not await pg.evaluate("G.data.godThread.done && G.count('SmithTongs')===1"): bad.append("heph not done")
        if "poseidon" in which:
            await pg.evaluate(start(4))
            print("Eudora:", short(await vil(pg, "eudora", "You keep looking"), 160))
            name = await pg.evaluate("G.data.godThread.vars.name")
            found = False
            for (x, sh) in [(4, "{N:'0',S:'1',W:'0',E:'0'}"), (5, "{N:'0',S:'0',W:'0',E:'1'}")]:
                await visit(pg, x, 0, f"{{terrain:7,shore:{sh},special:false,feature:'Beach',cleared:[]}}", "G.data.clock=4;")
                if await pg.evaluate(f"!!{tgt(Wd, 'Help ' + name)}"): found = True; break
                print("  no wreck on", x, sh, "| seaCoast", await pg.evaluate(f"{Wd}.seaCoast"))
            print(" wreck found:", found, await pg.evaluate("G.data.godThread.vars.where"))
            if not found: bad.append("no wreck")
            else:
                await pg.evaluate(f"(()=>{{{U}.closeTalk(); const t={tgt(Wd, 'Help')}; const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-6, t.y-10); }})()")
                await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_wreck.png")
                await pg.evaluate(f"{tgt(Wd, 'Help')}.act()"); print(" no food:", short(await pg.evaluate(LOG), 90))
                await pg.evaluate("G.addItem('Bread', 1); G.data.aretai.Kardia = 40; 0"); await pg.evaluate(f"{tgt(Wd, 'Help')}.act()"); print(" helped:", short(await pg.evaluate(LOG), 120))
                await pg.evaluate("G.addItem('Wine', 1); 0"); await pg.evaluate(f"{tgt(Wd, 'Pour wine')}.act()"); print(" wine:", short(await pg.evaluate(LOG), 120))
                print(" Eudora:", short(await vil(pg, "eudora", "Give Eudora"), 300)[-120:])
                if not await pg.evaluate("G.data.godThread.done && G.count('TritonShell')===1"): bad.append("poseidon not done")
        if "hera" in which:
            await pg.evaluate(start(5) + "; window.HERA_SURE = 1; 0")
            await to_scene(pg, "Farm")
            t = await pg.evaluate(f"!!{tgt('game.scene.getScene(\"Farm\")', 'Look at the bird')}"); print("cuckoo at the door:", t)
            if not t: bad.append("no cuckoo")
            else:
                await pg.evaluate("(()=>{const s=game.scene.getScene('Farm'); const t=s.targets.find(t=>t.label&&t.label.startsWith('Look at the bird')); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x, t.y-8); })()")
                await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_cuckoo.png")
                await pg.evaluate(f"{tgt('game.scene.getScene(\"Farm\")', 'Look at the bird')}.act()"); await choose(pg, "Take it in"); print(" ", short(await pg.evaluate(LOG)))
                await to_scene(pg, "House")
                H = "game.scene.getScene('House')"
                for i in range(3):
                    await pg.evaluate("G.addItem('seed_Millet', 1); 0")
                    await pg.evaluate(f"{tgt(H, 'Feed the cuckoo')}?.act()"); print(" feed", i + 1, short(await pg.evaluate(LOG), 90))
                    await pg.evaluate(f"{tgt(H, 'The cuckoo')}?.act()"); print("  again:", short(await pg.evaluate(LOG), 60))
                    await pg.evaluate(NIGHT)
                await pg.evaluate(f"(()=>{{{U}.closeTalk(); {U}.growth?.destroy?.(); const s={H}; const t={tgt(H, 'See to the cuckoo')}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x, t.y-8); }})()")
                await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_hearth.png")
                await pg.evaluate(f"{tgt(H, 'See to the cuckoo')}.act()"); print(" Hera:", short(await pg.evaluate(TXT), 400)[-120:])
                if not await pg.evaluate("G.data.godThread.done && G.count('Pomegranate')===1"): bad.append("hera not done")
        if "athena" in which:
            await pg.evaluate(start(6))
            await to_scene(pg, "Village")
            print("Myrrhine:", short(await vil(pg, "myrrhine", "Something troubling"), 100))
            await pg.evaluate("G.addItem('Cloth', 3); G.addItem('BlueCloth', 1); 0")
            print(" give:", short(await vil(pg, "myrrhine", "Give Myrrhine"), 200)[-90:])
            await pg.evaluate(f"{U}.closeTalk()"); await pg.wait_for_timeout(400)
            print(" old woman today:", await pg.evaluate(f"!!{V}.threadOld"))
            await pg.evaluate(NIGHT); await pg.evaluate("G.data.clock = 4; 0"); await pg.wait_for_timeout(800)
            ok = await pg.evaluate(f"!!{tgt(V, 'Speak with the old woman')}"); print(" old woman next day:", ok)
            if not ok: bad.append("no old woman")
            else:
                await pg.evaluate(f"(()=>{{const s={V}; const t={tgt(V, 'Speak with')}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x-20, t.y-10); }})()")
                await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_oldwoman.png")
                await pg.evaluate("G.data.aretai.Logos = -30; 0"); await pg.evaluate(f"{tgt(V, 'Speak with')}.act()"); print("  ", short(await pg.evaluate(TXT), 300)[-140:])
                await choose(pg, "Answer"); print(" fail:", short(await pg.evaluate(TXT), 120)); await choose(pg, "Go")
                await pg.evaluate(NIGHT); await pg.evaluate("G.data.clock = 4; G.data.aretai.Logos = 40; 0"); await pg.wait_for_timeout(800)
                await pg.evaluate(f"{tgt(V, 'Speak with')}.act()"); await choose(pg, "Answer"); print(" Athena:", short(await pg.evaluate(TXT), 300)[-120:])
                if not await pg.evaluate("G.data.godThread.done && G.count('BronzeOwl')===1"): bad.append("athena not done")
        if "apollo" in which:
            await pg.evaluate(start(7))
            await to_scene(pg, "Village")
            S = await pg.evaluate(f"(()=>{{ const s={V}; const x=s.sickHouse(G.data.godThread); return x; }})()"); print("sick house:", S)
            talk = f"(()=>{{ const s={V}; const w=s.walkers.find(x=>x.w.folk.id==='{S['p']}'); w.w.sprite.setVisible(true); s.talkToFolk(w.w, w.h); }})()"
            await pg.evaluate(talk); o = await opts(pg); print(" parent:", o)
            if "worn out" not in o: bad.append("apollo: no hook")
            await choose(pg, "You look worn"); print("  ", short(await pg.evaluate(TXT), 120))
            await pg.evaluate(f"{U}.closeTalk(); G.addItem('Garlic', 2); G.addItem('Mint', 2)"); await pg.evaluate(talk); await choose(pg, "Give"); print(" herbs:", short(await pg.evaluate(TXT), 200)[-100:])
            await pg.evaluate(f"{U}.closeTalk(); G.data.clock = 1; 0"); await pg.wait_for_timeout(500)
            print(" paean at dawn:", await pg.evaluate(f"!!{tgt(V, 'Sing a paean')}"))
            await pg.evaluate("G.data.clock = 5; 0"); print(" at noon:", await pg.evaluate(f"!!{tgt(V, 'Sing a paean')}"))
            await pg.evaluate("G.data.clock = 1; G.data.aretai.Pneuma = -30; 0"); await pg.evaluate(f"{tgt(V, 'Sing a paean')}.act()"); print(" fail:", short(await pg.evaluate(TXT), 220)[-90:])
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(NIGHT); await pg.evaluate("G.data.clock = 1; G.data.aretai.Pneuma = 40; 0")
            await pg.evaluate(f"{tgt(V, 'Sing a paean')}.act()"); print(" paean:", short(await pg.evaluate(TXT), 500)[-120:])
            if not await pg.evaluate("G.data.godThread.done && G.count('Plectrum')===1"): bad.append("apollo not done")
        if "dionysus" in which:
            await pg.evaluate(start(8))
            print("Eudora:", short(await vil(pg, "eudora", "Is the wine off"), 120))
            await pg.evaluate("G.addItem('Ivy', 3); G.addItem('Wine', 2); 0")
            print(" give:", short(await vil(pg, "eudora", "Give Eudora"), 200)[-100:])
            await pg.evaluate("G.data.day = 11; 0")
            await to_scene(pg, "Gym", "G.data.clock=4;")
            Gy = "game.scene.getScene('Gym')"
            print(" audience:", await pg.evaluate(f"{Gy}.audience.length"), "| target:", await pg.evaluate(f"!!{tgt(Gy, 'Lead the goat-song')}"))
            await pg.evaluate("G.data.aretai.Pneuma = 40; 0"); await pg.evaluate(f"{Gy}.goatSong(6)"); print(" song:", short(await pg.evaluate(TXT), 600)[-130:])
            if not await pg.evaluate("G.data.godThread.done && G.count('Kantharos')===1"): bad.append("dionysus not done")
        if "hermes" in which:
            await pg.evaluate(start(9))
            await to_scene(pg, "Village")
            print("Theron:", short(await vil(pg, "theron", "Trouble at the mill"), 200)[-100:])
            v = await pg.evaluate("G.data.godThread.vars"); print(" lair:", v)
            hx, hy = int(v["hx"]), int(v["hy"])
            sx, sy = (1 if hx > 0 else -1 if hx < 0 else 0), (1 if hy > 0 else -1 if hy < 0 else 0)
            mx, my = hx - sx, hy - sy
            if max(abs(mx), abs(my)) >= 2:
                await visit(pg, mx, my, "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
                t = await pg.evaluate(f"!!{tgt(Wd, 'Look at the goat tracks')}"); print(" tracks on the way:", t)
                if t: await pg.evaluate(f"{tgt(Wd, 'Look at the goat tracks')}.act()"); print("  ", short(await pg.evaluate(LOG), 200))
                else: bad.append("no goat tracks")
            await visit(pg, hx, hy, "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
            t = await pg.evaluate(f"!!{tgt(Wd, 'Talk to the boy')}"); print(" boy:", t, "| goats", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='goat').length"))
            if not t: bad.append("no boy")
            else:
                await pg.evaluate(f"(()=>{{const s={Wd}; const t={tgt(Wd, 'Talk to the boy')}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(t.x, t.y); }})()")
                await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_boy.png")
                await pg.evaluate("G.data.aretai.Logos = -30; 0"); await pg.evaluate(f"{tgt(Wd, 'Talk to the boy')}.act()"); print("  opts:", await opts(pg))
                await choose(pg, "Talk him round"); print(" fail:", short(await pg.evaluate(TXT), 200)); await choose(pg, "Back")
                await pg.evaluate(NIGHT); await pg.evaluate("G.data.aretai.Logos = 40; 0")
                await visit(pg, hx, hy, "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
                await pg.evaluate(f"{tgt(Wd, 'Talk to the boy')}.act()"); await choose(pg, "Talk him round"); print(" won:", short(await pg.evaluate(TXT), 500)[-130:])
                if not await pg.evaluate("G.data.godThread.done && G.count('SandalStrap')===1"): bad.append("hermes not done")
        if "ares" in which:
            await pg.evaluate(start(10))
            print("Lykos:", short(await vil(pg, "lykos", "Sharpening"), 160)[-80:])
            v = await pg.evaluate("G.data.godThread.vars"); hx, hy = int(v["hx"]), int(v["hy"])
            await visit(pg, hx, hy, "{terrain:4,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
            n = await pg.evaluate(f"{Wd}.ways.filter(g=>g.done.raiders).map(g=>g.foes.length)"); print(" raiders:", n)
            if not n: bad.append("no raiders")
            else:
                await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(2); const g=s.ways.find(g=>g.done.raiders); s.cameras.main.centerOn(g.foes[0].sprite.x, g.foes[0].sprite.y); }})()")
                await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_raiders.png")
                await pg.evaluate(f"(()=>{{ for (const g of {Wd}.ways.filter(g=>g.done.raiders)) for (const a of g.foes) {{ a.routed = true; a.state='idle'; }} }})()")
                t0 = await pg.evaluate(f"{Wd}.time.now"); await pg.wait_for_function(f"{Wd}.time.now - {t0} > 1500", timeout=60000, polling=200)
                print(" broken:", short(await pg.evaluate(LOG), 100), "| stage", await pg.evaluate("G.data.godThread.stage"))
                await pg.evaluate("G.addItem('Kopis', 1); 0")
                await vil(pg, "myrrhine", "Dedicate a weapon"); await choose(pg, "Kopis") if False else None
                o = await opts(pg); print(" weapons:", o)
                await pg.evaluate(f"{U}.talkOpts[0].fn()"); await pg.wait_for_timeout(200); print(" dedicated:", short(await pg.evaluate(TXT), 300)[-110:])
                if not await pg.evaluate("G.data.godThread.done && G.count('AresSpearhead')===1"): bad.append("ares not done")
        if "zeus" in which:
            await pg.evaluate(start(11))
            # pretend a few months went well, for the reckoning
            await pg.evaluate("G.data.threadLog=[{id:'aphrodite_well',god:'Aphrodite',year:G.data.year,outcome:'done'},{id:'artemis_hind',god:'Artemis',year:G.data.year,outcome:'unfinished'},{id:'hephaestus_tripod',god:'Hephaestus',year:G.data.year,outcome:'done'}]; 0")
            print("Eudora:", short(await vil(pg, "eudora", "Who's the man"), 500)[:260])
            v = await pg.evaluate("G.data.godThread.vars"); print(" plan:", {k: v[k] for k in ['city', 'old', 'usurper', 'heir', 'dir', 'dist']})
            fake = f"{{name:{v['city']!r}, kind:'fortress', king:{v['old']!r}, marks:{{}}}}"
            await pg.evaluate(f"{U}.closeTalk(); {Wd}.kingTalk({fake})"); print(" hall, stage 1:", short(await pg.evaluate(TXT), 200)[:120], "|", await opts(pg))
            for i in range(4):
                await pg.evaluate(f"{U}.closeTalk(); G.data.aretai.Phoenix = 40; {Wd}.passerbyTalk(Object.assign(makeFolkT('town{i}'), {{}}), {{kind:'townsfolk', place:{v['city']!r}}})") if False else None
            # townsfolk
            for i in range(3):
                await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.aretai.Phoenix = 40; const f = {{ id:'tf{i}', name:'Townsman {i}', age:'adult', female:false, look:{{}}, extras:{{}} }}; {Wd}.passerbyTalk(f, {{kind:'townsfolk', place:{v['city']!r}}}); }})()""")
                o = await opts(pg)
                if i == 0: print(" townsfolk opts:", o)
                await choose(pg, "Sound"); print("  ", short(await pg.evaluate(TXT), 300)[-90:])
            print(" stage:", await pg.evaluate("G.data.godThread.stage"))
            await pg.evaluate(f"{U}.closeTalk(); {Wd}.kingTalk({fake})"); print(" hall, stage 2:", await opts(pg))
            await pg.evaluate("G.data.aretai.Logos = -30; 0"); await choose(pg, "Denounce"); print(" lost:", short(await pg.evaluate(TXT), 300)[-100:]); await choose(pg, "Go")
            await pg.evaluate(NIGHT); await pg.evaluate("G.data.aretai.Thymos = 40; 0")
            await pg.evaluate(f"{Wd}.kingTalk({fake})"); await choose(pg, "Challenge"); print(" duel:", short(await pg.evaluate(TXT), 800)[-140:])
            await choose(pg, "The year's"); print(" reckoning:\n", await pg.evaluate(TXT))
            if not await pg.evaluate("G.data.godThread.done && G.count('ZeusFeather')===1"): bad.append("zeus not done")
            # the quests panel, and the turn of the year without Zeus done
            await pg.evaluate(f"{U}.closeTalk(); G.data.godThread=null; G.data.threadLog=[{{id:'aphrodite_well',god:'Aphrodite',year:G.data.year,outcome:'done'}}]; G.data.month=11; G.data.day=28; G.sleep(); G.data.godThread.stage=1; G.data.godThread.vars={{city:'X',usurper:'U',heir:'H'}}; G.data.day=29; 0")
            n = await pg.evaluate("G.sleep().notes.filter(x=>/year turns|News from/.test(x))"); print(" year turns:", n)
            if len(n) < 2: bad.append("no year-turn reckoning")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
