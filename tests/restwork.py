"""Studying worn out, and time at work windows (Dec 9).
Exhausted (Energy 0): a hare set in front of you is studied (Air spent, Energy unchanged); standing still afterwards
still rests you. Then the crafting window, a chest-less pack, the lore book: the clock moves and Energy comes back;
a talk panel: the clock stands still."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
S = "game.scene.getScenes(true).find(s=>s.goTo)"
async def measure(pg, secs):
    a = await pg.evaluate("[G.data.clock, G.data.fatigue]"); await pg.wait_for_timeout(secs * 1000); b = await pg.evaluate("[G.data.clock, G.data.fatigue]")
    return round(b[0] - a[0], 3), round(b[1] - a[1], 2)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        await pg.evaluate(f"(()=>{{const s={S}; G.data.fatigue=100; G.essence={{...G.essenceMax}}; s.facing=2; const a=new window.Animal(s,'hare',s.player.x+14,s.player.y+2,new Phaser.Geom.Rectangle(s.player.x,s.player.y,30,10)); a.appeased=true; a.speed=0; s.animals.push(a); window._h=a; }})()")
        await pg.wait_for_timeout(300)
        before = await pg.evaluate("[G.data.fatigue, G.essence.Air, G.exhausted]")
        await pg.evaluate(f"(()=>{{window._h.sprite.setPosition({S}.player.x+14,{S}.player.y+2); window._h.sprite.body.setVelocity(0,0); G.data.fatigue=100; window._ex=G.exhausted; window._es=JSON.stringify(G.essence); {S}.investigate(); }})()")
        after = await pg.evaluate("[window._ex, window._es, G.data.fatigue, JSON.stringify(G.essence), !!" + U + ".loreBook]")
        print("exhausted study: before", before, "after", after, "|", (await pg.evaluate("window._log.slice(-1)[0]"))[:140])
        print(" lore book open, 4 s: clock/fatigue change", await measure(pg, 4))
        await pg.evaluate(f"{U}.closeLore ? {U}.closeLore() : null"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"(()=>{{ const u={U}; if(u.loreBook){{u.loreBook.destroy(); u.loreBook=undefined; u.modal=false;}} }})()")
        print(" standing still, 4 s:", await measure(pg, 4))
        await pg.evaluate(f"{U}.openCraft('hand')"); await pg.wait_for_timeout(300)
        print(" crafting window, 4 s:", await measure(pg, 4), "working:", await pg.evaluate(f"{U}.working"))
        await pg.evaluate(f"{U}.closeCraft ? {U}.closeCraft() : null"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"{U}.showTalk('Test','', 'hello', [{{label:'ok', fn:()=>{U}.closeTalk()}}])"); await pg.wait_for_timeout(300)
        print(" talk panel, 4 s:", await measure(pg, 4), "working:", await pg.evaluate(f"{U}.working"))
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
asyncio.run(main())
