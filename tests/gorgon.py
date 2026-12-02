# The Gorgon's ruin: walls, columns, statues; the gaze (toward her, away, with the Mirror); the stone hoplite's shield;
# killing her, her head, the hoard; raising the head at a charging wolf. Hook GORGON_HERE. Shots /home/claude/test/gorgon_*.png.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
GO = f"{Wd}.gorgon"
async def go(pg, k):
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {{WILDFOLK_PCT:0, LAIR_PCT:0, GORGON_HERE:true}}); G.data.screens['{k}']={{terrain:11,special:false,feature:'Gully',cleared:[]}};
      const [x,y]='{k}'.split(',').map(Number); G.data.wx=x; G.data.wy=y; G.data.entry='S'; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
    await pg.wait_for_timeout(1500)
async def log(pg, n=1): return " | ".join(await pg.evaluate(f"window._log.slice(-{n})"))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        await go(pg, "3,10")
        print("ruin:", await pg.evaluate(f"(()=>{{ const s={Wd}, n={{}}; s.objects.forEachTile(t=>{{ if([43,45,6].includes(t.index)) n[t.index]=(n[t.index]||0)+1; }}); return [n, s.targets.filter(t=>/statue|shield/.test(t.label)).length, !!{GO}]; }})()"), "|", await log(pg, 1))
        await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom(1.6); c.centerOn(20*16, 14*16); }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/gorgon_ruin.png")
        await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.setZoom(3); c.startFollow({Wd}.player); }})()")
        # hold her still for the gaze tests
        still = f"(()=>{{ const g={GO}; g.appeased=true; g.rolled=true; g.rerollT=999; g.state='idle'; g.timer=99; g.sprite.setVelocity(0,0); }})()"
        await pg.evaluate(still)
        gx, gy = await pg.evaluate(f"[{GO}.sprite.x, {GO}.sprite.y]")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({gx}, {gy}+70); s.facing=3; s.stoneT=0; s.invuln=99; }})()")
        await pg.wait_for_timeout(1200); await pg.evaluate(still)
        print("looking at her 1.2 s: stone", await pg.evaluate(f"{Wd}.stoneT.toFixed(2)"), "|", await log(pg, 1))
        await pg.evaluate(f"{Wd}.facing=0; 0"); await pg.wait_for_timeout(1000)
        print("looking away 1 s: stone", await pg.evaluate(f"{Wd}.stoneT.toFixed(2)"))
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.stoneT=0; s.facing=3; G.addItem('Mirror',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Mirror'); }})()")
        await pg.wait_for_timeout(1200); await pg.evaluate(still)
        print("with the Mirror 1.2 s: stone", await pg.evaluate(f"{Wd}.stoneT.toFixed(2)"), "|", await log(pg, 1))
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.stoneT=0; G.data.selected=-1; s.facing=3; }})()")
        for _ in range(12):
            await pg.wait_for_timeout(300); await pg.evaluate(still); print("   stone", await pg.evaluate(f"[{Wd}.stoneT.toFixed(2), {Wd}.facing, {Wd}.paused, Math.round({Wd}.player.y - {GO}.sprite.y)]"))
            if await pg.evaluate("game.scene.isActive('House') || game.scene.getScene('UI').sleeping || window._log.some(l=>l.includes('still and grey'))"): break
        print("staring: ", [l for l in await pg.evaluate("window._log.slice(-6)") if "grey" in l])
        await pg.wait_for_timeout(4000)
        # back to the ruin
        await go(pg, "3,10")
        await pg.evaluate(still)
        # the shield
        await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label===\"The stone hoplite's shield\"); s.gorgon.sprite.setPosition(30, 30); t.act(); }})()")
        print("shield:", await log(pg, 1)[:0] if False else (await log(pg, 1))[-140:], "| aspis", await pg.evaluate("G.data.slots.find(s=>s&&s.id==='Aspis')"))
        # kill her
        await pg.evaluate(f"(()=>{{ const s={Wd}, g={GO}; g.hp=1; s.kill(g); }})()"); await pg.wait_for_timeout(1200)
        print("slain:", await pg.evaluate("[G.data.gorgon.state, G.count('GorgonHead')]"), "|", await log(pg, 1))
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.targets.find(t=>t.label==='Search the Gorgon\\'s hoard').act(); }})()"); print("hoard:", await log(pg, 1))
        # raise the head at a charging wolf
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(20*16, 25*16); const w=s.makeCreature('wolf', s.player.x+60, s.player.y); w.rolled=true; w.charge(10); window._w=w; G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='GorgonHead'); s.useGear('GorgonHead'); }})()")
        print("head raised:", await log(pg, 1), "| wolf", await pg.evaluate("window._w.state"))
        await pg.evaluate(f"{Wd}.useGear('GorgonHead')"); print(" again today:", await log(pg, 1))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
