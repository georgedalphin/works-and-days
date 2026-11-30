"""Sheep and wild rams. Sections (args): buy, wild, trade, sheet.
buy: a ewe from Theron, the farm pen, petting and shearing (knife/sickle), the ewe's milk, the fleece clock.
wild: rams in the Mineral Hills; the autumn rut raising their temper; a farmstead flock of sheep; a shepherd's flock.
trade: the loom's Cloth from Wool, the clothier and merchant's prices.
sheet: the sheep and ram strips and the Wool and Horn icons (/home/claude/test/sheep_sheet.png)."""
import asyncio, base64, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, log, opts, choose, U, Wd
Fa = "game.scene.getScene('Farm')"; Vi = "game.scene.getScene('Village')"
SHOT = "/home/claude/test/"

async def restart(pg):
    await pg.evaluate(f"G.data.scene='Wild'; {U}.closeTalk(); {Wd}.scene.restart()")
    await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player && !{Wd}.leaving", timeout=90000)
    await pg.wait_for_timeout(1200)

async def main():
    which = sys.argv[1:] or ["sheet", "trade", "wild", "buy"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 2, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        if "sheet" in which:
            url = await pg.evaluate("""(()=>{ const c=document.createElement('canvas'); c.width=420; c.height=140; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.fillStyle='#5f7a3a'; x.fillRect(0,0,420,140);
              let px=4; for (const k of ['sheep','ram']) { const t=game.textures.get(k); for (const n of t.getFrameNames().slice(0,4)) { const f=t.get(n); x.drawImage(f.source.image,f.cutX,f.cutY,f.cutWidth,f.cutHeight,px,4,f.cutWidth*4,f.cutHeight*4); px+=f.cutWidth*4+6; } }
              let ix=4; for (const id of ['Wool','Horn','Cloth']) { const f=game.textures.getFrame('items',id); if(f) x.drawImage(f.source.image,f.cutX,f.cutY,f.cutWidth,f.cutHeight,ix,84,f.cutWidth*3,f.cutHeight*3); ix+=56; }
              return c.toDataURL(); })()""")
            open(SHOT + "sheep_sheet.png", "wb").write(base64.b64decode(url.split(",")[1]))
            print("sheet saved", flush=True)
        if "trade" in which:
            r = await pg.evaluate("(()=>{ const m=window.RECIPES||null; return null; })()")
            print("wool items:", await pg.evaluate("[G.itemName?G.itemName('Wool'):'Wool', G.value?G.value('Wool'):'?', G.value?G.value('Horn'):'?'].join(' ')"), flush=True)
            await pg.evaluate("G.addItem('Wool', 4)")
            print(" wool in pack:", await pg.evaluate("G.count('Wool')"), flush=True)
        if "wild" in which:
            # rams in the Mineral Hills
            n = 0; seen = 0
            for i in range(8):
                await pg.evaluate(f"G.data.screens['{i+5},5']={{terrain:4,special:false,cleared:[]}}; G.data.wx={i+5}; G.data.wy=5")
                await restart(pg)
                k = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='ram').length")
                n += k; seen += 1 if k else 0
            print(f"Mineral Hills, 8 screens: rams on {seen}, {n} in all", flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.summon('ram'); window._ram=s.animals[s.animals.length-1]; }})()")
            for mon, label in [(0, "spring"), (4, "autumn")]:
                await pg.evaluate(f"G.data.month={mon}")
                hits = await pg.evaluate(f"(()=>{{let h=0; for(let i=0;i<400;i++) if({Wd}.aggressionRoll(window._ram)) h++; return h; }})()")
                print(f" ram stands its ground in {label} ({await pg.evaluate('G.month.season')}): {hits}/400", flush=True)
            await pg.evaluate("G.data.month=0")
            await pg.evaluate(f"window._ram.sprite.setPosition({Wd}.player.x+40,{Wd}.player.y); {Wd}.cameras.main.setZoom(4)"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "sheep_ram.png")
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)")
            # a farmstead flock
            await pg.evaluate(f"{Wd}.rec.farm = {{tx: 14, ty: 8, w: 13, h: 9, kind: 'flock', size: 'small', seed: 4242, rel: 0}}; {Wd}.rec.hut = null")
            await restart(pg)
            print("farmstead flock:", await pg.evaluate(f"{Wd}.farmGoats.map(a=>a.kind).join(',')"), flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(20.5*16, 19*16); const c=s.cameras.main; c.stopFollow(); c.setZoom(2.5); c.centerOn(20.5*16, 12.5*16);}})()"); await pg.wait_for_timeout(1000)
            await pg.screenshot(path=SHOT + "sheep_farmstead.png")
            await pg.evaluate(f"{Wd}.rec.farm = undefined; {Wd}.cameras.main.setZoom(3).startFollow({Wd}.player)")
        if "buy" in which:
            await pg.evaluate("G.data.silver = 200; G.data.fatigue = 0")
            await pg.evaluate(f"G.data.entry='N'; G.data.scene='Village'; {Wd}.goTo('Village')"); await pg.wait_for_timeout(4000)
            await pg.evaluate(f"{U}.livestock({{id:'theron', name:'Theron'}})"); await pg.wait_for_timeout(200)
            print("livestock:", await opts(pg), flush=True)
            await choose(pg, "Buy a ewe"); print(" bought:", await pg.evaluate(f"{U}.talkLast.text"), "| silver", await pg.evaluate("G.data.silver"), "| lore", await pg.evaluate("G.lore('sheep')"), flush=True)
            await choose(pg, "Buy a ewe")
            print(" flock:", await pg.evaluate("G.data.goats.map(g=>g.name+(g.sheep?' (ewe)':' (goat)')).join(', ')"), flush=True)
            await pg.evaluate(f"{U}.closeTalk(); G.data.entry='W'; G.data.scene='Farm'; {Vi}.goTo('Farm')"); await pg.wait_for_timeout(4500)
            await pg.evaluate(f"{U}.closeTalk()"); await pg.wait_for_timeout(800)
            print("pen:", await pg.evaluate(f"{Fa}.goats.map(o=>o.a.kind+':'+o.g.name).join(' ')"), flush=True)
            ewe = f"{Fa}.goats.find(o=>o.g.sheep)"
            print(" label:", await pg.evaluate(f"{Fa}.goatLabel({ewe}.g)"), flush=True)
            await pg.evaluate(f"(()=>{{const o={ewe}; {Fa}.tendGoat(o.g,o.a);}})()"); print(" pet:", await log(pg, 1), flush=True)
            print(" label:", await pg.evaluate(f"{Fa}.goatLabel({ewe}.g)"), flush=True)
            # no blade first
            stash = await pg.evaluate("JSON.stringify(G.data.slots)")
            await pg.evaluate("G.data.slots = G.data.slots.map(s=>s&&(s.id==='sickle'||s.id==='Knife')?null:s)")
            await pg.evaluate(f"(()=>{{const o={ewe}; {Fa}.tendGoat(o.g,o.a);}})()"); print(" no blade:", await log(pg, 1), flush=True)
            await pg.evaluate(f"G.data.slots = JSON.parse({stash!r})")
            w0 = await pg.evaluate("G.count('Wool')")
            await pg.evaluate(f"(()=>{{const o={ewe}; {Fa}.tendGoat(o.g,o.a);}})()"); print(" shear:", await log(pg, 1), "| wool +", await pg.evaluate("G.count('Wool')") - w0, flush=True)
            await pg.evaluate(f"{ewe}.g.fed = true")
            print(" label:", await pg.evaluate(f"{Fa}.goatLabel({ewe}.g)"), flush=True)
            await pg.evaluate(f"(()=>{{const o={ewe}; {Fa}.tendGoat(o.g,o.a);}})()"); print(" milk:", await log(pg, 1), flush=True)
            await pg.evaluate(f"(()=>{{const o={ewe}; {Fa}.tendGoat(o.g,o.a);}})()"); print(" status:", await log(pg, 1), flush=True)
            await pg.evaluate(f"(()=>{{const f={Fa}; const o={ewe}; f.player.setPosition(o.a.sprite.x, o.a.sprite.y+30); f.cameras.main.setZoom(4);}})()"); await pg.wait_for_timeout(800)
            await pg.screenshot(path=SHOT + "sheep_pen.png")
            # the loom
            await pg.evaluate("G.addItem('Wool', 2)")
            print(" loom recipe:", await pg.evaluate("JSON.stringify((window.__RECIPES||[]).find?.(r=>r.out==='Cloth'))"), flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
