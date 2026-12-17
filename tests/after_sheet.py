"""The pictures places take with the story (Dec 17), drawn at 5x: before and after. Shot after_pictures.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
KEYS = [["k_bones", "k_grave"], ["k_stele_over", "k_stele_tended"], ["v_woodpile", "k_beacon0", "k_beacon1", "k_ashes"], ["herm", "k_supper"], ["k_spring", "k_olive"],
        ["goldtree", "goldtree_1", "goldtree_2", "goldtree_3"], ["olivestump", "oliveshoot"], ["altar", "k_krotala", "k_bfeather"]]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("""(rows)=>{ const S=5, cv=document.createElement('canvas'); cv.width=1300; cv.height=rows.length*70*S/5*1.15+40; cv.id='sheet';
          const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.fillStyle='#9c9a5a'; c.fillRect(0,0,cv.width,cv.height); let y=10;
          for (const row of rows) { let x=10, h=0; for (const k of row) { const img=game.textures.get(k).getSourceImage(); c.drawImage(img, 0,0,img.width,img.height, x, y, img.width*S, img.height*S); x+=img.width*S+20; h=Math.max(h,img.height*S); } y+=h+16; }
          cv.height=y; const c2=cv; document.body.innerHTML=''; document.body.appendChild(c2);
          // redraw after the resize (it clears)
          const d=c2.getContext('2d'); d.imageSmoothingEnabled=false; d.fillStyle='#9c9a5a'; d.fillRect(0,0,c2.width,c2.height); y=10;
          for (const row of rows) { let x=10, h=0; for (const k of row) { const img=game.textures.get(k).getSourceImage(); d.drawImage(img, 0,0,img.width,img.height, x, y, img.width*S, img.height*S); x+=img.width*S+20; h=Math.max(h,img.height*S); } y+=h+16; } }""", KEYS)
        await pg.locator("#sheet").screenshot(path="/home/claude/test/after_pictures.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
