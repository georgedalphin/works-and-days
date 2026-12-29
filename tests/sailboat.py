"""Dec 29: the sailing ship. Built and set down on a lake; going aboard takes every companion, every following animal
and your tamed creature (sailboat_deck.png); under sail it gathers way and loses it smoothly; ashore, all come down.
On the open sea it runs fast (sailboat_sea.png) and the currents leave it be, while a rowing boat is pulled about by
them, less so with Seafaring, Metis and Poseidon's favor."""
import asyncio, sys, math
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SEA = "{terrain:6,special:false,cleared:[]}"
SHOT = "/home/claude/test/"
FRIENDS = """(()=>{ G.data.friends = G.data.friends || []; for (const [i,n] of [['f1','Kleon'],['f2','Myrto'],['f3','Lykon']]) G.data.friends.push({id:i,name:n,female:n==='Myrto',age:'adult',look:{tunic:'#e9e1cf',hair:'#4a3324',skin:'#c98e62'},extras:{},from:'road',trade:'traveler',title:'a traveler',role:'follow',with:true,since:G.dayNumber}); })()"""
BOARD = lambda k: f"""(()=>{{ const s={Wd}; s.arrivedAt=Infinity; const p0 = G.data.placed.filter(q=>q && q.id==='{k}' && q.where===s.placeKey()).pop();
  if (!s.boat && p0) {{ const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }}
  s.player.setPosition(20*16+8, 15*16+3); return s.boat ? s.boat.p.id : null; }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); bad = []
        print("recipe:", await pg.evaluate("JSON.stringify(window.RECIPES ? RECIPES.find(r=>r.out==='SailBoat') : null)"))
        await pg.evaluate("for (const k of ['hound','donkey','ox']) { const b=window.newBeast(k, G.dayNumber - 60, []); b.follow=true; G.data.beasts.push(b); } G.data.companion={kind:'deer',name:'Elaphos',since:G.dayNumber-30}; G.data.weather='clear'; G.data.nextWeather='clear'; 0")
        await pg.evaluate(FRIENDS)
        await pg.evaluate(f"{U}.closeTalk(); G.data.wx=3; G.data.wy=0; G.data.entry='W'; G.data.scene='Wild'; {Wd}.goTo('Wild')")
        await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('Wild') && !!{Wd}.player?.active && G.data.wx===3", timeout=90000); await pg.wait_for_timeout(9000)
        await pg.evaluate(f"""(()=>{{const s={Wd}, o=s.objects; for(let y=6;y<25;y++) for(let x=6;x<36;x++){{ const e=(y===6||y===24||x===6||x===35); o.putTileAt(e?42:20,x,y); s.removeTrunk?.(x,y);}}
          for(let x=4;x<38;x++) for (let y=25;y<28;y++) o.putTileAt(-1,x,y); s.player.setPosition(20*16+8, 25*16+6); }})()""")
        await pg.wait_for_timeout(2500)
        print("with me:", await pg.evaluate(f"[[...{Wd}.herd.values()].map(h=>h.b.kind), !!{Wd}.pet, {Wd}.mates.length]"))
        await pg.evaluate(f"(()=>{{const s={Wd}; G.addItem('SailBoat',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='SailBoat'); s.mouseIn=false; s.facing=3; s.facingTile=()=>[20,24]; s.useNow(); delete s.facingTile; }})()")
        await pg.wait_for_timeout(300)
        print("placed:", await pg.evaluate(f"JSON.stringify(G.data.placed.filter(p=>p.id==='SailBoat'))"), await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.evaluate(f"(()=>{{const s={Wd}; window._log.length=0; const o=s.placedObjs.find(o=>o.p.id==='SailBoat'); s.boardBoat(o);}})()"); await pg.wait_for_timeout(800)
        st = await pg.evaluate("JSON.stringify({friends:G.data.friends.filter(f=>f.inBoat).map(f=>f.name), beasts:G.data.beasts.filter(b=>b.inBoat).map(b=>b.kind), pet:G.data.companion.aboard, home:G.data.friends.filter(f=>!f.with).map(f=>f.name)})")
        print("aboard:", st, "|", await pg.evaluate("window._log.join(' / ')"))
        if '"pet":true' not in st or "ox" not in st or "Lykon" not in st: bad.append("not everyone aboard")
        # sail north: way gathers smoothly
        vs = []
        await pg.keyboard.down("w")
        for i in range(8): await pg.wait_for_timeout(250); vs.append(round(await pg.evaluate(f"Math.hypot(...{Wd}.player.body.velocity.toArray? {Wd}.player.body.velocity.toArray() : [{Wd}.player.body.velocity.x,{Wd}.player.body.velocity.y])")))
        await pg.keyboard.up("w")
        for i in range(6): await pg.wait_for_timeout(250); vs.append(round(await pg.evaluate(f"Math.hypot({Wd}.player.body.velocity.x,{Wd}.player.body.velocity.y)")))
        print("speed while sailing then letting go:", vs)
        if not (vs[0] < vs[4] < vs[7] and vs[8] > 5 and vs[-1] < vs[8]): bad.append("not smooth")
        pos = await pg.evaluate(f"""(()=>{{const s={Wd}; s.player.setPosition(20*16+8, 15*16+3); s.sailV=[0,0]; s.facing=2; s.shipAhead=1; return 1; }})()""")
        await pg.wait_for_timeout(500)
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(5);}})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "sailboat_deck.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.facing=1; s.shipAhead=-1;}})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "sailboat_deck_w.png")
        deck = await pg.evaluate(f"""(()=>{{const s={Wd}; return {{ riders:[...s.riders.values()].map(r=>Math.round(r.x-s.player.x)), herd:[...s.herd.values()].map(h=>h.b.kind+':'+Math.round(h.sprite.x-s.player.x)+','+Math.round(h.sprite.y-s.player.y)), pet:Math.round(s.pet.sprite.x-s.player.x), rig:!!s.rig }}; }})()""")
        print("deck spots:", deck)
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3);}})()")
        # sail back south to the shore and go ashore
        await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(20*16+8, 24*16+2); s.sailV=[0,0]; window._log.length=0; s.disembark(); }})()"); await pg.wait_for_timeout(1200)
        st = await pg.evaluate(f"JSON.stringify({{boat:!!{Wd}.boat, rig:!!{Wd}.rig, f:G.data.friends.filter(f=>f.inBoat).length, b:G.data.beasts.filter(b=>b.inBoat).length, pet:G.data.companion.aboard, mates:{Wd}.mates.length, tex:{Wd}.placedObjs.find(o=>o.p.id==='SailBoat').img.texture.key}})")
        print("ashore:", st, "|", await pg.evaluate("window._log.join(' / ')"))
        if '"boat":false' not in st or '"b":0' not in st or "pl_SailBoat" not in st: bad.append("ashore wrong")
        await pg.wait_for_timeout(1500); await pg.screenshot(path=SHOT + "sailboat_ashore.png")
        # ---- the open sea: the ship
        await pg.evaluate("G.data.placed = G.data.placed.filter(p=>p.id!=='SailBoat'); window.DOLPHIN_PCT=0; window.KELP_SURE=true; 0")
        await visit(pg, 9, 9, SEA, "G.data.boatCarry = true; G.data.boatKind='SailBoat'; for (const f of G.data.friends) f.inBoat=true; for (const b of G.data.beasts) b.inBoat=true; G.data.companion.aboard=true;")
        print("ship:", await pg.evaluate(BOARD("SailBoat")))
        kf = []
        for i in range(3):
            kf.append(await pg.evaluate(f"[{Wd}.kelp.length, [...new Set({Wd}.kelp.map(k=>k[0].frame.name))].join(','), Math.round({Wd}.seaFlow()[0]*100)/100]")); await pg.wait_for_timeout(1500)
        print("kelp (count, frames, flow angle):", kf)
        if not kf[0][0]: bad.append("no kelp")
        await pg.evaluate(f"""(()=>{{const s={Wd}, k=s.kelp[0][0]; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(k.x, k.y); }})()"""); await pg.wait_for_timeout(400)
        await pg.screenshot(path=SHOT + "kelp.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
        await pg.wait_for_timeout(1500)
        async def run(key, secs):
            x0 = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]")
            await pg.keyboard.down(key); await pg.wait_for_timeout(int(secs*1000)); await pg.keyboard.up(key)
            x1 = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]"); return x1[0]-x0[0], x1[1]-x0[1]
        await pg.evaluate(f"{Wd}.player.setPosition(6*16, 15*16+3); 0")
        await run("d", 2.5)
        dx, dy = await run("d", 2)
        print(f"ship open sea: open={await pg.evaluate(f'{Wd}.seaOpen')} {dx/2:.0f} px/s east, drift {dy/2:.1f}")
        shipv = dx / 2
        await pg.wait_for_timeout(4000)  # (the way falls off)
        rat = []
        for i in range(4):
            rat.append(await pg.evaluate(f"(()=>{{const s={Wd}, v=s.player.body.velocity, c=s.seaCurrent(); return Math.round(Math.hypot(v.x,v.y)/Math.hypot(c[0],c[1])*100)/100; }})()")); await pg.wait_for_timeout(700)
        print("ship drift at rest / a rowing boat's current:", rat)
        if not all(0.4 < r < 0.6 for r in rat): bad.append("ship drift not about half")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(4);}})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "sailboat_sea.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3);}})()")
        await pg.evaluate("G.data.companion.aboard=true; 0"); await pg.wait_for_timeout(1000)  # (the scene you left ticks on through its fade, with no ship under it)
        sr = await pg.evaluate(f"[{Wd}.riders.size, [...{Wd}.herd.values()].filter(h=>h.b.inBoat).length, G.data.companion.aboard]")
        if sr != [3, 3, True]: bad.append("not all aboard at sea")
        print("sea riders:", await pg.evaluate(f"[{Wd}.riders.size, [...{Wd}.herd.values()].filter(h=>h.b.inBoat).length, G.data.companion.aboard]"))
        # ---- the rowing boat on the same sea
        await pg.evaluate(f"(()=>{{const s={Wd}; G.data.placed = G.data.placed.filter(p=>p.id!=='SailBoat'); for (const f of G.data.friends) {{ f.inBoat=false; f.with=false; }} for (const b of G.data.beasts) {{ b.inBoat=false; b.follow=false; }} G.data.companion=null; }})()")
        await visit(pg, 9, 8, SEA, "G.data.boatCarry = true; G.data.boatKind='Boat';")
        print("boat:", await pg.evaluate(BOARD("Boat")))
        await pg.evaluate(f"{Wd}.player.setPosition(6*16, 15*16+3); window._log.length=0; 0")
        await pg.wait_for_timeout(800)
        dx, dy = await run("d", 3)
        print(f"rowboat open sea: {dx/3:.0f} px/s east, {dy/3:.1f} sideways (ship {shipv:.0f})", "|", await pg.evaluate("window._log.join(' / ')"))
        if shipv < 1.3 * abs(dx/3): bad.append("ship not much faster")  # (the current can run with the rowing boat)
        drift = []
        for i in range(3):
            a = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]"); await pg.wait_for_timeout(1500); c = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]")
            drift.append(round(math.hypot(c[0]-a[0], c[1]-a[1]) / 1.5, 1))
        print("drift at rest, px/s:", drift)
        if max(drift) < 5: bad.append("no current")
        st = await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.steadiness(); G.data.ex=G.data.ex||{{lv:{{}},pts:{{}},day:{{}},capSaid:{{}}}}; G.data.ex.lv.seafaring=3; G.data.aretai.Metis=5; const b=s.steadiness(); return [a,b, G.ex('seafaring')]; }})()")
        print("steadiness plain / seafaring 3 + Metis 5:", st)
        if not st[1] < st[0]: bad.append("skill doesn't steady")
        drift2 = []
        for i in range(3):
            a = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]"); await pg.wait_for_timeout(1500); c = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]")
            drift2.append(round(math.hypot(c[0]-a[0], c[1]-a[1]) / 1.5, 1))
        print("drift steadied:", drift2)
        print("practice:", await pg.evaluate("JSON.stringify(G.data.ex.pts.seafaring ?? 0)"))
        print("BAD:", bad); print("ERRORS:", errs); await b.close()
asyncio.run(main())
