"""Dec 27: fisher families and merfolk tell you where islands lie; they go on your map until you land."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SEA = "{terrain:6,special:false,cleared:[]}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        r = await pg.evaluate("(()=>{ const a = window.islesUntold(G.data.wx, G.data.wy); return [a.length, a.slice(0,5).map(i=>[i.name, i.x, i.y, Math.round(i.d)])]; })()")
        print("untold isles from here:", r)
        if not r[0]: bad.append("no isles at all")
        # a fisher family
        h = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.rec.hut = s.rec.hut ?? {{}}; const k = window.HUT_KINDS.find(k=>k.id==='fisher'); s.visitHut(k, 'Doros and Ione'); const o = {U}.talkOpts.find(o=>o.label.startsWith('Ask about the islands')); if (!o) return ['no option', {U}.talkOpts.map(o=>o.label)]; o.fn(); return [{U}.talkLast.text, Object.keys(G.data.isleTold ?? {{}}).length]; }})()""")
        print("fisher:", h)
        if not isinstance(h[1], int) or h[1] < 1: bad.append(f"fisher {h}")
        again = await pg.evaluate(f"""(()=>{{ const s={Wd}; const k = window.HUT_KINDS.find(k=>k.id==='fisher'); s.visitHut(k, 'Doros and Ione'); return {U}.talkOpts.some(o=>o.label.startsWith('Ask about the islands')); }})()""")
        if again: bad.append("asked twice in a day")
        # the map shows them
        await pg.evaluate(f"{U}.closeTalk(); {U}.openMap(); 0"); await pg.wait_for_timeout(400)
        names = await pg.evaluate("Object.values(G.data.isleTold).map(t=>t.name)")
        shown = await pg.evaluate(f"(()=>{{ const ts=[]; const walk=(c)=>{{ for (const o of c.list) {{ if (o.list) walk(o); else if (typeof o.text==='string') ts.push(o.text); }} }}; walk({U}.children); return {names}.map(n=>ts.includes(n)); }})()")
        print("on the map:", names, shown)
        await pg.screenshot(path="/home/claude/test/isles_map.png")
        if not all(shown): bad.append("not on the map")
        await pg.keyboard.press("Escape"); await pg.evaluate(f"{U}.mapClose && {U}.mapClose(); 0")
        # merfolk at sea
        await pg.evaluate("G.data.weather='clear'; 0")
        await visit(pg, 9, 9, SEA, "G.data.boatCarry = true;")
        await pg.evaluate(f"""(()=>{{ const s={Wd}; const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop(); if (!s.boat && p0) {{ s.spawnPlaced?.(p0); const bo=s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); }} s.player.setPosition(20*16+8, 15*16+3); window.MER_NOW=true; G.data.divine.day.mer=-1; s.merT=0; }})()""")
        await pg.wait_for_timeout(1500)
        n0 = await pg.evaluate("Object.keys(G.data.isleTold ?? {}).length")
        m = await pg.evaluate(f"""(()=>{{ const s={Wd}; if (!s.mer) return 'no merfolk'; s.merTalk(); const o = {U}.talkOpts.find(o=>o.label.startsWith('Ask where the islands')); if (!o) return 'no option'; o.fn(); return {U}.talkLast.text; }})()""")
        n1 = await pg.evaluate("Object.keys(G.data.isleTold ?? {}).length")
        print("merfolk:", m[:300], "| told", n0, "→", n1)
        if n1 <= n0: bad.append("merfolk told nothing")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
