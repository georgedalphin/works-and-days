"""Dec 30: the sea-folk as living people, like the nymphs and satyrs. A triton met on a beach lives there: call to him
(Pneuma), talk about what he loves, race him, ask about the islands. The netted triton, freed, stays a friend. The
coastal nereid is a sea-nymph wildling. The sea-cave's folk are wildlings. Their days: basking, swimming, singing, deep.
A mermaid at sea is a resident. Courtship and a wedding, and the spouse at home."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
SEA = "{terrain:6,special:false,cleared:[]}"
SHOT = "/home/claude/test/"
WILD = f"{Wd}.wildHere"
MER = f"{WILD}.filter(x=>x.w.kind==='merfolk')"
async def opts(pg): return await pg.evaluate(f"({U}.talkOpts||[]).map(o=>o.label)")
async def choose(pg, rx):
    return await pg.evaluate(f"(()=>{{ const o=({U}.talkOpts||[]).find(o=>/{rx}/.test(o.label)); if(!o) return 'NO OPTION {rx}'; o.fn(); return ({U}.talkLast.text||'').slice(0,260); }})()")
async def main():
    which = sys.argv[1:] or ["triton", "netted", "nereid", "seacave", "schedule", "sea", "wed"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; window.NYMPH_PCT=0; G.data.weather='clear'; G.data.clock=5; 0")
        if "triton" in which:
            await visit(pg, 2, 1, BEACH, "window.WILDFOLK_PCT=100; window.WILDFOLK_KIND='triton';")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"{MER}.map(x=>[x.w.id, x.doing, x.w.special, x.img.texture.key, x.img.frame.name, {Wd}.wildLabel(x)])"); print("here:", r)
            if not r: bad.append("no triton")
            else:
                if "Call to" not in r[0][5]: bad.append(f"label {r[0][5]}")
                await pg.evaluate(f"(()=>{{ const s={Wd}, ws={MER}[0]; s.player.setPosition(ws.img.x, ws.img.y - 30); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(ws.img.x, ws.img.y - 10); }})()"); await pg.wait_for_timeout(500)
                await pg.screenshot(path=SHOT + "mer_triton.png")
                # A failed call, then a sure one.
                await pg.evaluate(f"(()=>{{ G.data.aretai.Pneuma = -20; {Wd}.wildApproach({MER}[0]); }})()"); await pg.wait_for_timeout(300)
                print("failed call:", (await pg.evaluate("window._log.slice(-1)[0] || ''"))[:180])
                await pg.evaluate("G.data.aretai.Pneuma = 4; 0"); await pg.wait_for_timeout(6500)
                await pg.evaluate(f"window.WILD_CALM=true; {Wd}.wildApproach({MER}[0]); 0"); await pg.wait_for_timeout(300)
                o = await opts(pg); print("talk:", o)
                for want in ["Talk about", "Race", "Ask where the islands", "Ask what the sea", "Sing with", "catch hold"]:
                    if not any(want in x for x in o): bad.append(f"no '{want}'")
                ints = await pg.evaluate(f"{MER}[0].w.interests")
                pickt = next((f"Talk about {i}" for i in ints if f"Talk about {i}" in o), "Talk about")
                rel0 = await pg.evaluate(f"{MER}[0].w.sat.rel")
                t = await choose(pg, pickt)
                rel1 = await pg.evaluate(f"{MER}[0].w.sat.rel"); print("topic:", t[:200], "| rel", rel0, "->", rel1)
                if rel1 <= rel0 and "NO OPTION" not in t: bad.append("topic didn't warm him")
                t = await choose(pg, "Race"); print("race:", t[:200])
                t = await choose(pg, "Ask what the sea"); print("sea says:", t[:160])
                await pg.evaluate(f"{U}.closeTalk(); 0")
                j = await pg.evaluate("(()=>{ const w=Object.values(G.data.wild).find(w=>w.kind==='merfolk'); w.sat.met=true; return 1; })()")
                await pg.evaluate("window.WILD_CALM=false; 0")
        if "netted" in which:
            await visit(pg, 2, -1, BEACH, "window.WILDFOLK_PCT=100; window.WILDFOLK_KIND='netted';")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"{MER}.map(x=>[x.w.id, x.doing, x.w.special, x.img.frame.name, {Wd}.wildLabel(x)])"); print("netted:", r)
            if not r or "in the net" not in r[-1][4]: bad.append("no netted label")
            else:
                await pg.evaluate(f"(()=>{{ const s={Wd}, ws={MER}.slice(-1)[0]; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(ws.img.x, ws.img.y - 10); }})()"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=SHOT + "mer_netted.png")
                await pg.evaluate(f"window.WILD_CALM=true; {Wd}.wildApproach({MER}.slice(-1)[0]); 0"); await pg.wait_for_timeout(300)
                print("options:", await opts(pg))
                t = await choose(pg, "Tear the net"); print("freed:", t[:220])
                st = await pg.evaluate(f"(()=>{{ const ws={MER}.slice(-1)[0]; return [ws.w.specialDone, ws.w.sat.rel, ws.w.sat.met, ws.doing, {Wd}.wildLabel(ws)]; }})()"); print("after:", st)
                if not st[0] or st[1] < 3: bad.append(f"not freed {st}")
                await pg.evaluate(f"{U}.closeTalk(); window.WILD_CALM=false; 0")
        if "nereid" in which:
            await visit(pg, -2, 1, BEACH, "window.WILDFOLK_PCT=100; window.WILDFOLK_KIND='nereid';")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"{WILD}.map(x=>[x.w.id, x.w.kind, x.w.nymKind, x.w.place, x.doing])"); print("nereid:", r)
            if not any(x[2] == "nereid" for x in r): bad.append("no nereid wildling")
        if "seacave" in which:
            await visit(pg, -2, -1, BEACH, "window.WILDFOLK_PCT=0; window.LAIR_KIND='seacave'; window.LAIR_PCT=100;")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate("Object.values(G.data.wild).filter(w=>w.place==='seacave').map(w=>[w.id, w.kind, w.nymKind, (w.sat||w.nym||{}).name])"); print("sea-cave:", r)
            here = await pg.evaluate(f"{WILD}.filter(x=>x.w.place==='seacave').map(x=>[x.w.id, x.doing, x.img.texture.key])"); print("  here:", here)
            if not any(x[1] == "nymph" for x in r) or not any(x[1] == "merfolk" for x in r): bad.append("sea-cave folk")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3.5); const ws={WILD}.find(x=>x.w.place==='seacave'); if (ws) s.cameras.main.centerOn(ws.img.x, ws.img.y - 10); }})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=SHOT + "mer_seacave.png")
            await pg.evaluate("window.LAIR_KIND=undefined; window.LAIR_PCT=0; 0")
        if "schedule" in which:
            r = await pg.evaluate("(()=>{ const w=Object.values(G.data.wild).find(w=>w.kind==='merfolk' && !w.special) || Object.values(G.data.wild).find(w=>w.kind==='merfolk'); window.WILD_HOME=false; const out=[0.5,2,5,8,G.daylight-0.5,G.daylight+3].map(h=>h+':'+__wildWhere(w, G.dayNumber, h).doing); window.WILD_HOME=true; return [w.id, w.special, out]; })()")
            print("day of one:", r)
            ds = " ".join(r[2])
            if "deep" not in ds or "sing" not in ds or "bask" not in ds: bad.append(f"schedule {ds}")
        if "sea" in which:
            await visit(pg, 9, 9, SEA, "window.WILDFOLK_PCT=0; G.data.boatCarry = true;")
            await pg.evaluate(f"""(()=>{{ const s={Wd}; const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop(); if (!s.boat && p0) {{ s.spawnPlaced?.(p0); const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }} s.player.setPosition(20*16+8, 15*16+3); window.MER_NOW=true; G.data.divine.day.mer=-1; s.merT=0; }})()""")
            await pg.wait_for_timeout(1500)
            r = await pg.evaluate(f"(()=>{{ const s={Wd}; const M=s.mer; if (!M) return null; return [M.w.id, M.w.home, s.key, M.doing, s.wildLabel(M), !!s.boat]; }})()"); print("at sea:", r)
            if not r: bad.append("no mer at sea")
            else:
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(s.mer.img.x, s.mer.img.y - 10); }})()"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=SHOT + "mer_sea.png")
            await pg.evaluate("window.MER_NOW=false; 0")
        if "wed" in which:
            # The freed triton (or any of the sea-folk met): dear, and Poseidon pleased; garland and pearl.
            await visit(pg, 2, 1, BEACH, "window.WILDFOLK_PCT=0;")
            await pg.wait_for_timeout(2000)
            await pg.evaluate("G.data.favor.Poseidon = 8; G.addItem('Garland',1); G.addItem('Pearl',1); G.data.clock = G.daylight + 0.5; 0")
            r = await pg.evaluate(f"(()=>{{ const ws={MER}[0]; if (!ws) return null; ws.w.sat.rel = 12; ws.w.sat.met = true; ws.att = true; {Wd}.wildTalk(ws); return ws.w.sat.name; }})()"); await pg.wait_for_timeout(300)
            o = await opts(pg); print("dear:", r, o)
            t = await choose(pg, "moon on the water"); print("courting:", t[:200])
            await pg.evaluate(f"(()=>{{ const ws={MER}[0]; ws.w.sat.rel = 12; {U}.closeTalk(); {Wd}.wildTalk(ws); }})()"); await pg.wait_for_timeout(200)
            t = await choose(pg, "come home with you"); print("wed:", t[:260])
            f = await pg.evaluate("(G.data.friends||[]).filter(f=>f.wildkin==='merfolk').map(f=>[f.name, f.title, f.role])"); print("spouse:", f)
            if not f: bad.append("no merfolk spouse")
            else:
                await pg.evaluate(f"{U}.closeTalk(); 0")
                notes = await pg.evaluate("(()=>{ const out=[]; for (let i=0;i<6;i++){ G.data.day++; G.dayNumber; } return 1; })()")
                await pg.evaluate("G.data.wx=0; G.data.wy=0; G.data.clock=8; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
                await pg.wait_for_timeout(2500); await pg.wait_for_function("game.scene.isActive('Farm') && game.scene.getScene('Farm').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
                k = await pg.evaluate("(()=>{ const s=game.scene.getScene('Farm'); return [G.dayNumber % 7, s.targets.map(t=>typeof t.label==='string'?t.label:'').filter(l=>/Speak with/.test(l))]; })()"); print("at home:", k)
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
