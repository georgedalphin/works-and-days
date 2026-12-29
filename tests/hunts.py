"""Dec 29: beasts hunt beasts (a fox after a hare, a heron after a frog); a mauling left too long, or a hard one,
can kill a traveller: greyed where they fell, mourned, Pathos if you saw it, and you can close their eyes."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd, spawn
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        for pred, prey in [("fox", "hare"), ("wolf", "deer"), ("eagle", "pigeon")]:
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; for (const a of s.animals) if (a.kind!=='{pred}'&&a.kind!=='{prey}') {{ a.hungerT=1e9; }}
              const x=s.player.x>320 ? 120 : 500, y=s.player.y>240 ? 100 : 380; const f=s.makeCreatureAt('{pred}', x, y), h=s.makeCreatureAt('{prey}', x+70, y+10); f.hungerT=0; f.state='idle'; window._hp=[f,h]; return !!(f&&h); }})()""")
            phases = set()
            for _ in range(18):
                await pg.wait_for_timeout(500)
                phases.add(await pg.evaluate(f"(()=>{{ const s={Wd}, [f]=window._hp; return s.hunts.get(f)?.phase ?? 'none'; }})()"))
            st = await pg.evaluate("window._hp[1].state")
            print(pred, "after", prey, sorted(phases), st)
            if phases == {"none"}: bad.append(f"{pred} didn't hunt the {prey}")
        # a traveller mauled to death in front of you
        print("spawn:", await spawn(pg, "traveler"))
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, g=s.ways[0], w=g.people[0]; w.sprite.setPosition(s.player.x+120, s.player.y); const a=s.makeCreatureAt('wolf', w.sprite.x+10, w.sprite.y); a.state='stalk';
            s.hunts.set(a, {{ w, g, phase:'maul', t:0, dur:1 }}); window.MAUL_DEATH=true; window._w=w; window._g=g; return g.people.length; }})()""")
        await pg.wait_for_timeout(4000)
        d = await pg.evaluate(f"(()=>{{ const s={Wd}, w=window._w, g=window._g; return [!!(g.dead||[]).includes(w), g.people.includes(w), s.targets.some(t=>t.label && t.label.startsWith('Close')), window._log.filter(l=>/is dead|dying/.test(l)).slice(-2)]; }})()")
        print("mauled:", d)
        if not d[0] or d[1]: bad.append("traveller didn't die")
        if not d[2]: bad.append("no eyes to close")
        c = await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label && t.label.startsWith('Close')); t?.act(); return window._log.slice(-1)[0]; }})()"); print("closed:", c)
        # untended too long
        await spawn(pg, "traveler")
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, g=s.ways[0], w=g.people[0]; w.lying=true; g.mauled=w; g.mauledT=1e6; window.MAUL_DEATH=true; window._w=w; window._g=g; return 1; }})()""")
        await pg.wait_for_timeout(1500)
        u = await pg.evaluate("(()=>{ const w=window._w, g=window._g; return [!!(g.dead||[]).includes(w), !!g.mauled]; })()"); print("untended:", u)
        if not u[0]: bad.append("untended didn't die")
        print("ERRS", errs[:3]); print("BAD", bad); await b.close()
asyncio.run(main())
