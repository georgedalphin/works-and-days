"""Perses (Dec 10): the opening view, the stranger at dusk, the letters, the king, the lair, the brigands, the ending.
Sections: vista, story. Shots perses_*.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
SHOT = "/home/claude/test/"
async def go(pg, x, y):
    await pg.evaluate(f"(()=>{{G.data.wx={x};G.data.wy={y};G.data.entry='W'; const s=game.scene.getScenes(true).find(s=>s.goTo); if (s.scene.key==='Wild') s.scene.restart(); else s.goTo('Wild'); }})()"); await pg.wait_for_timeout(1800)
    await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def text(pg): return (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))
async def main():
    which = sys.argv[1:] or ["vista", "story"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        if "vista" in which:
            pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
            await pg.evaluate("window.SHOW_VISTA=true"); await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
            await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
            for t, n in [(3500, 1), (8500, 2), (8000, 3), (6000, 4), (5000, 5)]:
                await pg.wait_for_timeout(t); await pg.screenshot(path=f"{SHOT}perses_vista{n}.png")
                print("vista", n, await pg.evaluate("game.scene.getScene('Vista').children.list.filter(o=>o.type==='Text').map(o=>o.text.slice(0,60)).join(' | ')"))
            await pg.keyboard.press("Space"); await pg.wait_for_timeout(3000)
            print(" after:", await pg.evaluate("game.scene.getScenes(true).map(s=>s.scene.key)"), "| G:", await pg.evaluate("typeof G"), "| errs", errs[:3])
            await pg.close()
        if "story" in which:
            pg, errs = await setup(b, 3, 3)
            await pg.evaluate("window.PERSES=true; G.data.day=2; G.data.clock=G.daylight-1; G.data.wx=0; G.data.wy=0; game.scene.getScene('Wild').goTo('Farm')")
            await pg.wait_for_function(f"!!{U}.talkPanel", timeout=40000); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f"{SHOT}perses_stranger.png")
            print("stranger:", (await text(pg))[:160], "|", await opts(pg))
            await choose(pg, "Welcome him"); print(" welcomed:", (await text(pg))[:120])
            await choose(pg, "Read the tablet"); L = await text(pg); print(" LETTER:\n", L, "\n")
            await pg.screenshot(path=f"{SHOT}perses_letter.png")
            print(" plan:", await pg.evaluate("JSON.stringify({a:G.data.perses.a,b:G.data.perses.b,lair:G.data.perses.lair, anchor:G.data.anchors[G.data.perses.lair], names:G.data.siteNames})"))
            await choose(pg, "Put it away"); await pg.wait_for_timeout(300)
            await pg.evaluate("G.data.day+=1; G.data.clock=1"); await pg.wait_for_timeout(2500)
            print(" morning:", (await pg.evaluate("window._log.filter(t=>/Hermes/.test(t)).slice(-1)[0] ?? 'none'"))[:160])
            await pg.evaluate("G.data.perses.letterDay -= 5"); await pg.wait_for_function(f"!!{U}.talkPanel", timeout=20000)
            print(" letter 2:", (await text(pg))[:300], "| step", await pg.evaluate("G.data.perses.step"))
            await pg.evaluate(f"{U}.closeTalk()")
            await pg.keyboard.press("o"); await pg.wait_for_timeout(500); print(" quests:", (await text(pg))[-400:], "|", await opts(pg)); await pg.evaluate(f"{U}.closeTalk()")
            await pg.keyboard.press("m"); await pg.wait_for_timeout(700); await pg.screenshot(path=f"{SHOT}perses_map.png"); await pg.keyboard.press("m"); await pg.wait_for_timeout(300)
            pr = await pg.evaluate("G.data.perses")
            # the lair
            ak = await pg.evaluate("G.data.anchors[G.data.perses.lair]"); lx, ly = map(int, ak.split(","))
            await pg.evaluate("G.data.favor.Poseidon=12; G.data.aretai.Kratos=40"); await go(pg, lx, ly); await pg.wait_for_timeout(3500)
            print("lair:", await pg.evaluate("window._log.filter(t=>/PERSES/.test(t)).slice(-1)[0] ?? 'none'"))
            # King at A
            await go(pg, pr["a"]["x"], pr["a"]["y"])
            print("A:", await pg.evaluate("JSON.stringify(Object.values(G.data.sites).map(s=>[s.name,s.fate,s.king]))"))
            await pg.evaluate(f"{Wd}.targets.find(t=>t.label&&t.label.startsWith('Seek an audience')).act()"); await choose(pg, "Back")
            print(" king opts:", await opts(pg)); await choose(pg, "Ask about your brother"); print(" king:", (await text(pg))[:400])
            await pg.evaluate(f"{U}.closeTalk()")
            # B: the brigands hold him
            await pg.evaluate("G.data.silver=300; G.data.fatigue=0; G.data.vitality=G.vitalityMax")
            await go(pg, pr["b"]["x"], pr["b"]["y"]); await pg.wait_for_timeout(2800)
            print("B:", await pg.evaluate("JSON.stringify(Object.values(G.data.sites).map(s=>[s.name,s.fate,!!s.cleared]))"), "| ways:", await pg.evaluate(f"{Wd}.ways.map(g=>g.def.id+':'+g.phase)"), "| perses here:", await pg.evaluate(f"!!{Wd}.persesHere"))
            print(" seen:", await pg.evaluate("window._log.filter(t=>/Perses/.test(t)).slice(-1)[0] ?? 'none'"))
            t = await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(t=>t.label&&t.label.includes('Perses')); return t?[t.x,t.y]:null; }})()")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn({t[0]},{t[1]}); }})()"); await pg.wait_for_timeout(500); await pg.screenshot(path=f"{SHOT}perses_captive.png")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.startFollow(s.player); s.targets.find(t=>t.label&&t.label.includes('Perses')).act(); }})()"); await pg.wait_for_timeout(300)
            print(" captive:", (await text(pg))[:200], "|", await opts(pg))
            await choose(pg, "Pay them"); await pg.wait_for_timeout(2000)
            print(" freed:", (await text(pg))[:300], "|", await opts(pg), "| silver", await pg.evaluate("G.data.silver"))
            await choose(pg, "Come home"); print(" home:", (await text(pg))[:200], "| friends:", await pg.evaluate("(G.data.friends||[]).map(f=>f.name+':'+f.role)"), "| cup", await pg.evaluate("G.count('GoldCup')"), "| perses", await pg.evaluate("JSON.stringify({step:G.data.perses.step,end:G.data.perses.end})"))
            await pg.evaluate(f"{U}.closeTalk()")
            await go(pg, pr["a"]["x"], pr["a"]["y"])
            await pg.evaluate(f"{Wd}.targets.find(t=>t.label&&t.label.startsWith('Seek an audience')).act()"); print(" king again:", await opts(pg))
            await choose(pg, "Give back"); print(" cup:", (await text(pg))[:200], "| silver", await pg.evaluate("G.data.silver"))
            print("errors:", errs[:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
