"""Merchants (Dec 17): a village's merchant's house (three villages in four) and a living citadel's (one in every
seventeen houses): their fine things, a rare good bought, selling to them. Shots merchants_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
src = open("tests/goddesses.py").read()
exec(src[src.index("opts = lambda"):src.index("\nasync def main")])
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
async def visit_merchant(pg, label, bad):
    t = await pg.evaluate(f"{Wd}.targets.filter(t => t.label && /the merchant$/.test(t.label)).map(t => t.label)")
    if not t: return False
    print(" ", label, "target:", t[0])
    await act(pg, "The house of"); print("   greet:", (await talk_text(pg))[:160]); o = await opts(pg); print("   opts:", o)
    await pg.screenshot(path=f"/home/claude/test/merchants_{label}.png")
    await choose(pg, "Look over their fine things"); print("   fine:", (await talk_text(pg))[:200].replace("\n", " "))
    await pg.screenshot(path=f"/home/claude/test/merchants_{label}_fine.png")
    await pg.evaluate(f"{U}.closeTalk()"); await act(pg, "The house of")
    goods = [x for x in o if "silver" in x or ":" in x and not x.startswith(("Look", "Sell"))]
    if goods:
        before = await pg.evaluate("G.data.silver"); await choose(pg, goods[0].split(":")[0]); after = await pg.evaluate("G.data.silver")
        print("   bought", goods[0], "|", before, "->", after, "|", (await talk_text(pg))[:100])
        if after >= before: bad.append(f"{label}: nothing bought")
    else: bad.append(f"{label}: no rare goods")
    await choose(pg, "Sell to them"); print("   sell panel open:", await pg.evaluate(f"!!{U}.market && {U}.market.visible"))
    await pg.evaluate(f"(()=>{{ const u={U}; if (u.closeMarket) u.closeMarket(); u.closeTalk(); }})()")
    return True
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.data.silver = 2000; G.data.clock = 3; })()")
        hs = await pg.evaluate("(()=>{ const W = window.WORLD, out = []; for (let r = 4; r < 30 && out.length < 12; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue; const h = W.hamletAt(G.data.seed, x, y); if (h) out.push([x, y, (h.seed >>> 3) % 4 !== 0, h.name]); } return out; })()")
        print("villages:", hs[:12], "| with a merchant:", sum(1 for h in hs if h[2]), "of", len(hs))
        ok = False
        for x, y, m, nm in hs:
            if not m: continue
            await go(pg, x, y)
            if await visit_merchant(pg, "village", bad): ok = True; break
        if not ok: bad.append("no village merchant visited")
        f = await pg.evaluate("(()=>{ const W = window.WORLD; for (let r = 6; r < 80; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue; const f = W.fortressAt(G.data.seed, x, y); if (f && f.x0 === x && f.y0 === y && f.fate === 'thriving') return f; } return null; })()")
        print("citadel:", f["id"]); ok = False
        for iy in range(3):
            for ix in range(3):
                await go(pg, f["x0"] + ix, f["y0"] + iy, "S")
                if await pg.evaluate(f"{Wd}.site?.fate") != "thriving": continue
                if await visit_merchant(pg, "citadel", bad): ok = True; break
            if ok: break
        if not ok: print(" (this citadel turned out not to be a living city, or no merchant's house)"); bad.append("no citadel merchant visited")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none"); await b.close()
asyncio.run(main())
