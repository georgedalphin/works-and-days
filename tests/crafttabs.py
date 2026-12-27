"""Dec 27: tabs in the crafting windows."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
TEXTS = f"(()=>{{ const u={U}; return u.children.list.flatMap(o=>o.list ? o.list : [o]).map(o=>o.text).filter(t=>typeof t==='string'); }})()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        for at in ["hand", "workbench", "forge", "loom", "kiln", "press"]:
            await pg.evaluate(f"(()=>{{ const u={U}; u.closeCraft(); u.openCraft('{at}'); }})()")
            ts = await pg.evaluate(TEXTS)
            tabs = [t for t in ts if t.split(" ")[0] in ["All","Mending","Tools","Weapons","Wear","Building","Furniture","Goods","Dyes"] and t.split(" ")[-1].isdigit() and len(t) < 16]
            print(at, tabs)
            await pg.screenshot(path=f"/home/claude/test/craft_{at}.png")
        # click Wear at the workbench
        await pg.evaluate(f"(()=>{{ const u={U}; u.closeCraft(); u.openCraft('workbench'); }})()")
        ok = await pg.evaluate(f"(()=>{{ const u={U}; const t=u.children.list.flatMap(o=>o.list ? o.list : [o]).find(o=>typeof o.text==='string' && /^Wear \\d+$/.test(o.text)); if(!t) return false; t.emit('pointerdown'); return true; }})()")
        ts = await pg.evaluate(TEXTS)
        rows = [t.split("  ←")[0] for t in ts if "←" in t]
        print("wear tab", ok, rows)
        await pg.screenshot(path="/home/claude/test/craft_workbench_wear.png")
        if not ok or "Round shield" not in rows or "Beehive" in rows: bad.append(f"wear tab rows {rows}")
        # closing and reopening keeps the tab; making something keeps it
        await pg.evaluate(f"(()=>{{ const u={U}; u.closeCraft(); u.openCraft('workbench'); }})()")
        ts = await pg.evaluate(TEXTS)
        if not any(t.startswith("Round shield") for t in ts if "←" in t) or any("Beehive" in t for t in ts if "←" in t): bad.append("tab not kept")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
