# The road down (katabasis): the dream, Myrrhine, the wise woman, the cleft and the bough, the cave of the dead and
# Cerberus, the underworld (Charon, the shades, the father, Tartarus, Kampe, Elysium, Dis, the food rule), home.
# Sections: start cave under home (default: all).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, opts, U, Wd
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
ACT = "game.scene.getScenes(true).find(s=>s.goTo)"
async def go(pg, scene, pre=""):
    await pg.evaluate(f"(()=>{{ {pre}; {ACT}.goTo('{scene}'); }})()")
    await pg.wait_for_timeout(1200)
    try: await pg.wait_for_function(f"game.scene.isActive('{scene}') && game.scene.getScene('{scene}').player?.active", timeout=90000)
    except Exception as e: print("GO FAILED", scene, ERRS); raise
    await pg.wait_for_timeout(1200)
ERRS = []
async def pick(pg, sub):
    return await pg.evaluate(f"(()=>{{ const u={U}; const o=u.talkOpts.find(o=>o.label.includes({sub!r})); if(!o) return 'NO OPTION: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); return (u.talkLast?.text||'').slice(0,260); }})()")
async def act(pg, scene, sub):
    return await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('{scene}'); const t=s.targets.find(t=>t.label&&t.label.includes({sub!r})); if(!t) return 'NO TARGET'; t.act(); return ({U}).talkLast?.text?.slice(0,260) || window._log.slice(-1)[0] || ''; }})()")
async def shot(pg, scene, x, y, name, zoom=2):
    await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('{scene}'); s.cameras.main.stopFollow(); s.cameras.main.setZoom({zoom}); s.cameras.main.centerOn({x},{y}); }})()")
    await pg.wait_for_timeout(500); await pg.screenshot(path=SHOT + name)
    await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('{scene}'); s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
async def main():
    which = sys.argv[1:] or ["start", "cave", "under", "home"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3); ERRS.append(errs)
        await pg.evaluate("G.data.favor.Hades=2; G.data.favor.Hecate=3; G.data.day=26; 0")
        if "start" in which:
            for i in range(12):
                await pg.evaluate("G.sleep(false, false); 0")
                st = await pg.evaluate("G.data.kata?.stage ?? 0")
                if st: break
            print("dream after", i + 1, "nights; stage", st, "|", (await pg.evaluate("G.data.lastDream||''"))[:200])
            print("seek:", await pg.evaluate("JSON.stringify(G.data.kata.seek)"))
            await pg.evaluate(f"{U}.talkTo(VILLAGERS.myrrhine)")
            print("myrrhine:", await pick(pg, "dream"))
            print("stage", await pg.evaluate("G.data.kata.stage"))
            await pg.evaluate(f"{U}.closeTalk(); window._o=[]; {U}.kataWise('Hecate','The wise woman',window._o); 0")
            print("wise opts:", await pg.evaluate("window._o.map(o=>o.label)"))
            await pg.evaluate("window._o[0].fn(); 0"); print("wise:", (await pg.evaluate(f"{U}.talkLast?.text||''"))[:200], "| stage", await pg.evaluate("G.data.kata.stage"))
            await pg.evaluate("G.addItem('Honey',3); G.addItem('Barley',3); G.addItem('Poppy',1); window._o=[]; " + f"{U}.kataWise('Hecate','The wise woman',window._o); window._o.find(o=>o.label.includes('bake')).fn(); 0")
            print("cakes:", await pg.evaluate("G.count('SopCake')"))
            await pg.evaluate(f"{U}.openQuests(); 0"); print("quests:", (await pg.evaluate(f"{U}.talkLast?.text||''"))[:400].replace("\n", " / ")); await pg.evaluate(f"{U}.closeTalk()")
        else:
            await pg.evaluate("G.data.kata={stage:2, seek:{name:'Dios',rel:'father',build:1,gait:0,bearing:0,zone:1,seed:12345}}; G.data.favor.Hecate=3; G.addItem('SopCake',3); window._o=[]; " + f"{U}.kataWise('Hecate','The wise woman',window._o); window._o[0].fn(); {U}.closeTalk(); 0")
        print("PATHOS so far:", await pg.evaluate("G.data.currencies.Pathos + (G.data.pathosPart||0)"))
        if "cave" in which:
            await pg.evaluate("G.data.anchors.cave = G.data.anchors.cave ?? '2,0'; 0")
            # the cleft: a far rough screen (Mineral Hills, 7 out)
            deep = await pg.evaluate("G.data.anchors.deep")
            DX, DY = [int(v) for v in deep.split(",")] if deep else (7, 0)
            await go(pg, "Wild", f"G.data.wx={DX}; G.data.wy={DY}; G.data.entry=''; G.data.px=20*16; G.data.py=21*16")
            print("deep anchor:", await pg.evaluate("G.data.anchors.deep"), "| isle", await pg.evaluate(f"{Wd}.site?.name"), "| mouth:", await pg.evaluate(f"{Wd}.targets.some(t=>t.label==='Go down into the cave of the dead')"))
            await shot(pg, "Wild", 320, 240, "kata_mouth.png", 1.5)
            await pg.evaluate("G.data.anchors.bough='6,0'; (G.data.forceTerrain??={})['6,0']=2; delete G.data.screens['6,0']; 0")
            await go(pg, "Wild", "G.data.wx=6; G.data.wy=0; G.data.entry='E'; G.data.clock=G.daylight+2")
            print("bough here:", await pg.evaluate(f"{Wd}.hasBough"), "|", await act(pg, "Wild", "golden bough"))
            await pg.evaluate("G.data.aretai.Kardia=40; G.data.divine.day.bough=-1; 0")
            print("bough again:", await act(pg, "Wild", "golden bough"), "| have", await pg.evaluate("G.count('GoldenBough')"))
            await shot(pg, "Wild", 30 * 16 + 8, 16 * 16, "kata_bough.png", 3)
            await go(pg, "Wild", f"G.data.wx={DX}; G.data.wy={DY}; G.data.entry=''; G.data.px=20*16; G.data.py=21*16; G.data.clock=3")
            await pg.evaluate(f"{Wd}.enterDeep(); 0")
            await pg.wait_for_function("game.scene.isActive('Cave') && game.scene.getScene('Cave').player?.active", timeout=90000); await pg.wait_for_timeout(1500)
            C = "game.scene.getScene('Cave')"
            print("level", await pg.evaluate(f"{C}.level"), "of", await pg.evaluate(f"{C}.levels"), "| dead:", await pg.evaluate(f"{C}.animals.filter(a=>['skeleton','eidolon'].includes(a.kind)).length"))
            await go(pg, "Cave", "G.data.cave.level=3; G.data.entry=''; G.data.px=-1")
            print("level 3 dead:", await pg.evaluate(f"{C}.animals.filter(a=>['skeleton','eidolon'].includes(a.kind)).length"), "| cerberus:", await pg.evaluate(f"!!{C}.cerb"))
            # clear the dead for the shots
            await pg.evaluate(f"(()=>{{ const c={C}; for (const a of c.animals) if (a.kind!=='cerberus') {{ a.sprite.destroy(); }} c.animals=c.animals.filter(a=>a.kind==='cerberus'); G.data.torchLit=true; }})()")
            await pg.evaluate(f"(()=>{{ const c={C}; c.player.setPosition(c.hoardAt.x*16+8, (c.hoardAt.y-6)*16); }})()")
            await pg.wait_for_timeout(400)
            await shot(pg, "Cave", 20 * 16 + 8, 24 * 16, "kata_cerberus.png", 3)
            print("gate before:", await act(pg, "Cave", "gate of the dead"))
            print("face:", (await act(pg, "Cave", "hound"))[:120], "| opts:", await opts(pg))
            await pg.evaluate("G.data.aretai.Metis=40; 0")
            for i in range(3): print("  cake:", (await pick(pg, "honey-cake"))[:110])
            print("asleep:", await pg.evaluate(f"{C}.cerbCalm()"), "frame", await pg.evaluate(f"{C}.cerb.sprite.frame.name"))
            await pg.evaluate(f"{U}.closeTalk()"); await pg.wait_for_timeout(300)
            await shot(pg, "Cave", 20 * 16 + 8, 24 * 16, "kata_cerberus_asleep.png", 3)
            await pg.evaluate(f"{C}.throughGate()")
            await pg.wait_for_function("game.scene.isActive('Underworld') && game.scene.getScene('Underworld').player?.active", timeout=90000); await pg.wait_for_timeout(1500)
            print("in the underworld; stage", await pg.evaluate("G.data.kata.stage"))
        print("PATHOS so far:", await pg.evaluate("G.data.currencies.Pathos + (G.data.pathosPart||0)"))
        if "cerb2" in which:
            # the other three ways past him: wrestling (one roll), a song, and his death
            C = "game.scene.getScene('Cave')"
            await pg.evaluate("G.data.anchors.cave = G.data.anchors.cave ?? '2,0'; G.data.caves['9,9:deep']={type:'chthonic',boss:'slain',hoard:true,mined:{},deep:{out:[100,100]}}; G.data.cave={key:'9,9:deep',level:3}; 0")
            await go(pg, "Cave", "G.data.entry=''; G.data.px=-1")
            await pg.evaluate(f"(()=>{{ const c={C}; for (const a of c.animals) if (a.kind!=='cerberus') a.sprite.destroy(); c.animals=c.animals.filter(a=>a.kind==='cerberus'); }})()")
            await act(pg, "Cave", "hound"); print("wrestle:", (await pick(pg, "Wrestle"))[:120]); print(" one roll:", (await pick(pg, "one roll"))[:200], "| cerberus", await pg.evaluate("G.data.kata.cerberus"))
            await pg.evaluate(f"{U}.closeTalk(); G.data.kata.cerberus=''; G.data.songs.push('lullaby'); G.data.aretai.Pneuma=40; 0")
            await act(pg, "Cave", "hound")
            for i in range(3): print(" song:", (await pick(pg, "Sing him"))[:120])
            print(" asleep:", await pg.evaluate(f"{C}.cerbCalm()"))
            await pg.evaluate(f"{U}.closeTalk(); G.data.kata.heads=0; G.data.kata.cerberus=''; 0")
            await act(pg, "Cave", "hound"); print(" fight:", await pick(pg, "Fight him"))
            await pg.wait_for_timeout(1500); print(" state:", await pg.evaluate(f"{C}.cerb?.state"))
            await pg.evaluate(f"(()=>{{ const c={C}, a=c.cerb; a.hp=1; c.player.setPosition(a.sprite.x, a.sprite.y+26); c.facing=3; c.swingReady=0; G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='sword'); }})()")
            await pg.evaluate("G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='sword'); 0")
            for i in range(6):
                await pg.evaluate(f"(()=>{{ const c={C}; if (!c.cerb) return; c.player.setPosition(c.cerb.sprite.x, c.cerb.sprite.y+22); c.swingReady=0; c.tryStrike('sword'); }})()"); await pg.wait_for_timeout(400)
            await pg.wait_for_timeout(1500)
            print(" slain:", await pg.evaluate("G.data.kata.cerberus"), "| Hades", await pg.evaluate("G.favor('Hades')"), "|", [l for l in await pg.evaluate("window._log.slice(-8)") if "Cerberus" in l][:1])
        print("PATHOS so far:", await pg.evaluate("G.data.currencies.Pathos + (G.data.pathosPart||0)"))
        if "under" in which:
            UW = "game.scene.getScene('Underworld')"
            async def at(x, y, entry="C"):
                await go(pg, "Underworld", f"G.data.kata.ux={x}; G.data.kata.uy={y}; G.data.entry='{entry}'; G.data.px=-1")
                return await pg.evaluate(f"{UW}.cell.t + ' / ' + {UW}.cell.name + ' / shades ' + {UW}.shades.length")
            if not await pg.evaluate("game.scene.isActive('Underworld')"):
                await pg.evaluate("G.addItem('GoldenBough',1); G.data.kata.ux=2; G.data.kata.uy=0; 0")
                await go(pg, "Underworld", "G.data.entry='N'; G.data.px=-1")
            await pg.evaluate("G.data.aretai.Pneuma=60; 0")  # (a Will past all this Pathos, so Madness doesn't take over the talks)
            grid = await pg.evaluate(f"{UW}.realmG.map(r=>r.map(c=>c.t.slice(0,4)).join(' ')).join(' | ')"); print("layout:", grid)
            clock = await pg.evaluate("G.data.clock")
            await shot(pg, "Underworld", 320, 240, "kata_r_entry.png", 1.4)
            print("charon:", (await act(pg, "Underworld", "ferryman"))[:80]); print(" bough:", (await pick(pg, "golden bough"))[:60])
            await pg.wait_for_function(f"game.scene.isActive('Underworld') && {UW}.cell?.landing && {UW}.player?.active", timeout=90000); await pg.wait_for_timeout(1200)
            print("landing:", await pg.evaluate(f"{UW}.cell.name"), "| across", await pg.evaluate("G.data.kata.across"))
            # an edge crossing: walk out of the east gap
            await pg.evaluate(f"(()=>{{ const s={UW}; {U}.closeTalk(); s.player.setPosition(38*16, 15*16); }})()")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(1500); await pg.keyboard.up("d"); await pg.wait_for_timeout(1500)
            await pg.wait_for_function(f"game.scene.isActive('Underworld') && {UW}.player?.active", timeout=90000); await pg.wait_for_timeout(800)
            print("east of the landing:", await pg.evaluate("G.data.kata.ux + ',' + G.data.kata.uy"), await pg.evaluate(f"{UW}.cell.name"), "| player x", await pg.evaluate(f"Math.round({UW}.player.x/16)"))
            seen = set()
            for y in range(1, 5):
                for x in range(5):
                    t = await pg.evaluate(f"{UW}.realmG[{y}][{x}].t")
                    if t in seen and t not in ("tartarus", "elysium"): continue
                    seen.add(t); info = await at(x, y)
                    print(f"  {x},{y}:", info, "| targets:", await pg.evaluate(f"{UW}.targets.map(t=>t.label).filter(l=>l && !l.includes('shade')).join('; ')"))
                    await shot(pg, "Underworld", 320, 240, f"kata_r_{x}{y}_{t}.png", 1.4)
            # him
            hx, hy = await pg.evaluate(f"(()=>{{ const c=hisCell({UW}.realmG, G.data.kata.seek.seed); return [c.x,c.y]; }})()") if await pg.evaluate("typeof hisCell!=='undefined'") else (None, None)
            if hx is None:
                hx, hy = await pg.evaluate(f"(()=>{{ const s={UW}; for (const r of s.realmG) for (const c of r) {{ if (c.t==='asphodel' && !c.hub && !c.landing) {{ }} }} return [0,0]; }})()")
            print("his screen", hx, hy, ":", await at(hx, hy))
            await pg.evaluate("G.addItem('Honey',4); 0")
            him = await pg.evaluate(f"{UW}.shades.findIndex(s=>s.d.him)")
            print(" like him here:", await pg.evaluate(f"{UW}.shades.filter(s=>s.d.build===G.data.kata.seek.build && s.d.gait===G.data.kata.seek.gait).length"))
            await pg.evaluate(f"(()=>{{ const s={UW}; const h=s.shades[{him}]; s.player.setPosition(h.s.x, h.s.y+14); }})()"); await pg.wait_for_timeout(300)
            await shot(pg, "Underworld", await pg.evaluate(f"{UW}.shades[{him}].s.x"), await pg.evaluate(f"{UW}.shades[{him}].s.y"), "kata_father_crowd.png", 3)
            await pg.evaluate(f"(()=>{{ const s={UW}; s.lookAt(s.shades[{him}]); }})()")
            print("father:", (await pick(pg, "honey"))[:120]); print(" bye:", await pick(pg, "goodbye"), "| stage", await pg.evaluate("G.data.kata.stage"))
            await pg.evaluate(f"{U}.closeTalk()")
            # Dis
            dx, dy = await pg.evaluate(f"(()=>{{ for (const r of {UW}.realmG) for (const c of r) if (c.t==='dis') return [c.x,c.y]; }})()")
            print("dis", dx, dy, ":", await at(dx, dy - 1, "C"), "->", await at(dx, dy, "N"))
            await shot(pg, "Underworld", 320, 240, "kata_r_dis.png", 1.4)
            print(" aiakos:", (await act(pg, "Underworld", "Aiakos"))[:60]); print(" lay:", (await pick(pg, "golden bough"))[:60], "| open", await pg.evaluate(f"{UW}.disOpen"))
            await act(pg, "Underworld", "thrones"); print(" leave:", (await pick(pg, "leave to go back"))[:100], "| leave", await pg.evaluate("G.data.kata.leave"))
            await pg.evaluate(f"{U}.closeTalk(); {U}.openMap(); 0"); await pg.wait_for_timeout(400); await pg.screenshot(path=SHOT + "kata_r_map.png")
            await pg.keyboard.press("x"); await pg.wait_for_timeout(300)
            # erebus darkness
            ex, ey = await pg.evaluate(f"(()=>{{ for (const r of {UW}.realmG) for (const c of r) if (c.t==='erebus') return [c.x,c.y]; }})()")
            print("erebus:", await at(ex, ey)); await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + "kata_r_erebus_dark.png")
            print("label:", await pg.evaluate("G.locationLabel()"))
            # back across, up
            print("landing again:", await at(2, 1)); print(" back:", (await act(pg, "Underworld", "take you back"))[:60]); print(" in:", (await pick(pg, "Get in"))[:40])
            await pg.wait_for_function(f"game.scene.isActive('Underworld') && {UW}.cell?.entry && {UW}.player?.active", timeout=90000); await pg.wait_for_timeout(1000)
            print("north again:", await pg.evaluate(f"{UW}.cell.name"), "| clock still:", clock == await pg.evaluate("G.data.clock"))
            await pg.evaluate(f"{UW}.upToGate()")
            await pg.wait_for_function("game.scene.isActive('Cave') && game.scene.getScene('Cave').player?.active", timeout=90000); await pg.wait_for_timeout(1500)
            print("cave: calm", await pg.evaluate("game.scene.getScene('Cave').cerbCalm()"))
            await go(pg, "Cave", "G.data.cave.level=1; G.data.entry='U'; G.data.px=-1")
            await pg.evaluate("game.scene.getScene('Cave').climb(-1)")
            await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=90000); await pg.wait_for_timeout(1500)
            print("out: stage", await pg.evaluate("G.data.kata.stage"))
        print("PATHOS so far:", await pg.evaluate("G.data.currencies.Pathos + (G.data.pathosPart||0)"))
        if "home" in which:
            await pg.evaluate("G.data.kata.stage=Math.max(8,G.data.kata.stage); 0")
            await go(pg, "Farm", "G.data.entry=''; G.data.px=40*16+8; G.data.py=7.4*16")
            print("stone:", await act(pg, "Farm", "boundary stone"))
            await pg.evaluate("G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='mattock'); G.data.fatigue=0; G.essence={...G.essenceMax}; 0")
            print("dig:", (await act(pg, "Farm", "boundary stone"))[:220], "| stage", await pg.evaluate("G.data.kata.stage"), "| sickle", await pg.evaluate("G.count('FatherSickle')"), "farming", await pg.evaluate("G.ex('farming')"))
            await pg.evaluate(f"{U}.closeTalk()")
            await shot(pg, "Farm", 40 * 16 + 8, 6 * 16, "kata_horos.png", 3)
        print("PATHOS at the end:", await pg.evaluate("G.data.currencies.Pathos + (G.data.pathosPart||0)"))
        print("ERRORS:", errs)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
