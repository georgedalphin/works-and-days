# The wild folk (wildfolk.ts): chance meetings with nymphs, satyrs and merfolk; centaurs in their moods; the four lairs.
# Sections (args): meet, thief, centaur, lair. Hooks: WILDFOLK_PCT/KIND, CENTAUR_MOOD, LAIR_PCT/KIND.
# Shots: /home/claude/test/folk_<id>.png (zoom 3 on the folk).
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)
SECTIONS = sys.argv[1:] or ["meet", "thief", "centaur", "lair"]
N = [10]

async def go(pg, terrain, clock, hooks):
    N[0] += 1; k = f"{N[0]},3"
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {hooks}); G.data.screens['{k}']={{terrain:{terrain},special:false,feature:'Stone outcrop',cleared:[]}};
      G.data.wx={N[0]}; G.data.wy=3; G.data.entry='W'; G.data.scene='Wild'; G.data.clock={clock}; G.data.fatigue=0; G.essence={{...G.essenceMax}}; {Wd}.goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"(()=>{{ const s={Wd}; return game.scene.isActive('Wild') && s.player && s.key==='{k}'; }})()"): break
    await pg.wait_for_timeout(1500)
    return k

async def shot(pg, name, x, y):
    await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom(3); c.centerOn({x},{y}); }})()"); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f"/home/claude/test/folk_{name}.png")
    await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.cameras.main; c.setZoom(3); c.startFollow(s.player); }})()")

async def opts(pg): return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def pick(pg, pat):
    await pg.evaluate(f"(()=>{{ const o={U}.talkOpts.find(o=>new RegExp({pat!r}).test(o.label)); if(!o) throw new Error('no option '+{pat!r}+': '+{U}.talkOpts.map(o=>o.label).join(' | ')); o.fn(); }})()"); await pg.wait_for_timeout(300)
    last = await pg.evaluate("window._log.slice(-1)[0] || ''")
    talk = await pg.evaluate(f"{U}.talkPanel ? {U}.talkLast.text : ''")
    return (talk or last).replace("\n", " ")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 10)
        await pg.evaluate("for (const a of ['Logos','Oikos','Metis','Phoenix','Aiolos','Kratos','Kardia','Ourania','Thymos','Pneuma']) G.data.aretai[a]=12; 0")
        if "meet" in SECTIONS:
            plan = [("dryad", 2, 10, "Honey"), ("oread", 9, 10, None), ("bathers", 5, 10, None), ("piper", 1, 10, None), ("sleeper", 1, 10, None),
                    ("nereid", 7, 10, "Wine"), ("triton", 7, 10, None), ("netted", 7, 10, None)]
            for mid, ter, clock, gift in plan:
                await go(pg, ter, clock, f"{{WILDFOLK_PCT:100, WILDFOLK_KIND:'{mid}', LAIR_PCT:0}}")
                fm = await pg.evaluate(f"(()=>{{ const f={Wd}.folkMeet; return f ? {{x:f.imgs[0].x, y:f.imgs[0].y, n:f.imgs.length, name:f.name}} : null }})()")
                if not fm:  # (a monster here keeps the folk away: try another screen)
                    await go(pg, ter, clock, f"{{WILDFOLK_PCT:100, WILDFOLK_KIND:'{mid}', LAIR_PCT:0}}")
                    fm = await pg.evaluate(f"(()=>{{ const f={Wd}.folkMeet; return f ? {{x:f.imgs[0].x, y:f.imgs[0].y, n:f.imgs.length, name:f.name}} : null }})()")
                print(f"== {mid} (terrain {ter}):", fm, "|", await pg.evaluate("window._log.slice(-2).join(' | ')"))
                if not fm: continue
                await shot(pg, mid, fm["x"], fm["y"])
                if gift: await pg.evaluate(f"G.data.slots[G.data.selected]={{id:'{gift}',qty:2}}; 0")
                await pg.evaluate(f"{Wd}.meetFolk()"); await pg.wait_for_timeout(200)
                print("   panel:", await pg.evaluate(f"{U}.talkLast.title + ' | ' + {U}.talkLast.sub"))
                print("   options:", await opts(pg))
                first = {"dryad": "Offer", "oread": "Call", "bathers": "Turn away", "piper": "Play", "sleeper": "Ease", "nereid": "sing", "triton": "Race", "netted": "Tear"}[mid]
                print("   ->", (await pick(pg, first))[:260])
                if mid == "nereid": print("   ->", (await pick(pg, "Offer"))[:220])
                print("   done:", await pg.evaluate(f"{Wd}.folkMeet.done"), "| favor:", await pg.evaluate("JSON.stringify({A:G.data.favor.Artemis,D:G.data.favor.Dionysus,P:G.data.favor.Poseidon})"))
        if "thief" in SECTIONS:
            for catch in [True, False]:
                await pg.evaluate("G.data.slots=G.data.slots.map(()=>null); G.addItem('Honey',3); G.addItem('Amber',1); G.data.selected=5; 0")
                await go(pg, 1, 10, "{WILDFOLK_PCT:100, WILDFOLK_KIND:'thief', LAIR_PCT:0}")
                await pg.wait_for_timeout(1500)
                st = await pg.evaluate(f"(()=>{{ const f={Wd}.folkMeet; return f ? {{item:f.item, run:!!f.run}} : null }})()")
                print(f"== thief ({'caught' if catch else 'escapes'}):", st, "|", await pg.evaluate("window._log.slice(-1)[0]"))
                if not st: continue
                if catch:
                    for _ in range(20):
                        await pg.evaluate(f"(()=>{{ const s={Wd}, f=s.folkMeet; if (f && f.run) s.player.setPosition(f.imgs[0].x+4, f.imgs[0].y); }})()"); await pg.wait_for_timeout(150)
                        if not await pg.evaluate(f"!!{Wd}.folkMeet.run"): break
                else:
                    await pg.evaluate(f"{Wd}.folkMeet.run.left = 0.1"); await pg.wait_for_timeout(500)
                print("   ", await pg.evaluate("window._log.slice(-2).join(' | ')"), "| honey", await pg.evaluate("G.count('Honey')"), "amber", await pg.evaluate("G.count('Amber')"), "| heap", await pg.evaluate("JSON.stringify(G.data.satyrHeap||[])"), "stolen", await pg.evaluate("G.data.myth.satyrs?.stolen"))
        if "centaur" in SECTIONS:
            for mood in ["wounded", "hunter", "sage", "band", "curious"]:
                await pg.evaluate("G.addItem('Wine',2); G.addItem('Yarrow',1); 0")
                await go(pg, 2, 10, f"{{WILDFOLK_PCT:0, LAIR_PCT:0, CENTAUR_MOOD:'{mood}'}}")
                await pg.evaluate(f"(()=>{{ const s={Wd}; if (!s.monster || s.monster.kind!=='centaur') {{ s.spawnMonster('centaur'); }} }})()"); await pg.wait_for_timeout(500)
                n = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='centaur').length")
                a = await pg.evaluate(f"(()=>{{ const a={Wd}.monster; return {{x:a.sprite.x, y:a.sprite.y, tex:a.sprite.texture.key, mood:a.mood}} }})()")
                print(f"== centaur {mood}: {n} centaur(s)", a, "|", await pg.evaluate("window._log.slice(-1)[0]"))
                # walk up beside him (calm him so he doesn't charge) and talk
                await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.monster; s.player.setPosition(a.sprite.x-24, a.sprite.y); a.state = a.mood==='wounded' ? a.state : 'idle'; }})()"); await pg.wait_for_timeout(1200)
                await shot(pg, f"centaur_{mood}", a["x"], a["y"])
                label = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.monster; const t=s.targets.find(t=>Math.abs(t.x-a.sprite.x)<1 && Math.abs(t.y-a.sprite.y-2)<1); return t ? t.label : '(none)' }})()")
                await pg.evaluate(f"{Wd}.talkCentaur({Wd}.monster)"); await pg.wait_for_timeout(200)
                print("   label:", label, "| panel:", await pg.evaluate(f"{U}.talkLast.title + ' | ' + {U}.talkLast.sub"))
                print("   options:", await opts(pg))
                first = {"wounded": "bind", "hunter": "Drive", "sage": "herbs|sky", "band": "Stare", "curious": "Offer"}[mood]
                print("   ->", (await pick(pg, first))[:300])
        if "lair" in SECTIONS:
            for lid, ter, gift in [("grotto", 2, "Honey"), ("camp", 10, "Wine"), ("den", 1, "Wine"), ("seacave", 7, "Honey")]:
                await pg.evaluate("G.data.satyrHeap=['Amber']; 0")
                await go(pg, ter, 10, f"{{WILDFOLK_PCT:0, LAIR_PCT:100, LAIR_KIND:'{lid}'}}")
                l = await pg.evaluate(f"(()=>{{ const s={Wd}; return s.rec.lair ? {{...s.rec.lair, folk:s.lairFolk.length}} : null }})()")
                print(f"== lair {lid}:", l, "|", await pg.evaluate("window._log.slice(-2).join(' | ')"))
                if not l: continue
                await shot(pg, f"lair_{lid}", l["tx"]*16 + 24, l["ty"]*16 + 24)
                await pg.evaluate(f"G.data.slots[G.data.selected]={{id:'{gift}',qty:3}}; {Wd}.visitLair()"); await pg.wait_for_timeout(200)
                print("   panel:", await pg.evaluate(f"{U}.talkLast.title + ' | ' + {U}.talkLast.sub"), "|", await opts(pg))
                print("   ->", (await pick(pg, "Offer"))[:220])
                # five more days of welcome, by the check
                for d in range(5):
                    await pg.evaluate(f"{Wd}.rec.lair.last=-1; {U}.closeTalk(); {Wd}.visitLair()"); await pg.wait_for_timeout(100)
                    await pick(pg, "Pneuma|Phoenix|Aiolos|Ourania")
                await pg.evaluate("G.addItem('Wine',1); 0")
                print("   rung:", await pg.evaluate(f"{U}.talkLast.sub"), "|", await opts(pg))
                for o in await opts(pg):
                    await pg.evaluate(f"{Wd}.rec.lair.gift=-1; {U}.closeTalk(); {Wd}.visitLair()"); await pg.wait_for_timeout(100)
                    if o not in await opts(pg): continue
                    if o.startswith("Goodbye") or o.startswith("Offer") or "(Pneuma)" in o or "(Phoenix)" in o or "(Aiolos)" in o or "(Ourania)" in o: continue
                    if "Eat at" in o: continue
                    await pg.evaluate(f"{Wd}.rec.lair.gift=-1");
                    print(f"   [{o}] ->", (await pick(pg, o.replace('(', '\\(').replace(')', '\\)')))[:260])
                    await pg.evaluate(f"{U}.closeTalk(); {Wd}.visitLair()"); await pg.wait_for_timeout(100)
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
