"""The dead and the Chthonic Arts. Sections (args): sheet, calm, befriend, arts, bound, beings, melinoe.
sheet: the new beings drawn (skiophos, melankyos, melinoe) beside the eidolon, at 6x (chthonic_sheet.png).
calm: aggressionRoll on a night eidolon, 300 tries (how often it comes at you now).
befriend: a shade's name and words (E), an offering of honey (it knows you, it's at peace with you), melikraton.
arts: each of the five rites performed for real (three Spaces) with Aretai 12: Speak with the Dead (a shade at
  night), Spirit Guidance (it goes to rest; the place is laid), Soul Binding (a willing shade; bound to you),
  Ancestral Communion (in the House), Raise Corpse (a fresh kill). Plans shown when not possible (no shade; unwilling).
bound: a bound shade walking with you at night, driving off a charging wolf; a raised boar pulling one down.
beings: a skiophos leading toward deep water; befriended, leading to grave goods; Hecate's hounds as a pack.
melinoe: Melinoe at a mountain crossroads: facing her (Pneuma), an offering, learning Soul Binding and Raise Corpse."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U, opts
SHOT = "/home/claude/test/"
CLEAR = f"""(()=>{{const s={Wd}; for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }}
  for(const g of [...s.ways]) s.dropWay(g); s.wayT=9999; s.invuln=999; G.data.fatigue=0; s.arrivals=[]; s.trackT=999; G.data.boundShade=null; G.data.risen=null; }})()"""
log = lambda pg, pat: pg.evaluate(f"window._log.filter(t=>/{pat}/.test(t)).slice(-1)[0] ?? '(none)'")
GHOST = f"""((x,y)=>{{const s={Wd}; const a=new window.Animal(s,'eidolon',x,y,new Phaser.Geom.Rectangle(x-40,y-30,80,60)); s.animals.push(a); a.state='idle'; a.timer=99; a.rolled=true; s.shadeTick(); return a.shade; }})"""

async def perform(pg, name):
    await pg.evaluate(f"{U}.closeTalk(); {U}.openArts()"); await pg.wait_for_timeout(150)
    await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith({name!r})).fn()"); await pg.wait_for_timeout(150)
    plan = await pg.evaluate(f"{U}.talkLast.text")
    o = await opts(pg)
    if "Perform the rite now" not in o: return "CAN'T: " + [l for l in plan.split("\n") if l.startswith("Not here")][0] if "Not here" in plan else "CAN'T: " + o
    await pg.evaluate(f"{U}.talkOpts.find(o=>o.label==='Perform the rite now').fn()")
    for _ in range(80):
        st = await pg.evaluate(f"{U}.ritual ? ({U}.ritual.results.length === {U}.ritual.step && {U}.ritual.t > 0.3 ? 'wait' : 'busy') : 'done'")
        if st == "done": break
        if st == "wait": await pg.keyboard.press("Space")
        await pg.wait_for_timeout(350)
    return (await pg.evaluate(f"{U}.talkLast.title + ' :: ' + {U}.talkLast.text")).replace("\n", " ")

async def main():
    which = sys.argv[1:] or ["sheet", "calm", "befriend", "arts", "bound", "beings", "melinoe", "ancestors"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 4, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate(CLEAR)
        await pg.evaluate(f"(()=>{{ window.Animal = window.Animal || {Wd}.animals.constructor; G.data.clock=G.daylight+3; G.data.currencies.Pathos=20; G.essence={{...G.essenceMax}}; }})()")
        if "sheet" in which:
            await pg.evaluate("""(()=>{ const cv=document.createElement('canvas'); cv.width=4*16*2*6; cv.height=16*6; cv.id='sheet'; cv.style='position:fixed;left:0;top:0;z-index:99;background:#3a4a3a;image-rendering:pixelated';
              const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; let x=0;
              for (const k of ['eidolon','skiophos','melankyos','melinoe']) for (const f of [0,1]) { const t=game.textures.get(k), fr=t.get(f), src=t.getSourceImage(); c.drawImage(src, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, x, 0, fr.cutWidth*6, fr.cutHeight*6); x+=16*6; }
              document.body.appendChild(cv); })()""")
            await pg.locator("#sheet").screenshot(path=SHOT + "chthonic_sheet.png")
            await pg.evaluate("document.getElementById('sheet').remove()")
        if "calm" in which:
            n = await pg.evaluate(f"""(()=>{{const s={Wd}; s.player.setPosition(10*16,15*16); let c=0; for(let i=0;i<300;i++){{ const a=new window.Animal(s,'eidolon',10*16+40,15*16,new Phaser.Geom.Rectangle(0,0,10,10)); s.animals.push(a); if(s.aggressionRoll(a)) c++; a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} return c; }})()""")
            print(f"a night eidolon comes at you {n/3:.0f}% of the time (Aretai 3, no charms)", flush=True)
            await pg.evaluate(CLEAR)
        if "befriend" in which:
            await pg.evaluate(f"{Wd}.player.setPosition(10*16, 15*16)")
            name = await pg.evaluate(f"{GHOST}(10*16+20, 15*16)")
            await pg.wait_for_timeout(300)
            print("the shade is", name, "| prompt:", await pg.evaluate(f"{Wd}.current?.label"), flush=True)
            await pg.evaluate(f"{Wd}.current.act()"); await pg.wait_for_timeout(200)
            print("talk:", await pg.evaluate(f"{U}.talkLast.title + ' / ' + {U}.talkLast.sub + ' / ' + {U}.talkLast.text"), flush=True)
            await pg.evaluate("G.addItem('Honey', 2); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Honey')")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.shadeTalk(s.animals.find(a=>a.shade==='{name}')); }})()")
            print("options:", await opts(pg), flush=True)
            await pg.evaluate(f"{U}.talkOpts.find(o=>/Give/.test(o.label)).fn()"); await pg.wait_for_timeout(150)
            print("gift:", await pg.evaluate(f"{U}.talkLast.text"), "| appeased:", await pg.evaluate(f"{Wd}.animals.find(a=>a.shade==='{name}').appeased"), flush=True)
            await pg.evaluate(f"{U}.closeTalk()"); await pg.evaluate(CLEAR)
        if "arts" in which:
            await pg.evaluate("G.data.arts.push('speak','guide','binding','raise','ancestors'); for (const k of Object.keys(G.data.aretai)) G.data.aretai[k]=12; G.data.silver=50; for (const [k,n] of [['Asphodel',6],['Honey',4],['Wine',3],['Torch',1],['Vase',2],['Obsidian',2],['Laurel',2],['dish_etnos',2]]) G.addItem(k,n)")
            await pg.evaluate(f"{Wd}.player.setPosition(10*16, 15*16)")
            print("speak, no shade:", await perform(pg, "Speak with the Dead"), flush=True)
            name = await pg.evaluate(f"{GHOST}(10*16+24, 15*16)")
            print("speak:", (await perform(pg, "Speak with the Dead"))[:500], flush=True)
            print("  friend:", await pg.evaluate(f"(()=>{{const s={Wd}; return s.shadeFriend(s.animals.find(a=>a.shade==='{name}'));}})()"), flush=True)
            # binding an unwilling (fresh) shade is refused; a willing one works
            n2 = await pg.evaluate(f"{GHOST}(10*16-24, 15*16)")
            await pg.evaluate(f"(()=>{{const s={Wd}; for(const a of s.animals) if(a.shade==='{name}') a.sprite.setPosition(10*16+200, 15*16); }})()")
            print("binding a stranger:", await perform(pg, "Soul Binding"), flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.animals.find(a=>a.shade==='{n2}'); s.addShadeFriend(a, 3); }})()")
            r = await perform(pg, "Soul Binding"); print("binding willing:", r[:300], flush=True)
            print("  choices:", await opts(pg), flush=True)
            await pg.evaluate(f"{U}.talkOpts.find(o=>/yourself/.test(o.label))?.fn()"); await pg.wait_for_timeout(150)
            print("  bound:", await pg.evaluate(f"{U}.talkLast.text"), "|", await pg.evaluate("JSON.stringify(G.data.boundShade)"), flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; for(const a of s.animals) if(a.shade==='{name}') a.sprite.setPosition(10*16+24, 15*16); }})()")
            r = await perform(pg, "Spirit Guidance"); print("guidance:", r[:400], flush=True)
            await pg.wait_for_timeout(3000)
            print("  laid here:", await pg.evaluate(f"{Wd}.laidHere()"), flush=True)
            # Raise: a fresh boar kill.
            await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.makeCreature('boar', 10*16+20, 15*16); s.kill(a); }})()"); await pg.wait_for_timeout(900)
            r = await perform(pg, "Raise Corpse"); print("raise:", r[:300], "| risen:", await pg.evaluate("JSON.stringify(G.data.risen)"), flush=True)
            await pg.evaluate(f"{U}.closeTalk()")
        if "bound" in which:
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"(()=>{{ G.data.boundShade={{name:'Kleon', willing:true, to:'self', since:G.dayNumber}}; G.data.risen={{kind:'boar', until:G.absHour+24}}; const s={Wd}; s.player.setPosition(10*16,15*16); }})()")
            await pg.wait_for_timeout(800)
            print("with you:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.bound).map(a=>a.kind+':'+(a.shade||''))"), flush=True)
            await pg.screenshot(path=SHOT + "chthonic_bound.png")
            await pg.evaluate(f"(()=>{{const s={Wd}; const w=s.makeCreature('wolf', 10*16+90, 15*16); w.charge(20); }})()")
            await pg.wait_for_timeout(4000)
            print("wolf:", await log(pg, "shade of Kleon|thing you raised"), "| wolf state:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='wolf').map(a=>a.state+':'+a.hp)"), flush=True)
            await pg.evaluate("G.data.risen.until=G.absHour-1"); await pg.wait_for_timeout(400)
            print("its day over:", await log(pg, "heap of dust"), flush=True)
            await pg.evaluate("G.data.clock=5"); await pg.wait_for_timeout(400)
            print("by day, with you:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.bound).length"), flush=True)
            await pg.evaluate(f"G.data.clock=G.daylight+3"); await pg.evaluate(CLEAR)
        if "beings" in which:
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(10*16,15*16); const o=s.objLayer(); for(let y=12;y<19;y++) for(let x=22;x<28;x++) o.putTileAt(20,x,y); }})()")
            await pg.evaluate(f"(()=>{{const s={Wd}; const a=new window.Animal(s,'skiophos',10*16+40,15*16,new Phaser.Geom.Rectangle(0,0,600,400)); s.animals.push(a); }})()")
            x0 = await pg.evaluate(f"{Wd}.animals.find(a=>a.kind==='skiophos').sprite.x"); await pg.wait_for_timeout(3000)
            print("the light:", await log(pg, "pale light|skiophos"), "| moved", round(await pg.evaluate(f"{Wd}.animals.find(a=>a.kind==='skiophos').sprite.x") - x0), "px (deep water is east)", flush=True)
            await pg.screenshot(path=SHOT + "chthonic_wisp.png")
            await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.animals.find(a=>a.kind==='skiophos'); s.shadeTick(); s.addShadeFriend(a,2); a.rolled=false; const g=s.wispGoal(a); s.player.setPosition(g[0]-6,g[1]); a.sprite.setPosition(g[0],g[1]); }})()")
            await pg.wait_for_timeout(800)
            print("befriended light:", await log(pg, "drowned took with them"), flush=True)
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.rec.crossroads=true; const R=Math.random; Math.random=()=>0.01; try {{ s.rollNightThings(); }} finally {{ Math.random=R; }} }})()")
            print("hounds:", await log(pg, "Hecate's hounds"), "| pack:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='melankyos').map(a=>(a.pack||[]).length)"), flush=True)
            await pg.evaluate(CLEAR)
        if "melinoe" in which:
            await pg.evaluate(f"(()=>{{const s={Wd}; s.rec.crossroads=true; s.melinoeComes(); s.player.setPosition(20*16+34, 15*16+40); }})()"); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=SHOT + "chthonic_melinoe.png")
            await pg.evaluate("G.data.aretai.Pneuma=40; G.data.arts=G.data.arts.filter(a=>a!=='binding'&&a!=='raise'); G.addItem('dish_hecate',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='dish_hecate')")
            await pg.evaluate(f"{Wd}.melinoeTalk()"); await pg.wait_for_timeout(150)
            print("faced:", await pg.evaluate(f"{U}.talkLast.text"), "|", await opts(pg), flush=True)
            await pg.evaluate(f"{U}.talkOpts.find(o=>/Offer/.test(o.label)).fn()"); await pg.wait_for_timeout(100)
            print("offered:", await pg.evaluate(f"{U}.talkLast.text"), flush=True)
            await pg.evaluate("G.data.arts.push('speak')")
            await pg.evaluate(f"{U}.talkOpts.find(o=>/bound/.test(o.label)).fn()"); await pg.wait_for_timeout(100)
            print("binding:", await pg.evaluate(f"{U}.talkLast.text"), flush=True)
            await pg.evaluate("G.data.favor.Hecate=4")
            await pg.evaluate(f"{U}.talkOpts.find(o=>/forbidden/.test(o.label)).fn()"); await pg.wait_for_timeout(100)
            print("forbidden:", await pg.evaluate(f"{U}.talkLast.text"), "| arts:", await pg.evaluate("G.data.arts"), flush=True)
            await pg.evaluate(f"{U}.closeTalk(); G.data.clock=5"); await pg.wait_for_timeout(2200)
            print("at dawn she is gone:", await pg.evaluate(f"!{Wd}.melinoe"), flush=True)
        if "ancestors" in which:
            await pg.evaluate("G.data.arts.push('ancestors'); for (const k of Object.keys(G.data.aretai)) G.data.aretai[k]=12; for (const [k,n] of [['Wine',2],['Laurel',2],['dish_etnos',1]]) G.addItem(k,n); G.data.currencies.Pathos=10")
            await pg.evaluate(f"{U}.closeTalk(); {Wd}.goTo('House')"); await pg.wait_for_timeout(3500)
            Ho = "game.scene.getScene('House')"
            await pg.wait_for_function(f"{Ho}.scene.isActive() && {Ho}.player", timeout=60000)
            print("ancestors:", (await perform(pg, "Ancestral Communion"))[:600], flush=True)
            print("  blessed:", await pg.evaluate("G.blessed('ancestors')"), flush=True)
        print("errors:", errs[:3], flush=True)
        await b.close()
asyncio.run(main())
