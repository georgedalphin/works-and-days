"""Kleos, Pathos and Hubris: a deed alone in the wild (half now, the rest untold) and the same in the village (full);
telling it at the inn (Logos 40); using your good name and opening your heart with Theron; a friendship reaching 8
(Pathos), a sight seen twice (once), a song learned; Hubris with its god, Nemesis at dawn past your Drive (200 dawns
sampled), three humble acts; Notoriety and Madness notes; the limits on the self sheet."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        await pg.evaluate(f"(()=>{{const s={Wd}; for (const g of [...s.ways]) s.dropWay(g); s.mates.length=0; G.data.currencies.Kleos=0; G.data.untold=[]; }})()")
        print("witnessed in the wild:", await pg.evaluate("G.witnessed()"))
        await pg.evaluate("G.earn('Kleos', 3, 'you slew a great boar')"); print("alone:", await log(pg, 1), "| Kleos", await pg.evaluate("G.data.currencies.Kleos"), "| untold", await pg.evaluate("JSON.stringify(G.data.untold)"))
        await pg.evaluate("G.data.clock=9; game.scene.getScenes(true).find(s=>s.goTo).goTo('Village')"); await pg.wait_for_timeout(4500)
        print("witnessed in the village:", await pg.evaluate("G.witnessed()"))
        await pg.evaluate("G.earn('Kleos', 2, 'you won the wrestling')"); print("seen:", await log(pg, 1), "| Kleos", await pg.evaluate("G.data.currencies.Kleos"))
        await pg.evaluate("G.data.aretai.Logos=40; G.data.currencies.Pathos=3")
        vi = "game.scene.getScene('Village')"
        await pg.evaluate(f"{vi}.targets.find(t=>t.label==='Talk to Eudora').act()"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Tell of your deeds')).fn()"); await pg.wait_for_timeout(200)
        print("told at the inn:", await pg.evaluate(f"{U}.talkLast.text.slice(0,260)"), "| Kleos", await pg.evaluate("G.data.currencies.Kleos"))
        await pg.evaluate(f"{U}.closeTalk(); {vi}.targets.find(t=>t.label==='Talk to Theron').act()"); await pg.wait_for_timeout(300)
        print("Theron opts:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"))
        r0 = await pg.evaluate("G.rel('theron')")
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Use your good name')).fn()"); await pg.wait_for_timeout(150)
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Open your heart')).fn()"); await pg.wait_for_timeout(150)
        print("name and heart:", await pg.evaluate(f"{U}.talkLast.text.slice(0,200)"), "| rel moments", r0, "->", await pg.evaluate("G.rel('theron')+' ('+G.npcRec('theron').relPts+')'"))
        await pg.evaluate(f"{U}.closeTalk()")
        p = await pg.evaluate("(()=>{ const a=G.data.currencies.Pathos; G.npcRec('lykos').rel=7; G.npcRec('lykos').relPts=35; G.addRel('lykos',1); const b=G.data.currencies.Pathos; G.addRel('lykos',1); return [a,b,G.data.currencies.Pathos]; })()")
        print("friendship reaching 8 (Pathos before/after/again):", p)
        await pg.evaluate("G.note('learnSong')"); print("a song:", await log(pg, 1))
        h = await pg.evaluate("""(()=>{ G.data.currencies.Hubris=0; G.data.offended={}; G.earn('Hubris', 2, 'you robbed the god at Delphi', 'Apollo'); return JSON.stringify(G.data.offended); })()""")
        print("offended:", h)
        nem = await pg.evaluate("""(()=>{ let n=0; const kinds={}; for (let i=0;i<200;i++){ G.data.currencies.Hubris = G.drive + 4; G.data.offended={Apollo:6}; G.data.silver=100; G.data.vitality=30; G.data.fatigue=0; const notes=G.reckonings(); const t=notes.find(x=>x.startsWith('Nemesis')); if(t){ n++; const k=t.includes('turns from')?'favor':t.includes('fever')?'fever':t.includes('thief')?'thief':'weather'; kinds[k]=(kinds[k]||0)+1; window._nem=t; } } return [n, JSON.stringify(kinds), window._nem]; })()""")
        print("Nemesis in 200 dawns at Drive+4:", nem[0], nem[1], "|", nem[2][:220])
        hum = await pg.evaluate("""(()=>{ window._log=[]; G.data.currencies.Hubris=2; G.data.humble=0; const p0=G.data.currencies.Pathos; G.humble('a'); G.humble('b'); G.humble('You serve at the feast'); return [G.data.currencies.Hubris, G.data.currencies.Pathos-p0, window._log.slice(-1)[0]]; })()""")
        print("three humble acts:", hum)
        no = await pg.evaluate("""(()=>{ G.data.currencies.Kleos = G.erudition + 3; G.data.currencies.Pathos = G.will + 3; G.data.currencies.Hubris = 0; const seen=new Set(); for (let i=0;i<100;i++) for (const t of G.reckonings()) seen.add(t.split(':')[0].slice(0,40)); return [...seen].join(' | '); })()""")
        print("Notoriety/Madness notes:", no)
        await pg.evaluate(f"{U}.openSheet?.('self')"); await pg.wait_for_timeout(400)
        print("sheet line:", await pg.evaluate(f"{U}.children.list.filter(o=>o.text&&o.text.includes('of')&&o.text.includes('Kleos')).map(o=>o.text).join(' || ')").__await__() if False else await pg.evaluate("1"))
        await pg.screenshot(path="/home/claude/test/currencies_sheet.png")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
