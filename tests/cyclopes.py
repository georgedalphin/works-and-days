"""Dec 31: wild Cyclopes (coast, hills, badlands; Rare, alone, a cave, sometimes sheep, stones thrown when you're near
but out of reach); the giant boar (Very rare, far out, where boars are); the new Mythologos pages."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; G.data.clock=3; 0")
        print("monsters on the coast / hills / badlands:", await pg.evaluate("[7,4,11].map(t => Object.values(MONSTERS).filter(m=>m.terrains.includes(t)).map(m=>m.kind+(m.rare?':'+m.rare:'')).join(' '))") if await pg.evaluate("typeof MONSTERS!=='undefined'") else "(MONSTERS not on window)")
        await visit(pg, 6, 1, "{terrain:4,special:false,feature:'Stone outcrop',cleared:[]}", ""); await pg.wait_for_timeout(2500)
        await pg.evaluate(f"(()=>{{ const s={Wd}; window.__rnd = Math.random; Math.random = ()=>0.2; try {{ s.spawnMonster('cyclops'); }} finally {{ Math.random = window.__rnd; }} }})()")
        await pg.evaluate("Math.random = window.__rnd || Math.random; 0")
        st = await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.cyc; return c ? [Math.round(c.a.sprite.x), Math.round(c.a.sprite.y), Math.round(c.cave.x), Math.round(c.cave.y), s.animals.filter(a=>a.kind==='sheep').length] : null; }})()"); print(" wild cyclops:", st)
        if not st: bad.append("no wild cyclops")
        # stones: stand 150 px off; count shots
        await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.cyc; window.__shots=0; const o=s.shootAt.bind(s); s.shootAt=(a,t,am)=>{{ if (a===c.a) window.__shots++; return o(a,t,am); }}; s.player.setPosition(c.a.sprite.x+150, c.a.sprite.y); s.player.body.reset(c.a.sprite.x+150, c.a.sprite.y); c.rockT=0; c.a.state='stalk'; }})()")
        for _ in range(8):
            await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.cyc; s.player.setPosition(c.a.sprite.x+150, c.a.sprite.y); s.player.body.reset(c.a.sprite.x+150, c.a.sprite.y); G.data.vitality=G.vitalityMax; }})()"); await pg.wait_for_timeout(1000)
        print(" stones thrown in 8 s at 150 px:", await pg.evaluate("window.__shots"))
        if await pg.evaluate("window.__shots") < 1: bad.append("no stones thrown")
        await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.cyc; s.player.setPosition(c.cave.x+60, c.cave.y+30); s.player.body.reset(c.cave.x+60, c.cave.y+30); c.a.sprite.setPosition(c.cave.x-10, c.cave.y+20); c.a.state='idle'; c.rockT=99; }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=SHOT + "cyclops_wild.png")
        print(" errs so far:", len(errs))
        # the giant boar
        await pg.evaluate("window.GIANT_PCT=100; 0")
        await visit(pg, 7, 1, "{terrain:2,special:false,feature:'Old oak',cleared:[]}", ""); await pg.wait_for_timeout(2500)
        print(" errs after visit:", len(errs))
        gb = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='gboar').map(a=>[Math.round(a.sprite.x),Math.round(a.sprite.y),a.hp])"); print(" giant boar:", gb)
        if not gb:
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.makeCreatureAt('gboar', s.player.x+60, s.player.y).state='idle'; }})()")
            gb = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='gboar').map(a=>[Math.round(a.sprite.x),Math.round(a.sprite.y),a.hp])"); print(" (placed one):", gb)
        await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.animals.find(a=>a.kind==='gboar'); if (a) {{ a.state='idle'; a.appeased=true; s.player.setPosition(a.sprite.x-50, a.sprite.y); s.player.body.reset(a.sprite.x-50, a.sprite.y); }} }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=SHOT + "gboar.png")
        print(" errs after boar:", len(errs))
        lore = await pg.evaluate("['cyclops','antaeus','chiron','graiai','tiresias','nymphs','gboar','donkey','octopus','tuna','wheat','barley','laurel','myrtle','pomegranate','asphodel','dittany','figs','ivy','moly','garlic','goldenapple'].filter(k=>!LORE[k])"); print(" lore missing:", lore)
        if lore: bad.append("lore missing")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
