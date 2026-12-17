"""A life knows a thing each god likes per point of favor (Dec 17): a new life's favor against what it knows of each god;
an old save (nothing recorded) seeded once from its favor, the same on a second load; negative favor gives nothing."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
CHECK = """(()=>{ const out=[]; for (const g of ['Aphrodite','Artemis','Demeter','Hephaestus','Poseidon','Hera','Athena','Apollo','Dionysus','Hermes','Ares','Zeus','Hades','Hecate']) {
    const f=G.data.favor[g]??0, n=(G.data.godLikes?.[g]||[]).length, want=Math.min(Math.max(0,f), window.likesOf(g).length);
    if (f || n) out.push([g, f, n, n===want]); } return out; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        r = await pg.evaluate(CHECK); print("new life (god, favor, known, right):", r)
        bad += [f"new life {x}" for x in r if not x[3]]
        old = await pg.evaluate("""(()=>{ const d=G.data; delete d.godLikes; Object.assign(d.favor, {Athena:3, Hermes:1, Ares:-2, Zeus:0, Demeter:2});
            window.seedGodLikes(d); const a=JSON.stringify(d.godLikes); delete d.godLikes; window.seedGodLikes(d); const b2=JSON.stringify(d.godLikes);
            window.seedGodLikes(d); return {same: a===b2, again: JSON.stringify(d.godLikes)===b2, likes: d.godLikes}; })()""")
        print("old save:", old)
        r2 = await pg.evaluate(CHECK); print("old save check:", r2)
        bad += [f"old save {x}" for x in r2 if not x[3]]
        if not old["same"]: bad.append("not the same each load")
        print("errors:", errs[:3]); print("BAD:", bad or "none"); await b.close()
asyncio.run(main())
