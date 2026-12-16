"""The sea plan, for real (Dec 16): walk screen by screen from home toward this world's sea, each screen made and drawn
as you come to it; the land gives way to one shore, then open sea. And an older world's plan is fitted to the sea it
has already found (its direction, and about where it begins)."""
import asyncio, sys, math
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def go(pg, x, y, entry):
    await pg.evaluate(f"(()=>{{ G.data.wx={x}; G.data.wy={y}; G.data.scene='Wild'; G.data.entry='{entry}'; const s=game.scene.getScenes(true).find(s=>s.goTo); s.leaving=false; s.goTo('Wild'); }})()")
    for _ in range(60):
        await pg.wait_for_timeout(250)
        if await pg.evaluate(f"game.scene.isActive('Wild') && G.data.screens['{x},{y}'] && !!game.scene.getScene('Wild').player && game.scene.getScene('Wild').key === '{x},{y}'"): break
    await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        # an older world: sea already found to the south-west; the plan follows it
        f = await pg.evaluate("(()=>{ const keep = G.data.screens; G.data.screens = { '-6,6': { terrain: 6, cleared: [] }, '-5,5': { terrain: 7, shore: { N: '0', S: '1', E: '0', W: '1' }, cleared: [] }, '-7,4': { terrain: 6, cleared: [] } }; delete G.data.seaPlan; const p = G.seaPlan; const out = [Math.round(p.ang * 180 / Math.PI), Math.round(p.dist * 10) / 10]; G.data.screens = keep; delete G.data.seaPlan; return out; })()")
        print("an older world, sea found to the south-west: plan (degrees, screens out):", f)
        if not (100 < f[0] < 170): bad.append("fit angle " + str(f))
        # walk toward this world's sea
        a, dist = await pg.evaluate("[G.seaPlan.ang, G.seaPlan.dist]")
        print(f"this world's sea lies at {round(math.degrees(a))} degrees, from about {dist} screens out")
        dx, dy = math.cos(a), math.sin(a)
        path, shot = [], False
        x, y = 0, 0
        for step in range(1, 16):
            nx, ny = round(dx * step), round(dy * step)
            if (nx, ny) == (x, y): continue
            if (nx, ny) in [(0, 0), (0, 1)]: continue
            entry = "W" if nx > x else "E" if nx < x else "N" if ny > y else "S"
            x, y = nx, ny
            await go(pg, x, y, entry)
            t = await pg.evaluate(f"[G.data.screens['{x},{y}']?.terrain, JSON.stringify(G.data.screens['{x},{y}']?.shore ?? null)]")
            path.append((x, y, t[0]))
            if t[0] == 7 and not shot:
                shot = True
                await pg.evaluate("(()=>{ const s = game.scene.getScene('Wild'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1); s.cameras.main.centerOn(s.physics.world.bounds.centerX, s.physics.world.bounds.centerY); G.say(''); })()")
                await pg.wait_for_timeout(800); await pg.screenshot(path="/home/claude/test/sea_coast.png")
            if t[0] == 6: break
        print(" walked (x, y, terrain):", path)
        kinds = [k for _, _, k in path]
        if 7 not in kinds: bad.append("never reached a coast")
        if 7 in kinds and 6 in kinds and kinds.index(6) < kinds.index(7): bad.append("ocean before coast")
        if any(k in (6, 7) for k in kinds[:max(0, int(dist) - 4)]): bad.append("sea too near home")
        print("errors:", errs[:3])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
