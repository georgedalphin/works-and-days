"""Jan 1: Dodona, Olympia and Mount Helikon: placed, laid out on all four screens, and what you can do at each."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def labels(pg): return await pg.evaluate(f"{Wd}.targets.filter(t=>t.label).map(t=>t.label)")
async def shot(pg, name, x=None, y=None):
    await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(1.5); s.cameras.main.centerOn({x if x is not None else 320}, {y if y is not None else 240}); }})()")
    await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT + name)
    await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
async def opt(pg, prefix):
    await pg.evaluate(f"(()=>{{ const o=({U}.talkOpts||[]).find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}+': '+({U}.talkOpts||[]).map(o=>o.label)); o.fn(); }})()"); await pg.wait_for_timeout(200)
async def said(pg): return await pg.evaluate(f"({U}.talkPanel ? ({U}.talkPanel.list||[]).filter(o=>o.text).map(o=>o.text).join(' ') : '') || window._log.slice(-1)[0]")
async def main():
    which = sys.argv[1:] or ["dodona", "olympia", "helikon"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; G.data.nextWeather='clear'; 0")
        A = await pg.evaluate("({dodona: G.data.anchors.dodona, olympia: G.data.anchors.olympia, helikon: G.data.anchors.helikon, delphi: G.data.anchors.delphi})")
        print("anchors", A)
        for k in which:
            if not A.get(k): bad.append(f"{k} not placed"); continue
            x0, y0 = map(int, A[k].split(","))
            await visit(pg, x0, y0, "undefined")
            site = await pg.evaluate(f"[{Wd}.site?.name, {Wd}.site?.kind, Object.keys(G.data.screens).filter(q=>G.data.screens[q].site==={Wd}.rec.site).length]")
            print(k, "site", site)
            if site[1] != k: bad.append(f"{k} site {site}"); continue
            for (dx, dy) in [(0, 0), (1, 0), (0, 1), (1, 1)]:
                if (dx, dy) != (0, 0): await visit(pg, x0 + dx, y0 + dy, f"G.data.screens['{x0+dx},{y0+dy}']")
                if (dx, dy) == (0, 0): await pg.wait_for_timeout(5000)
                L = await labels(pg); print(f"  {k} {dx},{dy}:", L[:12])
                await shot(pg, f"{k}_{dx}{dy}.png")
                u = U
                if k == "dodona" and (dx, dy) == (1, 0):
                    await pg.evaluate("G.addItem('Lead', 1); G.data.aretai.Ourania = 9; 0")
                    await pg.evaluate(f"{Wd}.dodonaOracle()"); await opt(pg, "Where lies"); print("   oracle:", (await said(pg))[-260:])
                    await pg.evaluate(f"{U}.closeTalk(); {Wd}.dodonaBronze()"); print("   bronze:", (await said(pg))[:120])
                if k == "dodona" and (dx, dy) == (0, 0):
                    await pg.evaluate("G.addItem('Torch', 1); G.data.light.on=false; 0")
                    await pg.evaluate(f"{Wd}.dodonaSpring()"); r = await pg.evaluate("[G.data.light.on, G.data.light.which]"); print("   spring lit:", r)
                    if not r[0]: bad.append("spring didn't light the torch")
                if k == "olympia" and (dx, dy) == (1, 0):
                    await pg.evaluate(f"(()=>{{ const s={Wd}; s.targets.find(t=>t.label.startsWith('Race the young men')).act(); }})()"); await pg.wait_for_timeout(300)
                    await pg.keyboard.press("y"); ok = True
                    await pg.wait_for_timeout(1800)
                    await pg.screenshot(path=SHOT + "olympia_race.png")
                    for i in range(40):
                        await pg.evaluate(f"(()=>{{ const s={Wd}; if (s.player.x < 590) s.player.x += 20; }})()"); await pg.wait_for_timeout(60)
                    await pg.wait_for_timeout(600)
                    r = await pg.evaluate(f"[{Wd}.site.marks.won, {Wd}.site.marks.raceDay, window._log.slice(-1)[0].slice(0,140)]"); print("   race (cheating, fast):", ok, r)
                    if not r[0]: bad.append("race not won")
                if k == "olympia" and (dx, dy) == (0, 1):
                    await pg.evaluate("G.addItem('Wine', 1); 0"); await pg.evaluate(f"{Wd}.olympiaPelops()"); await opt(pg, "Pour"); print("   pelops:", (await said(pg))[:140])
                    await pg.evaluate(f"{U}.closeTalk(); {Wd}.olympiaOlive()"); print("   olive:", (await said(pg))[-100:])
                if k == "helikon" and (dx, dy) == (0, 0):
                    await pg.evaluate("G.data.aretai.Pneuma = 12; G.npcRec('muses').rel = 4; 0")
                    await pg.evaluate(f"{Wd}.museTalk()"); print("   muses:", (await said(pg))[:160]); await opt(pg, "Sing for them")
                    await pg.wait_for_timeout(700)
                    r = await pg.evaluate("[G.data.muses, G.count('MusesStaff')]"); print("   staff:", r)
                    if not r[1]: bad.append("no staff")
                if k == "helikon" and (dx, dy) == (1, 0):
                    await pg.evaluate(f"{U}.closeTalk(); {Wd}.helikonDrink('hippocrene')"); print("   drink:", (await said(pg))[:100])
                if k == "helikon" and (dx, dy) == (1, 1):
                    await pg.evaluate(f"{U}.closeTalk(); G.data.aretai.Kardia = 0; G.data.clock = 3; {Wd}.narcissusPool()"); r = await pg.evaluate("G.data.clock"); print("   pool clock:", r)
                await pg.evaluate(f"{U}.closeTalk()")
        m = await pg.evaluate("(()=>{ const s=game.scene.getScene('Mythologos'); return typeof s; })()")
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
if __name__ == "__main__": asyncio.run(main())
