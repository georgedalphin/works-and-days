"""Retainers (Dec 15): none while unknown; known in the country (renown 12), a seeker at the farm door (SEEKER_SURE),
taken on for half wage with Kleos (retainer_seeker.png); the herder's morning work; wages at the month's turn, paid and
unpaid (loyalty); the bard telling untold deeds weekly; a king lending a spearman; the hunter's game; letting one go."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"; Wd = "game.scene.getScene('Wild')"
NIGHT = "(()=>{ G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; return G.sleep().notes; })()"
async def go(pg, key):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='{key}'; G.data.px=-1; G.data.py=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('{key}')")
    await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('{key}') && !!game.scene.getScene('{key}').player?.active && !!game.scene.getScene('{key}').cameras?.main", timeout=60000); await pg.wait_for_timeout(1200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.renown = 0; G.data.homeLevel = 1; G.data.silver = 200; G.data.clock = 3; 0")
        await go(pg, "Farm")
        print("unknown: cap", await pg.evaluate("(G.data.friends ?? []).filter(f=>f.from==='hire').length"), "| seeker target:", await pg.evaluate(f"!!{F}.targets.find(t=>t.label && /come to serve/.test(t.label))"))
        await pg.evaluate("G.data.renown = 12; G.data.currencies.Kleos = 3; window.SEEKER_SURE = 'herder'; G.data.seeker = undefined; 0")
        await go(pg, "Farm")
        t = await pg.evaluate(f"{F}.targets.find(t=>t.label && /come to serve/.test(t.label))?.label"); print("known in the country:", t)
        if not t: bad.append("no seeker")
        else:
            await pg.evaluate(f"(()=>{{const s={F}; const t=s.targets.find(t=>t.label && /come to serve/.test(t.label)); s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(t.x - 30, t.y - 10); }})()")
            await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/retainer_seeker.png")
            await pg.evaluate(f"{F}.targets.find(t=>t.label && /come to serve/.test(t.label)).act()"); print(" ", (await pg.evaluate(f"{U}.talkLast.text"))[:200].replace("\n", " "), "|", await opts(pg))
            await choose(pg, "Use your good name"); print(" taken:", (await pg.evaluate(f"{U}.talkLast.text"))[:200].replace("\n", " "))
        h = "(G.data.friends ?? []).find(f=>f.from==='hire')"
        print(" retainer:", await pg.evaluate(f"JSON.stringify({{n:{h}.name, kind:{h}.kind, wage:{h}.wage, loyalty:{h}.loyalty, chore:{h}.chore}})"))
        await pg.evaluate("G.data.manger = 0; 0"); n = await pg.evaluate(NIGHT); print(" morning:", [x for x in n if await pg.evaluate(f"{h}.name") in x])
        # wages
        await pg.evaluate(f"G.data.day = G.month.days; G.data.silver = 50; 0"); n = await pg.evaluate(NIGHT)
        print(" month's turn, paid:", [x for x in n if "wage" in x], "| silver", await pg.evaluate("G.data.silver"), "| loyalty", await pg.evaluate(f"{h}.loyalty"))
        await pg.evaluate(f"G.data.day = G.month.days; G.data.silver = 0; 0"); n = await pg.evaluate(NIGHT)
        print(" unpaid:", [x for x in n if "pay" in x], "| loyalty", await pg.evaluate(f"{h}.loyalty"))
        await pg.evaluate(f"{h}.loyalty = 2; G.data.renown = 5; G.data.day = G.month.days; G.data.silver = 0; 0"); n = await pg.evaluate(NIGHT)
        print(" unpaid and forgotten:", [x for x in n if "gone" in x or "hears less" in x], "| still here:", await pg.evaluate("(G.data.friends ?? []).filter(f=>f.from==='hire').length"))
        # the bard and the hunter
        await pg.evaluate("G.data.renown = 40; G.data.homeLevel = 2; G.data.silver = 300; 0")
        await pg.evaluate(f"(()=>{{ const s={F}; (G.data.friends ??= []).push(s.hireFolk('bard', 123)); (G.data.friends ??= []).push(s.hireFolk('hunter', 456)); G.data.untold = [{{why:'a test', n: 3}}]; }})()")
        k0 = await pg.evaluate("G.data.currencies.Kleos"); notes = []
        for i in range(7): notes += await pg.evaluate(NIGHT)
        print(" a week: bard", [x for x in notes if "singing" in x or "Do something" in x][:1], "| Kleos", k0, "->", await pg.evaluate("G.data.currencies.Kleos"), "| hunter", len([x for x in notes if "game" in x or "hide" in x]))
        print(" cap at renown 40, a house:", await pg.evaluate("(G.data.friends ?? []).filter(f=>f.from==='hire').length"), "of", await pg.evaluate("(()=>{ const t = [0,0,1,2,3,4]; return Math.min(t[4], [1,2,4][G.data.homeLevel]); })()"))
        # the king's man
        await go(pg, "Wild") if False else None
        await pg.evaluate("G.data.currencies.Kleos = 5; G.data.friends = (G.data.friends ?? []).filter(f=>f.kind!=='hunter'); 0")
        fake = "{name:'Mycenae', kind:'fortress', king:'Atreus', fate:'thriving', marks:{xenia:1}}"
        await pg.evaluate(f"{F}.kingTalk ? 0 : 0")
        print(" king opts:", await pg.evaluate(f"(()=>{{ const W = game.scene.getScene('Wild'); W.kingTalk.call({F}, {fake}); return {U}.talkOpts.map(o=>o.label).join(' / '); }})()"))
        await choose(pg, "Ask the king for a man"); print(" lent:", (await pg.evaluate(f"{U}.talkLast.text"))[:220])
        print(" now:", await pg.evaluate("(G.data.friends ?? []).filter(f=>f.from==='hire').map(f=>f.title + ' (' + f.role + ')')"))
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
