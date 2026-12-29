"""Dec 27: the open sea: dolphins range round the boat and leap; a whale's shadow, spout and breach (a capsize when too
close, and righting the boat); rare merfolk to talk with."""
import asyncio, sys, math
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SEA = "{terrain:6,special:false,cleared:[]}"
SHOT = "/home/claude/test/"
BOARD = f"""(()=>{{ const s={Wd}; s.arrivedAt=Infinity; const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop();
  if (!s.boat && p0) {{ s.spawnPlaced?.(p0); const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }}
  s.player.setPosition(20*16+8, 15*16+3); s.boat.img.setPosition(s.player.x, s.player.y+12); return !!s.boat; }})()"""
async def zoomshot(pg, path, zoom=3):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom({zoom});}})()"); await pg.wait_for_timeout(100); await pg.screenshot(path=path)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; G.data.nextWeather='clear'; G.data.clock=4; window.CALM_SEA=true; window.VESSEL_SURE=undefined; 0")
        await visit(pg, 9, 9, SEA, "G.data.boatCarry = true;")
        print("boat:", await pg.evaluate(BOARD))
        # ---- dolphins
        await pg.evaluate(f"window.DOLPHIN_PCT=1; {Wd}.dolphinT=0; 0")
        samples = []
        for i in range(16):
            await pg.wait_for_timeout(500)
            samples.append(await pg.evaluate(f"""(()=>{{ const s={Wd}; return [...s.dolphins.keys()].filter(a=>a.state!=='gone').map(a=>[Math.round(a.sprite.x-s.player.x), Math.round(a.sprite.y-s.player.y), a.sprite.frame.name, Math.round(a.sprite.alpha*10)/10]); }})()"""))
            if i == 9: await zoomshot(pg, SHOT + "sea_dolphins.png")
        d0 = [x[0] for x in samples if x]
        print("dolphin 1 over time:", [(x[0], x[1]) for x in d0][:10])
        dists = [math.hypot(x[0], x[1]) for x in d0]; angs = [math.atan2(x[1], x[0]) for x in d0]
        leaps = sum(1 for s in samples for x in s if x[2] in (1, "1")); unders = sum(1 for s in samples for x in s if x[3] < 0.5)
        spread = max(dists) - min(dists) if dists else 0; turn = max(angs) - min(angs) if angs else 0
        print(f"pod size {len(samples[-1])}, dist range {spread:.0f}px, bearing range {turn:.2f} rad, leaping frames {leaps}, under frames {unders}")
        if not d0 or spread < 15 or turn < 0.8: bad.append("dolphins tethered")
        await pg.evaluate(f"(()=>{{ const s={Wd}; for (const a of s.dolphins.keys()) {{ a.state='gone'; a.sprite.setVisible(false); }} s.dolphins.clear(); window.DOLPHIN_PCT=0; }})()")
        # ---- a whale, far: a sighting and a breach that only rocks you
        await pg.evaluate(f"window.WHALE_NOW=true; {Wd}.whaleT=0; 0"); await pg.wait_for_timeout(600)
        w = await pg.evaluate(f"(()=>{{ const W={Wd}.whale; return W ? [W.phase, Math.round(W.sh.x), Math.round(W.sh.y)] : null; }})()")
        print("whale:", w)
        if not w: bad.append("no whale")
        await pg.wait_for_timeout(2500); await zoomshot(pg, SHOT + "sea_whale.png", 2)
        # ---- a breach right on the boat: it goes over
        await pg.evaluate(f"(()=>{{ const s={Wd}, W=s.whale; W.sh.setPosition(s.player.x+10, s.player.y+4); W.vx=0; W.vy=0; window.WHALE_BREACH=true; }})()")
        await pg.wait_for_timeout(1000); await zoomshot(pg, SHOT + "sea_whale_warn.png")
        await pg.wait_for_timeout(1250); await zoomshot(pg, SHOT + "sea_whale_breach.png")
        await pg.wait_for_timeout(1500)
        r = await pg.evaluate(f"(()=>{{ const s={Wd}; const bp=G.data.placed.find(q=>q.id==='Boat'&&q.where===s.placeKey()); return [!!s.boat, bp?.capsized, window._log.slice(-3).join(' | ')]; }})()")
        print("after breach on the boat:", r[:2], r[2][:300])
        if r[0] or not r[1]: bad.append(f"no capsize {r[:2]}")
        await zoomshot(pg, SHOT + "sea_capsized.png")
        await pg.evaluate("window.WHALE_BREACH=false; window.WHALE_NOW=false; 0"); await pg.wait_for_timeout(3000)
        # right it
        rr = await pg.evaluate(f"""(()=>{{ const s={Wd}; window.RIGHT_SURE=true; const o=s.placedObjs.find(q=>q.p.id==='Boat'&&q.p.capsized); s.player.setPosition(o.img.x+10, o.img.y-10); const t=s.targets.find(t=>t.label&&t.label.startsWith('Right the boat')); if (!t) return 'no target'; t.act(); return [!!s.boat, o.p.capsized]; }})()""")
        print("righted:", rr)
        if rr != [True, False]: bad.append(f"righting {rr}")
        # ---- merfolk
        await pg.evaluate(BOARD)
        await pg.evaluate(f"window.MER_NOW=true; G.data.divine.day.mer=-1; {Wd}.merT=0; 0"); await pg.wait_for_timeout(1500)
        m = await pg.evaluate(f"(()=>{{ const s={Wd}, M=s.mer; if (!M) return null; const t=s.targets.find(t=>t.label&&/Speak to the mer/.test(t.label)); return [M.male, t?.label, Math.round(M.x-s.player.x), Math.round(M.y-s.player.y)]; }})()")
        print("merfolk:", m)
        if not m or not m[1]: bad.append("no merfolk")
        else:
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(4); }})()"); await pg.wait_for_timeout(150); await pg.screenshot(path=SHOT + "sea_merfolk.png")
            await pg.evaluate(f"{Wd}.merTalk()"); await pg.wait_for_timeout(200)
            opts = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print("talk:", opts)
            await pg.screenshot(path=SHOT + "sea_merfolk_talk.png")
            await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Ask what the sea')).fn()"); await pg.wait_for_timeout(200)
            print("said:", (await pg.evaluate(f"{U}.talkLast.text"))[:200])
            await pg.wait_for_timeout(1800)
            if await pg.evaluate(f"!!{Wd}.mer"): bad.append("merfolk didn't go")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
