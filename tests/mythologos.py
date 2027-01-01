"""Dec 31: the Mythologos, from the title menu: categories, article lists, articles (scrolling), back and close."""
import asyncio
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
M = "game.scene.getScene('Mythologos')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(2500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(2500)
        labels = await pg.evaluate("(()=>{ const t=game.scene.getScene('Title'); return t.menu ? t.menu.list.filter(o=>o.type==='Text').map(o=>o.text) : null; })()"); print("menu:", labels)
        bad = []
        if not labels or not any("Mythologos" in l for l in labels): bad.append("no Mythologos in the menu")
        await pg.evaluate("(()=>{ const t=game.scene.getScene('Title'); const o=t.menu.list.find(o=>o.type==='Text' && /Mythologos/.test(o.text)); o.emit('pointerdown'); })()"); await pg.wait_for_timeout(800)
        cats = await pg.evaluate(f"{M}.cats.map(c=>c.name+':'+c.articles.length)"); print("categories:", cats)
        if len(cats) < 10 or any(c.endswith(":0") for c in cats): bad.append("empty categories")
        await pg.screenshot(path=SHOT + "myth_cats.png")
        await pg.keyboard.press("ArrowDown"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "myth_list.png")
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        a = await pg.evaluate(f"[{M}.focus, {M}.cats[{M}.cat].articles[{M}.sel].title, {M}.maxScroll]"); print("article:", a)
        await pg.screenshot(path=SHOT + "myth_article.png")
        # The world's first article, scrolled
        await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.keyboard.press("ArrowUp"); await pg.keyboard.press("ArrowUp"); await pg.keyboard.press("Enter"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        a2 = await pg.evaluate(f"[{M}.cats[{M}.cat].name, {M}.cats[{M}.cat].articles[{M}.sel].title, {M}.maxScroll]"); print("world article:", a2)
        await pg.screenshot(path=SHOT + "myth_world.png")
        for _ in range(4): await pg.keyboard.press("ArrowDown")
        print(" scrolled to:", await pg.evaluate(f"{M}.scrollY"))
        # every article renders without error
        n = await pg.evaluate(f"(()=>{{ const m={M}; let n=0; for (let c=0;c<m.cats.length;c++) for (let i=0;i<m.cats[c].articles.length;i++) {{ m.cat=c; m.sel=i; m.focus='article'; m.scrollY=0; m.draw(); n++; }} m.focus='cats'; m.cat=0; m.draw(); return n; }})()"); print("articles drawn:", n)
        short = await pg.evaluate(f"{M}.cats.flatMap(c=>c.articles.filter(a=>!a.text || a.text.trim().length < 40).map(a=>c.name+'/'+a.title))"); print("thin articles:", short[:12])
        await pg.evaluate(f"(()=>{{ const m={M}; m.cat=m.cats.findIndex(c=>c.name==='Mythic Creatures'); m.sel=m.cats[m.cat].articles.findIndex(a=>a.title==='Phoenix'); m.focus='article'; m.scrollY=0; m.draw(); }})()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SHOT + "myth_phoenix.png")
        await pg.evaluate(f"(()=>{{ const m={M}; m.cat=m.cats.findIndex(c=>c.name==='Tales'); m.sel=3; m.focus='article'; m.scrollY=0; m.draw(); }})()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SHOT + "myth_tale.png")
        await pg.evaluate(f"(()=>{{ const m={M}; m.cat=0; m.sel=4; m.focus='article'; m.scrollY=0; m.draw(); }})()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SHOT + "myth_phoenix_arete.png")
        await pg.evaluate(f"(()=>{{ const m={M}; m.cat=0; m.focus='list'; m.sel=0; m.draw(); }})()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SHOT + "myth_wheel_list.png")
        await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.wait_for_timeout(400)
        print("closed:", await pg.evaluate("!game.scene.isActive('Mythologos')"), "| menu live again:", await pg.evaluate("game.scene.getScene('Title').menu.visible"))
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
