"""Learning in talk is one Logos check a conversation: d12 at or under Logos + the setting's modifier (fire/farm 0,
road/household/friend -1, village chat -2). Samples talkLearn 400 times per case (lore reset each time so there is
always something to learn) and prints how often anything was learned, and the share that were recipes."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 4, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        for logos in (3, 6, 10):
            row = []
            for mod, where in ((0, "fire"), (-1, "road"), (-2, "village")):
                r = await pg.evaluate(f"""(()=>{{ G.data.aretai.Logos={logos}; let n=0, food=0; const tier={{...G.data.lore.tier}};
                  for (let i=0;i<400;i++) {{ G.data.lore.tier={{...tier}}; G.data.dishes=[]; G.data.heard={{}};
                    const t=window.talkLearn({{who:'Kimon', topics:'hunter', mod:{mod}, pron:'he'}}); if(t){{n++; if(/recipe|tells you how|talks about/.test(t)) food++;}} }}
                  G.data.lore.tier=tier; return [n, food]; }})()""")
                row.append(f"{where} {r[0]/4:.0f}% ({r[1]} recipes)")
            print(f"Logos {logos}: " + " | ".join(row), flush=True)
        await pg.evaluate("G.data.aretai.Logos=40")
        print("a sample:", (await pg.evaluate("window.talkLearn({who:'Kimon', topics:'hunter', mod:0, pron:'he'})")).strip().replace("\n", " ")[:300])
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
