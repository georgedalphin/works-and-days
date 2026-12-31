"""Dec 31: caught stealing at a home in the wild, the household comes at you; yield and pay, or fight; and when you come
back they know you and come at you again."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
PLAINS = "{terrain:10,special:false,feature:'Plains',cleared:[],farm:{tx:14,ty:8,w:13,h:9,kind:'flock',size:'small',seed:5,rel:0},hut:null}"
SHOT = "/home/claude/test/"
async def log(pg, n=1): return await pg.evaluate(f"window._log.slice(-{n}).join(' | ').slice(0, 400)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; G.data.weather='clear'; G.data.clock=5; G.data.silver=10; 0")
        await visit(pg, 2, 1, PLAINS, "")
        await pg.wait_for_timeout(2500)
        folk = await pg.evaluate(f"{Wd}.wary().map(m=>[m.key, m.name, !!m.child])"); print("residents:", folk)
        if not folk: bad.append("no residents");
        else:
            await pg.evaluate(f"{Wd}.caughtThief('The fold', 'The farmer wakes, and sees you at his fold.', {{worth: 20, who: 'the farmer', night: true}}); 0"); await pg.wait_for_timeout(300)
            foes = await pg.evaluate(f"{Wd}.wrathFoes.map(a=>[a.folk.name, a.state, Math.round(a.sprite.x), Math.round(a.sprite.y)])"); print("turned:", foes, "| hostile:", await pg.evaluate("G.data.theft.hostile"))
            if not foes or not all(f[1] == "charge" for f in foes): bad.append(f"household didn't come {foes}")
            await pg.evaluate(f"{U}.closeTalk(); 0"); await pg.wait_for_timeout(900)
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn(s.player.x, s.player.y); }})()"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=SHOT + "wrath.png")
            # Yield: pay twice the worth (40; you have 10), take a beating for the rest; they stand down.
            v0 = await pg.evaluate("G.data.vitality")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.appease(s.wrathFoes[0]); }})()"); await pg.wait_for_timeout(300)
            st = await pg.evaluate(f"[{Wd}.wrathFoes.map(a=>a.appeased), G.data.silver, G.data.vitality]"); print("yielded:", st, "vit was", v0, "|", await log(pg))
            if not all(st[0]) or st[1] != 0: bad.append(f"yield {st}")
            # Back again another day: they know you.
            await visit(pg, 3, 1, "{terrain:10,special:false,feature:'Plains',cleared:[]}", "")
            await pg.wait_for_timeout(1500)
            await visit(pg, 2, 1, PLAINS, "G.data.vitality=G.vitalityMax;")
            await pg.evaluate(f"{Wd}.invuln=99; 0"); await pg.wait_for_timeout(2500); await pg.evaluate(f"{Wd}.invuln=99; G.data.vitality=G.vitalityMax; 0")
            again = await pg.evaluate(f"{Wd}.wrathFoes.map(a=>[a.folk.name, a.state])"); print("back again:", again, "|", await log(pg, 2))
            if not again: bad.append("they didn't remember")
            # A beaten one breaks and runs.
            r = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.wrathFoes[0]; if (!a) return null; const b=[a.routed, a.state, a.hp, a.sprite.active, game.scene.isActive('Wild')]; a.hp = 1; s.wrathTick(); return [b, a.routed, a.state, a.hp]; }})()"); print("hurt badly:", r, "|", await log(pg))
            if not r or not r[1]: bad.append("a beaten one didn't run")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
