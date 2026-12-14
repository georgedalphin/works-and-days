"""A farm (or hut) on a landmark's screen is laid out clear of it (Dec 14: a Barn landmark stood on a farm's fold).
New farms on a Barn screen never overlap it, and an older save's farm that does is moved clear. Shot farmclear.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
BOX = f"""(()=>{{ const s={Wd}, f=s.rec.farm, lm=s.lm; if (!f||!lm) return null;
  const bx=lm.x*16, by=lm.y*16; const b=s.children.list.find(o=>o.texture?.key==='lm_barn');
  return {{ farm:[f.tx,f.ty,f.w,f.h], lm:[lm.x,lm.y,lm.def.r], barn: b ? [Math.round(b.x/16), Math.round(b.y/16)] : null,
    clash: s.landmarkClash(f.tx-2,f.ty-2,f.tx+f.w+1,f.ty+f.h+1),
    barnOnFarm: b ? (b.x/16 > f.tx-3 && b.x/16 < f.tx+f.w+3 && b.y/16 > f.ty-3 && b.y/16 < f.ty+f.h+4) : null }}; }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        t = 3; await pg.evaluate("window.FARM_SURE=true; 0")
        n = 0
        for i in range(6):
            x, y = 21 + i * 2, -9 - i
            # a Barn screen with a farm rolled fresh (a medium one: the biggest)
            await visit(pg, x, y, f"{{terrain:{t},special:false,feature:'Barn',cleared:[]}}", "")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.rec.farm=undefined; s.scene.restart(); }})()")
            await pg.wait_for_timeout(2500); await pg.wait_for_function(f"{Wd}.player?.active && game.scene.isActive('Wild')", timeout=60000)
            r = await pg.evaluate(BOX); print(i, r)
            if r: n += 1
            if r and (r["clash"] or r["barnOnFarm"]): bad.append(f"farm over the barn: {r}")
        if not n: bad.append("no farm laid on any Barn screen")
        # an older save: the farm laid right over the landmark, then the screen visited again
        await pg.evaluate(f"(()=>{{ const s={Wd}, lm=s.lm; s.rec.farm = s.rec.farm ?? {{ w:19, h:11, kind:'flock', size:'medium', second:'grain', seed:12345, rel:0 }}; s.rec.farm.tx=Math.max(3,lm.x-9); s.rec.farm.ty=Math.max(3,lm.y-5); window._was=[s.rec.farm.tx,s.rec.farm.ty]; s.scene.restart(); }})()")
        await pg.wait_for_timeout(2500); await pg.wait_for_function(f"{Wd}.player?.active && game.scene.isActive('Wild')", timeout=60000)
        r = await pg.evaluate(BOX); print("old save: was", await pg.evaluate("window._was"), "now", r)
        if not r or r["clash"] or r["barnOnFarm"]: bad.append(f"old farm not moved clear: {r}")
        await pg.evaluate(f"(()=>{{const s={Wd}, f=s.rec.farm; s.cameras.main.stopFollow(); s.cameras.main.setZoom(1); s.cameras.main.centerOn(320,240); }})()")
        await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/farmclear.png")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
