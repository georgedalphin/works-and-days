"""Rivers (Dec 16): a fresh world's rivers, from springs inland down to its sea; two neighbouring screens of one river,
walked, meet at the same tile of their shared border; the jar fills at a river; a river's screen, seen whole; the map
shows them. Shots rivers_*.png."""
import asyncio, sys, math
sys.path.insert(0, "tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
async def go(pg, x, y, entry="S"):
    await pg.evaluate(f"(()=>{{ G.data.wx={x}; G.data.wy={y}; G.data.scene='Wild'; G.data.entry='{entry}'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('Wild'); }})()")
    for _ in range(60):
        await pg.wait_for_timeout(250)
        if await pg.evaluate(f"game.scene.isActive('Wild') && game.scene.getScene('Wild').key === '{x},{y}' && !!game.scene.getScene('Wild').player"): break
    await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        await pg.evaluate("(()=>{ delete G.data.rivers; })()")
        await go(pg, 1, 0, "W"); await go(pg, 2, 0, "W")  # (a screen made, so the plan is worked out)
        info = await pg.evaluate("(()=>{ const R = G.data.rivers, by = {}; for (const [k, c] of Object.entries(R)) { (by[c.river] ??= []).push([k, Object.keys(c.sides).join(''), c.end ?? '']); } return [Object.keys(R).length, Object.values(by).map(v => [v.length, v.find(x=>x[2]==='spring')?.[0], v.filter(x=>x[2]==='sea').length, v.filter(x=>x[2]==='pool').length])]; })()")
        print("the rivers (cells; per river: length, spring at, reaches the sea, ends in a pool):", info)
        if info[0] < 10: bad.append("too few river screens")
        # two neighbouring screens of a river, not walked yet: their border crossing must match
        pair = await pg.evaluate("(()=>{ const R = G.data.rivers; for (const [k, c] of Object.entries(R)) { if (G.data.screens[k] || c.end) continue; const [x, y] = k.split(',').map(Number); for (const [sd, dx, dy, op] of [['E',1,0,'W'],['W',-1,0,'E'],['N',0,-1,'S'],['S',0,1,'N']]) { const n = R[(x+dx)+','+(y+dy)]; if (c.sides[sd] !== undefined && n && n.sides[op] === c.sides[sd] && !G.data.screens[(x+dx)+','+(y+dy)] && !n.end) return [x, y, sd, x+dx, y+dy, op, c.sides[sd]]; } } return null; })()")
        print("a pair of river screens:", pair)
        if not pair: bad.append("no pair")
        else:
            x, y, sd, x2, y2, op, i = pair
            WW, WH = await pg.evaluate("[game.scene.getScene('Wild').objects.layer.width, game.scene.getScene('Wild').objects.layer.height]")
            def edge(side, i): return {"N": (i, 0), "S": (i, WH - 1), "W": (0, i), "E": (WW - 1, i)}[side]
            res = []
            for (sx, sy, side) in [(x, y, sd), (x2, y2, op)]:
                await go(pg, sx, sy)
                tx, ty = edge(side, i)
                w = await pg.evaluate(f"(()=>{{ const s = game.scene.getScene('Wild'); return s.depthAt(({tx}+0.5)*16, ({ty}+0.5)*16); }})()")
                n_water = await pg.evaluate("(()=>{ const s = game.scene.getScene('Wild'); let n = 0; for (let y = 0; y < s.objects.layer.height; y++) for (let x = 0; x < s.objects.layer.width; x++) if (s.depthAt((x+0.5)*16, (y+0.5)*16)) n++; return n; })()")
                res.append((sx, sy, side, w, n_water))
                if len(res) == 1:
                    await pg.evaluate("(()=>{ const s = game.scene.getScene('Wild'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1); s.cameras.main.centerOn(s.objects.layer.width*8, s.objects.layer.height*8); G.say(''); })()")
                    await pg.wait_for_timeout(800); await pg.screenshot(path="/home/claude/test/rivers_screen.png")
            print(" at the shared border tile (screen, side, depth there, water tiles on screen):", res)
            if not all(r[3] >= 1 for r in res): bad.append("the river doesn't meet at the border: " + str(res))
            # the jar, at the river: stand on its bank, facing it, and use the jar
            spot = await pg.evaluate("""(()=>{ const s = game.scene.getScene('Wild'); for (let y = 2; y < s.objects.layer.height-3; y++) for (let x = 2; x < s.objects.layer.width-2; x++) if (s.depthAt((x+0.5)*16,(y+0.5)*16) && !s.depthAt((x+0.5)*16,(y+1.5)*16) && !s.objects.getTileAt(x, y+1)?.collides) return [x, y]; return null; })()""")
            await pg.evaluate("G.data.jarWater = 0"); slot = await pg.evaluate("G.data.slots.findIndex(t => t && t.id === 'jar')")
            await pg.evaluate(f"(()=>{{const s=game.scene.getScene('Wild');s.player.setPosition({spot[0]}*16+8,{spot[1]+1}*16+3);s.facing=3;}})()")
            await pg.keyboard.press(str((slot + 1) % 10)); await pg.wait_for_timeout(150); await pg.keyboard.press("Space"); await pg.wait_for_timeout(300)
            fill = await pg.evaluate("G.data.jarWater"); print(" the jar at the river:", spot, fill)
            if not fill: bad.append("the jar didn't fill at the river")
        # a river walked from its spring to the sea; the mouth, seen whole
        run = await pg.evaluate("(()=>{ const R = G.data.rivers, id = Object.values(R).find(c => c.end === 'sea').river, cells = Object.entries(R).filter(([k, c]) => c.river === id); const sp = cells.find(([k, c]) => c.end === 'spring'); const out = [sp[0]], seen = new Set(out); for (let n = 0; n < 40; n++) { const [x, y] = out[out.length-1].split(',').map(Number); const nx = [[x,y-1],[x,y+1],[x-1,y],[x+1,y]].map(([a,b]) => a+','+b).find(k => R[k] && R[k].river === id && !seen.has(k)); if (!nx) break; out.push(nx); seen.add(nx); } return out; })()")
        print("walking a river:", run)
        for k in run:
            x, y = map(int, k.split(",")); await go(pg, x, y)
        mouth = await pg.evaluate("[game.scene.getScene('Wild').rec.terrain, game.scene.getScene('Wild').rec.river]")
        print(" its last screen (terrain, river):", mouth)
        if mouth[0] != 7: bad.append("the river's last screen isn't on the coast")
        await pg.evaluate("(()=>{ const s = game.scene.getScene('Wild'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1); s.cameras.main.centerOn(s.objects.layer.width*8, s.objects.layer.height*8); })()")
        await pg.wait_for_timeout(800); await pg.screenshot(path="/home/claude/test/rivers_mouth.png")
        # the map
        await pg.evaluate(f"(()=>{{ const u = {U}; (u.openMap || u.toggleMap || (()=>0)).call(u); }})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="/home/claude/test/rivers_map.png")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
