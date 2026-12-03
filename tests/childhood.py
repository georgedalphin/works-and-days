"""Childhood and youth at home (family.ts): a Child's start (parents, smaller tools, the first chore), talking to a parent,
a chore done and reported, a chore left undone at dawn, the curfew and the scolding, a night away, play with a village
child and a villager's kindness, brigands letting a child go, growing up (Youth: tools, Aretai to place; Adolescent: bow;
Young Adult: parents old and at home), shots childhood_*.png."""
import asyncio, sys
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
C = "game.scene.getScene('Creation')"
U = "game.scene.getScene('UI')"
def act(scene): return f"game.scene.getScene('{scene}')"
async def main():
    which = sys.argv[1:] or ["start", "chores", "curfew", "village", "grow"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e) + " @ " + (e.stack or "")[:400]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(800)
        await pg.evaluate(f"{C}.setStage(0)")
        await pg.evaluate(f"(()=>{{const c={C}; c.res={{Wealth:4,Health:4,Stealth:4}}; c.finish();}})()")
        await pg.wait_for_function(f"{U}?.help", timeout=30000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false")
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0")
        log = lambda n=3: pg.evaluate(f"window._log.slice(-{n}).join(' | ')")
        cur = lambda: pg.evaluate("game.scene.getScenes(true).find(s=>s.goTo).scene.key")
        print("scene:", await cur(), "| parents:", await pg.evaluate("G.data.family.parents.map(p=>p.name+'/'+p.id).join(', ')"))
        print("tools:", await pg.evaluate("G.data.slots.filter(Boolean).map(s=>s.id).join(',')"))
        print("history:", await pg.evaluate("G.history.slice(-3).map(h=>h.text).join(' | ')"))
        opts = lambda: pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')")
        async def choose(prefix):
            await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}+' in '+{U}.talkOpts.map(o=>o.label).join('/')); o.fn();}})()"); await pg.wait_for_timeout(200)
            return await pg.evaluate(f"{U}.talkLast ? JSON.stringify({U}.talkLast).slice(0,600) : ''")
        async def to_scene(key, night=False):
            await pg.evaluate(f"G.data.clock = {'G.daylight+1' if night else '9'}; {act(await cur())}.goTo('{key}')"); await pg.wait_for_timeout(3500)
        if "start" in which or "chores" in which:
            await to_scene("Farm")
            kin = await pg.evaluate(f"{act('Farm')}.kin.map(k=>k.p.name+'@'+Math.round(k.s.x)+','+Math.round(k.s.y)+(k.s.visible?'':' hidden')).join('; ')")
            print("on the farm by day:", kin)
            await pg.evaluate(f"(()=>{{const s={act('Farm')}, k=s.kin[0]; s.player.setPosition(k.s.x+18, k.s.y); }})()"); await pg.wait_for_timeout(600)
            await pg.screenshot(path=SHOT + "childhood_farm.png")
            await pg.evaluate(f"{act('Farm')}.talkParent({act('Farm')}.kin[0].p)"); await pg.wait_for_timeout(300)
            print("talk:", await pg.evaluate(f"JSON.stringify({U}.talkLast).slice(0,400)"), "\n  opts:", await opts())
            await pg.screenshot(path=SHOT + "childhood_talk.png")
            print("chore:", await pg.evaluate("JSON.stringify(G.data.family.chore)"))
        if "chores" in which:
            # Do whatever the chore is, by its note or by carrying what it wants.
            await pg.evaluate("(()=>{const c=G.data.family.chore; const d=window.FAMILY.choreDef(c.id); if(d.bring) for(const [id,n] of d.bring) G.addItem(id,n); else G.note(window.FAMILY.choreNote(c), d.deed.n);})()")
            await pg.wait_for_timeout(1500)
            print("noticed:", await log(1))
            await pg.evaluate(f"{U}.closeTalk()")
            giver = await pg.evaluate("G.data.family.chore.from")
            await pg.evaluate(f"{act('Farm')}.talkParent(G.data.family.parents.find(p=>p.id==='{giver}'))"); await pg.wait_for_timeout(200)
            print("  opts:", await opts())
            print("report:", await choose("It's done"))
            print("trust", await pg.evaluate("G.data.family.trust"), "silver", await pg.evaluate("G.data.silver"), "done", await pg.evaluate("G.data.family.done"))
            print("story:", (await choose("Tell me a story"))[:300])
            print("help:", (await choose("Help"))[:300])
            print("hug:", (await choose("Hug"))[:200])
            print("ask again:", (await choose("Is there anything I can do"))[:300])
            await pg.evaluate(f"{U}.closeTalk()")
            # Leave it undone and sleep: dawn brings the scolding and a new chore.
            notes = await pg.evaluate("G.sleep(false,false).notes.join(' || ')")
            print("dawn:", notes)
            print("quests:", (await pg.evaluate(f"({U}.openQuests(), JSON.stringify({U}.talkLast).slice(0,500))")))
            await pg.evaluate(f"{U}.closeTalk()")
        if "curfew" in which:
            await pg.evaluate("G.data.screens['1,0']={terrain:3,special:false,feature:'Stone outcrop',cleared:[]}; G.data.wx=1; G.data.wy=0; G.data.entry='W'")
            await pg.evaluate(f"G.data.clock = G.daylight - 0.1; {act(await cur())}.goTo('Wild')"); await pg.wait_for_timeout(5000)
            await pg.evaluate("G.data.clock = G.daylight + 0.2"); await pg.wait_for_timeout(1500)
            print("out at dark:", await log(1), "| late", await pg.evaluate("G.data.family.late"), "today", await pg.evaluate("G.dayNumber"))
            t0 = await pg.evaluate("G.data.family.trust")
            await pg.evaluate(f"{act('Wild')}.goTo('Farm')"); await pg.wait_for_timeout(4500)
            print("home:", await log(1), "| trust", t0, "->", await pg.evaluate("G.data.family.trust"))
            await pg.screenshot(path=SHOT + "childhood_night_farm.png")
            await pg.evaluate(f"{act('Farm')}.goTo('House')"); await pg.wait_for_timeout(3500)
            print("in the house at night:", await pg.evaluate(f"{act('House')}.kin.map(k=>k.p.name).join(', ')"))
            await pg.screenshot(path=SHOT + "childhood_house.png")
            # A night spent in the wild.
            await pg.evaluate("G.data.scene='Wild'"); notes = await pg.evaluate("G.sleep(true,false).notes.join(' || ')"); await pg.evaluate("G.data.scene='House'")
            print("night away:", notes[:500])
        if "village" in which:
            await pg.evaluate("G.data.family.trust=5"); await to_scene("Village")
            vi = act("Village")
            await pg.evaluate(f"{vi}.targets.find(t=>t.label==='Talk to Eudora').act()"); await pg.wait_for_timeout(300)
            print("Eudora opts:", await opts())
            print("kindness:", (await choose("Ask Eudora if"))[:300])
            await pg.evaluate(f"{U}.closeTalk()")
            await pg.evaluate(f"{vi}.targets.find(t=>t.label==='Talk to Lykos').act()"); await pg.wait_for_timeout(300)
            print("Lykos opts:", await opts())
            await pg.evaluate(f"{U}.closeTalk()")
            kid = await pg.evaluate(f"(()=>{{const s={vi}; const w=s.walkers.find(x=>x.w.folk.age==='child'); if(!w) return ''; s.talkToFolk(w.w, w.h); return w.w.folk.name; }})()"); await pg.wait_for_timeout(300)
            print("a village child:", kid, "| opts:", await opts())
            if kid: print("play:", (await choose("Play with"))[:300])
            await pg.evaluate(f"{U}.closeTalk()")
            # Brigands meet a child.
            sys.path.insert(0, "/home/claude/works-and-days/tests")
            await pg.evaluate("G.data.screens['1,0']={terrain:3,special:false,feature:'Stone outcrop',cleared:[]}; G.data.wx=1; G.data.wy=0; G.data.entry='W'; G.data.clock=9")
            await pg.evaluate(f"{vi}.goTo('Wild')"); await pg.wait_for_timeout(5000)
            wd = act("Wild")
            await pg.evaluate(f"(()=>{{const s={wd}; for(const g of [...s.ways]) s.dropWay(g); const d=s.wayDefs.find(w=>w.id==='brigands'); const g=s.spawnWay(d,false); s.parley(g); }})()"); await pg.wait_for_timeout(400)
            print("brigands and a child:", await log(1), "| phase", await pg.evaluate(f"{wd}.ways[0]?.phase"))
        if "grow" in which:
            await pg.evaluate("G.data.family.chore=null; G.data.startAge=7"); notes = await pg.evaluate("G.sleep(false,false).notes.join(' || ')")
            print("to youth:", notes[:700])
            print("stage", await pg.evaluate("G.stage.name"), "growth", await pg.evaluate("G.data.growth"), "tools", await pg.evaluate("G.data.slots.filter(Boolean).map(s=>s.id).join(',')"))
            await pg.evaluate(f"G.data.scene='House'; G.data.clock=9; {act(await cur())}.goTo('House')"); await pg.wait_for_timeout(4000)
            print("growth panel:", await pg.evaluate(f"JSON.stringify({U}.talkLast).slice(0,300)"))
            await pg.screenshot(path=SHOT + "childhood_growth.png")
            for _ in range(4): await choose("Kardia")
            print("after placing:", await pg.evaluate("G.data.aretai.Kardia"), "growth", await pg.evaluate("G.data.growth"), "|", await log(1))
            await pg.evaluate("G.data.startAge=13"); notes = await pg.evaluate("G.sleep(false,false).notes.join(' || ')")
            print("to adolescent:", notes[:600])
            await pg.evaluate("G.data.startAge=25; G.data.growth=0"); notes = await pg.evaluate("G.sleep(false,false).notes.join(' || ')")
            print("to young adult:", notes[:900])
            print("elder:", await pg.evaluate("G.data.family.elder"), "chore", await pg.evaluate("JSON.stringify(G.data.family.chore)"))
            await pg.evaluate("G.data.growth=0; G.data.clock=9"); await pg.evaluate(f"{act(await cur())}.goTo('Farm')"); await pg.wait_for_timeout(4000)
            print("farm by day:", await pg.evaluate(f"{act('Farm')}.kin.map(k=>k.p.name+' '+k.s.texture.key).join(', ')"))
            await pg.evaluate(f"(()=>{{const s={act('Farm')}, k=s.kin[0]; if(k) s.player.setPosition(k.s.x+18, k.s.y); }})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "childhood_elder_farm.png")
            if await pg.evaluate(f"{act('Farm')}.kin.length"):
                await pg.evaluate(f"{act('Farm')}.talkParent({act('Farm')}.kin[0].p)"); await pg.wait_for_timeout(300)
                print("old father:", await pg.evaluate(f"JSON.stringify({U}.talkLast).slice(0,300)"), "| opts:", await opts())
            await pg.evaluate(f"{U}.closeTalk()")
            notes = await pg.evaluate("G.sleep(false,false).notes.join(' || ')"); print("an old mother's morning:", notes[:300])
            print("sheet:", await pg.evaluate(f"(()=>{{ {U}.openSheet?.(); return ''; }})()"))
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
