"""The giants' textures at 6x on sand (both frames): /home/claude/test/giant_sheet.png."""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(2500)
        await pg.evaluate("""(()=>{ const T=game.textures, cv=document.createElement('canvas'); cv.width=900; cv.height=420; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.fillStyle='#d8c08a'; c.fillRect(0,0,820,420);
          ['gcrab','gscorpion','gsnake'].forEach((k,i)=>{ const src=T.get(k).getSourceImage(); c.drawImage(src, 6+i*300, 6, src.width*4, 32*4); });
          ['crab','scorpion','snake'].forEach((k,i)=>{ const src=T.get(k).getSourceImage(); c.drawImage(src, 6+i*300, 150, 32*4, 16*4); });
          cv.id='sheet'; cv.style.position='fixed'; cv.style.left='0'; cv.style.top='0'; cv.style.zIndex=99; document.body.appendChild(cv); })()""")
        await pg.wait_for_timeout(300); await pg.locator("#sheet").screenshot(path="/home/claude/test/giant_sheet.png")
        await b.close()
asyncio.run(main())
