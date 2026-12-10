# Errands: tests/errands.py [lost] [stray] [rescue] [road] [late]
# lost: Theron asks (ERRAND_PCT 100, ERRAND_KIND lost, a fight), the journal, the place, the beast in its lair, the glint, the
# pick-up, back to Theron and the reward. stray: wolves round a goat, the cord, leading it into the village, Theron.
# rescue: the cave anchored at 1,0, someone down there with something; the fight, Help, the follower, up the ladder, Theron.
# road: a traveler asks; handed back to Eudora at the inn. late: the day passes the due day.
# message: a farm put on 2,0; Theron's tablet carried there, handed over (visitFarm), the answer back to Theron.
# fetch: what's wanted, gathered in the named land (counted), handed in. hut: a hut on 1,0 asks; handed back there.
# escort: a traveler walks with you; an ambush on the next screen (they hold back); into the village; paid. map: the mark.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, spawn, talk
from playwright.async_api import async_playwright
ARGS = sys.argv[1:] or ["lost", "stray", "rescue", "road", "late", "message", "fetch", "hut", "escort", "map"]
P = "game.scene.getScenes(true).find(s=>s.player)"
LOG = "window._log.slice(-1)[0]"
async def scene(pg, name):
    for _ in range(60):
        if await pg.evaluate(f"game.scene.isActive('{name}') && !!game.scene.getScene('{name}').player && !game.scene.getScene('{name}').leaving"): break
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1500)
async def ready(pg):
    for _ in range(60):
        if await pg.evaluate(f"!!{P} && !{P}.leaving"): return
        await pg.wait_for_timeout(500)
async def go_wild(pg, key):
    await ready(pg)
    x, y = key.split(",")
    await pg.evaluate(f"(()=>{{ G.data.wx={x}; G.data.wy={y}; G.data.entry='S'; G.data.px=-1; G.data.scene='Wild'; const s={P}; s.goTo('Wild'); }})()")
    await pg.wait_for_timeout(800); await scene(pg, "Wild")
async def go_village(pg):
    await ready(pg)
    await pg.evaluate(f"(()=>{{ G.data.entry='N'; G.data.scene='Village'; const s={P}; s.goTo('Village'); }})()"); await pg.wait_for_timeout(800); await scene(pg, "Village")
async def theron(pg):
    await pg.evaluate(f"{U}.closeTalk(); {U}.talkTo(game.scene.getScene('Village').constructor && window.VILLAGERS_THERON || null)") if False else None
    await pg.evaluate(f"(()=>{{ const V=game.scene.getScene('Village'); const t=V.targets.find(t=>t.label==='Talk to Theron'); G.data.clock=10; t.act(); }})()"); await pg.wait_for_timeout(300)
    return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def pick(pg, pat):
    await pg.evaluate(f"(()=>{{ const o={U}.talkOpts.find(o=>new RegExp({pat!r}).test(o.label)); if(!o) throw new Error('no option '+{pat!r}+': '+{U}.talkOpts.map(o=>o.label).join(' | ')); o.fn(); }})()"); await pg.wait_for_timeout(250)
    return (await pg.evaluate(f"{U}.talkLast.sub + ' :: ' + {U}.talkLast.text")).replace("\n", " ")
async def ask(pg, kind, fight):
    await pg.evaluate(f"window.ERRAND_PCT=100; window.ERRAND_KIND='{kind}'; window.ERRAND_FIGHT={'true' if fight else 'false'}; G.data.errand=null; G.data.errandAsked={{}}")
    await go_village(pg); o = await theron(pg)
    print(" Theron's options:", [x for x in o if "troubled" in x])
    print(" asked:", (await pick(pg, "troubled"))[:300])
    print(" accepted:", (await pick(pg, "I'll do it"))[:200])
    await pg.evaluate(f"{U}.closeTalk()")
    print(" journal:", await pg.evaluate("G.data.errand && JSON.stringify({kind:G.data.errand.kind, where:G.data.errand.where, level:G.data.errand.level, reward:G.data.errand.reward})"))
async def fight_off(pg):
    # the foes wake when you come near; strike them down
    await pg.wait_for_timeout(600)
    woke = await pg.evaluate(f"(()=>{{const s={P}; return s.errandFoes.map(a=>a.kind+':'+a.state).join(',');}})()")
    print(" foes:", woke, "| said:", await pg.evaluate(LOG))
    await pg.evaluate(f"(()=>{{const s={P}; for (const a of s.errandFoes) if (a.state!=='dead') {{ a.hp=0; s.kill(a); }} }})()"); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.day=5; G.data.fatigue=0; G.data.vitality=G.vitalityMax; G.data.aretai.Thymos=12; G.data.aretai.Kardia=6")
        if "lost" in ARGS:
            print("== lost")
            await ask(pg, "lost", True)
            key = await pg.evaluate("G.data.errand.where"); await go_wild(pg, key)
            spot = await pg.evaluate("JSON.stringify(G.data.errand.spot)"); print(" spot:", spot, "| hidden:", await pg.evaluate(f"{P}.pickups.filter(p=>p.hidden).map(p=>p.id).join(',')"))
            await pg.evaluate(f"(()=>{{const s={P}, [x,y]=G.data.errand.spot; s.player.setPosition(x + (x > 320 ? -70 : 70), y); s.invuln=99;}})()"); await pg.wait_for_timeout(800)
            print(" glint:", await pg.evaluate("window._log.slice(-3).join(' | ')"))
            await fight_off(pg)
            await pg.screenshot(path="/home/claude/test/errand_lost.png")
            await pg.evaluate(f"(()=>{{const s={P}, [x,y]=G.data.errand.spot; s.player.setPosition(x, y-4);}})()"); await pg.wait_for_timeout(800)
            print(" picked:", await pg.evaluate(LOG), "| state", await pg.evaluate("G.data.errand.state"))
            await go_village(pg); o = await theron(pg); print(" options:", o[:3])
            print(" handed back:", (await pick(pg, "Give back"))[:300])
            print(" state:", await pg.evaluate("G.data.errand.state"), "| item left:", await pg.evaluate("G.count(G.data.errand.item)"))
            await pg.evaluate(f"{U}.closeTalk()")
        if "stray" in ARGS:
            print("== stray")
            await ask(pg, "stray", True)
            key = await pg.evaluate("G.data.errand.where"); await go_wild(pg, key)
            await pg.evaluate(f"(()=>{{const s={P}, [x,y]=G.data.errand.spot; s.player.setPosition(x + (x > 320 ? -90 : 90), y); s.invuln=99;}})()")
            await fight_off(pg)
            await pg.screenshot(path="/home/claude/test/errand_stray.png")
            await pg.evaluate(f"(()=>{{const s={P}, t=s.targets.find(t=>/cord/.test(t.label)); s.player.setPosition(t.x + (t.x > 320 ? -14 : 14), t.y); G.data.aretai.Kardia=-30; G.data.selected=-1; t.act();}})()"); await pg.wait_for_timeout(200)
            print(" without food:", (await pg.evaluate(LOG))[:150])
            await pg.evaluate(f"(()=>{{const s={P}, t=s.targets.find(t=>/cord/.test(t.label)); s.player.setPosition(t.x + (t.x > 320 ? -14 : 14), t.y); G.addItem('Honey',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='Honey'); t.act();}})()"); await pg.wait_for_timeout(600)
            print(" with honey:", (await pg.evaluate(LOG))[:200], "| state", await pg.evaluate("G.data.errand.state"), "| escort:", await pg.evaluate(f"!!{P}.escort"))
            await go_village(pg); print(" escort in the village:", await pg.evaluate(f"!!{P}.escort"))
            await pg.screenshot(path="/home/claude/test/errand_stray_village.png")
            o = await theron(pg); print(" handed back:", (await pick(pg, "Bring back"))[:260], "| escort after:", await pg.evaluate(f"!!{P}.escort"))
            await pg.evaluate(f"{U}.closeTalk()")
            print(" kept:", await pg.evaluate("JSON.stringify(G.data.kept)"))
            await go_wild(pg, "3,0"); await go_village(pg)
            print(" back in the village, pat targets:", await pg.evaluate(f"{P}.targets.filter(t=>t.label&&t.label.startsWith('Pat ')).map(t=>t.label+' @'+Math.round(t.x)+','+Math.round(t.y))"))
            await pg.evaluate(f"(()=>{{const s={P}, t=s.targets.find(t=>t.label&&t.label.startsWith('Pat ')); s.player.setPosition(t.x-20,t.y); s.cameras.main.stopFollow(); s.cameras.main.centerOn(t.x,t.y); t.act(); }})()"); await pg.wait_for_timeout(600)
            print(" pat:", (await pg.evaluate(LOG))[:120]); await pg.screenshot(path="/home/claude/test/errand_stray_kept.png")
            await pg.evaluate(f"{P}.cameras.main.startFollow({P}.player)")
        if "rescue" in ARGS:
            print("== rescue")
            await pg.evaluate("G.data.anchors.cave='1,0'; G.data.caves['1,0']={type:'chthonic',boss:'appeased',hoard:false,mined:{}}")
            await ask(pg, "rescue", True)
            lv = await pg.evaluate("G.data.errand.level")
            await pg.evaluate(f"G.addItem('Torch',2); G.data.cave={{key:'1,0',level:{lv}}}; G.data.torchLit=true; G.data.entry=''; G.data.px=-1; {P}.goTo('Cave')"); await pg.wait_for_timeout(800); await scene(pg, "Cave")
            await pg.evaluate(f"(()=>{{const s={P}, w=s.errandPerson; s.player.setPosition(w.sprite.x+60, w.sprite.y); s.invuln=99; s.dark.setVisible(false);}})()")
            await pg.wait_for_timeout(400)
            print(" target:", await pg.evaluate(f"{P}.targets.map(t=>t.label).filter(l=>/Help/.test(l)).join(',')"))
            await pg.evaluate(f"(()=>{{const s={P}; s.targets.find(t=>/Help/.test(t.label)).act();}})()"); print(" help with a foe there:", (await pg.evaluate(LOG))[:120])
            await pg.screenshot(path="/home/claude/test/errand_rescue.png")
            await fight_off(pg)
            await pg.evaluate(f"(()=>{{const s={P}; s.targets.find(t=>/Help/.test(t.label)).act();}})()"); await pg.wait_for_timeout(700)
            print(" found:", (await pg.evaluate(LOG))[:220], "| escort:", await pg.evaluate(f"!!{P}.escort"))
            await pg.evaluate(f"(()=>{{const s={P}; s.player.setPosition(s.player.x-60, s.player.y);}})()"); await pg.wait_for_timeout(1500)
            print(" follower distance:", await pg.evaluate(f"(()=>{{const s={P}; return Math.round(Math.hypot(s.escort.s.x-s.player.x, s.escort.s.y-s.player.y));}})()"))
            if lv == 2:
                await pg.evaluate(f"{P}.climb(-1)"); await pg.wait_for_timeout(800); await scene(pg, "Cave"); print(" up to level 1, escort:", await pg.evaluate(f"!!{P}.escort"))
            await pg.evaluate(f"{P}.climb(-1)"); await pg.wait_for_timeout(800); await scene(pg, "Wild")
            print(" out:", (await pg.evaluate(LOG))[:220], "| state", await pg.evaluate("G.data.errand.state"))
            await go_village(pg); o = await theron(pg); print(" told:", (await pick(pg, "safe"))[:260], "| Kleos", await pg.evaluate("G.data.currencies.Kleos"))
            await pg.evaluate(f"{U}.closeTalk()")
        if "road" in ARGS:
            print("== road")
            await pg.evaluate("window.ERRAND_PCT=100; window.ERRAND_KIND='lost'; window.ERRAND_FIGHT=false; G.data.errand=null; G.data.errandAsked={}")
            await go_wild(pg, "1,0")
            g = await spawn(pg, "traveler")
            await talk(pg)
            print(" traveler options:", [x for x in await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)") if "troubled" in x])
            print(" asked:", (await pick(pg, "troubled"))[:200]); await pick(pg, "I'll do it")
            await pg.evaluate("G.addItem(G.data.errand.item,1); G.data.errand.state='found'"); await pg.evaluate(f"{U}.closeTalk()")
            await go_village(pg)
            await pg.evaluate(f"(()=>{{ const V=game.scene.getScene('Village'); V.targets.find(t=>t.label==='Talk to Eudora').act(); }})()"); await pg.wait_for_timeout(300)
            print(" Eudora:", (await pick(pg, "Give back"))[:260])
            await pg.evaluate(f"{U}.closeTalk()")
        if "late" in ARGS:
            print("== late")
            await pg.evaluate("window.ERRAND_PCT=100; window.ERRAND_KIND='stray'; G.data.errand=null; G.data.errandAsked={}")
            await go_village(pg); await theron(pg); await pick(pg, "troubled"); await pick(pg, "I'll do it"); await pg.evaluate(f"{U}.closeTalk()")
            await pg.evaluate("G.data.day += 8"); await pg.wait_for_timeout(600)
            print(" late:", await pg.evaluate(LOG), "| state", await pg.evaluate("G.data.errand.state"))
        Wd = "game.scene.getScene('Wild')"
        async def restart_wild(pg):
            await pg.evaluate(f"G.data.scene='Wild'; {U}.closeTalk(); {Wd}.scene.restart()"); await pg.wait_for_timeout(800); await scene(pg, "Wild")
        if "message" in ARGS:
            print("== message")
            await go_wild(pg, "2,0")
            await pg.evaluate(f"{Wd}.rec.farm = {{tx: 14, ty: 8, w: 13, h: 9, kind: 'grain', size: 'small', seed: 4242, rel: 0}}; {Wd}.rec.hut = null")
            await restart_wild(pg)
            await ask(pg, "message", False)
            print(" tablet in pack:", await pg.evaluate("G.count('Tablet')"), "| dest:", await pg.evaluate("JSON.stringify(G.data.errand.dest)"))
            dest = await pg.evaluate("G.data.errand.dest.key"); dk = await pg.evaluate("G.data.errand.dest.kind")
            await go_wild(pg, dest)
            if dk == "farm": await pg.evaluate(f"(()=>{{const s={Wd}; G.data.clock=10; s.visitFarm(s.farmFolk.map(f=>f.folk.name).join(', ')); }})()")
            else: await pg.evaluate(f"(()=>{{const s={Wd}; G.data.clock=10; const t=s.targets.find(t=>/hut/i.test(t.label)); t.act(); }})()")
            await pg.wait_for_timeout(300)
            print(" at the farm:", (await pick(pg, "sealed tablet"))[:260])
            await pg.evaluate(f"{U}.closeTalk()")
            await go_village(pg); await theron(pg); print(" answer:", (await pick(pg, "answer"))[:260])
            await pg.evaluate(f"{U}.closeTalk()")
        if "fetch" in ARGS:
            print("== fetch")
            await ask(pg, "fetch", False)
            e = await pg.evaluate("JSON.stringify({item:G.data.errand.item, need:G.data.errand.need, terrain:G.data.errand.terrain, where:G.data.errand.where, forage:G.data.errand.forage, lore:G.lore(G.data.errand.forage)})"); print(" wants:", e)
            key = await pg.evaluate("G.data.errand.where"); await go_wild(pg, key)
            # gather it here, enough times
            for i in range(4):
                await pg.evaluate(f"""(()=>{{const s={Wd}, e=G.data.errand, f=window.FORAGE[e.forage]; let sp=s.spots.find(p=>p.def.id===e.forage);
                  if (!sp) {{ sp=s.spots[0]; sp.def=f; }} sp.picked=undefined; if (s.rec.picked) delete s.rec.picked[sp.tx+','+sp.ty]; G.essence={{...G.essenceMax}}; G.data.fatigue=0; s.gather(sp.tx, sp.ty, null);}})()""")
                await pg.wait_for_timeout(150)
                print("  gathered:", (await pg.evaluate("window._log.slice(-1)[0]"))[:160], "| here", await pg.evaluate(f"{Wd}.rec.terrain+' '+{Wd}.key+' got '+G.data.errand.got+' scene '+game.scene.getScenes(true).map(s=>s.scene.key).join(',')"))
                if await pg.evaluate("G.data.errand.got >= G.data.errand.need"): break
            await go_village(pg); await theron(pg); print(" handed in:", (await pick(pg, "Give Theron"))[:240])
            await pg.evaluate(f"{U}.closeTalk()")
        if "hut" in ARGS:
            print("== hut")
            await pg.evaluate("window.ERRAND_PCT=100; window.ERRAND_KIND='lost'; window.ERRAND_FIGHT=false; G.data.errand=null; G.data.errandAsked={}")
            await go_wild(pg, "1,0")
            await pg.evaluate(f"{Wd}.rec.hut = {{kind:'shepherd', hosted:-1, special:-1}}; {Wd}.rec.farm = null"); await restart_wild(pg)
            await pg.evaluate(f"(()=>{{const s={Wd}; G.data.clock=10; const t=s.targets.find(t=>/hut/i.test(t.label)); t && t.act(); }})()"); await pg.wait_for_timeout(300)
            print(" hut options:", [x for x in await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)") if "troubled" in x])
            print(" asked:", (await pick(pg, "troubled"))[:200]); await pick(pg, "I'll do it")
            await pg.evaluate("G.addItem(G.data.errand.item,1); G.data.errand.state='found'"); await pg.evaluate(f"{U}.closeTalk()")
            print(" journal:", await pg.evaluate("G.data.errand && G.data.errand.from.hutKey"))
            await pg.evaluate(f"(()=>{{const s={Wd}; const t=s.targets.find(t=>/hut/i.test(t.label)); t && t.act(); }})()"); await pg.wait_for_timeout(300)
            print(" handed back:", (await pick(pg, "Give back"))[:200])
            await pg.evaluate(f"{U}.closeTalk()")
        if "escort" in ARGS:
            print("== escort")
            await pg.evaluate("window.ERRAND_PCT=100; window.ERRAND_KIND='escort'; window.ERRAND_FIGHT=true; window.ERRAND_AMBUSH=1; G.data.errand=null; G.data.errandAsked={}")
            await go_wild(pg, "1,1")
            await spawn(pg, "traveler"); await talk(pg)
            print(" asked:", (await pick(pg, "troubled"))[:200]); await pick(pg, "I'll do it")
            print(" setting off:", await pg.evaluate(LOG), "| state", await pg.evaluate("G.data.errand.state"))
            await pg.wait_for_timeout(1500); print(" follower:", await pg.evaluate(f"!!{Wd}.escort"))
            # an ambush on the next screen (forced: fight is set; roll until it comes)
            for k in ["2,1", "2,2", "1,2"]:
                await go_wild(pg, k); await pg.evaluate(f"{Wd}.invuln=999"); await pg.wait_for_timeout(3200)
                foes = await pg.evaluate(f"{Wd}.errandFoes.map(a=>a.kind+':'+a.state).join(',')")
                print(f"  {k}: follower {await pg.evaluate(f'!!{Wd}.escort')} foes {foes or '-'}")
                if foes:
                    print("  said:", await pg.evaluate("window._log.slice(-2).join(' | ')"))
                    await pg.screenshot(path="/home/claude/test/errand_escort.png")
                    await pg.evaluate(f"(()=>{{const s={Wd}; for (const a of s.errandFoes) if (a.state!=='dead') {{ a.hp=0; s.kill(a); }} }})()"); break
            await go_village(pg); await pg.wait_for_timeout(2500)
            print(" arrived:", (await pg.evaluate(f"{U}.talkLast.text"))[:220], "| state", await pg.evaluate("G.data.errand.state"))
            await pg.evaluate(f"{U}.closeTalk()")
        if "map" in ARGS:
            print("== map")
            await pg.evaluate("window.ERRAND_PCT=100; window.ERRAND_KIND='lost'; window.ERRAND_FIGHT=false; G.data.errand=null; G.data.errandAsked={}")
            await go_village(pg); await theron(pg); await pick(pg, "troubled"); await pick(pg, "I'll do it"); await pg.evaluate(f"{U}.closeTalk(); G.data.errand.where='-2,-3'")
            await pg.evaluate(f"{U}.openMap()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path="/home/claude/test/errand_map.png")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
