"""Dec 26 audit fixes: a wolf killed coming for you is no slight to Apollo; venom runs its course overnight."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from katabasis import go
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await go(pg, "Wild", "G.data.wx=1;G.data.wy=0;G.data.entry='W';G.data.scene='Wild'")
        for st in ["charge", "idle"]:
            r = await pg.evaluate(f"""(()=>{{ const s=game.scene.getScene('Wild'); G.data.divine.slights=[]; delete G.data.divine.day['sl:wolf'];
              const x=s.player.x+30, y=s.player.y; const a=new window.Animal(s,'wolf',x,y,new Phaser.Geom.Rectangle(x-60,y-60,120,120)); s.animals.push(a);
              a.state='{st}'; s.kill(a); return [JSON.stringify((G.data.divine?.slights||[]).slice(0,1))]; }})()""")
            print("wolf", st, r)
        r = await pg.evaluate("""(()=>{ G.data.vitality=30; G.data.envenom={left:3,t:2,numb:0.7,name:"viper's venom"}; const n=G.sleep(); return [G.data.vitality, G.data.envenom, JSON.stringify(n).slice(0,240)]; })()""")
        print("sleep:", r)
        print("ERRS", errs); await b.close()
asyncio.run(main())
