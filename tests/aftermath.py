"""A fight's leavings (Dec 15): kill three beasts, step off the screen at once (before their drops are even laid out),
come straight back: the bodies, the blood and the drops are still there; picked-up drops don't come back; and in time
it all goes. Shot aftermath.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
COUNT = f"""(()=>{{ const s={Wd}; return {{ bodies: s.children.list.filter(o=>o.type==='Image' && o.flipY && o.tintTopLeft===0xb0a090).length, blood: s.children.list.filter(o=>o.type==='Image' && /^blood/.test(o.texture.key)).length, loot: s.pickups.filter(p=>p.lo).map(p=>p.id+'x'+p.qty).join(','), kept: JSON.stringify(Object.keys(G.data.aftermath||{{}})) }}; }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        rec = "{terrain:2,special:false,cleared:[]}"
        await visit(pg, 4, 3, rec, "G.data.clock = 4;")
        await pg.evaluate(f"""(()=>{{ const s={Wd}, px=s.player.x, py=s.player.y; for (const [k,dx] of [['wolf',-60],['boar',60],['deer',0]]) {{ const a=s.makeCreatureAt(k, px+dx, py+50); if (a) s.slay(a); }} }})()""")
        await pg.wait_for_timeout(150)  # (gone before the drops are laid out)
        print("at once:", await pg.evaluate(COUNT))
        await visit(pg, 5, 3, "{terrain:2,special:false,cleared:[]}")
        await visit(pg, 4, 3, rec)
        c = await pg.evaluate(COUNT); print("back again:", c)
        if c["bodies"] < 3 or not c["loot"] or c["blood"] < 1: bad.append(f"leavings gone: {c}")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); const l=s.pickups.find(p=>p.lo); s.cameras.main.centerOn(l.img.x, l.img.y - 6); }})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/aftermath.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        await pg.evaluate(f"(()=>{{ const s={Wd}; const l=s.pickups.find(p=>p.lo); if (l) s.player.setPosition(l.img.x, l.img.y - 4); }})()"); await pg.wait_for_timeout(600)
        picked = await pg.evaluate(COUNT); print("after picking one up:", picked)
        await visit(pg, 5, 3, "{terrain:2,special:false,cleared:[]}"); await visit(pg, 4, 3, rec)
        again = await pg.evaluate(COUNT); print("back once more:", again)
        if len(again["loot"].split(",")) >= len(c["loot"].split(",")): bad.append("picked-up drop came back")
        await pg.evaluate("for (const A of Object.values(G.data.aftermath||{})) { for (const b of A.bodies) b.until = 0; for (const b of A.blood) b.until = 0; for (const l of A.loot) l.until = 0; } 0")
        await visit(pg, 5, 3, "{terrain:2,special:false,cleared:[]}"); await visit(pg, 4, 3, rec)
        gone = await pg.evaluate(COUNT); print("long after:", gone)
        if gone["bodies"] or gone["loot"] or gone["blood"]: bad.append("leavings never go")
        print("ERRORS:", errs[:4]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
