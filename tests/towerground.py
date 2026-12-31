"""Dec 31: each tower (and cave level) is its own ground: something dropped in one isn't in the next. Walking down out
through a tower's door leaves it; walking up into a cave's mouth leaves it."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from katabasis import go
from playwright.async_api import async_playwright
Tw = "game.scene.getScene('Tower')"; Cv = "game.scene.getScene('Cave')"
async def tower(pg, key):
    await pg.evaluate(f"(()=>{{ const s={Wd}; s.enterTower('{key}','Ruined watchtower', s.player.x, s.player.y, false); }})()")
    await pg.wait_for_function(f"game.scene.isActive('Tower') && {Tw}.player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await go(pg, "Wild", "G.data.wx=2; G.data.wy=0; G.data.entry=''")
        await tower(pg, "2,0:Look tower:1")
        await pg.evaluate(f"(()=>{{ const s={Tw}; G.addItem('Thistle',1); s.leaveOnGround('Thistle',1); }})()")
        k1 = await pg.evaluate(f"[{Tw}.groundKey(), Object.keys(G.data.dropped).filter(k=>/tower|Tower/.test(k))]"); print(" dropped in tower 1:", k1)
        # walk out the door: from the middle of the floor, down
        d = await pg.evaluate(f"{Tw}.doorOut"); print(" door:", d)
        await pg.evaluate(f"(()=>{{ const s={Tw}; s.player.setPosition({d['x']}, {d['y']} - 60); s.player.body.reset({d['x']}, {d['y']} - 60); }})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.down("s"); await pg.wait_for_timeout(1800); await pg.keyboard.up("s")
        try:
            await pg.wait_for_function("game.scene.isActive('Wild')", timeout=20000); out = True
        except Exception: out = False
        print(" walked out the door:", out)
        if not out: bad.append("walking down through the door didn't leave the tower")
        await pg.wait_for_function(f"{Wd}.player?.active", timeout=60000); await pg.wait_for_timeout(2000)
        await tower(pg, "3,0:Other tower:1")
        t2 = await pg.evaluate(f"[{Tw}.groundKey(), {Tw}.pickups.filter(p=>p.left).map(p=>p.left.id)]"); print(" tower 2:", t2)
        if "Thistle" in t2[1] or t2[0] == k1[0]: bad.append("the thistle followed into another tower")
        # A cave: walk up into the mouth.
        await pg.evaluate(f"{Tw}.leaveTower()"); await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player?.active", timeout=60000); await pg.wait_for_timeout(2000)
        await pg.evaluate(f"{Wd}.enterCave()"); await pg.wait_for_function(f"game.scene.isActive('Cave') && {Cv}.player?.active", timeout=60000); await pg.wait_for_timeout(2000)
        u = await pg.evaluate(f"{Cv}.wayUp"); print(" cave mouth:", u, "player", await pg.evaluate(f"[{Cv}.player.x|0, {Cv}.player.y|0]"))
        await pg.evaluate(f"(()=>{{ const s={Cv}; s.player.setPosition({u['x']}, {u['y']} + 50); s.player.body.reset({u['x']}, {u['y']} + 50); }})()"); await pg.wait_for_timeout(300)
        await pg.keyboard.down("w"); await pg.wait_for_timeout(1800); await pg.keyboard.up("w")
        try:
            await pg.wait_for_function("game.scene.isActive('Wild')", timeout=20000); out2 = True
        except Exception: out2 = False
        print(" walked out of the cave:", out2)
        if not out2: bad.append("walking up into the mouth didn't leave the cave")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
