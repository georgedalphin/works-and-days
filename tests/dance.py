# The satyrs' dance: the revel's figures (ring, in-and-out, follow-the-leader) and the den's jig, with hops, kicks, spins and leaps.
# Samples positions/frames over 21s of dance time and stitches zoomed shots into /home/claude/test/dance_revel.png and dance_den.png.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
from PIL import Image
os.makedirs("/home/claude/test", exist_ok=True)

N = [40]
async def go(pg, terrain, clock, hooks):
    N[0] += 1; k = f"{N[0]},3"
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {hooks}); G.data.screens['{k}']={{terrain:{terrain},special:false,feature:'Stone outcrop',cleared:[]}};
      G.data.wx={N[0]}; G.data.wy=3; G.data.entry='W'; G.data.scene='Wild'; G.data.clock={clock}; G.data.fatigue=0; {Wd}.goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"(()=>{{ const s={Wd}; return game.scene.isActive('Wild') && s.player && s.key==='{k}'; }})()"): break
    await pg.wait_for_timeout(1500)
    return k

async def strip(pg, name, x, y, n=8, gap=170):
    await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom(4); c.centerOn({x},{y}); }})()")
    shots = []
    for i in range(n):
        await pg.wait_for_timeout(gap); p = f"/home/claude/test/_d{i}.png"
        await pg.screenshot(path=p, clip={"x": 330, "y": 200, "width": 300, "height": 240}); shots.append(Image.open(p))
    out = Image.new("RGB", (300 * 4, 240 * ((n + 3) // 4)))
    for i, im in enumerate(shots): out.paste(im, ((i % 4) * 300, (i // 4) * 240))
    out.save(f"/home/claude/test/dance_{name}.png")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 10)
        # The revel: anchor it on a fresh plain screen.
        await pg.evaluate("G.data.anchors.satyrs='41,3'; 0")
        k = await go(pg, 1, 10, "{WILDFOLK_PCT:0, LAIR_PCT:0}")
        print("revel at", k, await pg.evaluate(f"[{Wd}.key, {Wd}.hasRevel, {Wd}.satyrs.length]"))
        if await pg.evaluate(f"{Wd}.satyrs.length"):
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(4*16, 4*16); s.satyrsNoticed=true; }})()")
            seen = await pg.evaluate(f"""(()=>{{ const s={Wd}, out={{frames:new Set(), lifts:new Set(), flips:new Set(), spread:[]}};
              const t0=s.danceT; for (let k=0;k<700;k++) {{ s.updateMythborn(0.03); for (const d of s.satyrs) {{ out.frames.add(d.frame.name); out.flips.add(d.flipX); }}
                const cy = REVEL_Y(); for (const d of s.satyrs) out.lifts.add(Math.round(d.depth - 8 - d.y));
                if (k%100===0) out.spread.push(s.satyrs.map(d=>[Math.round(d.x),Math.round(d.y)])); }}
              return {{frames:[...out.frames], lifts:[...out.lifts].sort((a,b)=>a-b), flips:[...out.flips], spread:out.spread, dt:s.danceT-t0}}; }})()""".replace("REVEL_Y()", "0"))
            print("revel over 21s:", seen)
            await strip(pg, "revel", 12*16+8, 20*16+6)
        # The den.
        await go(pg, 1, 10, "{WILDFOLK_PCT:0, LAIR_PCT:100, LAIR_KIND:'den'}")
        l = await pg.evaluate(f"(()=>{{ const s={Wd}; return s.rec.lair ? {{tx:s.rec.lair.tx, ty:s.rec.lair.ty, folk:s.lairFolk.length}} : null }})()")
        print("den:", l)
        if l:
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(3*16, 3*16); }})()")
            seen = await pg.evaluate(f"""(()=>{{ const s={Wd}, fr=new Set(), dy=new Set(); const t=s.time.now;
              for (let k=0;k<300;k++) {{ s.time.now = t + k*40; s.wildfolkTick(0.04); for (const f of s.lairFolk) {{ fr.add(f.frame.name); dy.add(Math.round(f.getData('by')-f.y)); }} }}
              s.time.now=t; return {{frames:[...fr], lifts:[...dy].sort((a,b)=>a-b)}}; }})()""")
            print("den jig:", seen)
            await strip(pg, "den", l["tx"]*16 + 20, l["ty"]*16 + 28)
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
