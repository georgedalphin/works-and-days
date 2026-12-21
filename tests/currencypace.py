"""Pathos and Ambrosia pace (Dec 21, George: a week or two at full speed; the gift named for what just happened).
Pathos: 14 days of full-speed stirrings a day (8 warm chats, 3 loved gifts, a song that brought tears, dawn on the heights,
the sun into the sea, the dead fed). Ambrosia: 28 days at a busy pace (devotion, a request, an errand, hospitality,
a shade laid to rest, a song learned: 20 a day) and an ordinary one (devotion, a request, a song: 7 a day); each gift's line."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
NEXT_DAY = "(()=>{ G.data.day++; if (G.data.day > G.month.days) { G.data.day = 1; G.data.month = (G.data.month + 1) % 12; if (G.data.month === 0) G.data.year++; } })()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        p0 = await pg.evaluate("G.data.currencies.Pathos")
        days = []
        for d in range(14):
            await pg.evaluate("""(()=>{ for (let i=0;i<8;i++) G.moved(0.1, 'a warm talk', false, 'talkWarm'); for (let i=0;i<3;i++) G.moved(0.1, 'a gift that was loved', false, 'giftLoved');
              G.moved(0.5, 'your song brought tears to their eyes', false, 'songTears'); G.moved(0.25, 'the sun rising over the world below you', false, 'dawnHeights');
              G.moved(0.25, 'the sun going down into the sea', false, 'seaDusk'); G.moved(0.15, 'the dead you feed', false, 'shadeFed'); })()""")
            days.append(await pg.evaluate("G.data.currencies.Pathos") - p0)
            await pg.evaluate(NEXT_DAY)
        print("Pathos at full speed, day by day:", days, "| last line:", await pg.evaluate("window._log.filter(t=>/Pathos/.test(t)).slice(-1)[0] ?? ''"))
        for name, plan in [("busy", "['offer','request','errand','host','guide','learnSong']"), ("ordinary", "['offer','request','learnSong']")]:
            await pg.evaluate("(()=>{ const k=G.data.kharis; k.pts=0; k.gifts=0; k.wgifts=0; window._log=[]; G.data.currencies.Ambrosia=0; })()")
            got = []
            for d in range(28):
                await pg.evaluate(f"(()=>{{ for (const ev of {plan}) G.note(ev); }})()")
                n = await pg.evaluate("G.data.currencies.Ambrosia")
                if len(got) < n: got.append((d + 1, (await pg.evaluate("window._log.filter(t=>/sends you Ambrosia/.test(t)).slice(-1)[0]"))[:110]))
                await pg.evaluate(NEXT_DAY)
            print(f"Ambrosia, {name} (28 days): {len(got)} gifts")
            for d, line in got: print(f"   day {d}: {line}")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
