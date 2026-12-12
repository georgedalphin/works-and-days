# Asking to spend the night: at travelers' fire, at a wild hut, at a farmstead. Refused on a bad Phoenix roll,
# taken in on a good one; the camp night slept through to dawn; nothing offered by day.
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0,'tests'); from wayfarers import setup, U, Wd, spawn, talk, choose, opts
last = lambda pg: pg.evaluate(f"{U}.talkLast?.text ?? ''")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.clock = G.daylight + 1.5; G.data.fatigue = 70; 0")
        print("spawned:", await spawn(pg, "camp"))
        print("camp at night:", await talk(pg))
        await pg.evaluate("G.data.aretai.Phoenix = -30; 0"); await choose(pg, "Ask to spend the night")
        print("refused:", await last(pg)); print("after:", await opts(pg))
        # a hut and a farm, asked at night
        for where in ["hut", "farm"]:
            for ph in [-30, 40]:
                await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.aretai.Phoenix={ph}; const s={Wd};
                  s.rec.hut = {{tx:10,ty:10,kind:'shepherd',seed:1,god:'',hosted:-1,special:-1}};
                  s.rec.farm = {{tx:14,ty:8,w:13,h:9,kind:'grain',size:'small',seed:5,rel:0}};
                  if ('{where}'==='hut') s.visitHut(window.HUT_KINDS.find(k=>k.id==='shepherd'), 'Kleon and his wife'); else s.visitFarm('Lysias and his household'); }})()""")
                await pg.wait_for_timeout(200)
                o = await opts(pg); print(f"{where} (Phoenix {ph}) options:", o)
                if "Ask to sleep here tonight" in o:
                    await choose(pg, "Ask to sleep here tonight"); print("  ->", (await last(pg))[:200]); print("  then:", [x for x in (await opts(pg)).split(" / ") if "night" in x or "Bed" in x])
        # back to the camp: taken in, and the night slept through
        await pg.evaluate(f"{U}.closeTalk(); {Wd}.rec.hut=null; {Wd}.rec.farm=undefined; {Wd}.ways[0].done.nightNo = -1; G.data.aretai.Phoenix = 40; 0")
        await talk(pg); await choose(pg, "Ask to spend the night")
        print("camp taken in:", await last(pg))
        await choose(pg, "Lie down by their fire")
        print("prompt:", await pg.evaluate(f"{U}.dialog?.list.find(o=>o.type==='Text')?.text ?? ''"))
        e0 = await pg.evaluate("100 - Math.round(G.data.fatigue)")
        await pg.keyboard.press("y"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path="/home/claude/test/campnight_dawn.png")
        print("dawn text:", await pg.evaluate(f"{U}.children.list.filter(o=>o.type==='Text' && /Dawn\\./.test(o.text)).map(o=>o.text)[0] || ''"))
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(4000)
        print("Energy before/after:", e0, await pg.evaluate("100 - Math.round(G.data.fatigue)"), "| scene", await pg.evaluate("G.data.scene"), "| clock", await pg.evaluate("G.data.clock.toFixed(1)"))
        await spawn(pg, "camp"); await pg.evaluate("G.data.clock = 9; 0")
        print("by day:", await talk(pg))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
