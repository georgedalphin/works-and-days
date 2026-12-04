"""Torches and lamps: T with nothing held; a torch held and lit (the light's radius, torchLit); 2 s of burning; its last
ten seconds flickering (radius sampled); burnt out (one torch gone, out, the message); putting it away douses it; a lamp
dry → filled from olive oil and lit (wider light); the lamp running dry. In a cave: dark without a light, lit with T
(the overlay brightens), the last seconds flickering; Q on a crag, a vein and the floor (light_*.png)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
C = "game.scene.getScene('Cave')"
async def into_cave(pg, ctype, level=1):
    await pg.evaluate(f"G.data.anchors.cave='1,0'; G.data.caves['1,0']={{type:'{ctype}',boss:'appeased',hoard:false,mined:{{}}}}; G.data.cave={{key:'1,0',level:{level}}}; G.data.entry=''; G.data.px=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('Cave')")
    for _ in range(40):
        if await pg.evaluate(f"game.scene.isActive('Cave') && !!{C}.player && {C}.cameras.main.fadeEffect && !{C}.cameras.main.fadeEffect.isRunning"): break
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1200)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        S = "game.scene.getScenes(true).find(s=>s.goTo)"
        sel = lambda id: pg.evaluate(f"(()=>{{ if(!G.count('{id}')) G.addItem('{id}', 1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='{id}'); }})()")
        T = lambda: pg.keyboard.press("t")
        await pg.evaluate("G.removeItem('Torch',99); G.removeItem('Lamp',99); G.data.selected = G.data.slots.findIndex(s=>!s)"); await T(); await pg.wait_for_timeout(200); print("no light at all:", await log(pg, 1))
        await pg.evaluate("G.addItem('Torch', 1)"); await T(); await pg.wait_for_timeout(200); print("T with a torch in the pack, nothing held:", await log(pg, 1), "| on", await pg.evaluate("G.data.light.on"), await pg.evaluate("G.data.light.which")); await T(); await pg.wait_for_timeout(200)
        await pg.evaluate("G.addItem('Torch', 2)"); await sel("Torch"); await T(); await pg.wait_for_timeout(300)
        print("torch lit:", await log(pg, 1), "| on", await pg.evaluate("G.data.light.on"), "| radius", await pg.evaluate(f"{S}.fireLights().map(f=>Math.round(f.r)).join(',')"), "| left", await pg.evaluate("G.data.light.torch.toFixed(1)"))
        await pg.wait_for_timeout(2000); print("after 2 s:", await pg.evaluate("G.data.light.torch.toFixed(1)"))
        await pg.evaluate("G.data.light.torch = 8"); rs = []
        for _ in range(8): rs.append(await pg.evaluate(f"Math.round({S}.fireLights()[0]?.r ?? 0)")); await pg.wait_for_timeout(50)
        print("last seconds, radius samples:", rs)
        n0 = await pg.evaluate("G.count('Torch')"); await pg.evaluate("G.data.light.torch = 0.3"); await pg.wait_for_timeout(1200)
        print("burnt out:", await log(pg, 1), "| torches", n0, "->", await pg.evaluate("G.count('Torch')"), "| on", await pg.evaluate("G.data.light.on"), "| next torch", await pg.evaluate("G.data.light.torch"))
        await T(); await pg.wait_for_timeout(200); await pg.keyboard.press("1"); await pg.wait_for_timeout(300)
        print("put away (keeps burning):", await pg.evaluate("G.data.light.on"), "| radius", await pg.evaluate(f"Math.round({S}.fireLights()[0]?.r ?? 0)")); await T(); await pg.wait_for_timeout(200)
        await pg.evaluate("G.data.light.oil = 0; G.addItem('OliveOil', 1)"); await sel("Lamp"); await T(); await pg.wait_for_timeout(300)
        print("lamp:", await pg.evaluate("window._log.slice(-2).join(' | ')"), "| oil", await pg.evaluate("Math.round(G.data.light.oil)"), "| radius", await pg.evaluate(f"Math.round({S}.fireLights()[0]?.r ?? 0)"), "| OliveOil left", await pg.evaluate("G.count('OliveOil')"))
        await pg.evaluate("G.data.light.oil = 0.3"); await pg.wait_for_timeout(1000); print("dry:", await log(pg, 1))
        # Underground.
        await pg.evaluate("G.data.selected = G.data.slots.findIndex(s=>!s); G.data.light.on=false")
        await into_cave(pg, "sacred")
        print("cave, no light:", await pg.evaluate("G.data.torchLit"), await pg.evaluate(f"{C}.dark.texture.key"), "|", await log(pg, 1))
        await pg.screenshot(path="/home/claude/test/light_dark.png")
        await sel("Torch"); await T(); await pg.wait_for_timeout(500)
        print("cave, torch lit:", await pg.evaluate("G.data.torchLit"), await pg.evaluate(f"{C}.dark.texture.key"))
        await pg.screenshot(path="/home/claude/test/light_lit.png")
        await pg.evaluate("G.data.light.torch = 6"); ks = []
        for _ in range(10): ks.append(await pg.evaluate(f"{C}.dark.texture.key")); await pg.wait_for_timeout(120)
        print("guttering:", ks)
        q = await pg.evaluate(f"""(()=>{{const s={C}; s.cursorMode=false; const out=[]; const L=s.objects; const [px,py]=s.playerTile();
          const want=[['crag', [{','.join(['59'])}]]]; const find=(pred)=>{{ for(let y=0;y<L.layer.height;y++) for(let x=0;x<L.layer.width;x++){{ const t=L.getTileAt(x,y); if(t && pred(t.index)) return [x,y,t.index]; }} return null; }};
          for (const [name, pred] of [['crag', i=>i===8], ['vein', i=>[50,51,52,53,54,55,56,57,58].includes(i)]]) {{ const f=find(pred); if(!f) {{ out.push(name+': none'); continue; }} s.player.setPosition(f[0]*16+8, (f[1]+1)*16+8); s.facing=3; out.push(name+'('+f[2]+'): '+s.subjectAt()); }}
          s.player.setPosition(px*16+8, py*16+8); s.facing=0; out.push('floor: '+s.subjectAt()); return out.join(' | '); }})()""")
        print("Q in the cave:", q)
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
