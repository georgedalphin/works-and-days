"""Spots on pictures (Dec 17): the fallen herm clicked anywhere on its picture, and faced from each side.\nFrom champ_hermes.py: The gods' champions (Dec 16): Hermes' path (revised: the cattle walked backwards; guide of souls, the lost dead scattered), end to end. The calling; the fallen herm (Eudora; 2 stones and oil,
Kratos); guide of souls (the shrine at dusk; the unburied traveller by night, refused without the Lament, then
without an obol, then buried, Pneuma, 1 silver paid); Ares in the bronze jar (the shrine by night; the giants' jar,
refused without a hook-key, then the bolt lifted, Techne with locks); the winged sandals at favor 12.
Shots champ_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
Vi = "game.scene.getScene('Village')"
TALK = f"({U}.talkLast ? {U}.talkLast.text : '')"
R = "G.data.champ.Aphrodite"
async def opts(pg): return await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def choose(pg, prefix):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}+' in '+{U}.talkOpts.map(o=>o.label).join('|')); o.fn();}})()"); await pg.wait_for_timeout(200)
async def go(pg, scene, wx=None, wy=None):
    xy = f"G.data.wx={wx}; G.data.wy={wy};" if wx is not None else ""
    await pg.evaluate(f"(()=>{{ {U}.closeTalk && {U}.closeTalk(); {xy} G.data.scene='{scene}'; G.data.entry='S'; game.scene.getScenes(true).find(s=>s.goTo).goTo('{scene}'); }})()")
    for _ in range(80):
        await pg.wait_for_timeout(300)
        if await pg.evaluate(f"game.scene.isActive('{scene}') && !!game.scene.getScene('{scene}').player"): break
    await pg.wait_for_timeout(1500)
async def act(pg, scene, label):
    return await pg.evaluate(f"(()=>{{ const t = game.scene.getScene('{scene}').targets.find(t=>t.label&&t.label.startsWith({label!r})); if (!t) return 'NO TARGET: ' + game.scene.getScene('{scene}').targets.filter(t=>t.label).map(t=>t.label).join(' | '); t.act(); return 'ok'; }})()")
from nymphs import visit
R = "G.data.champ.Hermes"
BEACH = "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}"
async def at(pg, label, clock):
    await pg.evaluate(f"G.data.clock = {clock}; G.data.favor.Hermes = Math.max(G.data.favor.Hermes, window._fav||6); 0")
    return await act(pg, "Village", label)
async def shore(pg, label, clock, extra=""):
    await pg.evaluate(f"G.data.favor.Hermes = Math.max(G.data.favor.Hermes, window._fav||6); 0")
    await visit(pg, 4, 0, BEACH, f"G.data.clock={clock}; {extra}")
    await pg.evaluate(f"G.data.clock = {clock}; 0")
    return await act(pg, "Wild", label)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        KIND = "window._r = Math.random; let n = 3; Math.random = () => n-- > 0 ? 0.05 : window._r(); 0"
        UNKIND = "Math.random = window._r; 0"
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Techne','Gnosis']) G.data.aretai[a] = 40; })()")
        r = await pg.evaluate("(()=>{ G.data.favor.Hermes = 6; G.data.favor.Apollo = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/broad traveller's hat/.test(x)).length; })()")
        print("calling:", r)
        if r != 1: bad.append("no calling")
        # trial 1: the fallen herm
        await pg.evaluate("window._fav = 6; G.data.favor.Hermes = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Eudora what the travellers"); print("t1 Eudora:", (await pg.evaluate(TALK))[:130])
        hx, hy = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.addItem('Stone', 2); G.addItem('OliveOil', 1); G.data.clock = 4; 0")
        await go(pg, "Wild", hx, hy)
        # where is the herm's picture, and where is its spot?
        info = await pg.evaluate(f"""(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Raise the fallen'));
          const im=s.children.list.find(o=>o.type==='Image'&&o.texture&&o.texture.key==='hermfallen'); const b=im.getBounds();
          return {{t:[t.x,t.y], img:[b.x,b.y,b.width,b.height]}}; }})()""")
        print("herm:", info)
        bx, by, bw, bh = info["img"]
        # stand the player just south of the herm, the camera centred, zoom 3
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({bx+bw/2}, {by+bh+14}); s.cameras.main.centerOn({bx+bw/2}, {by+bh/2}); s.facing=3; }})()")
        await pg.wait_for_timeout(600)
        found = []
        for fx, fy in [(0.15, 0.3), (0.5, 0.2), (0.85, 0.5), (0.5, 0.8), (0.1, 0.9)]:
            wx, wy = bx + bw*fx, by + bh*fy
            xy = await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.cameras.main, r=game.canvas.getBoundingClientRect(), k=r.width/game.canvas.width; return [r.left + ({wx}-c.worldView.x)*c.zoom*k, r.top + ({wy}-c.worldView.y)*c.zoom*k]; }})()")
            await pg.mouse.move(xy[0], xy[1]); await pg.wait_for_timeout(250)
            lab = await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.findTarget(); return t ? t.label : '(none)'; }})()")
            found.append(lab.startswith("Raise"))
            print(f"  cursor on the herm at ({fx},{fy}):", lab)
        await pg.screenshot(path=SHOT + "spot_herm.png")
        # without the mouse: facing it from each side
        await pg.evaluate("window.dispatchEvent(new MouseEvent('mouseout')); 0")
        sides = []
        for px, py, f in [(bx+bw/2, by+bh+10, 3), (bx-8, by+bh-4, 2), (bx+bw+8, by+bh-4, 1), (bx+bw/2, by-6, 0)]:
            r = await pg.evaluate(f"(()=>{{ const s={Wd}; const cm=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Object.getPrototypeOf(s)),'cursorMode'); s.player.setPosition({px},{py}); s.facing={f}; const save=s.mouseUsed; s.mouseUsed=false; const t=s.findTarget(); s.mouseUsed=save; return t ? t.label : '(none)'; }})()")
            sides.append(r.startswith("Raise")); print(f"  facing it from {(px-bx, py-by)}:", r)
        print("RESULT cursor", sum(found), "/", len(found), "| facing", sum(sides), "/", len(sides))
        # raise it: the herm stands, and stays (Dec 17, George: a playtester's raised herm stayed lying)
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({bx+bw/2}, {by+bh+10}); s.facing=3; }})()")
        print(" raise:", await act(pg, "Wild", "Raise the fallen herm"), "|", (await pg.evaluate(TALK))[:120])
        await pg.evaluate(f"{U}.closeTalk(); 0"); await pg.wait_for_timeout(1500)
        st = await pg.evaluate(f"""(()=>{{ const s={Wd}; const ims=s.children.list.filter(o=>o.type==='Image'&&o.texture&&(o.texture.key==='herm'||o.texture.key==='hermfallen')).map(o=>o.texture.key);
            const k=G.data.wx+','+G.data.wy; return {{ims, kept: JSON.stringify(G.data.screens[k].champProps), herm: JSON.stringify(G.data.herms[k]), stage: G.data.champ.Hermes.stage}}; }})()""")
        print(" after:", st)
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(4); s.cameras.main.centerOn({bx+bw/2}, {by}); }})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=SHOT + "spot_herm_raised.png")
        await go(pg, "Village"); await go(pg, "Wild", hx, hy)
        back = await pg.evaluate(f"{Wd}.children.list.filter(o=>o.type==='Image'&&o.texture&&(o.texture.key==='herm'||o.texture.key==='hermfallen')).map(o=>o.texture.key+'@'+Math.round(o.x)+','+Math.round(o.y))")
        print(" back again:", back)
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn({bx+bw/2}, {by}); }})()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=SHOT + "spot_herm_back.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
