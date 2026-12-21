# Teaching offers appear only at the friendship they need (no early asking), and the needs are higher.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, opts, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        print("teachAt:", await pg.evaluate("JSON.stringify(Object.fromEntries(Object.values(ARTS).map(a=>[a.id,a.teachAt])))"))
        for who in ["myrrhine", "theron", "eudora", "lykos"]:
            for rel in [0, 4, 6, 7, 8, 9, 10, 11]:
                await pg.evaluate(f"(()=>{{ const u={U}; G.npcRec('{who}').rel={rel}; G.npcRec('{who}').talked=G.dayNumber; const v=Object.values(window.VILLAGERS||{{}}).find(v=>v.id==='{who}'); if (v) u.talkTo(v); }})()")
                labels = await opts(pg)
                keep = [l for l in labels.split(" / ") if l.startswith("Ask") and l not in ("Ask about the village",)]
                print(f"{who} at {rel}:", keep)
                # anything shown must not answer "come to know me better"
                for l in keep:
                    t = await pg.evaluate(f"""(()=>{{ const u={U}; const o=u.talkOpts.find(o=>o.label==={l!r}); if (!o) return ''; const arts=[...G.data.arts], taught=G.data.weaveTaught, ph=G.pharm.taught, wk=JSON.stringify(G.data.wonders); o.fn(); const t=u.talkLast?.text||''; G.data.arts=arts; G.data.weaveTaught=taught; G.pharm.taught=ph; G.data.wonders=JSON.parse(wk); return t; }})()""")
                    if "needed" in t or "know me" in t: print("   REFUSED:", l, "->", t[:100])
                    await pg.evaluate(f"(()=>{{ const u={U}; G.npcRec('{who}').talked=G.dayNumber; const v=Object.values(window.VILLAGERS).find(v=>v.id==='{who}'); u.closeTalk(); u.talkTo(v); }})()")
                await pg.evaluate(f"{U}.closeTalk()")
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
