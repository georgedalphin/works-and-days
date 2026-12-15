"""Fine things and renown (Dec 15): every piece in its three looks drawn big (fine_sheet.png) and their icons
(fine_icons.png); renown tiers from Kleos earned; the merchant's weekly pieces; the caravan's and the steward's shops
(buying); pieces set out at home (fine_house.png, fine_yard.png): splendour, the three-looks bonus, a god's statuette
raising the altar's limit, the symposium, the singing bird."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose, spawn
from playwright.async_api import async_playwright
H = "game.scene.getScene('House')"; F = "game.scene.getScene('Farm')"; Wd = "game.scene.getScene('Wild')"
async def go(pg, key):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='{key}'; G.data.px=-1; G.data.py=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('{key}')")
    await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('{key}') && !!game.scene.getScene('{key}').player?.active && !!game.scene.getScene('{key}').cameras?.main", timeout=60000); await pg.wait_for_timeout(1200)
async def main():
    which = sys.argv[1:] or ["sheet", "renown", "shops", "home"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        if "sheet" in which:
            n = await pg.evaluate("""(()=>{ const ids = Object.keys(FINE); const cv = document.createElement('canvas'); const Z = 3; cv.width = 5 * 40 * Z; cv.height = Math.ceil(ids.length / 1) * 34 * Z; cv.id = 'sheet';
              const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#3a2e24'; c.fillRect(0, 0, cv.width, cv.height);
              ids.forEach((b, i) => Array.from({length: FINE[b].looks}, (_, v) => v).forEach((v) => { const id = v ? b + '~' + v : b; const t = game.textures.get('pl_' + id).getSourceImage(); c.drawImage(t, (v * 40 + 2) * Z, (i * 34 + 2) * Z, t.width * Z, t.height * Z); }));
              cv.style.position = 'fixed'; cv.style.left = '0'; cv.style.top = '0'; cv.style.zIndex = 99; document.body.appendChild(cv); return ids.length; })()""")
            await pg.set_viewport_size({"width": 600, "height": 2800}); await pg.wait_for_timeout(300)
            el = await pg.query_selector("#sheet"); await el.screenshot(path="/home/claude/test/fine_sheet.png")
            await pg.evaluate("""(()=>{ document.getElementById('sheet').remove(); const ids = Object.keys(FINE).flatMap(b => Array.from({length: FINE[b].looks}, (_, v) => v ? b + '~' + v : b)); const cv = document.createElement('canvas'); cv.id = 'icons'; const Z = 4; cv.width = 12 * 18 * Z; cv.height = Math.ceil(ids.length / 12) * 18 * Z;
              const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#3a2e24'; c.fillRect(0, 0, cv.width, cv.height); const tex = game.textures.get('items');
              ids.forEach((id, i) => { const f = tex.get(id); c.drawImage(tex.getSourceImage(), f.cutX, f.cutY, 16, 16, (i % 12) * 18 * Z, Math.floor(i / 12) * 18 * Z, 16 * Z, 16 * Z); });
              cv.style.position = 'fixed'; cv.style.left = '0'; cv.style.top = '0'; cv.style.zIndex = 99; document.body.appendChild(cv); })()""")
            el = await pg.query_selector("#icons"); await el.screenshot(path="/home/claude/test/fine_icons.png")
            await pg.evaluate("document.getElementById('icons').remove(); 0"); await pg.set_viewport_size({"width": 960, "height": 640})
            print("pieces:", n, "x3 looks")
        if "renown" in which:
            await pg.evaluate("window._log.length = 0; G.data.renown = 0; 0")
            for k in [2, 1, 8, 10, 15]: await pg.evaluate(f"G.marked('Kleos', {k}, 'test')")
            print("renown", await pg.evaluate("G.data.renown"), "|", [l for l in await pg.evaluate("window._log") if "renown" in l])
        if "shops" in which:
            print("merchant wares:", await pg.evaluate("(()=>{ let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; return STALLS.merchant.wares('Summer', r).slice(-2).map(x => x[0]); })()"),
                  await pg.evaluate("(()=>{ let s = 99; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; return STALLS.merchant.wares('Summer', r).slice(-2).map(x => x[0]); })()"))
            print(" merchant, unknown vs renowned:", await pg.evaluate("(()=>{ const n = () => { let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; return STALLS.merchant.wares('Summer', r).filter(x => FINE[x[0].split('~')[0]]).length; }; G.data.renown = 0; const a = n(); G.data.renown = 25; return [a, n()]; })()"))
            await pg.evaluate("G.data.silver = 2000; G.data.renown = 25; 0")
            g = await spawn(pg, "caravan")
            await pg.evaluate(f"{Wd}.talkWay({Wd}.ways[0], {Wd}.ways[0].people[0])"); await pg.wait_for_timeout(200); o = await opts(pg); print(" caravan opts:", o[-200:])
            await choose(pg, "Look over the caravan"); print(" caravan:", (await pg.evaluate(f"{U}.talkLast.text"))[:200].replace("\n", " "), "|", await opts(pg))
            await pg.screenshot(path="/home/claude/test/fine_shop.png")
            await pg.evaluate(f"{U}.talkOpts[0].fn()"); print(" bought:", (await pg.evaluate(f"{U}.talkLast.text"))[:160].replace("\n", " "), "| silver", await pg.evaluate("G.data.silver"))
            fake = "{name:'Mycenae', kind:'fortress', king:'Atreus', fate:'thriving', marks:{xenia:1}}"
            await pg.evaluate(f"{U}.closeTalk(); {Wd}.kingTalk({fake})"); print(" king:", (await pg.evaluate(f"{U}.talkLast.text"))[:120], "|", await opts(pg))
            await choose(pg, "See what the steward"); print(" steward:", await opts(pg))
        if "home" in which:
            await pg.evaluate("G.data.silver = 100; G.data.renown = 0; 0")
            await go(pg, "House")
            put = lambda id, x, y, where="house": f"G.data.placed.push({{ id: '{id}', where: '{where}', x: {x}, y: {y} }})"
            base = await pg.evaluate("G.splendour"); cap0 = await pg.evaluate("[G.homeComfort]")
            await pg.evaluate(";".join([put("RedFigureKrater", 2, 4), put("RedFigureKrater~1", 3, 4), put("RedFigureKrater~2", 4, 4), put("StatuetteAthena~2", 6, 4), put("SymposiumSet", 8, 5), put("SingingBird~1", 5, 6), put("EmbroideredTapestry~1", 3, 2), put("BronzeMirror", 6, 2), put("IvoryPanel~2", 8, 2)]) + "; 0")
            print("splendour", base, "->", await pg.evaluate("G.splendour"), "| comfort", cap0, "->", await pg.evaluate("G.homeComfort"))
            await go(pg, "House")
            await pg.evaluate(f"(()=>{{const s={H}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(5*16, 4*16); }})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path="/home/claude/test/fine_house.png")
            print(" targets:", await pg.evaluate(f"{H}.targets.map(t=>t.label).filter(l=>/krater|statuette|symposium|bird|hanging|mirror|ivory/i.test(l||''))"))
            await pg.evaluate(f"{H}.targets.find(t=>t.label && /krater/i.test(t.label)).act()"); print(" krater:", await pg.evaluate("window._log.slice(-1)[0]"))
            await pg.evaluate(f"{H}.targets.find(t=>t.label==='Wind the singing bird').act()"); print(" bird:", await pg.evaluate("window._log.slice(-2).join(' | ')")[:200] if False else (await pg.evaluate("window._log.slice(-2).join(' | ')"))[:220])
            await pg.evaluate("G.npcRec('lykos').rel = 4; G.npcRec('eudora').rel = 3; G.addItem('Wine', 2); G.addItem('Bread', 1); 0")
            await pg.evaluate(f"{H}.targets.find(t=>t.label==='Host a symposium').act()"); print(" symposium ask:", (await pg.evaluate(f"{U}.talkLast.text"))[:120])
            await choose(pg, "Send word"); print(" symposium:", (await pg.evaluate(f"{U}.talkLast.text"))[:260].replace("\n", " "))
            print(" altar limit for Athena vs Zeus:", await pg.evaluate("(()=>{ const t = game.scene.getScene('UI'); return [G.hasFine('StatuetteAthena'), G.hasFine('StatuetteZeus')]; })()"))
            await pg.evaluate(f"{U}.closeTalk()"); await go(pg, "Farm")
            await pg.evaluate(";".join([put("MarbleHerm~2", 25, 14, "farm"), put("FountainBasin", 28, 14, "farm"), put("PrizeTripod~1", 31, 14, "farm"), put("StoneBench~2", 34, 14, "farm")]) + "; 0")
            await go(pg, "Farm")
            await pg.evaluate(f"(()=>{{const s={F}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(30*16, 13*16); }})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path="/home/claude/test/fine_yard.png")
            print(" splendour now", await pg.evaluate("G.splendour"), "| witnessed at home (tripod):", await pg.evaluate("G.witnessed()"))
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
