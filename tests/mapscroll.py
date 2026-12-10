"""The map's smallest scale and scrolling (Dec 10): far marks make it scroll; arrows point off the edge; drag, keys, close."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("G.data.anchors.cave='3,0'; G.data.screens['3,0'] ??= {terrain:4,special:false,feature:'x',cleared:[]}; G.data.perses={step:1,strangerDay:1,letters:[],a:{id:'Fa',name:'Tiryns',x:-14,y:-11},b:{id:'Fb',name:'Midea',x:18,y:9}}; G.data.anchors.nemea='-6,14'; (G.data.told??={}).nemea=true")
        await pg.keyboard.press("m"); await pg.wait_for_timeout(700); await pg.screenshot(path="/home/claude/test/mapscroll_1.png")
        print("open:", await pg.evaluate(f"!!{U}.mapPanel"))
        for _ in range(4): await pg.keyboard.press("ArrowRight"); await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/mapscroll_2.png")
        print("after keys, open:", await pg.evaluate(f"!!{U}.mapPanel"), "| layer x:", await pg.evaluate(f"{U}.mapPanel.list.find(o=>o.type==='Container').x"))
        await pg.mouse.move(480, 300); await pg.mouse.down(); await pg.mouse.move(380, 180, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/mapscroll_3.png")
        print("after drag, open:", await pg.evaluate(f"!!{U}.mapPanel"), "| layer:", await pg.evaluate(f"(()=>{{const l={U}.mapPanel.list.find(o=>o.type==='Container'); return [l.x,l.y];}})()"))
        await pg.mouse.click(480, 300); await pg.wait_for_timeout(300); print("after click, open:", await pg.evaluate(f"!!{U}.mapPanel"))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(500); await pg.keyboard.press("x"); await pg.wait_for_timeout(300); print("after x, open:", await pg.evaluate(f"!!{U}.mapPanel"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
