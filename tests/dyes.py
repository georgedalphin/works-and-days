"""Flowers and dyes. Sections (args): sheet, wild, vat.
sheet: the new items' icons and their plants, bare and in flower (/home/claude/test/dyes_sheet.png).
wild: which of the new plants grow on a spring meadow, a summer hillside, an autumn hillside, and a shore.
vat: the workbench offers the dye vat; one set down on the farm; its panel (dyes_vat.png); red cloth made; the chiton you wear
dyed woad blue, and the cloak saffron (dyes_dressed.png); the clothier, fruit-seller and merchant prices."""
import asyncio, base64, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U, log
SHOT = "/home/claude/test/"
Fa = "game.scene.getScene('Farm')"
NEW = ["Anemone", "Hyacinth", "Narcissus", "Violets", "Iris", "Lily", "Madder", "Weld", "Woad", "Saffron", "Murex", "Alum",
       "RedCloth", "YellowCloth", "SaffronCloth", "BlueCloth", "GreenCloth", "PurpleCloth", "DyeVat"]
PLANTS = ["anemone", "hyacinth", "narcissus", "violets", "iris", "lily", "madder", "weld", "woad", "krokos", "murex", "alum"]

async def restart(pg):
    await pg.evaluate(f"G.data.scene='Wild'; {U}.closeTalk(); {Wd}.scene.restart()")
    await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player && !{Wd}.leaving", timeout=90000)
    await pg.wait_for_timeout(1200)

async def main():
    which = sys.argv[1:] or ["sheet", "wild", "vat"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 1, 3, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        if "sheet" in which:
            url = await pg.evaluate(f"""(()=>{{ const ids={NEW!r}, pl={PLANTS!r}; const c=document.createElement('canvas'); c.width=Math.max(ids.length, pl.length*2)*52; c.height=110; const x=c.getContext('2d'); x.imageSmoothingEnabled=false; x.fillStyle='#6f8a3a'; x.fillRect(0,0,c.width,c.height);
              ids.forEach((id,i)=>{{ const f=game.textures.getFrame('items', id); if(f) x.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, i*52+2, 2, 48, 48); }});
              const fr=game.textures.get('forage'); const names=fr.getFrameNames();
              pl.forEach((id,i)=>{{ for (const k of [0,1]) {{ const f=fr.get(id+(k?'_fruit':'')) || fr.get(id+'_'+k) || fr.get(id); if (f && f.name!=='__BASE') x.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, (i*2+k)*52+2, 56, 48, 48); }} }});
              return c.toDataURL() + '|' + names.slice(0,6).join(','); }})()""")
            data, names = url.split("|")
            open(SHOT + "dyes_sheet.png", "wb").write(base64.b64decode(data.split(",")[1]))
            print("sheet saved; forage frame names look like:", names, flush=True)
        if "wild" in which:
            for terrain, month, label in [(1, 10, "spring meadow"), (4, 1, "summer hills"), (4, 4, "autumn hills"), (7, 1, "summer shore"), (3, 0, "summer farmland"), (5, 8, "late-winter marsh")]:
                seen = {}
                for k in range(3):
                    await pg.evaluate(f"G.data.screens['{20+k},{terrain*3+month}']={{terrain:{terrain},special:false,cleared:[]}}; G.data.wx={20+k}; G.data.wy={terrain*3+month}; G.data.month={month}")
                    await restart(pg)
                    for d in await pg.evaluate(f"{Wd}.spots.map(s=>s.def.id)"):
                        if d in PLANTS: seen[d] = seen.get(d, 0) + 1
                print(f"{label}: {seen}", flush=True)
            await pg.evaluate("G.data.month=0")
        if "vat" in which:
            await pg.evaluate("['Clay','Stone','Wood'].forEach(id=>G.addItem(id,20)); G.data.fatigue=0")
            await pg.evaluate(f"{U}.openCraft('workbench')"); await pg.wait_for_timeout(300)
            has = await pg.evaluate(f"(()=>{{ const c=[...{U}.children.list].filter(o=>o.type==='Container' && o.mask)[0] || {U}.craft; return c.list.filter(o=>o.text && /Dye vat/.test(o.text)).map(o=>o.text).join(' | '); }})()")
            print("workbench offers:", has, flush=True)
            await pg.evaluate(f"{U}.closeCraft()")
            await pg.evaluate("G.data.placed.push({id:'DyeVat', where:'farm', x:28, y:18}); G.data.entry='S'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
            await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fa}.player && !{Fa}.leaving", timeout=90000); await pg.wait_for_timeout(1500)
            await pg.evaluate(f"{U}.closeTalk(); {Fa}.player.setPosition(28*16+8, 19*16+10)"); await pg.wait_for_timeout(800)
            print(" on the farm:", await pg.evaluate(f"{Fa}.targets.filter(t=>/dye vat/.test(t.label||'')).map(t=>t.label).join(', ')"), flush=True)
            await pg.evaluate("[['Cloth',6],['Madder',4],['Alum',4],['Woad',6],['Weld',2],['Saffron',3],['Murex',3]].forEach(([id,n])=>G.addItem(id,n)); G.essence={...G.essenceMax}; G.data.fatigue=0")
            await pg.evaluate(f"{Fa}.targets.find(t=>/dye vat/.test(t.label||'')).act()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=SHOT + "dyes_vat.png")
            rows = await pg.evaluate(f"(()=>{{ const c=[...{U}.children.list].filter(o=>o.type==='Container' && o.mask)[0] || {U}.craft; return c.list.filter(o=>o.text && o.text.includes('←')).map(o=>o.text.split('  ←')[0] + (o.input?'':' (lacking)')); }})()")
            print(" vat rows:", rows, flush=True)
            async def make(prefix):
                await pg.evaluate(f"G.essence={{...G.essenceMax}}; G.data.fatigue=0")
                await pg.evaluate(f"(()=>{{ const c=[...{U}.children.list].filter(o=>o.type==='Container' && o.mask)[0] || {U}.craft; const t=c.list.find(o=>o.text && o.text.startsWith({prefix!r}) && o.input); if(!t) throw new Error('no row '+{prefix!r}); t.emit('pointerdown'); }})()")
                await pg.wait_for_timeout(300)
                return await pg.evaluate("G.messages.slice(-1)[0].text")
            print(" make:", await make("Madder-red cloth"), "| red cloth", await pg.evaluate("G.count('RedCloth')"), flush=True)
            print(" dye:", await make("Dye the chiton you wear woad blue"), "| dyed", await pg.evaluate("JSON.stringify(G.data.dyed)"), flush=True)
            await pg.evaluate("G.addItem('Cloak',1); G.wear('Cloak'); window.dressPlayer(game.scene.getScene('Farm'))")
            await pg.evaluate(f"{U}.closeCraft(); {U}.openCraft('dyevat')"); await pg.wait_for_timeout(300)
            print(" dye:", await make("Dye the woolen cloak you wear saffron"), "| dyed", await pg.evaluate("JSON.stringify(G.data.dyed)"), flush=True)
            await pg.evaluate(f"{U}.closeCraft(); {Fa}.cameras.main.setZoom(7)"); await pg.wait_for_timeout(500)
            for f in [0, 2, 3]:
                await pg.evaluate(f"{Fa}.facing={f}"); await pg.wait_for_timeout(250)
                await pg.screenshot(path=SHOT + f"dyes_dressed_{f}.png", clip={"x": 400, "y": 240, "width": 160, "height": 160})
            await pg.evaluate(f"{Fa}.cameras.main.setZoom(3)")
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
