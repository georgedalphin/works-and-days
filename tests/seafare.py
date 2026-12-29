"""Dec 29: the sea fleshed out. Ourania reads land; reefs and the hull's three looks; a storm; fishing over the side
(pearls); other boats (fishermen, a merchant, pirates); the strait (Charybdis drawing in, Scylla striking); on a
beach: a wreck to search and rebuild, seals, and Proteus held through his shapes."""
import asyncio, sys, math
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SEA = "{terrain:6,special:false,cleared:[]}"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
SHOT = "/home/claude/test/"
BOARD = lambda k: f"""(()=>{{ const s={Wd}; s.arrivedAt=Infinity; const p0 = G.data.placed.filter(q=>q && q.id==='{k}' && q.where===s.placeKey()).pop();
  if (!s.boat && p0) {{ const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }}
  s.player.setPosition(20*16+8, 15*16+3); return s.boat ? s.boat.p.id : null; }})()"""
LOG = "window._log.slice(-3).join(' / ')"
async def zoom(pg, z, cx=None, cy=None):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom({z}); {'' if cx is None else f's.cameras.main.stopFollow(); s.cameras.main.centerOn({cx},{cy});'} }})()"); await pg.wait_for_timeout(300)
async def main():
    which = sys.argv[1:] or ["sea", "strait", "beach"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; G.data.nextWeather='clear'; window.DOLPHIN_PCT=0; window.WHALE_PCT=0; window.MER_PCT=0; 0")
        if "sea" in which:
            await visit(pg, 9, 9, SEA, "G.data.boatCarry = true; G.data.boatKind='Boat'; window.SENSE_SURE=true; window.REEF_SURE=true;")
            print("boat:", await pg.evaluate(BOARD("Boat")))
            await pg.wait_for_timeout(2500)
            await pg.evaluate(f"(()=>{{ G.data.aretai.Ourania=12; {Wd}.wildRec.isleSense=undefined; {Wd}.senseIsles(); }})()")
            print("sense:", await pg.evaluate("window._log.filter(l=>/read the sea/.test(l)).join(' | ') || 'none'"), "| told:", await pg.evaluate("Object.keys(G.data.isleTold||{}).length"))
            await pg.evaluate("G.data.aretai.Ourania=3; 0")
            r = await pg.evaluate(f"[{Wd}.reefs.length, {Wd}.shoals.length]"); print("reefs, shoals:", r)
            # onto a reef: three knocks show the hull's looks, the last sinks her
            looks = []
            for i in range(12):
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}, f=s.reefs[0]; s.reefT=0; s.player.setPosition(f.x, f.y-4); s.hazardTick(0.016); return [s.boat ? s.boat.p.hull : 'sunk', s.boat ? s.boat.img.texture.key : '-']; }})()""")
                looks.append(r)
                if r[0] == 'sunk': break
            print("reef knocks:", looks, "|", await pg.evaluate(LOG))
            if looks[-1][0] != 'sunk' or not any('_1' in str(x[1]) for x in looks) or not any('_2' in str(x[1]) for x in looks): bad.append("hull looks / founder")
            # a new boat for the rest; a storm
            await pg.evaluate(f"(()=>{{ const s={Wd}; const p={{id:'Boat', where:s.placeKey(), x:20, y:15}}; G.data.placed.push(p); s.spawnPlaced(p); s.swimming=false; }})()")
            print("boat again:", await pg.evaluate(BOARD("Boat")))
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.reefs=[]; s.shoals=[]; window.STORM_SURE=true; s.stormRollT=19.95; }})()"); await pg.wait_for_timeout(1500)
            st = await pg.evaluate(f"[Math.round(STORM_LEFT()), !!{Wd}.stormFx]".replace("STORM_LEFT()", "(window.__storm ? window.__storm.left : -1)"))
            a = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]"); await pg.wait_for_timeout(3000); c = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]")
            print("storm (left, fx):", st, "drift in 3 s:", round(math.hypot(c[0]-a[0], c[1]-a[1])), "|", (await pg.evaluate("window._log.filter(l=>/storm/.test(l)).slice(0,1).join('')"))[:120])
            if math.hypot(c[0]-a[0], c[1]-a[1]) < 40: bad.append("storm doesn't blow")
            await zoom(pg, 3); await pg.screenshot(path=SHOT + "sea_storm.png")
            await pg.evaluate("window.__storm && (window.__storm.left = 0.01); window.STORM_SURE=false; 0"); await pg.wait_for_timeout(800)
            print("after the storm, boat:", await pg.evaluate(f"{Wd}.boat ? {Wd}.boat.p.hull : 'sunk'"))
            await pg.evaluate(f"(()=>{{ const s={Wd}; if (!s.boat) {{ const p={{id:'Boat', where:s.placeKey(), x:20, y:15}}; G.data.placed.push(p); s.spawnPlaced(p); s.swimming=false; }} }})()")
            await pg.evaluate(BOARD("Boat")); await pg.evaluate(f"{Wd}.boat.p.hull=100; {Wd}.seaOpenT=0; 0")
            # fishing over the side: a pearl
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; window.PEARL_PCT=1; G.addItem('rod',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='rod'); s.facing=2; s.fishNow(); const f=s.fish; if (!f) return 'no cast: '+window._log.slice(-1)[0]; f.state='bite'; s.strike(); return [f.open, G.count('Pearl'), window._log.slice(-1)[0].slice(0,90)]; }})()""")
            print("pearl:", r)
            r = await pg.evaluate("(()=>{ const pool = window.fishHere ? window.fishHere(true,true,6,{},true).map(p=>p.f.id) : 'no fishHere on window'; return pool; })()"); print("open-sea fish:", r)
            await pg.evaluate("window.PEARL_PCT=0; 0")
            # other boats
            for kind in ["fish", "merchant", "pirate"]:
                await pg.evaluate(f"(()=>{{ const s={Wd}; for (const v of s.vessels) {{ v.state='gone'; v.s.destroy(); }} window.VESSEL_SURE='{kind}'; s.vesselT=0; {U}.closeTalk(); }})()"); await pg.wait_for_timeout(300)
                await pg.evaluate(f"(()=>{{ const s={Wd}, v=s.vessels.find(v=>v.state!=='gone'); if (v) {{ v.s.setPosition(s.player.x+40, s.player.y+14); }} }})()"); await pg.wait_for_timeout(kind == "pirate" and 900 or 200)
                if kind != "pirate":
                    r = await pg.evaluate(f"(()=>{{ const s={Wd}, v=s.vessels.find(v=>v.state!=='gone'); if (!v) return 'none'; const l=v.t.label; v.t.act(); return [l, ({U}.talkOpts||[]).map(o=>o.label).join(' / ')]; }})()")
                else:
                    r = await pg.evaluate(f"[{U}.talkPanel ? 'caught' : 'not caught', ({U}.talkOpts||[]).map(o=>o.label).join(' / ')]")
                    if r[0] == 'caught':
                        await pg.evaluate(f"{U}.talkOpts.find(o=>/Pay them/.test(o.label)).fn(); 0")
                print(f"  {kind}:", r)
                if (kind != "pirate" and (r == "none" or not r[1])) or (kind == "pirate" and r[0] != "caught"): bad.append(f"vessel {kind}")
            await pg.evaluate(f"window.VESSEL_SURE=undefined; {U}.closeTalk(); 0")
            await pg.evaluate(f"(()=>{{ const s={Wd}; window.VESSEL_SURE='merchant'; s.vesselT=0; }})()"); await pg.wait_for_timeout(300)
            await pg.evaluate(f"(()=>{{ const s={Wd}, v=s.vessels.find(v=>v.state!=='gone'); if (v) v.s.setPosition(s.player.x+44, s.player.y+10); v && (v.state='held', v.until=1e12); }})()"); await pg.wait_for_timeout(300)
            await zoom(pg, 4); await pg.screenshot(path=SHOT + "sea_merchant.png"); await zoom(pg, 3)
            await pg.evaluate("window.VESSEL_SURE=undefined; 0")
        if "strait" in which:
            sk = await pg.evaluate("(()=>{ const k=G.data.anchors.strait || (()=>{ G.data.anchors.strait='9,7'; return '9,7'; })(); return k; })()")
            x, y = map(int, sk.split(","))
            await visit(pg, x, y, SEA, "G.data.boatCarry = true; G.data.boatKind='Boat'; G.data.boatHull=100;")
            print("strait at", sk, "boat:", await pg.evaluate(BOARD("Boat")), "strait:", await pg.evaluate(f"!!{Wd}.strait"))
            if not await pg.evaluate(f"!!{Wd}.strait"): bad.append("no strait")
            else:
                await pg.evaluate(f"(()=>{{ const s={Wd}, S=s.strait; S.phase='draw'; S.t=0; s.player.setPosition(S.cx+110, S.cy); }})()")
                a = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y]"); await pg.wait_for_timeout(2500); c = await pg.evaluate(f"[{Wd}.player.x,{Wd}.player.y, {Wd}.strait.cx, {Wd}.strait.cy]")
                d0, d1 = math.hypot(a[0]-c[2], a[1]-c[3]), math.hypot(c[0]-c[2], c[1]-c[3])
                print(f"Charybdis: {d0:.0f} → {d1:.0f} px from her", "|", (await pg.evaluate(LOG))[:200])
                if d1 > d0 - 30: bad.append("charybdis doesn't draw")
                await zoom(pg, 1.5, 320, 240); await pg.screenshot(path=SHOT + "strait.png"); await zoom(pg, 3)
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.startFollow(s.player); const S=s.strait; S.phase='spew'; S.t=0; s.player.setPosition(S.mx, S.my-60); s.boat.p.hull=100; s.invuln=0; S.cool=0; }})()")
                hs = []
                for i in range(8):
                    await pg.wait_for_timeout(700); await pg.evaluate(f"(()=>{{ const s={Wd}, S=s.strait; s.player.setPosition(S.mx, S.my-60); s.player.setVelocity(0,0); s.invuln=0; }})()")
                    hs.append(await pg.evaluate(f"{Wd}.boat ? {Wd}.boat.p.hull : 'sunk'"))
                print("Scylla, hull over time:", hs, "|", (await pg.evaluate("window._log.filter(l=>/Scylla/.test(l)).slice(-1).join('')"))[:160])
                if hs[-1] == 100: bad.append("scylla never strikes")
                await zoom(pg, 3.5); await pg.screenshot(path=SHOT + "strait_scylla.png"); await zoom(pg, 3)
        if "beach" in which:
            await pg.evaluate("for (const k of Object.keys(G.data.screens)) if (k==='5,0') delete G.data.screens[k]; 0")
            await visit(pg, 5, 0, BEACH, "G.data.clock=5; G.data.boatCarry=false; window.WRECK_SURE=true; window.PROTEUS_SURE=true; window.SENSE_SURE=false;")
            r = await pg.evaluate(f"[!!{Wd}.wildRec?.wreck, {Wd}.seals.length, !!{Wd}.proteus, {Wd}.proteus && {Wd}.proteus.gone, Math.round(Math.hypot({Wd}.player.x-({Wd}.proteus?.s.x||0), {Wd}.player.y-({Wd}.proteus?.s.y||0))), window._log.slice(-2).join(' / ').slice(0,200)]"); print("beach (wreck, seals, proteus, gone, dist):", r)
            if not r[0]: bad.append("no wreck")
            else:
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}, t=s.targets.find(t=>/wreck/.test(t.label)); const l=t.label; t.act(); const a=window._log.slice(-1)[0]; t.act(); const opts=({U}.talkOpts||[]).map(o=>o.label);
                  for (const [id,n] of [['Wood',40],['Cloth',3],['Fiber',8],['Wax',3]]) G.addItem(id,n); {U}.closeTalk(); t.act(); {U}.talkOpts[0].fn(); return [l, a.slice(0,80), opts.join('/'), G.data.placed.filter(p=>p.id==='SailBoat'&&p.where===s.placeKey()).map(p=>p.hull), window._log.slice(-1)[0].slice(0,80)]; }})()""")
                print("wreck:", r)
                print("  after wreck:", await pg.evaluate(f"[{Wd}.proteus && {Wd}.proteus.gone, {Wd}.seals.filter(k=>k.gone).length, window._log.slice(-4).join(' / ').slice(0,400), G.data.clock]"))
                if not r[3]: bad.append("wreck not rebuilt")
            if r and await pg.evaluate(f"!!{Wd}.proteus"):
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}, P=s.proteus; window.SNEAK.on=true; let best=null; for (let a=0;a<6.28;a+=0.2) for (const r of [18,24,28]) {{ const x=P.s.x+Math.cos(a)*r, y=P.s.y+Math.sin(a)*r; const m=Math.min(...s.seals.map(k=>Math.hypot(k.s.x-x,k.s.y-y))); if (!best||m>best[2]) best=[x,y,m]; }} s.player.setPosition(best[0], best[1]); s.sealTick(0.016); return [P.gone, s.seals.filter(k=>!k.gone).length]; }})()""")
                print("creeping up (gone?, seals left):", r)
                await zoom(pg, 4); await pg.screenshot(path=SHOT + "proteus.png"); await zoom(pg, 3)
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}; window.PROTEUS_HOLD=true; s.seizeProteus(); const out=[]; for (let i=0;i<4;i++) {{ out.push(({U}.talkSub||'') + ({U}.talkOpts||[]).map(o=>o.label).join('/')); {U}.talkOpts[0].fn(); }} out.push(({U}.talkOpts||[]).map(o=>o.label).join(' / ')); {U}.talkOpts[0].fn(); return [out, window._log.slice(-1)[0], G.data.isleTold && G.data.isleTold.strait]; }})()""")
                print("Proteus:", r)
                if "Ask" not in r[0][-1]: bad.append("proteus doesn't answer")
                await pg.evaluate("window.SNEAK.on=false; 0")
            # Seals scare when you walk up openly
            await pg.evaluate(f"(()=>{{ const s={Wd}; window.SEALS_SURE=true; window.PROTEUS_SURE=false; s.laySeals(); const k=s.seals[0]; if (k) s.player.setPosition(k.s.x+30, k.s.y); s.sealTick(0.016); }})()")
            print("seals walked up to:", await pg.evaluate(f"[{Wd}.seals.length, {Wd}.seals.filter(k=>k.gone).length]"))
        print("BAD:", bad); print("ERRORS:", errs); await b.close()
asyncio.run(main())
