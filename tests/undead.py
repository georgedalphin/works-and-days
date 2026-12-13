# The undead round: sections heap, cave, mormo, spartoi, furies (all by default). Game-time waits throughout.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
ARGS = sys.argv[1:] or ["heap", "cave", "mormo", "spartoi", "furies"]
C = "game.scene.getScene('Cave')"; Fa = "game.scene.getScene('Farm')"
log = lambda pg, n=2: pg.evaluate(f"window._log.slice(-{n})")
async def gwait(pg, scene, secs):
    t0 = await pg.evaluate(f"{scene}.time.now")
    for _ in range(int(secs * 40)):
        await pg.wait_for_timeout(100)
        if await pg.evaluate(f"{scene}.time.now") - t0 > secs * 1000: return
async def clear(pg, scene=Wd):
    await pg.evaluate(f"(()=>{{ {U}.closeTalk(); const s={scene}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ghosts?.clear(); s.arrivals=[]; s.ways?.forEach(g=>s.dropWay(g)); G.data.vitality=G.vitalityMax; G.data.fatigue=0; }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.clock = G.daylight + 2; window.WILDFOLK_PCT=0; window.WW=40; window.WH=30; 0")
        if "heap" in ARGS:
            for how in ["rise", "wine", "torch"]:
                await clear(pg)
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(300,240); const a=s.makeCreature('skeleton', 330, 240); a.rolled=true; a.appeased=true; window._k=a; s.slay(a);}})()")
                print(f"[{how}] felled: heap {await pg.evaluate(f'{Wd}.heaps.size')} | said: {(await log(pg,1))[0][:140]}")
                if how == "rise":
                    await gwait(pg, Wd, 6.5)
                    xs = []
                    for _ in range(12):
                        await pg.wait_for_timeout(60); xs.append(await pg.evaluate(f"(()=>{{const h=[...{Wd}.heaps.values()][0]; return h ? Math.round(h.img.x - h.x) : null}})()"))
                    print("   shudder offsets in the last seconds:", xs, "|", [m for m in await log(pg, 3) if "shudders" in m][:1])
                    await gwait(pg, Wd, 4.5)
                    print("   after 11 s:", await pg.evaluate("[window._k.state, window._k.sprite.visible, Math.round(window._k.sprite.alpha*10)/10]"), "| heaps", await pg.evaluate(f"{Wd}.heaps.size"), "|", [m for m in await log(pg, 3) if "stand up" in m][:1])
                elif how == "wine":
                    await pg.evaluate("G.addItem('Wine', 1); 0")
                    print("   label:", await pg.evaluate(f"[...{Wd}.heaps.values()][0].target.label"))
                    await pg.evaluate(f"[...{Wd}.heaps.values()][0].target.act()")
                    print("   ->", (await log(pg, 3))[-3][:120], "| heaps", await pg.evaluate(f"{Wd}.heaps.size"), "| wine left", await pg.evaluate("G.count('Wine')"))
                    await gwait(pg, Wd, 11); print("   11 s later, still down:", await pg.evaluate(f"!{Wd}.animals.includes(window._k) || window._k.state==='dead'"))
                else:
                    await pg.evaluate("G.removeItem('Wine', 9); G.addItem('Torch', 1); G.data.selected = G.data.slots.findIndex(x=>x&&x.id==='Torch'); G.data.light.on = true; G.data.light.which = 'Torch'; 0")
                    await gwait(pg, Wd, 0.3)
                    print("   label:", await pg.evaluate(f"[...{Wd}.heaps.values()][0]?.target.label"))
                    await pg.evaluate(f"[...{Wd}.heaps.values()][0]?.target.act()")
                    print("   ->", [m for m in await log(pg, 3) if "torch" in m][:1], "| heaps", await pg.evaluate(f"{Wd}.heaps.size"))
                    await pg.evaluate("G.data.light.on = false; 0")
        if "cave" in ARGS:
            for kind in ["skeleton", "eidolon"]:
                await pg.evaluate(f"window.CAVE_DEAD='{kind}'; G.data.anchors.cave='1,0'; G.data.caves['1,0']={{type:'common',boss:'appeased',hoard:false,mined:{{}}}}; G.addItem('Torch',3); G.data.cave={{key:'1,0',level:2}}; G.data.entry=''; G.data.px=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('Cave')")
                for _ in range(60):
                    await pg.wait_for_timeout(500)
                    if await pg.evaluate(f"game.scene.isActive('Cave') && !!{C}.player"): break
                await pg.wait_for_timeout(1500)
                print(f"cave ({kind} forced):", await pg.evaluate(f"{C}.animals.filter(a=>a.kind==='{kind}').map(a=>[Math.round(a.sprite.x), Math.round(a.sprite.y)])"))
            await pg.evaluate("window.CAVE_DEAD=undefined; 0")
            # unforced odds by level, sampled over days
            r = await pg.evaluate("""(()=>{ const out={}; for (const lv of [1,2,3]) { let n=0; for (let d=0; d<300; d++) { const h=((k)=>{let h=2166136261; for (let i=0;i<k.length;i++){h^=k.charCodeAt(i); h=Math.imul(h,16777619);} return h>>>0;})(`1,0:${lv}:dead:${d}`)%100; if (h < 6 + 8*lv) n++; } out[lv]=Math.round(n/3)+'%'; } return out; })()""")
            print("cave dead by level (share of days):", r)
            await pg.evaluate("G.data.entry='S'; G.data.scene='Wild'; G.data.wx=0; G.data.wy=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
            for _ in range(60):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"game.scene.isActive('Wild') && !!{Wd}.player?.active"): break
            await pg.wait_for_timeout(1200)
        if "mormo" in ARGS:
            await clear(pg)
            await pg.evaluate(f"G.data.clock = G.daylight + 2; G.data.mormoNight = -1; {Wd}.mormoRollT = 99; {Wd}.mormo = undefined; window.MORMO_SURE = true; G.data.aretai.Thymos = 1; G.data.aretai.Kardia = 1; {Wd}.player.setPosition(WW*8, WH*8); {Wd}.invuln=99; 0")
            await gwait(pg, Wd, 1)
            print("mormo: comes as:", await pg.evaluate(f"{Wd}.mormo ? [{Wd}.mormo.face, {Wd}.mormo.a.sprite.texture.key.slice(0,12), {Wd}.mormo.shown] : null"), "| label:", await pg.evaluate(f"{Wd}.targets.find(t=>/^Talk to/.test(t.label) && {Wd}.mormo && t.x === {Wd}.mormo.a.sprite.x)?.label"))
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)"); await gwait(pg, Wd, 4)
            await pg.screenshot(path="/home/claude/test/mormo_disguised.png")
            await pg.evaluate(f"{Wd}.mormo.a.sprite.setPosition({Wd}.player.x + 26, {Wd}.player.y)"); await gwait(pg, Wd, 1.5)
            print("   shown:", await pg.evaluate(f"{Wd}.mormo?.shown"), "|", [m for m in await log(pg, 4) if "face slides" in m][:1])
            await gwait(pg, Wd, 6)
            print("   dread:", [m for m in await log(pg, 6) if "Terror" in m or "stand against" in m][:2], "| frozen now:", await pg.evaluate(f"{Wd}.frozenT > 0"))
            await pg.screenshot(path="/home/claude/test/mormo_shown.png")
            await pg.evaluate(f"G.addItem('Torch', 1); G.data.selected = G.data.slots.findIndex(x=>x&&x.id==='Torch'); G.data.light.on = true; G.data.light.which = 'Torch'; G.data.vitality=G.vitalityMax; {Wd}.mormo.a.sprite.setPosition({Wd}.player.x + 20, {Wd}.player.y); 0")
            for _ in range(200):
                await gwait(pg, Wd, 1)
                await pg.evaluate(f"G.data.vitality=G.vitalityMax; {Wd}.invuln=99; if ({Wd}.mormo) {Wd}.mormo.a.sprite.setPosition({Wd}.player.x + 20, {Wd}.player.y); 0")
                if not await pg.evaluate(f"!!{Wd}.mormo"): break
            print("   mormo after torch loop:", await pg.evaluate(f"{Wd}.mormo ? [{Wd}.mormo.a.hp, {Wd}.mormo.a.state] : 'gone'"), "| scene", await pg.evaluate("G.data.wx+','+G.data.wy"))
            print("   torch:", [m for m in await log(pg, 4) if "light finds" in m][:1], "| Kleos", await pg.evaluate("G.data.currencies.Kleos"))
            await pg.evaluate("G.data.light.on=false; window.MORMO_SURE=false; 0")
        if "spartoi" in ARGS:
            await pg.evaluate("G.data.entry='S'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
            await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fa}.player?.active", timeout=60000); await pg.wait_for_timeout(1200)
            await pg.evaluate("G.data.clock = 9; G.addItem('DrakonTeeth', 3); G.data.aretai.Oikos=40; 0")
            for i, turn in enumerate([0, 1]):
                x, y = 30 + i * 2, 26
                await pg.evaluate(f"""(()=>{{ const s={Fa}; {U}.closeTalk(); s.setGround({x},{y},'tilled'); s.facingTile=()=>[{x},{y}]; window.SPARTOS_TURN={turn};
                  G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='DrakonTeeth'); s.useItem();
                  if (!G.count('jar')) G.addItem('jar',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='jar'); G.data.jarWater=9; G.essence.Water=G.essenceMax.Water; s.player.setPosition({x}*16+8, {y}*16+40); s.useItem(); delete s.facingTile; }})()""")
                print(f"spartos (turn={turn}): sown + watered:", [m for m in await log(pg, 3)][-2:])
                await gwait(pg, Fa, 1.5)
                await pg.evaluate(f"{Fa}.cameras.main.setZoom(4)"); await pg.wait_for_timeout(200)
                await pg.screenshot(path=f"/home/claude/test/spartos_rising_{i}.png")
                await gwait(pg, Fa, 2.8)
                print("   risen:", (await log(pg, 1))[0][:200])
                print("   followers:", await pg.evaluate("(G.data.friends||[]).filter(f=>f.trade==='spartos').map(f=>f.name)"), "| hostile:", await pg.evaluate(f"{Fa}.animals.filter(a=>a.kind==='spartos' && a.state==='charge').length"))
                await pg.screenshot(path=f"/home/claude/test/spartos_risen_{i}.png")
            await pg.evaluate(f"window.SPARTOS_TURN=undefined; for (const a of {Fa}.animals.filter(a=>a.kind==='spartos')) {{ a.sprite.destroy(); }} {Fa}.animals = {Fa}.animals.filter(a=>a.kind!=='spartos'); 0")
        if "furies" in ARGS:
            sc = Fa if "spartoi" in ARGS else Wd
            await pg.evaluate(f"{U}.closeTalk(); {sc}.player.setPosition(WW*8, WH*8); {sc}.invuln=99; G.data.clock = G.daylight + 2; G.data.currencies.Hubris = G.drive + 3; G.data.furyNight = -1; {sc}.furyRollT = 99; window.FURY_SURE = true; G.data.vitality=G.vitalityMax; 0")
            await gwait(pg, eval('sc'), 1.5)
            print("furies: came:", await pg.evaluate(f"{sc}.animals.filter(a=>a.kind==='erinys').length"), "|", [m for m in await log(pg, 3) if "Erinyes" in m][:1])
            p0 = await pg.evaluate("G.data.currencies.Pathos + (G.data.pathosPart||0)")
            for _ in range(1200):
                await pg.wait_for_timeout(100); await pg.evaluate(f"G.data.vitality=G.vitalityMax; {sc}.invuln = Math.min({sc}.invuln, 0.3); 0")
                if await pg.evaluate("window._log.some(m=>m.includes('lashes'))"): await pg.evaluate(f"{sc}.invuln=99; G.data.vitality=G.vitalityMax; 0"); break
            print("   lashed:", [m for m in await log(pg, 8) if "lashes" in m][:1], "| Pathos parts:", await pg.evaluate("JSON.stringify([G.data.currencies.Pathos, G.data.pathosPart, G.data.movedPart])"))
            await pg.evaluate(f"{sc}.cameras.main.setZoom(3)"); await pg.wait_for_timeout(300)
            await pg.screenshot(path="/home/claude/test/furies.png")
            # humbled: they leave at once
            await pg.evaluate(f"G.data.currencies.Hubris = 0; {sc}.invuln=99; 0"); await gwait(pg, sc, 1)
            print("   (state:", await pg.evaluate(f"[G.data.currencies.Hubris, G.drive, G.jealousGods, {sc}.paused, {sc}.scene.key, {U}.modal, G.isDay, G.data.scene]"), ")")
            print("   humbled:", [m for m in await log(pg, 8) if "laid low" in m][:1], "| left:", await pg.evaluate(f"{sc}.animals.filter(a=>a.kind==='erinys' && a.state!=='gone').length"))
            # proud again, and they follow you onto the next stretch of ground; struck down, they go for the night
            await pg.evaluate(f"G.data.currencies.Hubris = G.drive + 3; G.data.furyHunt = G.dayNumber * 2 + (G.data.clock < 6 ? -1 : 0); {sc}.furyRollT = 99; {sc}.invuln=99; 0"); await gwait(pg, sc, 1)
            print("   following:", await pg.evaluate(f"{sc}.animals.filter(a=>a.kind==='erinys' && a.state!=='gone').length"), [m for m in await log(pg, 4) if "followed" in m][:1])
            await pg.evaluate(f"(()=>{{const s={sc}, f=s.animals.find(a=>a.kind==='erinys' && a.state!=='gone'); s.slay(f);}})()"); await gwait(pg, sc, 1.5)
            print("   struck down:", await pg.evaluate(f"{sc}.animals.filter(a=>a.kind==='erinys' && a.state!=='gone').length"), "left |", [m for m in await log(pg, 3) if "shrieks" in m][:1], "| hunt over:", await pg.evaluate("G.data.furyHunt"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
