# The Hydra: its pool, the heads striking, a head cut off and growing back, a stump seared, a head burnt off with the torch,
# every head down (dead), and the slain body on a later visit. Hook: HYDRA_HERE. Shots /home/claude/test/hydra_*.png.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
H = f"{Wd}.hydra"
async def go(pg, k):
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {{WILDFOLK_PCT:0, LAIR_PCT:0, HYDRA_HERE:true}}); G.data.screens['{k}']={{terrain:5,special:false,feature:'Reed bed',cleared:[]}};
      const [x,y]='{k}'.split(',').map(Number); G.data.wx=x; G.data.wy=y; G.data.entry='S'; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
    await pg.wait_for_timeout(1500)
async def log(pg, n=1): return " | ".join(await pg.evaluate(f"window._log.slice(-{n})"))
async def strike_head(pg, i, tool, n=6):
    for _ in range(n):
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, h={H}; if (!h) return 'gone'; const hh=h.heads[{i}]; if (!hh.a || hh.a.state==='dead') return 'cut';
          G.essence={{...G.essenceMax}}; G.data.fatigue=0; G.data.aretai.Thymos=40; s.invuln=99; G.data.vitality=99;
          const want='{tool}'; G.addItem(want,1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id===want);
          s.player.setPosition(hh.x, h.by + 4); s.facing=3; s.creatureAhead = () => hh.a; s.tryStrike(want==='Torch' ? null : want); return hh.a.hp; }})()""")
        if r in ("cut", "gone"): return r
    return await pg.evaluate(f"{H} ? ({H}.heads[{i}].a?.state) : 'gone'")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        await go(pg, "3,8")
        print("hydra:", await pg.evaluate(f"{H} ? [{H}.heads.length, {H}.heads.filter(h=>h.a).length] : null"), "|", await log(pg, 1))
        bx, by = await pg.evaluate(f"[{H}.bx, {H}.by]")
        await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom(4); c.centerOn({bx},{by}-16); }})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/hydra_pool.png", clip={"x": 240, "y": 160, "width": 480, "height": 300})
        # stand close: the heads strike
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({bx}, {by}+6); s.invuln=0; G.data.vitality=99; }})()")
        for _ in range(20):
            await pg.wait_for_timeout(300)
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({bx}, {by}+6); G.data.vitality=Math.max(G.data.vitality, 50); }})()")
            if any("bites you" in l for l in await pg.evaluate("window._log.slice(-6)")): break
        print("bites:", [l for l in await pg.evaluate("window._log.slice(-8)") if "bites you" in l][:2])
        await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.centerOn({bx},{by}-16); }})()"); await pg.screenshot(path="/home/claude/test/hydra_fight.png", clip={"x": 240, "y": 160, "width": 480, "height": 300})
        # cut head 0 with the sword: it grows back
        print("head 0:", await strike_head(pg, 0, "sword"), "|", await log(pg, 1))
        await pg.evaluate(f"{H}.heads[0].cutAt -= 61000; 0"); await pg.wait_for_timeout(500)
        print(" a minute on:", await pg.evaluate(f"[{H}.heads[0].a.state, {H}.heads[0].stump.visible]"), "|", await log(pg, 1))
        # cut head 1, then sear it with a torch (E)
        print("head 1:", await strike_head(pg, 1, "sword"))
        await pg.evaluate(f"(()=>{{ G.addItem('Torch',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Torch'); {Wd}.searStump(1); }})()")
        print(" seared:", await pg.evaluate("G.data.hydra.seared"), "|", await log(pg, 1))
        await pg.evaluate(f"{H}.heads[1].cutAt -= 61000; 0"); await pg.wait_for_timeout(400)
        print(" a minute on, still a stump:", await pg.evaluate(f"[{H}.heads[1].a.state, {H}.heads[1].stump.visible]"))
        # head 2 burnt off with the torch in hand
        print("head 2 (torch):", await strike_head(pg, 2, "Torch", 8), "|", await log(pg, 1), "| seared", await pg.evaluate("G.data.hydra.seared"))
        await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.centerOn({bx},{by}-16); }})()"); await pg.screenshot(path="/home/claude/test/hydra_stumps.png", clip={"x": 240, "y": 160, "width": 480, "height": 300})
        # the rest, quickly: heads 0, 3, 4 (0 is not seared; all down at once is death)
        for i in [3, 4, 0]: print(f"head {i}:", await strike_head(pg, i, "sword"))
        print("dead?", await pg.evaluate("G.data.hydra.state"), "| venom", await pg.evaluate("JSON.stringify(G.data.venom)"), "|", await log(pg, 3))
        await go(pg, "3,9"); await go(pg, "3,8")
        print("later:", await log(pg, 1), "| hydra obj", await pg.evaluate(f"!!{H}"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
