"""Dec 29: flourishes. Spies on SOUND.playFlourish: a passed and a failed check in a line; the same line again plays
nothing; a friendship up and down; favor up and down; a quest note; pooling (the weightiest wins); hushed in sleep."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ window._fl=[]; const S=window.SOUND; S.start?.(); S.playFlourish = (k, ok, w, tag) => window._fl.push(k+':'+ok+(tag ? ':'+tag : '')); S.bigAt=-1e9; })()")
        async def run(js, wait=450):
            await pg.evaluate("window._fl.length=0; SOUND.bigAt=-1e9; SOUND.flourishAt=-1e9; SOUND.effortAt=-1e9"); await pg.evaluate(js); await pg.wait_for_timeout(wait)
            return await pg.evaluate("window._fl.slice()")
        st = await pg.evaluate("SOUND.ctx?.state"); print("audio:", st)
        if st != "running": await pg.evaluate("SOUND.ctx.state === undefined"); 
        cases = [
          ("check ok", "G.say('You manage it. (Kratos d12 3, needed 1–7)')", ["effort:true:Kratos"]),
          ("check fail", "G.say('It slips. (Metis: d12 11, needed 1–5)')", ["effort:false:Metis"]),
          ("same again", "G.say('It slips. (Metis: d12 11, needed 1–5)')", []),
          ("or under", "G.say('Bouts (Kratos d12 4, 9, 2, needed 6 or under for each: 2 of 3)')", ["effort:true:Kratos"]),
          ("too soon after", "SOUND.effortAt=performance.now(); G.say('Again. (Ourania d12 2, needed 1–6)')", []),
          ("plain", "G.say('Plain. (d12 2, needed 1–6)')", ["effort:true"]),
          ("talk up", "G.addRel('theron', 1)", ["talk:true"]),
          ("talk down", "G.addRel('theron', -1)", ["talk:false"]),
          ("favor up", "G.addFavor('Zeus', 1)", ["favor:true"]),
          ("favor down", "G.addFavor('Zeus', -1)", ["favor:false"]),
          ("quest", "G.note('errand')", ["quest:true"]),
          ("pooled", "G.say('Fine. (d12 2, needed 1–9)'); G.addRel('theron', 1); G.addFavor('Hera', 1); G.note('deed')", ["quest:true"]),
          ("asleep", "G.data.scene='House'; G.sleep(false,false)", []),
          ("talk card", f"{U}.showTalk('A', 'b', 'They like you. (Phoenix d12 2, needed 1–6)', [])", ["effort:true:Phoenix"]),
        ]
        for name, js, want in cases:
            got = await run(js); print(f"{name}: {got}")
            if got != want: bad.append(f"{name}: {got} != {want}")
        print("ERRS", errs[:3]); print("BAD", bad)
        await b.close()
asyncio.run(main())
