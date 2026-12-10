"""Signs of far places (Dec 9). Sections: gorgon, cyclops, hydra, pegasus, fort.
Each unique: a fresh screen of its land at its depth (forceTerrain) shows the sign, not the dweller; the dweller's anchor
is set one or two screens on, unwalked, with forced terrain; the sign's text; then the target visited: same land, the
dweller there. fort: a screen beside an unfound citadel gets the signpost; its name is reserved; foundSite uses it.
Shots: hints_<kind>.png."""
import asyncio, json, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def fresh(pg, x, y, terrain):
    await pg.evaluate(f"delete G.data.screens['{x},{y}']; (G.data.forceTerrain ??= {{}})['{x},{y}']={terrain}; G.data.wx={x}; G.data.wy={y}; G.data.entry='W'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
    await pg.wait_for_timeout(1500); await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def shot(pg, path, x, y):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn({x}, {y}); }})()")
    await pg.wait_for_timeout(300); await pg.screenshot(path=path)
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
CASES = {"gorgon": (17, 3, 8), "cyclops": (18, -2, 4), "hydra": (-16, 2, 5), "pegasus": (2, -14, 9)}
async def main():
    which = sys.argv[1:] or ["gorgon", "cyclops", "hydra", "pegasus", "fort"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        for kind in [k for k in CASES if k in which]:
            x, y, t = CASES[kind]
            await pg.evaluate(f"for (const k of ['gorgon','cyclops','hydra','pegasus','chiron','nemea','sphinx','graiai','stymphalos','chimaera','fleece','hesperides']) if (k!=='{kind}' && !G.data.anchors[k]) G.data.anchors[k]='-90,'+(-90-k.length); if ((G.data.anchors['{kind}']||'').startsWith('-90')) G.data.anchors['{kind}']=undefined")
            await fresh(pg, x, y, t)
            st = await pg.evaluate(f"(()=>{{const s={Wd}, h=G.data.hints?.['{kind}']; return {{terrain: G.data.screens['{x},{y}'].terrain, site: G.data.screens['{x},{y}'].site, anchor: G.data.anchors['{kind}'], hint: h, forced: h && G.data.forceTerrain[h.target], walked: h && !!G.data.screens[h.target], hasHere: !!s.gorgon || !!s.hydra || !!s.pegasus || !!s.hasCyclops, label: s.targets.filter(q=>h && Math.abs(q.x-(h.tx*16+8))<40 && Math.abs(q.y-(h.ty*16+15))<40).map(q=>q.label) }}; }})()")
            print(kind, json.dumps(st))
            h = st["hint"]
            if not h: print("  NO HINT"); continue
            txt = await pg.evaluate(f"(()=>{{const s={Wd}, h=G.data.hints['{kind}'], q=s.targets.find(q=>q.label && Math.abs(q.x-(h.tx*16+8))<60 && Math.abs(q.y-(h.ty*16+15))<60); q.act(); return window._log.slice(-1)[0]; }})()")
            print("  look:", txt.replace("\n", " ")[:330])
            await shot(pg, f"/home/claude/test/hints_{kind}.png", h["tx"] * 16 + 8, h["ty"] * 16 + 8)
            tx, ty = map(int, h["target"].split(","))
            await pg.evaluate(f"G.data.wx={tx}; G.data.wy={ty}; G.data.entry='W'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
            await pg.wait_for_timeout(1500); await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
            st2 = await pg.evaluate(f"(()=>{{const s={Wd}; return {{key: s.key, terrain: G.data.screens[s.key].terrain, anchor: G.data.anchors['{kind}'], gorgon: !!s.gorgon, hydra: !!s.hydra, pegasus: !!s.pegasus, cyclops: !!s.hasCyclops }}; }})()")
            print("  target:", json.dumps(st2))
        if "fort" in which:
            spot = await pg.evaluate("""(()=>{ for (let r=4;r<14;r++) for (let y=-r;y<=r;y++) for (let x=-r;x<=r;x++) { const f=fortressAt(G.data.seed,x,y); if(!f) continue;
                const cx=f.x0-2, cy=f.y0+1; if(fortressAt(G.data.seed,cx,cy) || Math.abs(cx)+Math.abs(cy)<3) continue; return [f.id, f.x0, f.y0, cx, cy]; } })()""")
            print("fort spot:", spot)
            fid, fx, fy, cx, cy = spot
            await pg.evaluate(f"for (let y={fy-3};y<={fy+5};y++) for (let x={fx-3};x<={fx+5};x++) if(!(x==={cx}&&y==={cy})) delete G.data.screens[x+','+y]")
            await visit(pg, cx, cy, "{terrain:2,special:false,feature:'Wild wood',cleared:[]}")
            h = await pg.evaluate(f"G.data.hints?.['{fid}']"); name = await pg.evaluate(f"G.data.siteNames?.['{fid}']")
            print(" hint:", h, "| name reserved:", name)
            txt = await pg.evaluate(f"(()=>{{const s={Wd}, q=s.targets.find(q=>q.label==='Read the signpost'); q.act(); return window._log.slice(-1)[0]; }})()")
            print(" sign:", txt.replace("\n", " ")[:300])
            await shot(pg, "/home/claude/test/hints_fort.png", h["tx"] * 16 + 8, h["ty"] * 16 + 8)
            await pg.evaluate(f"G.data.wx={fx}; G.data.wy={fy+1}; G.data.entry='W'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
            await pg.wait_for_timeout(1500); await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
            print(" found citadel:", await pg.evaluate(f"G.data.sites['{fid}']?.name"))
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
