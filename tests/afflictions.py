# Notoriety and Madness: tests/afflictions.py [fans] [challenge] [relfall] [madtalk] [fits]
# fans: Kleos far past Erudition in the village: admirers come and trail you (afflict_fans.png), talked to, sent away.
# challenge: Theron challenges instead of talking (accept, then another day refuse). relfall: a −1 moment doubled.
# madtalk: Pathos far past Will: "Chat a while" with Eudora comes out mad, her friendship falls.
# fits: a dance and a crawl (positions sampled, afflict_dance.png, afflict_crawl.png), and the wobble in a walk.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
ARGS = sys.argv[1:] or ["fans", "challenge", "relfall", "madtalk", "fits"]
V = "game.scene.getScene('Village')"

async def village(pg):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='Village'; G.data.clock=4; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Village') && !!{V}.player?.active"): break
    await pg.wait_for_timeout(800)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await village(pg)
        if "fans" in ARGS:
            await pg.evaluate(f"G.data.currencies.Kleos = G.erudition + 6; window.AFFLICT_SURE = true; {V}.fanRoll = 0; 0")
            for _ in range(3): await pg.evaluate(f"{V}.fanRoll = 0; {V}.afflictionTick(); 0")
            await pg.wait_for_timeout(5000)
            st = await pg.evaluate(f"(()=>{{ const s={V}; return s.fans.map(f=>f.w.folk.name+' '+Math.round(Math.hypot(f.w.sprite.x-s.player.x,f.w.sprite.y-s.player.y))+'px'); }})()")
            print("fans after 5 s:", st, "|", await pg.evaluate("window._log.slice(-1)[0]"))
            await pg.screenshot(path="/home/claude/test/afflict_fans.png")
            await pg.evaluate(f"{V}.talkFan({V}.fans[0]); 0")
            print("  fan talk:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' | ')"))
            await pg.evaluate(f"{U}.talkOpts[0].fn(); 0"); print("  ", await pg.evaluate(f"{U}.talkLast.text"))
            await pg.evaluate(f"{U}.closeTalk(); window.AFFLICT_SURE = false; {V}.fans.forEach(f=>f.leaving=true); 0")
        if "challenge" in ARGS:
            await pg.evaluate("G.data.currencies.Kleos = G.erudition + 6; window.AFFLICT_SURE = true; G.data.challenged = {}; 0")
            for choice in [0, 1]:
                await pg.evaluate(f"(()=>{{ G.data.challenged={{}}; const t={V}.targets.find(t=>t.label==='Talk to Theron'); t.act(); }})()"); await pg.wait_for_timeout(300)
                print("challenge:", await pg.evaluate(f"{U}.talkLast.sub + ' :: ' + {U}.talkLast.text"))
                print("  options:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' | ')"))
                k0 = await pg.evaluate("[G.data.currencies.Kleos, G.rel('theron')]")
                await pg.evaluate(f"{U}.talkOpts[{choice}].fn(); 0"); await pg.wait_for_timeout(200)
                print("  ->", await pg.evaluate(f"{U}.talkLast.text"), "| Kleos, rel before", k0, "after", await pg.evaluate("[G.data.currencies.Kleos, G.rel('theron')]"))
                await pg.evaluate(f"{U}.closeTalk(); 0")
            await pg.evaluate("window.AFFLICT_SURE = false; 0")
        if "relfall" in ARGS:
            r = await pg.evaluate("""(()=>{ const out=[]; for (const k of [0, G.erudition + 6]) { G.data.currencies.Kleos=k; const r=G.npcRec('lykos'); r.rel=3; r.relPts=0; G.addRel('lykos',-1); out.push(k+': rel '+r.rel+' pts '+r.relPts); } G.data.currencies.Kleos=0; return out.join(' / '); })()""")
            print("relfall (Kleos 0 / notorious), one −1 moment from rel 3:", r)
        if "madtalk" in ARGS:
            await pg.evaluate("G.data.currencies.Kleos = 0; G.data.currencies.Pathos = G.will + 5; window.AFFLICT_SURE = true; G.npcRec('eudora').rel = 4; G.npcRec('eudora').talked = -1; 0")
            await pg.evaluate(f"(()=>{{ const t={V}.targets.find(t=>/Talk to Eudora/.test(t.label)); t.act(); }})()"); await pg.wait_for_timeout(300)
            await pg.evaluate(f"{U}.talkOpts.find(o=>/^Chat/.test(o.label)).fn(); 0"); await pg.wait_for_timeout(200)
            print("madtalk:", await pg.evaluate(f"{U}.talkLast.text").__await__() if False else await pg.evaluate(f"{U}.talkLast.text"))
            print("  Eudora's friendship now", await pg.evaluate("G.rel('eudora')"))
            await pg.screenshot(path="/home/claude/test/afflict_madtalk.png")
            await pg.evaluate(f"{U}.closeTalk(); 0")
        if "fits" in ARGS:
            await pg.evaluate("G.data.currencies.Pathos = G.will + 5; window.AFFLICT_SURE = true; 0")
            for kind in ["dance", "crawl"]:
                for _ in range(10):
                    await pg.evaluate(f"(()=>{{ const s={V}; s.madFit=undefined; s.afflictionTick(); }})()")
                    if await pg.evaluate(f"{V}.madFit?.kind") == kind: break
                pos = []
                for i in range(6):
                    pos.append(await pg.evaluate(f"(()=>{{ const s={V}; return [Math.round(s.player.x), Math.round(s.player.y), s.player.texture.key, s.player.frame.name, s.madFit?.kind ?? '-']; }})()"))
                    if i == 2: await pg.screenshot(path=f"/home/claude/test/afflict_{kind}.png")
                    await pg.wait_for_timeout(600)
                print(f"fit {kind}:", pos)
            await pg.evaluate(f"{V}.madFit = undefined; window.AFFLICT_SURE = false; 0")
            await pg.wait_for_timeout(300)
            y0 = await pg.evaluate(f"[{V}.player.x, {V}.player.y]")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(1500); await pg.keyboard.up("d")
            y1 = await pg.evaluate(f"[{V}.player.x, {V}.player.y]")
            print("walking east 1.5 s while mad: from", [round(v) for v in y0], "to", [round(v) for v in y1])
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
