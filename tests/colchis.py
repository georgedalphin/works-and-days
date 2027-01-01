"""Jan 1: Colchis on the far shore: the land across the sea, Aeetes' town and palace, the springs, the field of Ares (bulls, teeth, sown men), the grove, Medea; Prometheus inland; the Rocks on the way."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from holy import shot, labels, opt, said
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; G.data.nextWeather='clear'; 0")
        r = await pg.evaluate("({far: G.seaPlan.far, ang: G.seaPlan.ang, colchis: G.data.anchors.colchis, prom: G.data.anchors.prometheus, rocks: symplegadesKey()})")
        print("plan", r)
        if not r["colchis"] or not r["prom"] or not r["rocks"]: bad.append("placement")
        x0, y0 = map(int, r["colchis"].split(","))
        # Is it land with the sea beside it?
        lw = await pg.evaluate(f"(()=>{{ const f=(x,y)=>Math.round(seaField(G.seaPlan,x,y)*10)/10; const out=[]; for(let y={y0}-1;y<={y0}+2;y++){{ const row=[]; for(let x={x0}-1;x<={x0}+2;x++) row.push(f(x,y)); out.push(row.join(' ')); }} return out; }})()") if await pg.evaluate("typeof seaField!=='undefined'") else None
        print("sea field round it", lw)
        await visit(pg, x0, y0, "undefined")
        s = await pg.evaluate(f"[{Wd}.site?.name, {Wd}.site?.kind]"); print("site", s)
        if s[1] != "colchis": bad.append("site")
        for (dx, dy) in [(0, 0), (1, 0), (0, 1), (1, 1)]:
            if (dx, dy) != (0, 0): await visit(pg, x0 + dx, y0 + dy, f"G.data.screens['{x0+dx},{y0+dy}']")
            else: await pg.wait_for_timeout(5000)
            L = await labels(pg); print(f"  {dx},{dy}:", L[:12])
            await shot(pg, f"colchis_{dx}{dy}.png")
            if (dx, dy) == (1, 0):
                await pg.evaluate(f"{Wd}.colchisSpring('wine')"); print("   spring:", (await said(pg))[:80])
                await pg.evaluate(f"{Wd}.aeetesTalk()"); await opt(pg, "Ask him for the Golden Fleece"); print("   task:", G if False else (await pg.evaluate("G.data.colchis.task")))
                await pg.evaluate(f"{U}.closeTalk(); G.npcRec('medea').rel = 3; {Wd}.medeaTalk()"); await opt(pg, "Ask her to help"); print("   salve:", await pg.evaluate("G.count('MedeaSalve')"))
                await pg.evaluate(f"{U}.closeTalk()")
            if (dx, dy) == (0, 1):
                t = await pg.evaluate(f"(()=>{{ const s={Wd}; return s.targets.find(t=>/bronze bulls|Yoke/.test(t.label))?.label; }})()"); print("   field target:", t)
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.targets.find(t=>/Yoke/.test(t.label)).act(); }})()"); print("   yoke:", (await said(pg))[:90], await pg.evaluate("G.data.colchis.task"))
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.targets.find(t=>/Sow/.test(t.label)).act(); }})()"); await pg.wait_for_timeout(2200)
                n = await pg.evaluate(f"{Wd}.sparti.filter(a=>a.sprite.active).length"); print("   sown men:", n)
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(s.sparti[0].sprite.x+200, s.sparti[0].sprite.y); }})()")
                await shot(pg, "colchis_sparti.png", *(await pg.evaluate(f"[{Wd}.sparti[0].sprite.x, {Wd}.sparti[0].sprite.y]")))
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.targets.find(t=>/Throw a stone/.test(t.label)).act(); }})()"); await pg.wait_for_timeout(600)
                r2 = await pg.evaluate("[G.data.colchis.task, window._log.slice(-1)[0].slice(0,100)]"); print("   stone:", r2)
                if r2[0] != "done": bad.append("task")
            if (dx, dy) == (1, 1):
                r3 = await pg.evaluate(f"[!!{Wd}.serpent, G.data.anchors.fleece === {Wd}.key]"); print("   grove:", r3)
                if not r3[0]: bad.append("no serpent")
        px, py = map(int, r["prom"].split(","))
        await visit(pg, px, py, "undefined")
        await pg.wait_for_timeout(2000)
        L = await labels(pg); print("prometheus:", L[:6], await pg.evaluate(f"{Wd}.rec.terrain"))
        if not any("Titan" in l for l in L): bad.append("no Prometheus")
        await pg.evaluate(f"{Wd}.prometheusTalk()"); await opt(pg, "Give him water"); print("  ", (await said(pg))[:100])
        await shot(pg, "prometheus.png", 20*16, 11*16)
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
asyncio.run(main())
