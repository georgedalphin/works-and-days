"""The gymnasion as the screen at (1,1) (Dec 10): from the village east; the layout (gym_day.png, gym_theater.png);
out north, east and south into the wild and back in from each; the race still runs; the theater's audience and
telling of deeds (with untold Kleos); night (no audience)."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
A = "game.scene.getScenes(true).find(s=>s.goTo)"
async def at(pg): return await pg.evaluate(f"[{A}.scene.key, G.data.wx, G.data.wy, Math.round({A}.player.x), Math.round({A}.player.y)]")
async def wait_scene(pg, key):
    await pg.wait_for_timeout(1200); await pg.wait_for_function(f"game.scene.isActive('{key}') && game.scene.getScene('{key}').player?.active", timeout=60000); await pg.wait_for_timeout(800)
async def walk(pg, key, ms):
    await pg.keyboard.down(key); await pg.wait_for_timeout(ms); await pg.keyboard.up(key)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); print("setup ok", flush=True)
        await pg.evaluate("G.data.fatigue=0; G.data.favor.Poseidon=12")
        await pg.evaluate(f"G.data.entry='W'; G.data.scene='Gym'; {A}.goTo('Gym')"); await wait_scene(pg, "Gym")
        print("in gym:", await at(pg), "| audience", await pg.evaluate("game.scene.getScene('Gym').audience.length"), "| screens 1,1:", await pg.evaluate("G.data.screens['1,1']?.terrain"))
        await pg.evaluate("(()=>{const s=game.scene.getScene('Gym'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1.5); s.cameras.main.centerOn(320,240);})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/gym_day.png")
        await pg.evaluate("(()=>{const s=game.scene.getScene('Gym'); s.cameras.main.setZoom(3); s.cameras.main.centerOn(168, 330);})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/gym_theater.png")
        await pg.evaluate("(()=>{const s=game.scene.getScene('Gym'); s.cameras.main.startFollow(s.player);})()")
        # theater
        await pg.evaluate("G.data.untold=[{why:'you drove off a wolf from the shepherd',n:3},{why:'you answered the Sphinx',n:2}]; G.data.toldDay=-1; G.data.aretai.Logos=40")
        n = await pg.evaluate("game.scene.getScene('Gym').audience.length")
        if n < 2: await pg.evaluate("(()=>{const s=game.scene.getScene('Gym'); for (let i=0;i<5;i++){ s.audience.push({sprite: s.add.rectangle(0,0,1,1)}); }})()")
        k0 = await pg.evaluate("G.data.currencies.Kleos")
        await pg.evaluate("game.scene.getScene('Gym').tellTales()"); print("tell:", (await pg.evaluate(f"{U}.talkLast.text"))[:300], "| Kleos", k0, "->", await pg.evaluate("G.data.currencies.Kleos"))
        await pg.evaluate(f"{U}.closeTalk()")
        # out north and back
        for (dx, dy, key, back) in [(20*16, 24, "w", "s"), (39*16-10, 14*16, "d", "a"), (12*16, 29*16-10, "s", "w")]:
            await pg.evaluate(f"(()=>{{const s=game.scene.getScene('Gym'); s.player.setPosition({dx},{dy});}})()")
            await walk(pg, key, 500); await wait_scene(pg, "Wild"); here = await at(pg)
            print(f" out {key}:", here)
            await walk(pg, back, 2500)
            ok = await pg.evaluate("game.scene.isActive('Gym')")
            if not ok:
                await pg.evaluate(f"(()=>{{const s={A}; s.player.setPosition(s.player.x, s.player.y); }})()")
            try:
                await wait_scene(pg, "Gym"); print("   back in:", await at(pg))
            except Exception as e: print("   back FAILED:", await at(pg))
        # race
        await pg.evaluate("G.data.silver=20; game.scene.getScene('Gym').startRace((p)=>{window._place=p})"); await pg.wait_for_timeout(500)
        await pg.wait_for_timeout(3200); await pg.keyboard.down("d"); await pg.wait_for_timeout(12000); await pg.keyboard.up("d"); await pg.wait_for_timeout(1500)
        print("race place:", await pg.evaluate("window._place"))
        # night
        await pg.evaluate(f"G.data.clock=G.daylight+3; G.data.entry='W'; {A}.goTo('Village')"); await wait_scene(pg, "Village")
        await pg.evaluate(f"G.data.entry='W'; {A}.goTo('Gym')"); await wait_scene(pg, "Gym")
        print("night audience:", await pg.evaluate("game.scene.getScene('Gym').audience.length"))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/gym_map.png"); await pg.keyboard.press("x")
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
