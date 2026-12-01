# Feints and warnings: each kind set on a player standing still for 12 s (blows landed, moves seen), then on a player
# who steps aside whenever one winds up close. A shot of a wind-up flash.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
KINDS = sys.argv[1:] or ["wolf", "jackal", "boar", "bear", "skeleton", "lion"]
async def bout_start(pg, kind="wolf"):
    await pg.evaluate(f"""(()=>{{const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.player.setPosition(320,240);
      const a=s.makeCreature('{kind}', 380, 240); a.appeased=false; a.rolled=true; a.hungerT=9999; a.charge(60); window._a=a; }})()""")
async def bout(pg, kind, dodge):
    await pg.evaluate(f"""(()=>{{const s={Wd}; for (const a of [...s.animals]) {{ a.sprite.destroy(); }} s.animals=[]; s.ways.forEach(g=>s.dropWay(g));
      G.data.vitality=G.vitalityMax=999; G.data.fatigue=0; s.invuln=0; s.player.setPosition(320, 240); s.player.setVelocity(0,0);
      window._blows=0; window._phases={{}}; if (!s._s0) s._s0=s.struck.bind(s); s.struck=(a)=>{{ if (a===window._a) window._blows++; s._s0(a); G.data.vitality=999; }}; s.arrivals=[];
      const a=s.makeCreature('{kind}', 400, 240); a.appeased=false; a.rolled=true; a.hungerT=9999; a.charge(60); window._a=a; }})()""")
    for i in range(120):
        await pg.wait_for_timeout(100)
        ph = await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a; window._phases[a.fightPhase]=(window._phases[a.fightPhase]||0)+1;
            s.player.setPosition(320 + (s.player.x-320)*0.9, 240 + (s.player.y-240)*0.9); // keep near the middle
            if ({'true' if dodge else 'false'} && a.fightPhase==='windup' && Math.hypot(a.sprite.x-s.player.x, a.sprite.y-s.player.y) < 80) {{
              const ang=Math.atan2(a.sprite.y-s.player.y, a.sprite.x-s.player.x)+Math.PI/2; s.player.setPosition(s.player.x+Math.cos(ang)*26, s.player.y+Math.sin(ang)*26); }}
            return a.fightPhase; }})()""")
    return await pg.evaluate("window._blows"), await pg.evaluate("JSON.stringify(window._phases)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("window._sfx=[]; const s0=SOUND.sfx.bind(SOUND); SOUND.sfx=(n)=>{window._sfx.push(n); s0(n)}; 0")
        for k in KINDS:
            still, ph = await bout(pg, k, False)
            dodged, _ = await bout(pg, k, True)
            print(f"{k:9} standing still: {still:2} blows in 12 s   stepping aside: {dodged:2}   moves {ph}")
        # a wind-up, for the picture
        await bout_start(pg)
        for _ in range(80):
            if await pg.evaluate("window._a.fightPhase==='windup'"): break
            await pg.wait_for_timeout(50)
        await pg.evaluate(f"(()=>{{const s={Wd}, c=s.cameras.main; c.setZoom(5); c.centerOn((s.player.x+window._a.sprite.x)/2, (s.player.y+window._a.sprite.y)/2);}})()")
        await pg.wait_for_timeout(60); await pg.screenshot(path="/home/claude/test/feint_windup.png"); await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)")
        print("growls:", await pg.evaluate("window._sfx.filter(n=>n==='growl').length"))
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
