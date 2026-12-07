"""The ladder of great deeds: each asked by its villager, done by forcing the world's state, rewards, the gating, quests and map."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright

async def opts(pg): return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def talk(pg, v): await pg.evaluate(f"{U}.closeTalk(); {U}.talkTo(VILLAGERS['{v}'])")
async def choose(pg, part):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.includes({part!r})); if(!o) throw new Error('no option '+{part!r}); o.fn();}})()"); await pg.wait_for_timeout(150)
async def last(pg): return await pg.evaluate(f"{U}.talkLast?.text ?? ''")
async def deed_opts(pg, v):
    await talk(pg, v); return [o for o in await opts(pg) if "wants doing" in o or "done" in o or o.startswith("Ask") and '"' in o]

FORCE = [
  "G.data.screens['5,0']={terrain:3,special:false,cleared:[]}",
  "G.addItem('Copper',3)",
  "G.data.grows['zz']=['9,9']",
  "G.data.sites.Tiryns={kind:'fortress',name:'Tiryns',x0:6,y0:6,w:3,h:3,seed:1,found:1,terrain:3,god:'Hera',line:''}",
  "G.data.sites.Tiryns.cleared=true; G.data.sites.Tiryns.treasury=true",
  "G.data.tir.ev['kill:lion']=(G.data.tir.ev['kill:lion']??0)+1",
  "G.data.sites.Delphi={kind:'delphi',name:'Delphi',x0:11,y0:0,w:2,h:2,seed:1,found:1,terrain:9,god:'Apollo',line:'',marks:{oracle:'x'}}",
  "G.data.cyclops={state:'blind',met:true,drunk:0,drunkDay:-1,calmDay:-1}",
  "G.data.gorgon={state:'alive',met:true}",
  "G.data.hydra={state:'slain',seared:[],met:true}",
  "G.data.gorgon.state='slain'",
  "G.data.sites.Knossos={kind:'knossos',name:'Knossos',x0:20,y0:3,w:2,h:2,seed:1,found:1,terrain:3,god:'Zeus',line:'',minotaur:'slain'}",
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        n = await pg.evaluate("DEEDS.length"); print("deeds:", n)
        for v in ["eudora", "lykos", "myrrhine"]: print(f"  {v} at the start:", await deed_opts(pg, v))
        for i in range(n):
            d = await pg.evaluate(f"(()=>{{const d=DEEDS[{i}]; return [d.from, d.title, d.tier];}})()")
            v = d[0]
            await pg.evaluate("G.data.deeds && (G.data.deeds.doneDay=-1)")
            if i == 3:  # too young first
                await pg.evaluate("G.data.lifeStage=0"); await talk(pg, v); await choose(pg, "wants doing"); print("  child asks:", (await last(pg))[:90])
                await pg.evaluate("G.data.lifeStage=4")
            await talk(pg, v); await choose(pg, "wants doing"); txt = await last(pg)
            print(f"[{i}] {d[2]} {d[1]} ({v}):", txt[:110].replace("\n", " "), "...")
            q = await pg.evaluate(f"{U}.closeTalk(); {U}.openQuests(); {U}.talkLast.text"); print("    quests:", [l for l in q.split("\n\n") if "GREAT DEED" in l][0].replace("\n", " ")[:260])
            if i in (3, 6, 11):
                await pg.evaluate(f"{U}.closeTalk(); {U}.openMap()"); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f"/home/claude/test/deeds_map{i}.png")
                print("    map star:", await pg.evaluate(f"{U}.mapPanel.list.some(o=>o.text==='★')"))
                await pg.keyboard.press("x"); await pg.wait_for_timeout(300)
            await talk(pg, v); print("    not yet:", [o for o in await opts(pg) if d[1] in o])
            s0 = await pg.evaluate("G.data.silver")
            await pg.evaluate(FORCE[i]); await talk(pg, v); await choose(pg, "done")
            print("    done:", (await last(pg)).split("\n\n")[-2:], "silver +", await pg.evaluate("G.data.silver") - s0)
            await talk(pg, v); print("    same day, next giver's option?", await deed_opts(pg, (await pg.evaluate(f"DEEDS[{i+1}]?.from ?? 'theron'"))))
        print("step", await pg.evaluate("G.data.deeds.step"), "Kleos", await pg.evaluate("G.data.currencies.Kleos"), "untold", await pg.evaluate("G.data.untold.length"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
