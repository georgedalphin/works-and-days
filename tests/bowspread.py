"""The bow's spread at Ourania 1/3/6/8/10/12 and archery 0/10, at 40/90/130/170 px; the chance an arrow lands within 8 px
(a deer's body) of the mark; a shot shot live; and the song check now on Pneuma."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        print("Ourania arch |  r@40  r@90 r@130 r@170 | hit% within 8px")
        for arch in (0, 10):
            for o in (1, 3, 6, 8, 10, 12):
                r = await pg.evaluate(f"(()=>{{ G.data.aretai.Ourania={o}; G.data.archeryXp={arch*20}; const s={Wd}; return [40,90,130,170].map(d=>s.spread(d)); }})()")
                hit = [min(100, round(100 * (8 / x) ** 2)) for x in r]
                print(f"  {o:>2}   {arch:>2}  | {'  '.join(f'{x:5.1f}' for x in r)} | {hit}")
        await pg.evaluate("G.data.aretai.Ourania=3; G.data.archeryXp=0")
        print("song skill at Pneuma 3/9 (Ourania 12):", await pg.evaluate("(()=>{ G.data.aretai.Ourania=12; const m={id:'x',god:'Apollo',hard:0}; G.data.aretai.Pneuma=3; const a=UIScene.songSkill(m); G.data.aretai.Pneuma=9; return [a, UIScene.songSkill(m)]; })()"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
