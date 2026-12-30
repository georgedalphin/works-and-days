"""Elusive nymphs (Dec 15): a dryad not yet won, hard to see (Ourania 1 vs 40), dancing about; she draws away within
90 px and, closer, vanishes and comes back dancing somewhere in sight (positions); no target empty-handed; Q from afar
teaches what her kind is drawn to (lure facts); holding one, she stands still and lets you come; talked to, she's won and
stays. Hearsay: the first lure fact is among the first things people tell. Shots nymph_elusive_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit, give
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
NH = f"{Wd}.nymphHere"
async def gt(pg, ms):
    t0 = await pg.evaluate(f"{Wd}.time.now"); await pg.wait_for_function(f"{Wd}.time.now - {t0} > {ms}", timeout=60000, polling=100)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.evaluate("window.WILD_HOME=true; 0"); bad = []
        await pg.evaluate("G.data.aretai.Ourania = 1; G.data.clock = 3; 0")
        await visit(pg, 5, 3, "{terrain:2,special:false,feature:'Wild wood',cleared:[]}", "window.NYMPH_PCT=100; window.NYMPH_KIND='dryad';")
        place = lambda dx, dy=0: pg.evaluate(f"(()=>{{const s={Wd}, n={NH}; s.player.setPosition(n.img.x + {dx}, n.img.y + {dy}); s.player.body.reset(s.player.x, s.player.y); }})()")
        await pg.evaluate(f"{U}.closeTalk(); G.data.selected = 0; {NH}.seenUntil = 0; 0")
        await place(-200); await gt(pg, 2500)
        print("far, Ourania 1: alpha", round(await pg.evaluate(f"{NH}.img.alpha"), 2), "seen", await pg.evaluate(f"{Wd}.time.now < {NH}.seenUntil"))
        seen = 0
        for i in range(10):
            await pg.evaluate(f"{NH}.seenUntil = 0; {NH}.lookT = 0; 0"); await gt(pg, 200); seen += await pg.evaluate(f"{Wd}.time.now < {NH}.seenUntil ? 1 : 0")
        print(" seen in 10 looks at 200 px, Ourania 1:", seen)
        await pg.evaluate(f"G.data.aretai.Ourania = 40; {NH}.seenUntil = 0; {NH}.lookT = 0; 0"); await gt(pg, 400)
        print(" Ourania 40:", await pg.evaluate(f"{Wd}.time.now < {NH}.seenUntil"))
        states = {}
        for i in range(12):
            st = await pg.evaluate(f"{NH}.st + ':' + {NH}.img.frame.name"); states[st] = states.get(st, 0) + 1; await gt(pg, 250)
        print(" dancing (state:frame):", states)
        print(" target empty-handed:", await pg.evaluate(f"{Wd}.targets.filter(t=>t.label && /dryad|naiad|woman/i.test(t.label)).map(t=>t.label)"))
        # coming close
        await place(-70); x0 = await pg.evaluate(f"[{NH}.img.x, {NH}.img.y]"); await gt(pg, 800); x1 = await pg.evaluate(f"[{NH}.img.x, {NH}.img.y]")
        print(" at 70 px: she moved", round(((x1[0] - x0[0]) ** 2 + (x1[1] - x0[1]) ** 2) ** 0.5), "px, away:", x1[0] > x0[0], "| state", await pg.evaluate(f"{NH}.st"))
        await pg.evaluate("window._log.length = 0; 0")
        await place(-20); await gt(pg, 400)
        p2 = await pg.evaluate(f"(()=>{{const n={NH}, s={Wd}, v=s.cameras.main.worldView; return [Math.round(Math.hypot(n.img.x-s.player.x, n.img.y-s.player.y)), v.contains(n.img.x, n.img.y)]; }})()")
        print(" too close: now", p2[0], "px away, in view:", p2[1], "|", (await pg.evaluate("window._log.join(' | ')"))[:330])
        if not (p2[0] > 120 and p2[1]): bad.append("vanish")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn((s.player.x+{NH}.img.x)/2, (s.player.y+{NH}.img.y)/2); }})()")
        await gt(pg, 300); await pg.screenshot(path="/home/claude/test/nymph_elusive_away.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
        # Q from afar
        LID = await pg.evaluate(f"{NH}.rec.kind"); lore0 = await pg.evaluate(f"G.knownFacts('{LID}').slice()")
        for i in range(10):
            await pg.evaluate(f"{U}.lore && {U}.closeLore?.(); G.data.fatigue = 0; G.essence = {{...G.essenceMax}}; G.data.aretai.Gnosis = 40; G.data.lore.studied[{NH}.rec.kind] = -1; (()=>{{const s={Wd}, n={NH}; s.player.setPosition(n.img.x - 150, n.img.y); n.seenUntil = s.time.now + 20000; }})(); {Wd}.investigate(); 0")
            await pg.wait_for_timeout(150)
        lore1 = await pg.evaluate(f"G.knownFacts('{LID}')")
        print(" Q x10 from 150 px: facts", len(lore0), "->", len(lore1), "| lure facts:", [k for k in lore1 if k.startswith("lure")])
        await pg.evaluate(f"{U}.closeLore?.(); {U}.closeTalk(); 0")
        # holding a lure
        pool = await pg.evaluate("G.data.screens['5,3'].nymph.loves.concat([])")
        kind = await pg.evaluate(f"{NH}.rec.kind"); print(" her kind:", kind)
        kindPool = {"dryad": ["Honey", "Violets", "Hyacinth", "WildRose", "Myrtle", "Amber", "OwlFeather", "Cyclamen"], "naiad": ["Lily", "Iris", "Narcissus", "Pearl", "Mirror", "Garland", "RockCrystal", "Hyacinth"]}[kind]
        notHers = [x for x in kindPool if x not in pool][0]
        await pg.evaluate(give(notHers)); await place(-120); await gt(pg, 900)
        print(" holding", notHers, ": state", await pg.evaluate(f"{NH}.st"), "| label:", await pg.evaluate(f"{Wd}.targets.filter(t=>t.label && /dryad|naiad/i.test(t.label)).map(t=>t.label)"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        x0 = await pg.evaluate(f"[{NH}.img.x, {NH}.img.y]"); await place(-14); await gt(pg, 700); x1 = await pg.evaluate(f"[{NH}.img.x, {NH}.img.y]")
        print(" came close holding it: she moved", round(((x1[0] - x0[0]) ** 2 + (x1[1] - x0[1]) ** 2) ** 0.5), "px")
        if abs(x1[0] - x0[0]) > 3: bad.append("didn't stand still")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn({NH}.img.x - 6, {NH}.img.y - 10); }})()")
        await gt(pg, 300); await pg.screenshot(path="/home/claude/test/nymph_elusive_still.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
        await pg.evaluate(f"{Wd}.targets.find(t=>t.label && t.label.startsWith('Come slowly')).act()")
        print(" talk:", (await pg.evaluate(f"{U}.talkLast.text"))[:260].replace("\n", " "), "|", await opts(pg))
        await choose(pg, "Give her"); print(" gift (her kind's, not her own):", (await pg.evaluate(f"{U}.talkLast.text"))[:120], "| rel", await pg.evaluate("G.data.screens['5,3'].nymph.rel"))
        await pg.evaluate(f"{U}.closeTalk(); G.data.selected = 0; 0"); await place(-20); await gt(pg, 800)
        print(" won, empty-handed close: vanished?", await pg.evaluate(f"Math.hypot({NH}.img.x-{Wd}.player.x, {NH}.img.y-{Wd}.player.y) > 100"), "| won", await pg.evaluate("G.data.screens['5,3'].nymph.won"), "| label", await pg.evaluate(f"{Wd}.targets.filter(t=>t.label && /dryad|naiad|Speak/i.test(t.label)).map(t=>t.label)"))
        # hearsay: what a talk teaches first
        got = []
        for i in range(8):
            await pg.evaluate("G.data.lore.facts['oread'] = []; 0")
            got.append(await pg.evaluate("(()=>{ G.learnFact('oread', 2); const f2 = G.learnFact('oread', 2); return f2?.key; })()"))
        print(" second fact people tell of oreads:", got)
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
