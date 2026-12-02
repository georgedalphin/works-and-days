# The Cyclops (cyclops.ts): his screen (CYCLOPS_HERE), out with the flock by day; wine and Nobody; his cave by day (cheeses,
# milk, fleece, the heap, the stake cut and hardened); dusk inside (shut in), three bowls, the eye, the neighbors, dawn under the
# ram; blind by day (rocks); a song for Galatea; killed with the boulder shut (the smoke-hole). Shots /home/claude/test/cyc_*.png.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)
SECTIONS = sys.argv[1:] or ["out", "cave", "night", "blind", "song", "kill"]
Y = "game.scene.getScene('Cyclops')"
async def wait_scene(pg, key):
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('{key}') && !!game.scene.getScene('{key}').player?.active"): break
    await pg.wait_for_timeout(1200)
async def to_wild(pg, clock):
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.screens['6,3']=G.data.screens['6,3']||{{terrain:9,special:false,feature:'Stone outcrop',cleared:[]}};
      window.CYCLOPS_HERE=true; window.WILDFOLK_PCT=0; window.LAIR_PCT=0; G.data.wx=6; G.data.wy=3; G.data.entry='Y'; G.data.scene='Wild'; G.data.clock={clock};
      const s=game.scene.getScenes(true).find(s=>s.player); s.goTo('Wild'); }})()""")
    await wait_scene(pg, "Wild")
async def to_cave(pg, clock):
    await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.data.clock={clock}; G.data.scene='Cyclops'; G.data.entry='Y'; G.data.px=-1; game.scene.getScenes(true).find(s=>s.player).goTo('Cyclops'); }})()")
    await wait_scene(pg, "Cyclops")
async def shot(pg, scene, name, x=None, y=None):
    sc = f"game.scene.getScene('{scene}')"
    if x is not None: await pg.evaluate(f"(()=>{{ const c={sc}.cameras.main; c.stopFollow(); c.centerOn({x},{y}); }})()")
    await pg.wait_for_timeout(400); await pg.screenshot(path=f"/home/claude/test/cyc_{name}.png")
    await pg.evaluate(f"(()=>{{ const s={sc}; s.cameras.main.startFollow(s.player); }})()")
async def opts(pg): return await pg.evaluate(f"{U}.talkPanel ? {U}.talkOpts.map(o=>o.label) : []")
async def pick(pg, pat):
    await pg.evaluate(f"(()=>{{ const o={U}.talkOpts.find(o=>new RegExp({pat!r}).test(o.label)); if(!o) throw new Error('no option '+{pat!r}+': '+{U}.talkOpts.map(o=>o.label).join(' | ')); o.fn(); }})()"); await pg.wait_for_timeout(300)
    return (await pg.evaluate(f"{U}.talkPanel ? {U}.talkLast.text : window._log.slice(-1)[0]")).replace("\n", " ")
async def act(pg, scene, pat):
    await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('{scene}'); const t=s.targets.find(t=>t.label && new RegExp({pat!r}).test(t.label)); if(!t) throw new Error('no target '+{pat!r}+': '+s.targets.map(t=>t.label).filter(Boolean).join(' | ')); s.player.setPosition(t.x, t.y+10); t.act(); }})()"); await pg.wait_for_timeout(300)
    return await pg.evaluate("window._log.slice(-1)[0]")
rec = lambda pg: pg.evaluate("JSON.stringify(G.data.cyclops)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.evaluate("for (const a of ['Kratos','Metis','Ourania','Thymos']) G.data.aretai[a]=12; G.data.name='Theron'; 0")
        if "out" in SECTIONS:
            await to_wild(pg, 3)
            info = await pg.evaluate(f"(()=>{{ const s={Wd}; return {{anchor:G.data.anchors.cyclops, has:s.hasCyclops, cyc:!!s.cyc, flock:s.cycFlock.length, shut:s.cycShut(), x:s.cyc?.sprite.x, y:s.cyc?.sprite.y}} }})()")
            print("== out by day:", info, "|", await pg.evaluate("window._log.slice(-2).join(' | ')"))
            await shot(pg, "Wild", "slope", 26*16+8, 9*16)
            await pg.evaluate(f"G.addItem('Wine',6); {Wd}.cycTalkOut()"); await pg.wait_for_timeout(200)
            print("   options:", await opts(pg))
            print("   wine 1:", (await pick(pg, "wine"))[:160]); print("   options:", await opts(pg))
            print("   name:", (await pick(pg, "Nobody"))[:200])
            print("   wine 2:", (await pick(pg, "another"))[:120])
            print("   wine 3:", (await pick(pg, "another"))[:200])
            await pg.wait_for_timeout(600)
            print("   asleep:", await pg.evaluate(f"{Wd}.cycAsleep()"), "label:", await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.cyc; return s.targets.find(t=>Math.abs(t.x-a.sprite.x)<1)?.label }})()"))
            await shot(pg, "Wild", "asleep", info["x"], info["y"])
        if "cave" in SECTIONS:
            await to_cave(pg, 4)
            print("== the cave by day:", await pg.evaluate("window._log.slice(-1)[0]"), "| shut:", await pg.evaluate(f"{Y}.shut"))
            await shot(pg, "Cyclops", "inside_day", 15*16, 10*16)
            await pg.evaluate("G.addItem('axe',1); G.essence={...G.essenceMax}; G.data.fatigue=0; 0")
            for pat in ["cheeses", "milk", "fleece", "heap", "club", "hearth"]:
                print(f"   [{pat}]", (await act(pg, "Cyclops", pat))[:200])
            print("   stake:", await pg.evaluate("G.count('OliveStake')+' green, '+G.count('HardStake')+' hardened'"))
        if "night" in SECTIONS:
            await pg.evaluate("G.data.cyclops = Object.assign(G.data.cyclops || {drunk:0, drunkDay:-1, calmDay:-1, friend:0, cheeseDay:-1}, {state:'whole', drunk:0, asleep:false, trapped:false, calmDay:-1, friend:0}); if (!G.count('HardStake')) G.addItem('HardStake',1); G.addItem('Wine',4); 0")
            await to_cave(pg, 4)
            await pg.evaluate("G.data.clock = G.daylight - 0.6"); await pg.wait_for_timeout(2600)
            print("== dusk inside:", await pg.evaluate("window._log.slice(-2).join(' | ')"), "| trapped:", await pg.evaluate("G.data.cyclops.trapped"), "shut:", await pg.evaluate(f"{Y}.shut"))
            await shot(pg, "Cyclops", "shut_in", 15*16, 12*16)
            print("   options:", await opts(pg))
            for i in range(3): print(f"   bowl {i+1}:", (await pick(pg, "wine|another"))[:160])
            await pg.wait_for_timeout(500)
            print("   label:", await pg.evaluate(f"(()=>{{ const s={Y}, a=s.giant; return s.targets.find(t=>Math.abs(t.x-a.sprite.x)<1)?.label }})()"))
            await shot(pg, "Cyclops", "drunk", 15*16, 8*16)
            await pg.evaluate(f"{Y}.giantTalk()"); await pg.wait_for_timeout(3000)
            print("   eye:", await pg.evaluate("window._log.slice(-4).join(' | ')")[:700] if False else (await pg.evaluate("window._log.slice(-4).join(' | ')"))[:900])
            print("   mouth label:", await pg.evaluate(f"{Y}.mouthLabel()"))
            await pg.evaluate(f"{Y}.mouth()"); await pg.wait_for_timeout(300)
            await pg.evaluate(f"{U}.dialog && {U}.dialog.yes ? {U}.dialog.yes() : 0")
            await pg.evaluate(f"(()=>{{ const u={U}; const b=(u.dialog?.list||[]).find?.(o=>o.text==='Yes'); }})()")
            ch = await pg.evaluate(f"{U}.choosing || null")
            # (choose(): accept by calling the scene's sleep directly)
            await pg.evaluate(f"{U}.closeTalk(); {U}.sleep({Y}, false, 'You wait out the night.', true)"); await pg.wait_for_timeout(2500)
            await pg.keyboard.press("Enter"); await wait_scene(pg, "Cyclops")
            print("   dawn:", await pg.evaluate("window._log.slice(-1)[0]"), "| dawnOut:", await pg.evaluate(f"{Y}.dawnOut"), "label:", await pg.evaluate(f"{Y}.mouthLabel()"))
            await shot(pg, "Cyclops", "dawn", 15*16, 16*16)
            await pg.evaluate(f"{Y}.mouth()"); await pg.wait_for_timeout(200)
            print("   options:", await opts(pg))
            print("   ram:", (await pick(pg, "ram"))[:300])
            print("   options:", await opts(pg))
            print("   shout:", (await pick(pg, "Shout"))[:300])
            await wait_scene(pg, "Wild")
            print("   out:", await pg.evaluate("window._log.slice(-3).join(' | ')"), "| rec:", await rec(pg), "| Poseidon", await pg.evaluate("G.data.favor.Poseidon"))
        if "blind" in SECTIONS:
            await pg.evaluate("G.data.cyclops = Object.assign(G.data.cyclops || {drunk:0, drunkDay:-1, calmDay:-1, friend:0, cheeseDay:-1}, {state:'blind', trapped:false}); 0")
            await to_wild(pg, 3)
            info = await pg.evaluate(f"(()=>{{ const s={Wd}; return {{cyc:!!s.cyc, x:s.cyc?.sprite.x, y:s.cyc?.sprite.y, frame:s.cyc?.sprite.frame.name}} }})()")
            print("== blind by day:", info, await pg.evaluate("window._log.slice(-1)[0]"))
            await shot(pg, "Wild", "blind", info["x"], info["y"])
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({info['x']}-90, {info['y']}+50); }})()")
            for i in range(8):
                await pg.keyboard.down("d" if i % 2 == 0 else "a"); await pg.wait_for_timeout(700); await pg.keyboard.up("d" if i % 2 == 0 else "a")
                await pg.evaluate("G.data.vitality=G.vitalityMax; 0")
            print("   rocks:", [l for l in await pg.evaluate("window._log.slice(-12)") if "rock" in l.lower()][:3])
        if "song" in SECTIONS:
            await pg.evaluate("G.data.cyclops = Object.assign(G.data.cyclops || {drunk:0, drunkDay:-1, calmDay:-1, friend:0, cheeseDay:-1}, {state:'whole', drunk:0, asleep:false, trapped:false, calmDay:-1, friend:0}); 0")
            await to_wild(pg, 3)
            await pg.evaluate(f"{Wd}.cycTalkOut()"); await pg.wait_for_timeout(200)
            print("== song:", (await pick(pg, "Galatea"))[:300]); print("   options:", await opts(pg))
            print("   cheese:", (await pick(pg, "cheese"))[:120])
            await to_cave(pg, 'G.daylight+1')
            print("   night, calm, inside:", await pg.evaluate("window._log.slice(-1)[0]"), "| shut", await pg.evaluate(f"{Y}.shut"), "trapped", await pg.evaluate("G.data.cyclops.trapped"))
            await pg.evaluate(f"{Y}.giantTalk()"); await pg.wait_for_timeout(200); print("   options:", await opts(pg))
        if "kill" in SECTIONS:
            await pg.evaluate("G.data.cyclops = Object.assign(G.data.cyclops || {drunk:0, drunkDay:-1, calmDay:-1, friend:0, cheeseDay:-1}, {state:'whole', drunk:0, asleep:false, trapped:false, calmDay:-1, friend:0}); 0")
            await to_cave(pg, 'G.daylight+1'); await pg.evaluate(f"{U}.closeTalk()")
            await pg.evaluate(f"(()=>{{ const s={Y}, a=s.giant; s.kill(a); s.creatureEvent(a,'slain'); }})()"); await pg.wait_for_timeout(1500)
            print("== killed inside:", await pg.evaluate("window._log.slice(-2).join(' | ')"), "| rec:", await rec(pg), "| mouth:", await pg.evaluate(f"{Y}.mouthLabel()"))
            await pg.evaluate("G.data.fatigue=0"); await pg.evaluate(f"{Y}.mouth()"); await wait_scene(pg, "Wild")
            print("   out:", await pg.evaluate("window._log.slice(-3).join(' | ')"), "| label:", await pg.evaluate(f"{Wd}.targets.find(t=>/smoke|boulder|Enter the giant/.test(t.label||''))?.label"))
        print("ERRORS:", errs); await pg.close()
if __name__ == "__main__": asyncio.run(main())
