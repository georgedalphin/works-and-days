"""Dec 27: the rarer the tale, the harder to believe (Logos + your name − rarity); badly failed, a hard tale costs Kleos."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        # rarity recorded
        r = await pg.evaluate("""(()=>{ const w=G.witnessed; G.witnessed=()=>false; G.data.untold=[]; G.huntTale('wolf','wolf'); const a=G.taleRarity; G.huntTale('sphinx','Sphinx'); const b=G.taleRarity; G.data.untold=[]; G.earn('Kleos', 6, 'you slew a monster alone'); const c=G.taleRarity; G.witnessed=w; return [a,b,c]; })()""")
        print("rarity: wolf, +sphinx, an unseen 6-Kleos deed:", r)
        if not (r[0] < r[1] and r[1] >= 3 and r[2] >= 3): bad.append(f"rarity {r}")
        # odds over many rolls
        odds = await pg.evaluate("""(()=>{ const out={}; for (const [lg, rare, ren] of [[2,0,0],[2,4,0],[9,4,0],[2,4,90],[9,0,0]]) { G.data.aretai.Logos=lg; G.data.renown=ren; G.data.untold=[{why:'x', n:4, rare}]; let ok=0, sc=0; for (let i=0;i<3000;i++){ const t=window.taleCheck(false); if (t.ok) ok++; else if (t.scorn) sc++; } out[`Logos ${lg}, rarity ${rare}, renown ${ren}`]=[Math.round(ok/30), Math.round(sc/30)]; } return out; })()""")
        for k, v in odds.items(): print(f"  {k}: believed {v[0]}%, turned on {v[1]}%")
        if odds["Logos 2, rarity 4, renown 0"][1] < 40 or odds["Logos 2, rarity 0, renown 0"][1] != 0 or odds["Logos 9, rarity 4, renown 0"][0] < 60: bad.append("odds")
        # a telling that turns on you, at the inn
        t = await pg.evaluate(f"""(()=>{{ G.data.aretai.Logos=1; G.data.renown=0; G.data.currencies.Kleos=10; window.SCORN_SURE=true; G.data.toldDay=-1; G.data.untold=[{{why:'you slew the Sphinx alone', n:4, rare:5}}]; const k0=G.data.currencies.Kleos;
            const u={U}; u.talkTo(window.VILLAGERS.eudora); const o=u.talkOpts.find(o=>o.label.startsWith('Tell of your deeds at the inn')); if (!o) return 'no option: '+u.talkOpts.map(o=>o.label).join('|'); o.fn(); return [k0, G.data.currencies.Kleos, G.data.untold.length, u.talkLast.text.slice(0, 400)]; }})()""")
        print("inn, Logos 1, the Sphinx:", t)
        if t[1] >= t[0] or t[2]: bad.append(f"scorn {t[:3]}")
        # a plain tale told well, in the village square (tellDeeds)
        g = await pg.evaluate(f"""(()=>{{ G.data.aretai.Logos=9; G.data.toldDay=-1; G.data.untold=[{{why:'your hunting (2 wolves)', n:2, rare:0}}]; const k0=G.data.currencies.Kleos; {Wd}.tellDeeds(5, 'in the square'); return [k0, G.data.currencies.Kleos, {U}.talkLast.text.slice(0, 300)]; }})()""")
        print("square, Logos 9, wolves:", g)
        if g[1] <= g[0]: bad.append("plain tale lost")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
