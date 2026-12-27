"""Dec 27: a boat held against a side edge of a sea map goes on even when something else is holding it (a knock that
never ran out, a leave that never finished)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def go(pg, x, y, entry):
    await pg.evaluate(f"(()=>{{ G.data.wx={x}; G.data.wy={y}; G.data.entry='{entry}'; G.data.boatCarry=true; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()")
    await pg.wait_for_timeout(1500); await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        x, y = await pg.evaluate("(()=>{ const W=window.WORLD; for (let r=3;r<30;r++) for (let y=-r;y<=r;y++) for (let x=-r;x<=r;x++) { if (Math.max(Math.abs(x),Math.abs(y))!==r) continue; if ([-1,0,1].every(d=>W.seaField(G.seaPlan,x+d,y)>2.5) && !W.isleAt(G.data.seed,x,y)) return [x,y]; } })()")
        for (key, entry, jam) in [("a", "E", "s.knock = 999;"), ("d", "W", "s.leaving = true;"), ("a", "E", "s.knock = 999; s.leaving = true;")]:
            await go(pg, x, y, entry)
            here = await pg.evaluate("[G.data.wx, G.data.wy]")
            await pg.wait_for_timeout(1300)
            await pg.evaluate(f"(()=>{{ const s={Wd}; {jam} if (!s.boat) return; s.player.setPosition({'8' if key == 'a' else 'WORLD.WW*16-8'}, s.player.y); s.boat.img.setPosition(s.player.x, s.player.y + 12); }})()")
            if here != [x, y]: bad.append("didn't start on the sea square")
            await pg.keyboard.down(key); moved = False
            for _ in range(20):
                await pg.wait_for_timeout(400)
                st = await pg.evaluate(f"[G.data.wx, G.data.wy, Math.round({Wd}.player.x)]")
                if (st[0], st[1]) != (x, y): moved = True; break
            await pg.keyboard.up(key)
            print(jam, key, "moved" if moved else f"STUCK {st}")
            if not moved: bad.append(jam)
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.knock = 0; }})()"); await pg.wait_for_timeout(1200)
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
