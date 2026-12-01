# Rare stones and the caves: tests/stones.py [cave] [veins] [sheet] [uses] [rites] [wild]
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"; C = "game.scene.getScene('Cave')"
ARGS = sys.argv[1:] or ["cave", "veins", "sheet", "uses", "rites", "wild"]
log = lambda pg: pg.evaluate("(window._log||[]).slice(-3).join(' | ')")
async def into_cave(pg, ctype, level=1):
    await pg.evaluate(f"G.data.anchors.cave='1,0'; G.data.caves['1,0']={{type:'{ctype}',boss:'appeased',hoard:false,mined:{{}}}}; G.addItem('Torch',3); G.data.cave={{key:'1,0',level:{level}}}; G.data.torchLit=true; G.data.entry=''; G.data.px=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('Cave')")
    for _ in range(40):
        if await pg.evaluate(f"game.scene.isActive('Cave') && !!{C}.player && {C}.cameras.main.fadeEffect && !{C}.cameras.main.fadeEffect.isRunning"): break
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 1, 0)
        await pg.evaluate("window._log=window._log||[]; 0")
        if "cave" in ARGS:
            for ct in ["common", "sacred", "chthonic"]:
                for lv in [1, 2]:
                    await into_cave(pg, ct, lv)
                    await pg.screenshot(path=f"/home/claude/test/stones_cave_{ct}{lv}.png")
                    # the whole level without the dark, to see the layout
                    await pg.evaluate(f"(()=>{{const s={C}; s.dark.setVisible(false); const cam=s.cameras.main; cam.stopFollow(); cam.setZoom(1); cam.centerOn(20*16, 15*16); }})()")
                    await pg.wait_for_timeout(500)
                    await pg.screenshot(path=f"/home/claude/test/stones_cavemap_{ct}{lv}.png")
                    await pg.evaluate(f"(()=>{{const s={C}; const cam=s.cameras.main; cam.setZoom(3); cam.centerOn(s.player.x, s.player.y+90); }})()")
                    await pg.wait_for_timeout(400)
                    await pg.screenshot(path=f"/home/claude/test/stones_cavelit_{ct}{lv}.png")
                    veins = await pg.evaluate(f"(()=>{{const s={C}, n={{}}; s.objects.forEachTile(t=>{{ if (t.index>=51&&t.index<=56||t.index===23) n[t.index]=(n[t.index]||0)+1; }}); return JSON.stringify(n);}})()")
                    stal = await pg.evaluate(f"(()=>{{let n=0; {C}.objects.forEachTile(t=>{{ if(t.index===49) n++; }}); return n;}})()")
                    print(ct, lv, "veins", veins, "stalagmites", stal)
        SEL = lambda item: f"G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='{item}')"
        if "veins" in ARGS:
            # each vein in front of you, struck with the mattock (and once without)
            await into_cave(pg, "chthonic", 2)
            await pg.evaluate(f"G.addItem('mattock',1); {SEL('mattock')}; G.data.torchLit=true")
            for name, tile in [("lead",51),("silver",52),("crystal",53),("sulphur",54),("electrum",55),("obsidian",56)]:
                await pg.evaluate(f"(()=>{{const s={C}; const [tx,ty]=s.playerTile(); s.objects.putTileAt({tile}, tx, ty+1); s.facing=0; s.cursorMode=false; s.mouseIn=false; G.essence={{...G.essenceMax}}; G.data.fatigue=0; }})()")
                if name == "lead":
                    await pg.evaluate(f"G.data.selected=-1; {C}.useItem()"); print(" bare hands:", await log(pg)); await pg.evaluate(SEL('mattock'))
                before = await pg.evaluate("G.count('" + {"lead":"Lead","silver":"NativeSilver","crystal":"RockCrystal","sulphur":"Sulphur","electrum":"Electrum","obsidian":"Obsidian"}[name] + "')")
                await pg.evaluate(f"{C}.useItem()"); await pg.wait_for_timeout(150)
                print(f" {name}:", (await pg.evaluate("window._log.slice(-1)[0]"))[:170])
            await pg.evaluate(f"(()=>{{const s={C}; const [tx,ty]=s.playerTile(); s.objects.putTileAt(49, tx, ty+1); }})()")
            await pg.evaluate(f"{C}.useItem()"); print(" stalagmite:", (await pg.evaluate("window._log.slice(-1)[0]"))[:120])
            await pg.evaluate("game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')"); await pg.wait_for_timeout(6000)
        if "sheet" in ARGS:
            await pg.evaluate("""(()=>{ const ids=['RockCrystal','Sulphur','Lead','NativeSilver','Electrum','Marble','Coral','Salt','BlackMirror','SeerCrystal','LeadShot','CurseTablet','CoralAmulet','Obsidian','SilverDagger'];
              const cv=document.createElement('canvas'); cv.id='sheet'; cv.width=ids.length*72; cv.height=150; cv.style='position:fixed;left:0;top:0;z-index:99;background:#2a1d14;image-rendering:pixelated';
              const g=cv.getContext('2d'); g.imageSmoothingEnabled=false; const tex=game.textures.get('items');
              ids.forEach((id,i)=>{ const f=tex.get(id); if(!f) return; g.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, i*72+4, 4, 64, 64); });
              const t=game.textures.get('tiles').getSourceImage(); [47,48,49,50,51,52,53,54,55,56,57,58,59,21,22].forEach((k,i)=>g.drawImage(t, k*16, 0, 16, 16, i*72+4, 80, 64, 64));
              document.body.appendChild(cv); })()""")
            await pg.locator("#sheet").screenshot(path="/home/claude/test/stones_sheet.png")
            await pg.evaluate("document.getElementById('sheet').remove()")
        if "uses" in ARGS:
            P = "game.scene.getScenes(true).find(s=>s.useNow)"
            await pg.evaluate("for (const [k,n] of [['BlackMirror',1],['SeerCrystal',1],['Sulphur',2],['CurseTablet',1],['CoralAmulet',1],['Marble',3],['Sling',1],['LeadShot',3]]) G.addItem(k,n); G.data.aretai.Gnosis=40")
            await pg.evaluate(f"G.data.clock=10; {SEL('BlackMirror')}; {P}.useNow()"); print(" mirror by day:", await log(pg))
            await pg.evaluate(f"G.data.clock=G.daylight+2; {P}.useNow()"); print(" mirror at night:", (await pg.evaluate("window._log.slice(-1)[0]"))[:260])
            await pg.evaluate(f"{P}.useNow()"); print(" again:", (await pg.evaluate("window._log.slice(-1)[0]"))[:100])
            await pg.evaluate(f"G.data.clock=10; {SEL('SeerCrystal')}; {P}.useNow()"); print(" crystal by day:", (await pg.evaluate("window._log.slice(-1)[0]"))[:260])
            await pg.evaluate(f"G.data.clock=G.daylight+2; {Wd}.makeCreature('eidolon', {Wd}.player.x+60, {Wd}.player.y); {Wd}.animals.slice(-1)[0].appeased=true; {SEL('Sulphur')}; {P}.useNow()")
            print(" sulphur:", (await pg.evaluate("window._log.slice(-1)[0]"))[:220], "| pure:", await pg.evaluate("G.songOn('pure')"), "| ghost state:", await pg.evaluate(f"{Wd}.animals.slice(-1)[0].state"))
            await pg.evaluate(f"{Wd}.rec.crossroads=false; {Wd}.rec.graveyard=false; {SEL('CurseTablet')}; {P}.useNow()"); print(" curse, no dead:", (await pg.evaluate("window._log.slice(-1)[0]"))[:120])
            await pg.evaluate(f"{Wd}.rec.crossroads=true; {P}.useNow()"); print(" curse at a crossroads:", (await pg.evaluate("window._log.slice(-1)[0]"))[:200], "| ambush x", await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.ambushChance; G.data.blessings.curse=-1; const b=s.ambushChance; G.bless('curse',10); return b? (a/b).toFixed(2) : 'n/a (no road)';}})()"))
            await pg.evaluate(f"{Wd}.rec.crossroads=false")
            # coral against a god's trouble: 20 troubles, how many turned aside
            turned = await pg.evaluate(f"""(()=>{{ const s={Wd}; let n=0; const t0=s.trouble.bind(s); s.trouble=()=>{{}}; const dv=G.data.divine; const god=['Zeus','Hermes','Hera','Demeter','Artemis','Hephaestus','Apollo','Athena','Ares','Poseidon','Dionysus','Aphrodite'].find(g=>s.inDomain(g)); G.data.songBuff.ward=-1;
               for (let i=0;i<20;i++) {{ const before=window._log.length; dv.troubles=[god]; s.divineT=0; s.divineTick(0.016); if (window._log.slice(before).some(l=>/coral/.test(l))) n++; }} s.trouble=t0; return n; }})()""")
            print(" coral turned aside", turned, "of 20 troubles")
            # lead shot loosed with the sling at a deer
            await pg.evaluate(f"{SEL('Sling')}"); rh = await pg.evaluate(f"JSON.stringify({Wd}.rangedHeld())"); print(" sling loads:", rh)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.makeCreature('deer', s.player.x+50, s.player.y); const d=s.animals.slice(-1)[0]; d.appeased=true; d.hp=4; window._deer=d; s.land(d.sprite.x, d.sprite.y, 'LeadShot'); }})()")
            print(" lead shot hit:", await log(pg), "| deer hp", await pg.evaluate("window._deer.hp"))
            # the marble altar at home
            await pg.evaluate("G.data.scene='House'; game.scene.getScenes(true).find(s=>s.goTo).goTo('House')"); await pg.wait_for_timeout(5000)
            await pg.evaluate(f"{U}.openAltar('home')"); print(" altar opts:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"))
            await pg.evaluate(f"{U}.talkOpts.find(o=>/marble/.test(o.label)).fn()"); print(" marble:", (await pg.evaluate(f"{U}.talkLast.text"))[:240])
            await pg.evaluate(f"{U}.closeTalk(); G.data.favor.Zeus=3; G.data.devotion.Zeus=3; G.data.prayedDay=-1; {U}.openAltar('home'); {U}.talkOpts[0].fn()"); await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Zeus')).fn()")
            print(" pray past +3:", (await pg.evaluate(f"{U}.talkLast.text")).split(chr(10))[-1], "| Zeus", await pg.evaluate("G.favor('Zeus')"))
            await pg.evaluate(f"{U}.closeTalk(); game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')"); await pg.wait_for_timeout(5000)
        if "rites" in ARGS:
            await pg.evaluate("G.data.arts.includes('crop')||G.data.arts.push('crop'); G.addItem('Salt',2); G.addItem('Marble',1)")
            await pg.evaluate(f"{U}.closeTalk(); {U}.openArts()"); await pg.wait_for_timeout(150)
            await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Crop Blessing')).fn()"); await pg.wait_for_timeout(150)
            o = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print(" crop options:", [x for x in o if "Lay in" in x])
            t0 = await pg.evaluate(f"{U}.talkLast.text"); 
            await pg.evaluate(f"{U}.talkOpts.find(o=>/Lay in salt/.test(o.label)).fn()"); await pg.wait_for_timeout(150)
            t1 = await pg.evaluate(f"{U}.talkLast.text")
            import re
            print(" checks before:", re.findall(r"CR \d+|need \d+|\d+ or less", t0)[:4], "after:", re.findall(r"CR \d+|need \d+|\d+ or less", t1)[:4])
            print(" plan lines with salt:", [l for l in t1.split(chr(10)) if "alt" in l][:3])
            await pg.evaluate(f"{U}.closeTalk()")
            # wonders: obsidian for Keen Edge
            await pg.evaluate("G.data.wonders.known.includes('keen')||G.data.wonders.known.push('keen'); G.addItem('Obsidian',1)")
            for have in [False, True]:
                if not have: await pg.evaluate("G.removeItem('Obsidian', G.count('Obsidian'))")
                else: await pg.evaluate("G.addItem('Obsidian',1)")
                r = await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(x=>x.wonderCtx); const p=window.UIScene.wonderPlan(window.WONDERS.keen, s.wonderCtx('home'), ''); return JSON.stringify({bonus:p.bonus, conds:p.conds.map(c=>c.label+' '+c.n), comps:p.comps}); })()")
                print(" keen edge", "with obsidian:" if have else "without:", r)
        if "wild" in ARGS:
            for terr in [11, 9, 7]:
                kinds = await pg.evaluate(f"(()=>{{ const F=window.FORAGE; return Object.values(F).filter(f=>f.terrains.includes({terr}) && ['obsidian','marble','sulphur','salt','crystal'].includes(f.id)).map(f=>f.id).join(',');}})()")
                print(f" terrain {terr} outcrops:", kinds)
            await pg.evaluate("G.data.lore.tier.obsidian=1; G.data.lore.tier.sulphur=1")
            print(" lore:", await pg.evaluate("['crystal','sulphur','lead','silver','electrum','marble','coral','salt'].map(k=>LORE_NAME(k)).join(', ')") if False else "")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
