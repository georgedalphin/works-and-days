"""Sheets of the round things redrawn in whole pixels: landmarks scaled up, and the creation backdrop."""
import asyncio
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
KEYS = ["bigoak", "beetree", "den", "log", "pressruin", "mound", "palm", "ripple", "v_plane"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=SHOT + "pixel_creation.png")
        # the landmark sheet, at 4x
        await pg.evaluate(f"""(()=>{{ const keys={KEYS}; game.scene.getScene('Creation') && game.scene.getScene('Village');
          const T=game.textures; const cv=document.createElement('canvas'); cv.width=960; cv.height=520; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.fillStyle='#7a9a4a'; c.fillRect(0,0,960,520);
          let x=6, y=6, rowH=0; for (const k of keys) {{ if (!T.exists(k)) {{ continue; }} const src=T.get(k).getSourceImage(); const s=k==='v_plane'?3:4; if (x+src.width*s>960) {{ x=6; y+=rowH+8; rowH=0; }} c.drawImage(src, x, y, src.width*s, src.height*s); x+=src.width*s+8; rowH=Math.max(rowH, src.height*s); }}
          cv.id='sheet'; cv.style.position='fixed'; cv.style.left='0'; cv.style.top='0'; cv.style.zIndex=99; document.body.appendChild(cv); }})()""")
        await pg.wait_for_timeout(300)
        await pg.locator("#sheet").screenshot(path=SHOT + "pixel_sheet.png")
        await b.close()
asyncio.run(main())
