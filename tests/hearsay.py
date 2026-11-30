"""Hearsay: chatting with Lykos (his trade's topics), a village household, a hunter on the road, a hut's fire."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, log, spawn, opts, choose, U, Wd, G0
Vi = "game.scene.getScene('Village')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        await pg.evaluate("G.data.aretai.Logos = 40")  # a perfect listener: every chat teaches something
        known0 = await pg.evaluate("Object.keys(G.data.lore.tier).filter(k=>G.data.lore.tier[k]>0).length")
        # a hunter on the road
        print("hunter spawned:", await spawn(pg, "hunter"), flush=True)
        await pg.evaluate(f"{Wd}.talkWay({G0}, {G0}.people[0])"); await pg.wait_for_timeout(200)
        print(" opts:", await opts(pg), flush=True)
        await choose(pg, "Pass the time"); print(" ->", (await pg.evaluate(f"{U}.talkLast.text"))[-330:], flush=True)
        await pg.evaluate(f"{U}.closeTalk()")
        # a hut's fire
        await pg.evaluate(f"(()=>{{const s={Wd}; s.rec.hut = {{kind:'hunter', hosted:-1, special:-1, names:'x'}}; s.visitHut({{id:'hunter', title:'A hunter and his sons', patron:'Artemis', terrains:[2], greeting:'', special:'Lesson', goods:[]}}, 'Kallias and his sons'); }})()"); await pg.wait_for_timeout(200)
        await choose(pg, "Accept their hospitality"); print("hut fire:", (await pg.evaluate(f"{U}.talkLast.text"))[-300:], flush=True)
        await pg.evaluate(f"{U}.closeTalk()")
        # the village: Lykos, ten days of chatting
        await pg.evaluate(f"G.data.entry='N'; G.data.scene='Village'; {Wd}.goTo('Village')"); await pg.wait_for_timeout(4000)
        got = []
        for i in range(10):
            await pg.evaluate("G.data.clock=3; G.npcRec('lykos').talked=-1")
            await pg.evaluate(f"{Vi}.targets.find(t=>t.label==='Talk to Lykos').act()"); await pg.wait_for_timeout(120)
            before = await pg.evaluate("JSON.stringify(G.data.lore.tier)")
            await choose(pg, "Chat a while")
            after = await pg.evaluate(f"(()=>{{const b={before}; return Object.keys(G.data.lore.tier).filter(k=>(b[k]??0)!==G.data.lore.tier[k]).map(k=>k+':'+G.data.lore.tier[k]).join(',')}})()")
            got.append(after)
            if i == 0: print("Lykos says:", (await pg.evaluate(f"{U}.talkLast.text"))[-320:], flush=True)
        print(" ten chats with Lykos taught:", got, flush=True)
        # a household
        hh = await pg.evaluate(f"(()=>{{const s={Vi}; const w=s.walkers.find(x=>x.w.folk.age==='adult'); window._w=w; return w.h.trade.id; }})()")
        await pg.evaluate(f"{Vi}.talkToFolk(window._w.w, window._w.h)"); await pg.wait_for_timeout(150)
        await choose(pg, "Chat a while"); print(f"household ({hh}):", (await pg.evaluate(f"{U}.talkLast.text"))[-260:], flush=True)
        known1 = await pg.evaluate("Object.keys(G.data.lore.tier).filter(k=>G.data.lore.tier[k]>0).length")
        print("known subjects:", known0, "->", known1, "| any at Full from talk?", await pg.evaluate("Object.values(G.data.lore.tier).some(t=>t>=3)"), flush=True)
        print("ERRORS:", errs)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
