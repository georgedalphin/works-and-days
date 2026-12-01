# Where the messages sit: under the top panels and above the character (short ones, then long ones that must not
# reach the head), and above the lowered panels when you walk up under them.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Fa = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if await pg.evaluate(f"{U}.help.visible"): await pg.keyboard.press("h")
        rows = lambda: pg.evaluate(f"JSON.stringify({U}.log.filter(t=>t.text && t.alpha>0).map(t=>[Math.round(t.y), Math.round(t.y+t.height)]))")
        await pg.evaluate("G.messages=[]; G.say('You gather from the wild thyme: +2 Thyme'); G.say('A hare bolts from the brush.'); G.say('Demeter\\'s hour: farm work comes easier.')")
        await pg.wait_for_timeout(400)
        print("short:", await rows(), "| player on screen y:", await pg.evaluate("(()=>{const s=game.scene.getScenes(true).find(x=>x.player); return Math.round(s.player.y - s.cameras.main.worldView.y)*s.cameras.main.zoom})()"))
        await pg.screenshot(path="/home/claude/test/messages_short.png")
        long = "You lever the crystals free, carefully, and wrap them in a cloth so they won't knock together on the long walk home through the hills, where the wind never stops."
        await pg.evaluate(f"G.messages=[]; for (let i=0;i<4;i++) G.say({long!r}.slice(0, 60+i*30) + ' ('+(i+1)+')')")
        await pg.wait_for_timeout(400)
        print("long:", await rows(), "| shown:", await pg.evaluate(f"{U}.log.filter(t=>t.text && t.alpha>0).map(t=>t.text.slice(-3)).join(' ')"))
        await pg.screenshot(path="/home/claude/test/messages_long.png")
        # walk up under the panels: the top of the farm
        await pg.evaluate(f"(()=>{{const s=game.scene.getScenes(true).find(x=>x.player); s.player.setPosition(6*16, 3*16);}})()"); await pg.wait_for_timeout(1500)
        await pg.evaluate("G.messages=[]; G.say('Up under the panels: they move down.'); G.say('And the messages stack above them.')"); await pg.wait_for_timeout(400)
        print("flipped:", await pg.evaluate(f"{U}.hudFlip"), await rows())
        await pg.screenshot(path="/home/claude/test/messages_flipped.png")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
