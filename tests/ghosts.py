# The ways of the dead (GHOST_WAY forces one): wrath (blinks: fades, comes again close by, strikes), flit (orbits and
# swoops through you: Energy, no Vitality), mourn (laments; asks; pour / bones / ring; at rest), a plea failed
# (vengeance at night; killed with fire).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
last = lambda pg: pg.evaluate(f"{U}.talkLast?.text ?? ''")
opts = lambda pg: pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')")
async def pick(pg, pre):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({pre!r})); if(!o) throw new Error('no '+{pre!r}); o.fn();}})()"); await pg.wait_for_timeout(250)
async def ghost(pg, way, x=380, y=240):
    return await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ghosts.clear(); s.arrivals=[]; s.ways.forEach(g=>s.dropWay(g));
      window.GHOST_WAY='{way}'; s.player.setPosition(320,240); G.data.vitality=G.vitalityMax; G.data.fatigue=0; s.invuln=0;
      const a=s.makeCreature('eidolon', {x}, {y}); a.appeased = '{way}'!=='wrath'; a.rolled=true; if ('{way}'==='wrath') a.charge(30); window._g=a; return true; }})()""")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.clock = G.daylight + 2; G.data.vitality=G.vitalityMax; 0")
        # wrath: watch it blink
        await ghost(pg, "wrath")
        jumps, hits, v0 = [], 0, await pg.evaluate("G.data.vitality")
        prev = await pg.evaluate("[window._g.sprite.x, window._g.sprite.y]")
        t0 = await pg.evaluate(f"{Wd}.time.now")
        for i in range(600):
            await pg.wait_for_timeout(100)
            cur = await pg.evaluate(f"(()=>{{const a=window._g, s={Wd}; window._ph=window._ph||{{}}; const k=a.state+'/'+a.fightPhase; window._ph[k]=(window._ph[k]||0)+1; s.player.setPosition(320 + (s.player.x-320)*0.8, 240 + (s.player.y-240)*0.8); G.data.vitality=G.vitalityMax; return [a.sprite.x, a.sprite.y, a.sprite.alpha, a.fightPhase, s.time.now];}})()")
            if cur[4] - t0 > 15000: break
            if ((cur[0]-prev[0])**2 + (cur[1]-prev[1])**2) ** 0.5 > 25: jumps.append((round(prev[0]), round(prev[1]), '->', round(cur[0]), round(cur[1]), cur[3]))
            prev = cur
        print("wrath: blinks in 15 s of game time:", await pg.evaluate(f"{Wd}.ghosts.get(window._g)?.blinks ?? 0"), "| seen as jumps:", len(jumps), jumps[:3], "| phases:", await pg.evaluate("window._ph"), "| paused:", await pg.evaluate(f"{Wd}.paused"), "| modal:", await pg.evaluate(f"{U}.modal"), "| scene:", await pg.evaluate("G.data.scene"), "| log:", await pg.evaluate("window._log.slice(-3)"))
        await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)"); await pg.wait_for_timeout(200)
        await pg.screenshot(path="/home/claude/test/ghost_wrath.png")
        await pg.evaluate(f"{U}.closeTalk(); {U}.modal=false; 0")
        # flit
        await ghost(pg, "flit")
        e0 = await pg.evaluate("G.data.fatigue"); vit0 = await pg.evaluate("G.data.vitality"); ds = []; t0 = await pg.evaluate(f"{Wd}.time.now")
        for i in range(800):
            await pg.wait_for_timeout(100)
            now = await pg.evaluate(f"{Wd}.time.now")
            if i % 15 == 0: ds.append(await pg.evaluate(f"Math.round(Math.hypot(window._g.sprite.x-{Wd}.player.x, window._g.sprite.y-{Wd}.player.y))"))
            if now - t0 > 25000: break
        print("flit: distance samples", ds, "| Energy lost", round(await pg.evaluate("G.data.fatigue") - e0, 1), "| Vitality lost", vit0 - await pg.evaluate("G.data.vitality"), "| said:", [m for m in await pg.evaluate("window._log.slice(-4)") if "through" in m][:1])
        if len(sys.argv) > 1 and sys.argv[1] == "quick": print("ERRORS:", errs); await b.close(); return
        # mourn: lament, ask, each plea
        for kind in ["pour", "bones", "ring"]:
            for _ in range(12):
                await ghost(pg, "mourn")
                for _ in range(60):
                    await pg.wait_for_timeout(200)
                    if await pg.evaluate(f"{Wd}.ghosts.get(window._g)?.way === 'mourn' && !!window._g.shade"): break
                await pg.evaluate(f"{U}.closeTalk(); {Wd}.shadeTalk(window._g)"); await pg.wait_for_timeout(200)
                if "Ask what keeps" not in await opts(pg): print("   (no ask:", await pg.evaluate(f"(()=>{{const a=window._g, g={Wd}.ghosts.get(a); return [a.shade, a.state, g?.way, a.appeased, JSON.stringify(G.data.ghostPleas?.map(p=>[p.name,p.state])), {Wd}.groundKey()]; }})()"), await opts(pg), ")"); continue
                await pick(pg, "Ask what keeps")
                k = await pg.evaluate("G.data.ghostPleas.at(-1).kind")
                if k == kind: break
                await pg.evaluate("G.data.ghostPleas.pop(); G.removeItem('ShadeRing', 9); 0")
            print(f"mourn/{kind}: asks:", (await last(pg))[:230])
            print("   options now:", await opts(pg))
            if kind == "pour":
                it = await pg.evaluate("G.data.ghostPleas.at(-1).item"); await pg.evaluate(f"G.addItem('{it}', 1)")
                await pg.evaluate(f"{U}.closeTalk(); {Wd}.shadeTalk(window._g)"); await pg.wait_for_timeout(200); await pick(pg, "Pour the")
            elif kind == "bones":
                await pg.evaluate(f"(()=>{{ const s={Wd}, t=s.targets.find(t=>t.label==='Gather the bones'); window._bt=!!t; if (t) {{ s.player.setPosition(t.x, t.y); t.act(); }} }})()")
                print("   bones target found:", await pg.evaluate("window._bt"), "| have:", await pg.evaluate("G.count('ShadeBones')"))
                await pg.evaluate(f"{U}.closeTalk(); {Wd}.shadeTalk(window._g)"); await pg.wait_for_timeout(200); await pick(pg, "Lay the bones")
            else:
                await pg.evaluate(f"{U}.closeTalk(); {U}.talkTo(VILLAGERS.myrrhine)"); await pg.wait_for_timeout(200)
                await pick(pg, "Give her the ring")
                print("   Myrrhine:", (await last(pg))[:260])
            print("   ->", await pg.evaluate("G.data.ghostPleas.at(-1).state"), "|", [m for m in await pg.evaluate("window._log.slice(-3)") if "rest" in m or "breath" in m][:1])
        # failed: due passes; at night a wronged shade comes; killed with a torch
        await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ghosts.clear(); window.GHOST_WAY=undefined;
          G.data.ghostPleas.push({{key:'9,9', name:'Lysias', kind:'pour', item:'Milk', due:G.dayNumber-1, state:'asked'}}); G.data.vengeNight=-1; s.ghostRollT=9999; window.VENGE_SURE=true; }})()""")
        await pg.wait_for_timeout(1500)
        print("   conditions:", await pg.evaluate(f"[G.isDay, G.data.clock.toFixed(1), G.daylight, G.data.vengeNight, {Wd}.ghostRollT, {Wd}.paused, {Wd}.scene.key, (G.data.ghostPleas||[]).filter(p=>p.state==='failed').length]"))
        print("failed:", await pg.evaluate("G.data.ghostPleas.at(-1).state"), "| vengeful shade:", await pg.evaluate(f"(()=>{{const a={Wd}.animals.find(a=>a.venge); return a ? [a.shade, a.state, a.hp] : null}})()"))
        print("   said:", [m for m in await pg.evaluate("window._log.slice(-3)") if "Lysias" in m])
        if await pg.evaluate(f"!!{Wd}.animals.find(a=>a.venge)"):
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.animals.find(a=>a.venge); s.kill(a);}})()"); await pg.wait_for_timeout(600)
            print("   killed:", await pg.evaluate("G.data.ghostPleas.at(-1).state"), [m for m in await pg.evaluate("window._log.slice(-2)") if "Lysias" in m])
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
