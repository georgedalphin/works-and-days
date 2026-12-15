"""The month's thread (Dec 15): Aphrodite's quarrel at the well (Hekatombaion), Artemis' golden hind (Metageitnion),
Demeter's Mysteries (Boedromion); and the turning of the months (let pass, offstage, grace).
Sections: turn aphrodite artemis demeter. Shots thread_well.png, thread_hind.png, thread_hoof.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
V = "game.scene.getScene('Village')"
LOG = "window._log.slice(-1)[0]"
async def wait_game(pg, sc, ms):
    t0 = await pg.evaluate(f"{sc}.time.now")
    await pg.wait_for_function(f"{sc}.time.now - {t0} > {ms}", timeout=120000, polling=200)
async def to_village(pg, clock=4):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='Village'; G.data.clock={clock}; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')")
    await pg.wait_for_function(f"game.scene.isActive('Village') && !!{V}.player?.active", timeout=60000); await pg.wait_for_timeout(1500)
NIGHT = "(()=>{ G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; return G.sleep().notes; })()"
async def main():
    which = sys.argv[1:] or ["turn", "aphrodite", "artemis", "demeter"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.lifeStage = 3; 0")
        if "turn" in which:
            # Hekatombaion: the thread waits unfound; let the month pass -> 'passed', and Metageitnion's appears
            r = await pg.evaluate("""(()=>{ G.data.godThread=null; G.data.threadLog=[]; G.data.month=0; G.data.day=29; G.sleep(); const a=JSON.stringify(G.data.godThread);
              G.data.day=30; const n=G.sleep().notes; return [a, JSON.stringify(G.data.godThread), JSON.stringify(G.data.threadLog), n.filter(x=>/thread|Word/.test(x))]; })()""")
            print("turn, unfound:", r)
            if '"aphrodite_well"' not in r[0] or '"artemis_hind"' not in r[1] or '"passed"' not in r[2] or r[3]: bad.append(f"turnover (unfound): {r}")
            # started and left mid-way -> offstage note, 'unfinished'
            r = await pg.evaluate("""(()=>{ G.data.month=1; G.data.day=29; G.data.godThread.stage=1; G.data.godThread.vars={hx:5,hy:5,dir:'east'}; const n=G.sleep().notes; return [n.find(x=>/hind/.test(x)), JSON.stringify(G.data.threadLog.slice(-1)), G.data.godThread?.id]; })()""")
            print("turn, unfinished:", r)
            if not r[0] or "unfinished" not in r[1] or r[2] != "demeter_mysteries": bad.append(f"turnover (unfinished): {r}")
            # at its last step -> grace
            r = await pg.evaluate("""(()=>{ G.data.month=2; G.data.day=30; G.data.godThread.stage=2; const n=G.sleep().notes; const g=G.data.godThread; return [n.find(x=>/grace|nearly done/.test(x)), g?.id, g?.grace - G.dayNumber]; })()""")
            print("turn, grace:", r)
            if not r[0] or r[1] != "demeter_mysteries": bad.append(f"no grace: {r}")
        if "aphrodite" in which:
            await pg.evaluate("G.data.godThread=null; G.data.threadLog=[]; G.data.month=0; G.data.day=3; 0")
            await to_village(pg)
            L = await pg.evaluate(f"(()=>{{ const s={V}; const t=G.data.godThread; const L=s.lovers(t); return L; }})()")
            print("lovers:", L["A"], "and", L["B"], "|", L["why"])
            talk = lambda who: f"(()=>{{ const s={V}; const w=s.walkers.find(x=>x.w.folk.id==='{who}'); w.w.sprite.setVisible(true); s.talkToFolk(w.w, w.h); }})()"
            await pg.evaluate(talk(L["a"])); o = await opts(pg); print(" A's options:", o)
            if "far away" not in o: bad.append("no hook on A")
            await choose(pg, "You seem far away"); print("  ", (await pg.evaluate(f"{U}.talkLast.text"))[:150])
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(talk(L["b"])); await choose(pg, f"Speak to {L['B']}"); print(" B, same day:", (await pg.evaluate(f"{U}.talkLast.text"))[:90])
            await pg.evaluate(NIGHT)
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(talk(L["b"])); await choose(pg, f"Speak to {L['B']}"); print(" B, next day:", (await pg.evaluate(f"{U}.talkLast.text"))[:120])
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(talk(L["a"])); await choose(pg, "Tell"); print(" A, no myrtle:", (await pg.evaluate(f"{U}.talkLast.text"))[:90])
            await pg.evaluate(f"{U}.closeTalk(); G.addItem('Myrtle', 1)"); await pg.evaluate(talk(L["a"])); await choose(pg, "Give"); print(" A, myrtle:", (await pg.evaluate(f"{U}.talkLast.text"))[:90])
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(talk(L["b"])); await choose(pg, "Give"); print(" B, crown:", (await pg.evaluate(f"{U}.talkLast.text"))[:120])
            st = await pg.evaluate("G.data.godThread.stage"); print(" stage now", st)
            if st != 4: bad.append(f"stage {st}, not 4")
            # quests panel
            await pg.evaluate(f"{U}.closeTalk(); {U}.openQuests?.()"); await pg.wait_for_timeout(300)
            print(" quests:", (await pg.evaluate(f"{U}.talkLast?.text ?? ''")).split("APHRODITE")[-1][:160].replace("\n", " "))
            await pg.evaluate(f"{U}.closeTalk()")
            # next day at dusk: they're at the well
            await pg.evaluate(NIGHT); await pg.evaluate("G.data.clock = G.daylight - 1; 0")
            await wait_game(pg, V, 800)
            pair = await pg.evaluate(f"!!{V}.wellPair"); print(" at the well at dusk:", pair)
            if not pair: bad.append("no pair at the well")
            else:
                await pg.evaluate(f"(()=>{{const s={V}; s.player.setPosition(16*16+8, 16*16+4); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(16*16+8, 15*16); }})()")
                await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/thread_well.png")
                await pg.evaluate("G.data.aretai.Phoenix = 12; 0")
                await pg.evaluate(f"{V}.targets.find(t=>t.label && t.label.startsWith('Stand with')).act()"); await choose(pg, "Say something")
                print(" meeting:", (await pg.evaluate(f"{U}.talkLast.text"))[-200:])
                if not await pg.evaluate("G.data.godThread.done && G.count('Kestos')===1"): bad.append("Aphrodite's thread not done")
                # the kestos: a gift lands warmer
                print(" kestos in pack:", await pg.evaluate("G.count('Kestos')"))
        if "artemis" in which:
            await pg.evaluate("G.data.godThread=null; G.data.threadLog=[]; G.data.month=1; G.data.day=3; window.HIND_SURE=1; G.data.clock=4; 0")
            found = False
            for i in range(6):
                await visit(pg, 4 + i, -3, "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
                if await pg.evaluate(f"{Wd}.targets.some(t=>t.label==='Look at the golden hairs on the thorn')"): found = True; break
            print("golden hairs found:", found)
            if not found: bad.append("no golden hairs")
            else:
                await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Look at the golden hairs on the thorn').act()"); print(" ", (await pg.evaluate(LOG))[:160])
                r = await pg.evaluate("G.data.godThread.vars"); print(" her range:", r, "from", await pg.evaluate("[G.data.wx, G.data.wy]"))
                # a screen between: the hoofprints
                hx, hy = int(r["hx"]), int(r["hy"]); wx, wy = await pg.evaluate("[G.data.wx, G.data.wy]")
                sx, sy = wx + (1 if hx > wx else -1 if hx < wx else 0), wy + (1 if hy > wy else -1 if hy < wy else 0)
                if (sx, sy) != (hx, hy):
                    await visit(pg, sx, sy, "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
                    t = await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Look at the golden hoofprints')")
                    print(" hoofprints between:", bool(t))
                    if not t: bad.append("no hoofprints on the way")
                    else:
                        await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Look at the golden hoofprints').act()"); print("  ", await pg.evaluate(LOG))
                        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(320,240); }})()")
                        await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/thread_hoof.png")
                # her screen: she's there
                await visit(pg, hx, hy, "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
                h = await pg.evaluate(f"(()=>{{const a={Wd}.animals.find(a=>a.kind==='hind'); return a ? [a.sprite.x, a.sprite.y] : null; }})()")
                print(" the hind:", h, "| stage", await pg.evaluate("G.data.godThread.stage"))
                if not h: bad.append("no hind on her screen")
                else:
                    # walking up: she bolts, and her range moves on
                    await pg.evaluate(f"{Wd}.player.setPosition({h[0]}-70, {h[1]})"); await wait_game(pg, Wd, 600)
                    print(" walking up:", (await pg.evaluate(LOG))[:150], "| stage", await pg.evaluate("G.data.godThread.stage"))
                    if await pg.evaluate("G.data.godThread.stage") != 1: bad.append("she didn't bolt from a walker")
                    # next day, her new range, creeping up
                    await pg.evaluate(NIGHT)
                    r = await pg.evaluate("G.data.godThread.vars")
                    await visit(pg, int(r["hx"]), int(r["hy"]), "{terrain:2,special:false,feature:'x',cleared:[]}", "G.data.clock=4;")
                    h = await pg.evaluate(f"(()=>{{const a={Wd}.animals.find(a=>a.kind==='hind'); return a ? [a.sprite.x, a.sprite.y] : null; }})()")
                    print(" the next day, at", (r["hx"], r["hy"]), ":", h)
                    if h:
                        await pg.evaluate(f"(()=>{{ const s={Wd}; s.toggleSneak(); s.player.setPosition({h[0]}-24, {h[1]}); s.player.setVelocity(0,0); const a=s.animals.find(a=>a.kind==='hind'); a.state='idle'; a.timer=99; a.sprite.setVelocity(0,0); }})()")
                        await wait_game(pg, Wd, 300)
                        lab = await pg.evaluate(f"{Wd}.targets.find(t=>t.label && t.label.startsWith('Lay hands'))?.label ?? ''"); print(" creeping:", lab or "(no target)")
                        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn({h[0]}-10, {h[1]}); }})()")
                        await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/thread_hind.png")
                        if lab:
                            await pg.evaluate("G.data.aretai.Kardia = 12; 0")
                            await pg.evaluate(f"{Wd}.targets.find(t=>t.label && t.label.startsWith('Lay hands')).act()")
                            print("  ", (await pg.evaluate(f"{U}.talkLast.text"))[:120]); await choose(pg, "Let her go"); print("  ", (await pg.evaluate(LOG))[-140:])
                            if not await pg.evaluate("G.data.godThread.done && G.count('HindHair')===1"): bad.append("Artemis' thread not done")
                        else: bad.append("no 'Lay hands' when creeping close")
                    else: bad.append("no hind at her new range")
        if "demeter" in which:
            await pg.evaluate("G.data.godThread=null; G.data.threadLog=[]; G.data.month=2; G.data.day=5; 0")
            await to_village(pg)
            th = f"(()=>{{ G.data.clock=4; {V}.targets.find(t=>t.label==='Talk to Theron').act(); }})()"
            await pg.evaluate(th); o = await opts(pg); print(" Theron:", o)
            if "grim" not in o: bad.append("no hook on Theron")
            await choose(pg, "You look grim"); print("  ", (await pg.evaluate(f"{U}.talkLast.text"))[:120])
            await pg.evaluate(f"{U}.closeTalk(); G.addItem('Millet', 5, 2)"); await pg.evaluate(th); await choose(pg, "Give Theron"); print(" grain:", (await pg.evaluate(f"{U}.talkLast.text"))[:120])
            await pg.evaluate(f"{U}.closeTalk(); G.addItem('dish_kykeon', 1)"); await pg.evaluate(th); await choose(pg, "About the Mysteries"); print(" before the 19th:", (await pg.evaluate(f"{U}.talkLast.text"))[:100])
            await pg.evaluate(f"{U}.closeTalk(); G.data.day=19"); await pg.evaluate(th); await choose(pg, "Walk with"); await pg.wait_for_timeout(2500)
            print(" Eleusis:", (await pg.evaluate(f"{U}.talkLast.text"))[-220:])
            if not await pg.evaluate("G.data.godThread.done && G.count('EleusisEar')===1"): bad.append("Demeter's thread not done")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
