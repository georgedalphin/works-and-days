"""The search for Perses, place by place (Dec 12): his letter names only the king's citadel; the king sends you to
Delphi; Delphi's priests to the world's own next place (a village wine-shop, a lair, Chiron), each to the next, and
the last to the brigands' citadel where he's held. Prints the letter, the trail, each teller's words, the quests line
and the map's marks at each step; frees him at the end. Shots persestrail_*.png. Arg: a world seed (optional)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
SHOT = "/home/claude/test/"
async def go(pg, x, y):
    await pg.evaluate(f"(()=>{{{U}.closeTalk(); G.data.wx={x};G.data.wy={y};G.data.entry='W'; const s=game.scene.getScenes(true).find(s=>s.goTo); if (s.scene.key==='Wild') s.scene.restart(); else s.goTo('Wild'); }})()"); await pg.wait_for_timeout(1800)
    await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player?.active", timeout=60000); await pg.wait_for_timeout(2500)
async def text(pg): return (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))
async def lead(pg):
    return await pg.evaluate("(()=>{ const p=G.data.perses, L=window.PERSES_FN.persesLead(p); return JSON.stringify({at:p.at, step:p.step, lead:L, marks:window.PERSES_FN.persesMarks(p).map(m=>m.name+'@'+m.x+','+m.y)}); })()")
async def quests(pg):
    await pg.keyboard.press("o"); await pg.wait_for_timeout(400); t = await text(pg); await pg.evaluate(f"{U}.closeTalk()")
    i = t.find("YOUR BROTHER"); return t[i:i+260] if i >= 0 else "(none)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if len(sys.argv) > 1: await pg.evaluate(f"G.data.seed={int(sys.argv[1])}; 0")
        await pg.evaluate("G.data.favor.Poseidon=12; G.data.aretai.Kratos=40; G.data.silver=300; 0")
        # walk a little so Delphi's anchor is chosen (it is, on arriving in the wild)
        await go(pg, 2, 0)
        await pg.evaluate("window.PERSES=true; G.data.day=2; G.data.clock=G.daylight-1; G.data.wx=0; G.data.wy=0; game.scene.getScene('Wild').goTo('Farm')")
        await pg.wait_for_function(f"!!{U}.talkPanel", timeout=40000); await pg.wait_for_timeout(500)
        await choose(pg, "Welcome him"); await choose(pg, "Read the tablet"); print("LETTER:\n", await text(pg), "\n")
        await pg.screenshot(path=f"{SHOT}persestrail_letter.png"); await choose(pg, "Put it away")
        print("trail:", await pg.evaluate("JSON.stringify(G.data.perses.trail.map(l=>l.kind+':'+l.name))"))
        print("lead:", await lead(pg)); print("quests:", await quests(pg))
        for _ in range(8):
            L = await pg.evaluate("window.PERSES_FN.persesLead(G.data.perses)")
            if not L: break
            k = L["kind"]
            if k == "king":
                await go(pg, L["x"], L["y"]); await pg.evaluate(f"{Wd}.targets.find(t=>t.label&&t.label.startsWith('Seek an audience')).act()"); await choose(pg, "Back")
                await choose(pg, "Ask about your brother")
            elif k == "delphi":
                dk = await pg.evaluate("G.data.anchors.delphi"); x, y = map(int, dk.split(","))
                await go(pg, x, y); print(" at delphi site:", await pg.evaluate(f"{Wd}.site?.kind"))
                await pg.evaluate(f"{Wd}.oracle()"); await choose(pg, "Ask the priests")
            elif k == "hamlet":
                await go(pg, L["x"], L["y"]); print(" hamlet here:", await pg.evaluate(f"{Wd}.hamlet?.name"))
                await pg.evaluate(f"{Wd}.hamletShop('the keeper')"); await choose(pg, "Ask after")
            elif k == "lair":
                ak = await pg.evaluate(f"G.data.anchors['{L['lair']}']"); x, y = map(int, ak.split(","))
                await go(pg, x, y); await pg.wait_for_timeout(3500)
                await pg.evaluate(f"{U}.talkLast = {{text: window._log.filter(t=>/PERSES/.test(t)).slice(-1)[0] ?? 'none'}}")
            elif k == "chiron":
                ak = await pg.evaluate("G.data.anchors.chiron"); x, y = map(int, ak.split(","))
                await go(pg, x, y); await pg.evaluate(f"{Wd}.talkChiron()"); await choose(pg, "Ask him about")
            elif k == "captive":
                await go(pg, L["x"], L["y"]); await pg.wait_for_timeout(2500)
                t = await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(t=>t.label&&t.label.includes('Perses')); if(!t) return 'no Perses target'; t.act(); return 'ok'; }})()")
                print(" captive:", t, (await text(pg))[:160]); await choose(pg, "Pay them"); await pg.wait_for_timeout(2000)
                print(" freed:", (await text(pg))[:120]); await choose(pg, "Come home"); break
            print(f"{k.upper()} said:", (await text(pg))[:700]); await pg.evaluate(f"{U}.closeTalk()")
            print(" lead:", await lead(pg)); print(" quests:", await quests(pg))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(700); await pg.screenshot(path=f"{SHOT}persestrail_map.png")
        print("end:", await pg.evaluate("JSON.stringify({step:G.data.perses.step, end:G.data.perses.end})"))
        print("errors:", errs[:5]); await b.close()
asyncio.run(main())
