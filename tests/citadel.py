"""Citadels after Mycenae (Dec 16): a thriving one and a ruined one, all nine screens photographed in the game's own art
(zoom 1, the UI hidden) and stitched into one picture each: citadel_<fate>.png. Also: the Lion Gate, the grave circle's
stelae, the palace targets, the counts of houses."""
import asyncio, sys, io
sys.path.insert(0, "tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
from PIL import Image
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
FIND = """((want) => { const W = window.WORLD; for (let r = 6; r < 60; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r) continue; const f = W.fortressAt(G.data.seed, x, y); if (f && f.x0 === x && f.y0 === y && (want === 'ruined' ? f.fate !== 'thriving' : f.fate === want)) return f; } return null; })"""
async def shoot(pg, ix, iy):
    await pg.evaluate("(()=>{ const s = game.scene.getScene('Wild'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1); s.cameras.main.centerOn(320, 240); s.player.setVisible(false); game.scene.getScene('UI').scene.setVisible(false); })()")
    await pg.wait_for_timeout(700)
    clip = await pg.evaluate("(()=>{ const c = game.scene.getScene('Wild').cameras.main, r = game.canvas.getBoundingClientRect(), k = r.width / game.canvas.width; return { x: r.left + (-c.worldView.x) * k, y: r.top + (-c.worldView.y) * k, width: 640 * k, height: 480 * k }; })()")
    png = await pg.screenshot(clip=clip)
    await pg.evaluate("(()=>{ game.scene.getScene('UI').scene.setVisible(true); game.scene.getScene('Wild').player.setVisible(true); })()")
    return Image.open(io.BytesIO(png)).convert("RGB").resize((640, 480))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.data.clock = 3; G.data.favor.Poseidon = 12; })()")
        for want in sys.argv[1:] or ["thriving", "brigands", "beast", "haunted"]:
            f = await pg.evaluate(FIND + f"('{want}')"); print(want, "citadel:", {k: f[k] for k in ["id", "gate", "fate"]})
            sheet = Image.new("RGB", (640 * 3, 480 * 3)); gates = []; cots = []
            for iy in range(3):
                for ix in range(3):
                    await go(pg, f["x0"] + ix, f["y0"] + iy, "S")
                    if (ix, iy) == (1, 1):
                        print("  heart targets:", await pg.evaluate(f"{Wd}.targets.map(t => t.label).filter(Boolean).slice(0, 12).join(' / ')"))
                        fate = await pg.evaluate(f"{Wd}.site.fate"); print("  fate as found:", fate)
                        if want in ("thriving", "brigands", "beast", "haunted") and fate != want: print("  (named a living city when found)")
                        L = await pg.evaluate(f"(()=>{{ const L = {Wd}.fort; return [L.houses.length, L.props.map(p => p[0]).join(','), {Wd}.site.layout, {Wd}.site.name]; }})()"); print("  houses, props, plan, name:", L)
                        if L[2] != 2: bad.append(f"{want}: plan {L[2]}")
                    gk = await pg.evaluate(f"{Wd}.children.list.filter(o => o.texture && /gate$/.test(o.texture.key) && /lion|citadel/.test(o.texture.key)).map(o => o.texture.key)")
                    if gk: print("  gate:", gk, "| name", await pg.evaluate(f"{Wd}.site.name")); gates.extend(gk)
                    cot = await pg.evaluate(f"{Wd}.children.list.filter(o => o.texture && /^cottage/.test(o.texture.key)).length"); cots.append(cot)
                    sheet.paste(await shoot(pg, ix, iy), (ix * 640, iy * 480))
            name = await pg.evaluate(f"G.data.sites['{f['id']}']?.name")
            print("  cottages per screen:", cots, "| gates:", gates)
            real = await pg.evaluate(f"G.data.sites['{f['id']}']?.fate")
            if real == "haunted" and sum(cots): bad.append("haunted with cottages")
            if real != "haunted" and sum(cots) < 10: bad.append(f"{real}: only {sum(cots)} cottages")
            if any(g == "liongate" for g in gates) != (name == "Mycenae"): bad.append(f"{name}: gates {gates}")
            sheet.save(f"/home/claude/test/citadel_{want}.png"); sheet.resize((960, 720), Image.LANCZOS).save(f"/home/claude/test/citadel_{want}_small.png")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none"); await b.close()
asyncio.run(main())
