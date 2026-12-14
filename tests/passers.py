"""Everyone you pass can be spoken to (Dec 14): a living citadel's townsfolk (court and households), its gate
spearmen, a hamlet's people, and market-day strangers (passerbyTalk). Shot passers_city.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def go(pg, x, y):
    await pg.evaluate(f"G.data.wx={x};G.data.wy={y};G.data.entry='W';{Wd}.scene.restart()"); await pg.wait_for_timeout(1500)
    await pg.wait_for_function(f"{Wd}.player?.active && game.scene.isActive('Wild')", timeout=60000); await pg.wait_for_timeout(1200)
TALKABLE = "t=>t.label&&/^(Talk to|Say hello to)/.test(t.label)"
async def talk_all(pg, sc, tag, errs, n=3):
    labs = await pg.evaluate(f"{sc}.targets.filter({TALKABLE}).map(t=>t.label)")
    print(f" {tag}: {len(labs)} to talk to:", labs[:8])
    for i in range(min(n, len(labs))):
        await pg.evaluate(f"{U}.closeTalk(); {sc}.targets.filter({TALKABLE})[{i}].act()"); await pg.wait_for_timeout(200)
        head = await pg.evaluate(f"{U}.talkLast?.text ?? ''"); o = await opts(pg)
        print(f"  [{labs[i]}] {head[:110]!r} | opts: {o}")
        if not head: errs.append(f"{tag}: no talk for {labs[i]}")
        for lab in [x for x in o.split(" / ") if x and x != "Goodbye"]:
            await choose(pg, lab[:12]); txt = await pg.evaluate(f"{U}.talkLast.text"); print(f"    {lab}: {txt[:150]!r}")
        await pg.evaluate(f"{U}.closeTalk()")
    return len(labs)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.clock = 4; 0")
        f = await pg.evaluate(f"""(()=>{{const s={Wd}; for(let y=-40;y<=40;y++) for(let x=-40;x<=40;x++){{ const f=s.siteFns.fortressAt(G.data.seed,x,y); if(f && f.fate==='thriving') return f; }} }})()""")
        # the heart: the court folk
        await go(pg, f["x0"] + 1, f["y0"] + 1); await pg.evaluate("G.data.clock = 4; 0")
        if not await talk_all(pg, Wd, "heart", bad): bad.append("heart: no one to talk to")
        t = await pg.evaluate(f"(()=>{{const t={Wd}.targets.find({TALKABLE}); return [t.x,t.y]; }})()")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(2.5); s.cameras.main.centerOn({t[0]},{t[1]}); s.player.setPosition({t[0]}+10,{t[1]}+4); }})()")
        await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/passers_city.png")
        # the other screens: households, and the gate's spearmen
        guards = houses = 0
        for (ix, iy) in [(1, 2), (1, 0), (0, 1), (2, 1), (0, 2), (2, 2), (0, 0), (2, 0)]:
            if guards and houses: break
            await go(pg, f["x0"] + ix, f["y0"] + iy); await pg.evaluate("G.data.clock = 4; 0")
            labs = await pg.evaluate(f"{Wd}.targets.filter({TALKABLE}).map(t=>t.label)")
            gate = await pg.evaluate(f"{Wd}.targets.some(t=>t.label&&t.label.startsWith('Knock'))")
            if labs and gate and not houses: houses = await talk_all(pg, Wd, f"houses {ix},{iy}", bad, 2)
            g = await pg.evaluate(f"""(()=>{{const s={Wd}; const t=s.targets.filter({TALKABLE}); for (const x of t) {{ x.act(); const sub={U}.talkLast?.sub ?? ''; {U}.closeTalk(); if (/spearman/.test(sub)) return x.label; }} return null; }})()""")
            if g and not guards:
                guards = 1; await pg.evaluate(f"{Wd}.targets.find(t=>t.label==={json.dumps(g)}).act()")
                print(f" gate {ix},{iy} [{g}]:", (await pg.evaluate(f"{U}.talkLast.text"))[:120], "|", await opts(pg))
                await choose(pg, "Ask about the king"); print("   king:", (await pg.evaluate(f"{U}.talkLast.text"))[:150]); await pg.evaluate(f"{U}.closeTalk()")
                await pg.evaluate("G.data.clock = 14; 0"); await pg.wait_for_timeout(600)
                print("   at night, label:", await pg.evaluate(f"{Wd}.targets.find(t=>t.label==={json.dumps(g)})?.label ?? 'gone'")); await pg.evaluate("G.data.clock = 4; 0")
        if not houses: bad.append("no household folk to talk to")
        if not guards: bad.append("no spearmen to talk to")
        # a hamlet
        h = await pg.evaluate("""(()=>{ const s=G.data.seed; for(let r=4;r<20;r++) for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) if(Math.abs(x)+Math.abs(y)===r){ const h=hamletAt(s,x,y); if(h) return h; } })()""")
        await visit(pg, h["x"], h["y"], "{terrain:1,special:false,feature:'x',cleared:[]}", ""); await pg.evaluate("G.data.clock = 4; 0"); await pg.wait_for_timeout(400)
        if not await talk_all(pg, Wd, f"hamlet {h['name']}", bad, 2): bad.append("hamlet: no one")
        # a market-day stranger (called straight: the crowd only comes on market day)
        await pg.evaluate(f"""(()=>{{ const s={Wd}; s.passerbyTalk({{id:'crowdT', name:'Kallias', age:'adult', female:false, look:{{}}, extras:{{}}}}, {{kind:'market', place:'Askra'}}); }})()""")
        print(" market:", (await pg.evaluate(f"{U}.talkLast.text"))[:100], "|", await opts(pg)); await choose(pg, "Ask where"); print("   from:", (await pg.evaluate(f"{U}.talkLast.text"))[:100])
        await pg.evaluate(f"{U}.closeTalk()")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
