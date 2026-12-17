"""Enclosures and the horse barn (Dec 17). On the farm: a fenced rectangle found on open ground (5x4 inside), one gap;
first without troughs (no room, the reason said), then a feed and a water trough (room 3: 18 open / 6); flockMax 9; nine
goats placed, the last three in the new enclosure and still in it after 8 s; the gap closed with a gate (still counts);
a second gap (no longer counts). The barn: placed, a horse left out in the wild, fiber left, a night, home at the barn.
Shots pens_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Fa = "game.scene.getScene('Farm')"
async def to_farm(pg):
    await pg.evaluate("(()=>{ G.data.scene='Farm'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('Farm'); })()")
    for _ in range(60):
        await pg.wait_for_timeout(300)
        if await pg.evaluate(f"game.scene.isActive('Farm') && !!{Fa}.player?.active"): break
    await pg.wait_for_timeout(1200)
PLACE = """(id, x, y) => { const s=game.scene.getScene('Farm'); const p={id, where:'farm', x, y}; G.data.placed.push(p); s.spawnPlaced(p); s.placedChanged(id, [x, y]); return p; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.data.clock = 3; })()")
        await to_farm(pg)
        print("start: penRoom", await pg.evaluate("G.data.penRoom"), "flockMax", await pg.evaluate("G.flockMax"))
        # find a 7x6 block of open ground (5x4 inside) away from the house and pen
        spot = await pg.evaluate(f"""(()=>{{ const s={Fa}, o=s.objects; const ok=(x,y)=>{{ const t=o.getTileAt(x,y)?.index??-1; return (t===-1||t===30) && !(x>=14&&x<=20&&y>=15&&y<=20) && !(x>=21&&x<=27&&y>=6&&y<=11) && !G.data.placed.some(p=>p.where==='farm'&&p.x===x&&p.y===y); }};
            for (let y0=4;y0<28;y0++) for (let x0=4;x0<40;x0++) {{ let good=true; for(let y=y0-1;y<y0+7&&good;y++) for(let x=x0-1;x<x0+8;x++) if(!ok(x,y)) {{good=false;break;}} if(good) return [x0,y0]; }} return null; }})()""")
        print("block at", spot); x0, y0 = spot
        ring = [(x, y0) for x in range(x0, x0 + 7)] + [(x, y0 + 5) for x in range(x0, x0 + 7)] + [(x0, y) for y in range(y0 + 1, y0 + 5)] + [(x0 + 6, y) for y in range(y0 + 1, y0 + 5)]
        gap = (x0 + 3, y0 + 5)
        await pg.evaluate("window._log = []; 0")
        for (x, y) in ring:
            if (x, y) == gap: continue
            await pg.evaluate(f"({PLACE})('Fence', {x}, {y})")
        print(" fenced, no troughs: room", await pg.evaluate("G.data.penRoom"), "| said:", await pg.evaluate("window._log.filter(t=>/won't hold|can hold/.test(t)).slice(-1)[0] ?? ''"))
        await pg.evaluate(f"({PLACE})('FeedTrough', {x0+1}, {y0+1})"); await pg.evaluate(f"({PLACE})('WaterTrough', {x0+5}, {y0+1})")
        r = await pg.evaluate("[G.data.penRoom, G.flockMax, window._log.slice(-1)[0]]"); print(" troughs in: room", r[0], "flockMax", r[1], "|", r[2])
        if r[0] != 3: bad.append(f"room {r[0]}, expected 3")
        # nine head
        await pg.evaluate("(()=>{ const N=['Ione','Kleo','Thalia','Rhode','Nysa','Melia','Phyllis','Doris','Aura']; while (G.data.goats.length < 9) { const n=N[G.data.goats.length]; G.data.goats.push({name:n, tint:0xffffff, affection:3, fed:true, pettedDay:-1, milkedDay:-1, sheep: G.data.goats.length%2===0, shornDay:0}); } })()")
        await pg.evaluate(f"{Fa}.scene.restart()"); await pg.wait_for_timeout(5000)
        ins = lambda: pg.evaluate(f"""(()=>{{ const s={Fa}, e=s.enclosures.find(e=>e.ok); return s.goats.map(({{a}},k)=>[k, e.tiles.some(([x,y])=>x===Math.floor(a.sprite.x/16)&&y===Math.floor(a.sprite.y/16))]); }})()""")
        a = await ins(); print(" in the new enclosure (index, inside):", a)
        if not all(v for k, v in a if k >= 6): bad.append("beasts 7-9 not in the enclosure")
        await pg.wait_for_timeout(8000)
        a2 = await ins(); print(" 8 s later:", a2)
        await pg.evaluate(f"(()=>{{ const s={Fa}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(2.5); s.cameras.main.centerOn({(x0+3.5)*16}, {(y0+3)*16}); }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/pens_enclosure.png")
        # the ways in: a gate in the gap (still the one way); a gate and a second gap (no); the gap blocked outside (no); no way in (no)
        room = lambda: pg.evaluate("G.data.penRoom")
        why = lambda: pg.evaluate(f"({Fa}.enclosures.find(e=>e.tiles.some(([x,y])=>x==={x0+2}&&y==={y0+2}))||{{}}).why || 'counts'")
        await pg.evaluate(f"({PLACE})('Gate', {gap[0]}, {gap[1]})"); print(" a gate in the gap:", await room(), "|", await why())
        if await room() != 3: bad.append("a gate as the one way in should count")
        await pg.wait_for_timeout(6000); a3 = await ins(); print("  with the gate, 6 s on, still inside:", [v for k, v in a3 if k >= 6])
        await pg.evaluate(f"(()=>{{ const s={Fa}; const o=s.placedObjs.find(o=>o.p&&o.p.id==='Fence'&&o.p.x==={x0}&&o.p.y==={y0+2}); s.pickUp(o); }})()"); await pg.wait_for_timeout(300)
        print(" gate and a gap:", await room(), "|", await why())
        if await room() != 0: bad.append("gate + gap should not count")
        await pg.evaluate(f"({PLACE})('Fence', {x0}, {y0+2})"); await pg.wait_for_timeout(200)
        await pg.evaluate(f"({PLACE})('WaterTrough', {gap[0]}, {gap[1]+1})"); await pg.wait_for_timeout(200)
        print(" a trough set just outside the gate:", await room(), "|", await why())
        if await room() != 0: bad.append("blocked gate should not count")
        await pg.evaluate(f"(()=>{{ const s={Fa}; s.pickUp(s.placedObjs.find(o=>o.p&&o.p.id==='WaterTrough'&&o.p.x==={gap[0]}&&o.p.y==={gap[1]+1})); }})()"); await pg.wait_for_timeout(300)
        print(" the trough taken away:", await room())
        await pg.evaluate(f"(()=>{{ const s={Fa}; s.pickUp(s.placedObjs.find(o=>o.p&&o.p.id==='Gate')); }})()"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"({PLACE})('Fence', {gap[0]}, {gap[1]})"); await pg.wait_for_timeout(200)
        print(" fenced all round, no way in:", await room(), "|", await why())
        if await room() != 0: bad.append("no way in should not count")
        print(" the pen's gate square:", await pg.evaluate(f"{Fa}.placeBlocked(21, 17)"))
        # the barn
        await pg.evaluate(f"({PLACE})('HorseBarn', {x0+10 if x0 < 30 else x0-8}, {y0+3})")
        await pg.evaluate("(()=>{ const b={id:'steedT', kind:'steed', name:'Aithe', since:1, follow:true, wait:{place:'Wild:7,3', x:300, y:200}}; G.data.beasts.push(b); })()")
        await pg.evaluate(f"(()=>{{ const s={Fa}; s.placedObjs.find(o=>o.p&&o.p.id==='HorseBarn').t.act(); }})()")
        print(" barn:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"))
        await pg.evaluate("G.addItem('Fiber', 5)"); await pg.evaluate(f"{U}.talkOpts.find(o=>/Leave fiber/.test(o.label)).fn()")
        print("  ", await pg.evaluate("window._log.slice(-1)[0]"))
        notes = await pg.evaluate("(()=>{ G.data.clock = G.daylight + 2; return G.sleep(false, false).notes.filter(n=>/barn|came home/.test(n)); })()")
        print(" next morning:", notes, "| wait now:", await pg.evaluate("JSON.stringify(G.data.beasts.find(b=>b.id==='steedT').wait ?? null)"))
        if await pg.evaluate("!!G.data.beasts.find(b=>b.id==='steedT').wait"): bad.append("horse not home")
        await pg.evaluate("G.data.clock = 3; 0"); await pg.evaluate(f"{Fa}.scene.restart()"); await pg.wait_for_timeout(5000)
        h = await pg.evaluate(f"(()=>{{ const s={Fa}, b=G.data.placed.find(p=>p.id==='HorseBarn'), h=s.herd.get('steedT'); return h ? [Math.round(h.sprite.x), Math.round(h.sprite.y), b.x*16+8, (b.y+1)*16+10] : null; }})()")
        print(" the horse on the farm:", h)
        if h: 
            await pg.evaluate(f"(()=>{{ const s={Fa}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(2.5); s.cameras.main.centerOn({h[2]}, {h[3]-24}); }})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path="/home/claude/test/pens_barn.png")
        print("errors:", errs[:3]); print("BAD:", bad or "none"); await b.close()
asyncio.run(main())
