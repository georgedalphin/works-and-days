"""Places that change with the story (Dec 17). sections: kit, tree, olive, marsh.
kit: each month-story step with a place (hera_wedding spring, athena_olive, asclepius_snake spring, dionysus_anthesteria grave,
hades_stranger bones, hecate_supper herm, dioskouroi_beacon woodpile) set up on a cleared screen, finished, its picture checked,
then the screen left and visited again (kept). tree: the golden apple tree through three picks. olive: Athena's olive on a
thriving citadel's rock, burned while her trial is on and green after. marsh: the rattles on the altar, taken; the feathers.
Shots after_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def go(pg, x, y):
    await pg.evaluate(f"G.data.wx={x};G.data.wy={y};G.data.entry='W';G.data.scene='Wild';{Wd}.scene.restart()"); await pg.wait_for_timeout(1500)
    await pg.wait_for_function(f"{Wd}.player?.active && game.scene.isActive('Wild')", timeout=60000); await pg.wait_for_timeout(1200)
async def shot(pg, name, x, y, z=4):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom({z}); s.cameras.main.centerOn({x},{y}); {U}.closeTalk&&{U}.closeTalk(); }})()")
    await pg.wait_for_timeout(500); await pg.screenshot(path=f"/home/claude/test/after_{name}.png")
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
IDS = ["hera_wedding", "athena_olive", "asclepius_snake", "dionysus_anthesteria", "hades_stranger", "hecate_supper", "dioskouroi_beacon"]
async def main():
    which = sys.argv[1:] or ["kit", "tree", "olive", "marsh"]
    ids = IDS
    for w in which:
        if w.startswith("kit:"): ids = w[4:].split(","); which.append("kit")
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if "kit" in which:
            for i, kid in enumerate(ids):
                i = IDS.index(kid)
                wx, wy = 5 + i, 9
                await pg.evaluate(f"G.data.screens['{wx},{wy}']={{terrain:3,special:false,feature:'',cleared:[]}}; G.data.godThread=null; 0")
                await go(pg, wx, wy)
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}, d=window.THREADKIT.find(k=>k.id==='{kid}'); const idx=d.steps.findIndex(st=>st.after);
                    G.data.godThread = {{ id:'{kid}', year:G.data.year, month:G.data.month, stage: idx, gate: 0, vars: {{}} }};
                    const x=s.player.x+40, y=s.player.y; const n0=s.targets.length; s.kitSpot(x, y); const t=s.targets[s.targets.length-1];
                    const im=s.children.list.filter(o=>o.type==='Image'&&o.texture&&o.texture.key===d.steps[idx].sprite).pop();
                    const before=im?im.texture.key:'(none)'; t.label;  // drawn
                    // finish the step (the last step finishes the story)
                    if (idx >= d.steps.length-1) G.data.godThread.done = true; else G.data.godThread.stage = idx+1;
                    t.label; const after = im && im.active ? im.texture.key : '(gone)';
                    window._at=[im?im.x:x, im?im.y:y];
                    return {{step: idx, of: d.steps.length, before, after, want: d.steps[idx].after, keep: JSON.stringify(G.data.screens['{wx},{wy}'].champProps)}}; }})()""")
                print(kid, r)
                at = await pg.evaluate("window._at")
                await pg.wait_for_timeout(500)
                await shot(pg, f"{kid}_done", at[0], at[1] - 10)
                await pg.evaluate("G.data.godThread=null; 0")
                await go(pg, wx + 1, wy); await go(pg, wx, wy)
                kept = await pg.evaluate(f"{Wd}.children.list.filter(o=>o.type==='Image'&&o.texture&&/^(k_|herm|stele)/.test(o.texture.key)).map(o=>o.texture.key+'@'+Math.round(o.x)+','+Math.round(o.y))")
                print("   back again:", kept)
                await shot(pg, f"{kid}_later", at[0], at[1] - 10)
        if "tree" in which:
            await pg.evaluate("G.data.hesperides={ladon:'slain',atlas:'waiting',picked:0,giftMonth:-1,met:true}; 0")
            await go(pg, 12, 9)
            keys = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.setupHesperides(); const out=[s.hespTreeImg.texture.key]; for(let i=0;i<3;i++){{ s.hespTree(); out.push(s.hespTreeImg.texture.key); }} return out; }})()""")
            print("tree:", keys)
            await shot(pg, "goldtree", 20*16+8, 12*16-14)
        if "olive" in which:
            f = await pg.evaluate(f"""(()=>{{const s={Wd}; for(let y=-60;y<=60;y++) for(let x=-60;x<=60;x++){{ const f=s.siteFns.fortressAt(G.data.seed,x,y); if(f && f.fate==='thriving') return f; }} return null; }})()""")
            print("citadel at:", f and (f["x0"], f["y0"], f["fate"]))
            for ix in range(2):
                for iy in range(2):
                    await go(pg, f["x0"] + ix, f["y0"] + iy)
                    has = await pg.evaluate(f"{Wd}.targets.some(t=>t.label&&/palace altar/.test(t.label))")
                    if has: spot = (ix, iy); break
                else: continue
                break
            name = await pg.evaluate(f"Object.values(G.data.sites).find(s=>s.x0==={f['x0']}&&s.y0==={f['y0']}).name"); print("citadel:", name, "| altar screen", spot)
            ti = await pg.evaluate("window.CHAMPIONS_EXPORT ? 0 : 0")
            for state in ["burned", "grown"]:
                if state == "burned": await pg.evaluate(f"(()=>{{ const t=(G.data.champ??={{}}); t.Athena={{trial:1, stage:2, vars:{{city:{name!r}}}, called:0}}; G.data.athenaOlive=undefined; }})()")
                else: await pg.evaluate(f"(()=>{{ G.data.champ.Athena.trial=2; G.data.athenaOlive={name!r}; }})()")
                await go(pg, f["x0"] + spot[0], f["y0"] + spot[1])
                o = await pg.evaluate(f"(()=>{{ const im={Wd}.children.list.find(o=>o.type==='Image'&&o.texture&&/^olive(stump|shoot)$/.test(o.texture.key)); return im ? [im.texture.key, im.x, im.y] : null; }})()")
                print(f"olive {state}:", o)
                if o: await shot(pg, f"olive_{state}", o[1] - 15, o[2] - 12)
        if "marsh" in which:
            await pg.evaluate("G.data.stym={left:8,met:true}; G.data.favor.Athena=2; 0")
            await go(pg, 13, 9)
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.setupStym(); const a=!!s.stymRattles; s.stymAltar(); const b=!!(s.stymRattles&&s.stymRattles.active);
                G.data.stym.left=1; s.stymKilled(); const n=s.children.list.filter(o=>o.type==='Image'&&o.texture&&o.texture.key==='k_bfeather').length; return {{rattlesBefore:a, rattlesAfter:b, feathers:n}}; }})()""")
            print("marsh:", r)
            await shot(pg, "marsh", 22*16, 15*16, 2.5)
            await shot(pg, "marsh_altar", 13*16+8, 9*16+4)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
