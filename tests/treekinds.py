# The kinds of trees in each land; riverside planes and willows; palms at an oasis; cypresses by a shrine; figs picked; a plane felled.
# Sections: lands, sites, use. Shots /home/claude/test/tk_*.png.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)
ARGS = sys.argv[1:] or ["lands", "sites", "use"]
N = [1]
NAMES = "{7:'oak',60:'holm',61:'fig',62:'cypress',63:'plane',64:'willow',65:'palm',13:'olive',30:'pine',5:'sapling'}"

async def go(pg, terrain, feature="Stone outcrop", extra=""):
    N[0] += 1; k = f"{N[0]},5"
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {{WILDFOLK_PCT:0, LAIR_PCT:0}}); G.data.screens['{k}']={{terrain:{terrain},special:false,feature:'{feature}',cleared:[]{extra}}};
      G.data.wx={N[0]}; G.data.wy=5; G.data.entry='W'; G.data.scene='Wild'; G.data.fatigue=0; G.essence={{...G.essenceMax}}; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
    await pg.wait_for_timeout(1500)
    return k

async def count(pg):
    return await pg.evaluate(f"""(()=>{{ const s={Wd}, n={{}}, names={NAMES}; s.objects.forEachTile(t=>{{ const k=names[t.index]; if(k) n[k]=(n[k]||0)+1; }}); n.tallImgs=s.talls.size; n.river=!!s.rec.river; return n; }})()""")

async def shot(pg, name, x, y, z=2):
    await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom({z}); c.centerOn({x},{y}); }})()"); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f"/home/claude/test/tk_{name}.png")
    await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.cameras.main; c.setZoom(3); c.startFollow(s.player); }})()")

async def find(pg, idx):
    return await pg.evaluate(f"(()=>{{ const s={Wd}; let at=null; s.objects.forEachTile(t=>{{ if(!at && t.index==={idx}) at=[t.x,t.y]; }}); return at; }})()")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        if "lands" in ARGS:
            for ter, nm in [(1, "valleys"), (2, "forest"), (3, "farmland"), (5, "marsh"), (11, "badlands"), (12, "heights")]:
                await go(pg, ter)
                c = await count(pg); print(f"{nm}:", c)
                at = None
                for idx in [62, 63, 64, 61, 60]:
                    at = await find(pg, idx)
                    if at: break
                if at: await shot(pg, nm, at[0]*16+8, at[1]*16)
        if "sites" in ARGS:
            await go(pg, 8, "Oasis"); print("oasis:", await count(pg))
            at = await find(pg, 65)
            if at: await shot(pg, "oasis", at[0]*16+8, at[1]*16, 3)
            await go(pg, 3, "Stone outcrop", ", shrine:{tx:18,ty:10,god:'Demeter',seed:5}")
            print("shrine:", await count(pg), await pg.evaluate(f"[{Wd}.objects.getTileAt(17,11)?.index, {Wd}.objects.getTileAt(21,11)?.index]"))
            await shot(pg, "shrine", 19*16+8, 11*16, 3)
        if "use" in ARGS:
            await go(pg, 3)
            await pg.evaluate(f"""(()=>{{ const s={Wd}, L=s.objects; L.putTileAt(61, 25, 15); L.putTileAt(63, 27, 15); s.addTrunk(25,15); s.addTrunk(27,15); s.dressTall(); s.player.setPosition(25*16+8, 16*16+8); }})()""")
            for month in [7, 1]:
                await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.month={month}; G.data.selected=-1; G.data.slots.forEach((sl,i)=>{{ if(sl && sl.id==='Figs') G.data.slots[i]=null; }}); s.facingTile=()=>[25,15]; s.useItem(); }})()")
                print(f" fig, month {month}:", await pg.evaluate("window._log.slice(-1)[0]"))
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.useItem(); }})()"); print(" fig again:", await pg.evaluate("window._log.slice(-1)[0]"))
            await pg.evaluate(f"(()=>{{ const s={Wd}; G.addItem('axe',1); G.data.selected=G.data.slots.findIndex(sl=>sl&&sl.id==='axe'); s.facingTile=()=>[27,15]; }})()")
            for i in range(3):
                await pg.evaluate(f"G.essence={{...G.essenceMax}}; G.data.fatigue=0; {Wd}.useItem()"); print(" axe:", await pg.evaluate("window._log.slice(-1)[0]"))
            print(" plane gone:", await pg.evaluate(f"[{Wd}.objects.getTileAt(27,15)?.index ?? -1, !{Wd}.talls.has(15*1000+27)]"))
            await pg.evaluate("G.data.month = 0; 0")
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
