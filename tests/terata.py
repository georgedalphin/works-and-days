"""Dec 30: more of the Terata. The basilisk (its gaze withers; a mirror turns it on itself), the bone-eater (it eats the
bone-heaps; bury them and it slinks off), harpies (snatch from the pack, drop it when struck), the gryphon (its hoard;
take from it and it comes), the lamia (the woman by the way; seize, break free, unmask), the panoply (rises at its
post, falls apart, laid to rest for a piece of armor), the drowner (seizes swimmers), the hippocamp (called, it runs
with you), the kraken (arms round the boat; cut three), the good daimon (at the farm, the first of the wine)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
BAD = "{terrain:11,special:false,feature:'Badlands',cleared:[]}"
SEA = "{terrain:6,special:false,cleared:[]}"
MARSH = "{terrain:5,special:false,feature:'Marsh',cleared:[]}"
SHOT = "/home/claude/test/"
async def log(pg, n=2): return await pg.evaluate(f"window._log.slice(-{n}).join(' | ').slice(0, 400)")
async def spawn(pg, kind, dx=50, dy=0):
    return await pg.evaluate(f"""(()=>{{ const s={Wd}; s.animals.filter(a=>a.kind==='{kind}').forEach(a=>{{a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1);}}); s.spawnMonster('{kind}');
      const a=s.animals.find(a=>a.kind==='{kind}'); if (!a) return null; return [Math.round(a.sprite.x), Math.round(a.sprite.y), a.state]; }})()""")
async def near(pg, kind, dx, dy=0, zoom=4):
    await pg.evaluate(f"""(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='{kind}'); const x=Math.max(30, Math.min(s.physics.world.bounds.width-30, a.sprite.x+{dx})), y=Math.max(30, Math.min(s.physics.world.bounds.height-30, a.sprite.y+{dy})); s.player.setPosition(x, y); s.cameras.main.stopFollow(); s.cameras.main.setZoom({zoom}); s.cameras.main.centerOn((x+a.sprite.x)/2, (y+a.sprite.y)/2); }})()""")
async def main():
    which = sys.argv[1:] or ["basilisk", "osteo", "harpy", "gryphon", "lamia", "panoply", "bytho", "sea", "daimon"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; G.data.weather='clear'; G.data.clock=5; G.data.vitality=G.vitalityMax; 0")
        land = [w for w in which if w in ("basilisk", "osteo", "harpy", "gryphon", "lamia", "panoply")]
        if land:
            await visit(pg, 2, 1, BAD, "")
            await pg.wait_for_timeout(2500)
        if "basilisk" in which:
            r = await spawn(pg, "basilisk"); print("basilisk:", r)
            await near(pg, "basilisk", -60)
            v0 = await pg.evaluate("G.data.vitality")
            await pg.evaluate(f"{Wd}.facing = 2; 0")  # (east, toward it)
            for _ in range(8):
                await pg.evaluate(f"{Wd}.facing = 2; 0"); await pg.wait_for_timeout(500)
            v1 = await pg.evaluate("G.data.vitality"); wd = await pg.evaluate(f"{Wd}.tera.withered.length")
            print(" gaze: vitality", v0, "->", v1, "| withered patches", wd, "|", await log(pg))
            if v1 >= v0: bad.append("basilisk gaze did nothing")
            if wd < 4: bad.append("no dead ground")
            await pg.screenshot(path=SHOT + "terata_basilisk.png")
            await pg.evaluate("G.data.vitality=G.vitalityMax; G.addItem('Mirror',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Mirror'); 0")
            print(" holding:", await pg.evaluate("G.selectedItem?.id"))
            for _ in range(6):
                await pg.evaluate(f"{Wd}.facing = 2; 0"); await pg.wait_for_timeout(500)
            st = await pg.evaluate(f"(()=>{{ const a={Wd}.animals.find(a=>a.kind==='basilisk'); return a ? a.state : 'gone'; }})()"); print(" mirror:", st, "|", await log(pg, 3))
            if st not in ("dead", "gone"): bad.append("mirror didn't kill the basilisk")
            await pg.evaluate(f"{Wd}.player.clearTint(); {Wd}.tera.witherT=0; G.data.vitality=G.vitalityMax; 0")
        if "osteo" in which:
            await pg.evaluate("G.data.clock=G.daylight+3; 0")
            r = await spawn(pg, "osteoborax"); print("bone-eater:", r)
            await near(pg, "osteoborax", -150, 0, 2)
            n = await pg.evaluate(f"{Wd}.tera.bones.length"); print(" heaps:", n)
            if n != 4: bad.append("no bone heaps")
            await pg.screenshot(path=SHOT + "terata_osteo.png")
            # Bury three; let it eat the fourth? Bury all four: it slinks off.
            for i in range(4):
                await pg.evaluate(f"(()=>{{ G.essence.Earth=G.essenceMax.Earth; G.data.fatigue=0; const s={Wd}, h=s.tera.bones[{i}]; if (!h.gone && !(s.tera.crunch && s.tera.bones[s.tera.crunch.i]===h)) s.teraBury(h); }})()")
            await pg.wait_for_timeout(9000)
            st = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='osteoborax'); return [a ? a.state : 'gone', s.tera.fed]; }})()"); print(" after burying:", st, "|", await log(pg, 3))
            if st[1] == 0 and st[0] not in ("gone",): bad.append(f"bone-eater stayed with nothing to eat {st}")
            await pg.evaluate("G.data.clock=5; G.data.vitality=G.vitalityMax; 0")
        if "harpy" in which:
            r = await spawn(pg, "harpy"); n = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='harpy').length"); print("harpies:", r, n)
            await pg.evaluate("G.addItem('Honey', 3); G.addItem('Meat', 2); 0")
            await near(pg, "harpy", -30)
            h0 = await pg.evaluate("G.count('Honey') + G.count('Meat')")
            await pg.evaluate(f"(()=>{{ const s={Wd}, h=s.animals.find(a=>a.kind==='harpy'); const r0=Math.random; Math.random=()=>0.1; s.harpySnatch(h); Math.random=r0; }})()")
            c = await pg.evaluate(f"(()=>{{ const s={Wd}; return [...s.tera.carry.values()].map(c=>[c.id, c.qty]); }})()")
            print(" snatched:", c, "| food", h0, "->", await pg.evaluate("G.count('Honey') + G.count('Meat')"), "|", await log(pg))
            if not c: bad.append("harpy took nothing")
            await pg.wait_for_timeout(600)
            await pg.evaluate(f"(()=>{{ const s={Wd}, h=[...s.tera.carry.keys()][0]; s.cameras.main.centerOn(h.sprite.x, h.sprite.y); }})()"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=SHOT + "terata_harpy.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}, h=[...s.tera.carry.keys()][0]; window._hp=h; if (h) h.hp = 5; }})()"); await pg.wait_for_timeout(300)
            d = await pg.evaluate(f"(()=>{{ const s={Wd}; return [s.tera.carry.has(window._hp), s.pickups.slice(-2).map(p=>p.id)]; }})()"); print(" struck:", d, "|", await log(pg, 1))
            if d[0] or 'Honey' not in d[1] and 'Meat' not in d[1]: bad.append("harpy didn't drop it")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.animals.filter(a=>a.kind==='harpy').forEach(a=>{{a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1);}}); }})()")
        if "gryphon" in which:
            r = await spawn(pg, "gryphon"); print("gryphon:", r)
            await near(pg, "gryphon", -150, 0, 2.5)
            await pg.wait_for_timeout(1500)
            st0 = await pg.evaluate(f"{Wd}.animals.find(a=>a.kind==='gryphon').state")
            await pg.screenshot(path=SHOT + "terata_gryphon.png")
            silver = await pg.evaluate("G.data.silver")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='gryphon'); s.teraHoard(a); }})()")
            st = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='gryphon'); return [a.state, G.count('GoldDust'), G.data.silver]; }})()")
            print(" watching:", st0, "| robbed:", st, "silver was", silver, "|", await log(pg, 2))
            if st0 != "stalk" or st[0] != "charge" or st[1] < 3: bad.append(f"gryphon {st0} {st}")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.animals.filter(a=>a.kind==='gryphon').forEach(a=>{{a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1);}}); s.player.setVelocity(0,0); G.data.vitality=G.vitalityMax; }})()")
        if "lamia" in which:
            await pg.evaluate("G.data.clock=G.daylight-0.5; 0")
            r = await spawn(pg, "lamia"); print("lamia:", r)
            await near(pg, "lamia", -90)
            await pg.wait_for_timeout(3500)
            st0 = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='lamia'); return [a.state, a.sprite.texture.key, !!{U}.talkPanel, Math.round(a.sprite.x - s.player.x)]; }})()"); print(" beckoning:", st0, "|", await log(pg, 2))
            if st0[1] != "lamiaFair" or st0[2]: bad.append(f"lamia not beckoning {st0}")
            await pg.screenshot(path=SHOT + "terata_lamia.png")
            await near(pg, "lamia", -20); await pg.wait_for_timeout(2600)
            hd = await pg.evaluate(f"(()=>{{ const s={Wd}; return [!!s.tera.hold, s.animals.find(a=>a.kind==='lamia')?.sprite.texture.key, G.data.vitality]; }})()"); print(" seized:", hd, "|", await log(pg, 2))
            if not hd[0]: bad.append("lamia didn't seize")
            await pg.screenshot(path=SHOT + "terata_lamia2.png")
            await pg.evaluate(f"G.data.aretai.Kratos = 30; {Wd}.lamiaBreak(); G.data.aretai.Kratos = 4; 0"); await pg.wait_for_timeout(300)
            st = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='lamia'); return [!!s.tera.hold, a.state, a.sprite.texture.key]; }})()"); print(" broke free:", st, "|", await log(pg, 1))
            if st[0] or st[1] != "charge": bad.append(f"lamia break {st}")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.animals.filter(a=>a.kind==='lamia').forEach(a=>{{a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1);}}); s.monster=undefined; s.meeting=''; G.data.vitality=G.vitalityMax; G.data.clock=5; }})()")
        if "panoply" in which:
            r = await spawn(pg, "panoplite"); print("panoply:", r)
            await near(pg, "panoplite", -100, 0, 3)
            await pg.screenshot(path=SHOT + "terata_panoply0.png")
            await near(pg, "panoplite", -40, 0, 3); await pg.wait_for_timeout(1200)
            st = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='panoplite'); return [a.state, s.tera.heap.down, a.sprite.alpha]; }})()"); print(" rose:", st, "|", await log(pg, 1))
            if st[1]: bad.append("panoply didn't rise")
            await pg.screenshot(path=SHOT + "terata_panoply.png")
            # From the front a blow does little.
            soak = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='panoplite'); a.sprite.setFlipX(s.player.x < a.sprite.x); a.fightPhase='close'; return [s.foeSoak(a, 4), (a.fightPhase='reel', s.foeSoak(a, 4))]; }})()"); print(" front blow vs reeling:", soak)
            if soak[0] >= soak[1]: bad.append("shield didn't turn the blow")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='panoplite'); a.hp=0; s.kill(a); }})()"); await pg.wait_for_timeout(400)
            st = await pg.evaluate(f"(()=>{{ const s={Wd}, h=s.tera.heap; return [h.down, h.beaten, s.animals.some(a=>a.kind==='panoplite')]; }})()"); print(" fell:", st, "|", await log(pg, 1))
            await pg.evaluate("G.addItem('Wine',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Wine'); G.data.aretai.Pneuma=30; 0")
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='panoplite'); s.teraPanoply(a); }})()")
            st2 = await pg.evaluate(f"(()=>{{ const s={Wd}; return [s.tera.heap.laid, ['Corinthian','Greaves','Aspis'].map(i=>G.count(i)).join(',')]; }})()"); print(" laid:", st2, "|", await log(pg, 1))
            await pg.evaluate("G.data.aretai.Pneuma=4; 0")
            if not st[1] or not st2[0]: bad.append(f"panoply rite {st} {st2}")
        if "bytho" in which:
            await visit(pg, -2, 2, "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}", "window.BYTHO_PCT=1;")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"(()=>{{ const b={Wd}.tera.bytho; return b ? [Math.round(b.x), Math.round(b.y)] : null; }})()"); print("drowner:", r, "| deep tiles", await pg.evaluate(f"{Wd}.water.filter(([x,y])=>{Wd}.depthAt(x*16+8,y*16+8)===2).length"))
            if r:
                await pg.evaluate(f"(()=>{{ const s={Wd}, b=s.tera.bytho; s.player.setPosition(b.img.x+20, b.img.y); s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(b.img.x, b.img.y); }})()")
                await pg.wait_for_timeout(1500)
                st = await pg.evaluate(f"(()=>{{ const s={Wd}; return [s.swimming, s.tera.bytho.hold]; }})()"); print(" swimming over it:", st, "|", await log(pg, 1))
                await pg.screenshot(path=SHOT + "terata_bytho.png")
                if not st[1]: bad.append("drowner didn't seize")
                await pg.evaluate(f"G.data.aretai.Kratos = 30; {Wd}.bythoAct(); G.data.aretai.Kratos = 4; G.data.vitality=G.vitalityMax; 0")
                print(" kicked:", await pg.evaluate(f"{Wd}.tera.bytho.hold"), "|", await log(pg, 1))
            else: print(" (no deep pool on this marsh: skipped)")
        if "sea" in which:
            await visit(pg, 9, 9, SEA, "G.data.boatCarry = true;")
            await pg.evaluate(f"""(()=>{{ const s={Wd}; G.data.boatCarry = true; s.landBoat(); const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop(); if (!s.boat && p0) {{ s.spawnPlaced?.(p0); const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }} s.player.setPosition(20*16+8, 15*16+3); }})()""")
            print("boat:", await pg.evaluate(f"!!{Wd}.boat"))
            await pg.evaluate(f"window.HIPPO_NOW=true; G.data.favor.Poseidon=5; G.data.aretai.Pneuma=30; {Wd}.tera.hippoT=0; 0"); await pg.wait_for_timeout(1500)
            h = await pg.evaluate(f"(()=>{{ const h={Wd}.tera.hippo; return h ? [Math.round(h.img.x), h.follow] : null; }})()"); print(" hippocamp:", h)
            if not h: bad.append("no hippocamp")
            else:
                await pg.evaluate(f"(()=>{{ const s={Wd}, h=s.tera.hippo; h.img.setPosition(s.player.x+50, s.player.y); }})()")
                await pg.evaluate(f"{Wd}.hippoCall(); window.HIPPO_NOW=false; G.data.aretai.Pneuma=4; 0"); await pg.wait_for_timeout(1500)
                st = await pg.evaluate(f"[{Wd}.tera.hippo?.follow, G.data.hippoUntil > G.absHour]"); print(" called:", st, "|", await log(pg, 1))
                if not all(st): bad.append("hippocamp didn't come")
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3.5); s.cameras.main.centerOn(s.player.x, s.player.y); }})()")
                await pg.screenshot(path=SHOT + "terata_hippo.png")
            await pg.evaluate(f"window.KRAKEN_NOW=true; window.KRAKEN_DEPTH=0; {Wd}.tera.krakenT=0; 0"); await pg.wait_for_timeout(4500)
            k = await pg.evaluate(f"(()=>{{ const K={Wd}.tera.kraken; return K ? [K.boil, K.arms.length, K.gone] : null; }})()"); print(" kraken:", k, "|", await log(pg, 1))
            if not k or k[1] != 4: bad.append(f"kraken {k}")
            else:
                await pg.wait_for_timeout(4000)
                hull = await pg.evaluate(f"{Wd}.boat?.p.hull"); print(" hull after a while:", hull)
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(s.player.x, s.player.y); }})()")
                await pg.screenshot(path=SHOT + "terata_kraken.png")
                await pg.evaluate("G.addItem('axe',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='axe'); 0")
                for i in range(3):
                    for _ in range(2):
                        await pg.evaluate(f"(()=>{{ const s={Wd}, K=s.tera.kraken, arm=K.arms.filter(a=>!a.cut)[0]; if (!arm) return; arm.img.setPosition(s.player.x+20, s.player.y); s.krakenHack(arm); }})()")
                k2 = await pg.evaluate(f"(()=>{{ const K={Wd}.tera.kraken; return [K.cut, K.gone]; }})()"); print(" fought:", k2, "|", await log(pg, 1))
                if not k2[1]: bad.append("kraken not driven off")
            await pg.evaluate("window.KRAKEN_NOW=false; 0")
        if "study" in which:
            # Marvels that aren't creatures can be studied (Q): the kraken's arms, the hippocamp; and the headliners are Very rare.
            await visit(pg, 9, 9, SEA, "")
            await pg.evaluate(f"""(()=>{{ const s={Wd}; G.data.boatCarry = true; s.landBoat(); const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop(); if (!s.boat && p0) {{ s.spawnPlaced?.(p0); const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }} s.player.setPosition(20*16+8, 15*16+3); }})()""")
            await pg.evaluate(f"window.KRAKEN_NOW=true; window.KRAKEN_DEPTH=0; {Wd}.tera.krakenT=0; G.data.aretai.Gnosis=30; 0"); await pg.wait_for_timeout(4500)
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}, K=s.tera.kraken; if (!K || !K.arms.length) return null; const [lx, ly]=s.lookPoint(); K.arms[0].img.setPosition(lx, ly+8); const l0=G.lore('kraken'); s.investigate(); return [l0, G.lore('kraken'), window._log.slice(-1)[0].slice(0,120)]; }})()""")
            print("study the kraken:", r)
            if not r or 'kraken' not in r[2]: bad.append(f"couldn't study the kraken {r}")
            rr = await pg.evaluate("['minotaur','cyclops','chimaera','hydra','nemean','sphinx','kraken','siren','lamia','swan'].map(i=>i+':'+LORE[i].rarity).join(' ')")
            print(" labels:", rr)
            if "minotaur:Very rare" not in rr or "cyclops:Very rare" not in rr: bad.append("headliners not Very rare")
            await pg.evaluate("window.KRAKEN_NOW=false; G.data.aretai.Gnosis=4; 0")
        if "daimon" in which:
            await pg.evaluate("""(()=>{ G.data.placed.push({ id:'Granary', x:30, y:8, where:'farm' }); G.data.placed.push({ id:'Altar', x:36, y:8, where:'farm' }); window.DAIMON_SURE=true; G.data.clock=G.daylight+3; const n=G.sleep(); window._sleep=n.notes; window.DAIMON_SURE=false; })()""")
            print("dawn:", [x for x in (await pg.evaluate("window._sleep")) if "snake" in x or "daimon" in x])
            await pg.evaluate("G.data.wx=0; G.data.wy=0; G.data.clock=4; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
            await pg.wait_for_timeout(2500); await pg.wait_for_function("game.scene.isActive('Farm') && game.scene.getScene('Farm').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
            lbl = await pg.evaluate("game.scene.getScene('Farm').targets.map(t=>typeof t.label==='string'?t.label:'').filter(l=>/daimon/.test(l))"); print(" at the granary:", lbl)
            if not lbl: bad.append("no daimon at the farm")
            await pg.evaluate("G.addItem('Wine',1); game.scene.getScene('Farm').daimonPour()")
            print(" poured:", await log(pg, 1))
            c = await pg.evaluate("(()=>{ const s=game.scene.getScene('Farm'); const im=s.children.list.find(o=>o.texture?.key==='daimon'); if (im) { s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(im.x, im.y); } return !!im; })()"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=SHOT + "terata_daimon.png")
            if not c: bad.append("no daimon sprite")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
