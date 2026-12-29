"""Dec 29: Knossos, three screens by three, and the Labyrinth dressed. Offline: every place is reachable from the roads.
In the game: Minos and Ariadne in the palace; Daedalus' advice (NE); a storage jar (W); the gate (SE) into the
Labyrinth: its chambers, crypt pillars, the forgotten shrine, chalk arrows (with Daedalus' word) at the turnings; and
back out to the gate."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
Lb = "game.scene.getScene('Labyrinth')"
async def at(pg, x0, y0, ix, iy):
    await pg.evaluate(f"G.data.wx={x0+ix};G.data.wy={y0+iy};G.data.entry='N'; {Wd}.scene.restart()"); await pg.wait_for_timeout(9000)
    return await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(Boolean)")
async def act(pg, prefix, sc=Wd):
    return await pg.evaluate(f"(()=>{{const s={sc}; const t=s.targets.find(t=>t.label && t.label.startsWith({prefix!r})); if(!t) return 'NO TARGET'; t.act(); return ({U}.talkLast?.text||'').slice(0,200); }})()")
async def opt(pg, prefix):
    return await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) return 'NO OPTION: '+{U}.talkOpts.map(o=>o.label).join(' | '); o.fn(); return ({U}.talkLast?.text||'').slice(-220); }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 2, 0); bad = []
        a = await pg.evaluate("G.data.anchors.knossos"); x0, y0 = map(int, a.split(",")); print("knossos at", a)
        t = await at(pg, x0, y0, 1, 1); print("palace:", t)
        for want in ["Stand before Minos", "Speak with Ariadne"]:
            if want not in t: bad.append(f"palace lacks {want}")
        print("minos:", await act(pg, "Stand before Minos")); print("  ", await opt(pg, "Ask him about the Labyrinth")); await pg.evaluate(f"{U}.closeTalk()")
        if await pg.evaluate("JSON.stringify([G.data.sites.Knossos?.w, G.data.sites.Knossos?.h])") != "[3,3]": bad.append("site not 3x3")
        t = await at(pg, x0, y0, 2, 0); print("NE:", t)
        await pg.evaluate("G.data.aretai.Phoenix = 20")
        print("daedalus:", await act(pg, "Speak with Daedalus")); d = await opt(pg, "Ask him how to find"); print("  ", d); await pg.evaluate(f"{U}.closeTalk()")
        if not await pg.evaluate("!!G.data.sites.Knossos.marks.daedalus"): bad.append("no Daedalus advice")
        t = await at(pg, x0, y0, 0, 1); print("W:", len([x for x in t if 'jar' in x]), "jars")
        if not any("jar" in x for x in t): bad.append("no jars")
        t = await at(pg, x0, y0, 2, 2); print("SE:", t)
        await pg.evaluate("G.addOrDrop('Wine', 2); G.addOrDrop('Torch', 2)")
        print("gate:", await act(pg, "Go into the Labyrinth")); await opt(pg, "Go in"); await pg.wait_for_timeout(12000)
        lab = await pg.evaluate(f"(()=>{{ const s={Lb}; const k=s.children.list.filter(o=>o.texture).map(o=>String(o.texture.key)); return [G.data.scene, k.filter(x=>x.startsWith('lab_chalk')).length, k.filter(x=>x==='lab_pillar').length, k.filter(x=>x.startsWith('lab_fr_')).length, k.filter(x=>x==='lab_light').length, k.filter(x=>x==='lab_den').length, s.targets.map(t=>t.label).filter(Boolean)]; }})()")
        print("labyrinth (scene, chalk, pillars, frescoes, light shafts, den, targets):", lab)
        if lab[0] != "Labyrinth": bad.append("didn't go in")
        if not (10 <= lab[1] <= 200): bad.append(f"chalk count {lab[1]}")
        if lab[2] < 6 or lab[3] < 10 or lab[5] != 1: bad.append("labyrinth not dressed")
        sh = await pg.evaluate(f"(()=>{{ const s={Lb}; const t=s.targets.find(t=>t.label && t.label.startsWith('Pour')); if(!t) return 'NO SHRINE'; s.labShrine(); return window._log.slice(-1)[0]; }})()"); print("shrine:", sh)
        await pg.evaluate(f"(()=>{{ const s={Lb}; const t=s.targets.find(t=>t.label && t.label.startsWith('Climb')); t.act(); }})()"); await pg.wait_for_timeout(12000)
        out = await pg.evaluate(f"[G.data.scene, G.data.wx-({x0}), G.data.wy-({y0}), Math.round({Wd}.player.x/16), Math.round({Wd}.player.y/16)]"); print("out:", out)
        if out[:3] != ["Wild", 2, 2]: bad.append("didn't come out at the gate")
        print("ERRS", errs[:3]); print("BAD", bad); await b.close()
asyncio.run(main())
