"""Left click (useItem) on tilled soil leaves it; the hoe's right click (interactNow -> unhoe) rakes it back to grass, not under a crop."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
        await pg.wait_for_function(f"{U}?.help", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=60000); await pg.wait_for_timeout(2500)
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0")
        r = await pg.evaluate(f"""(()=>{{ const s={F}; G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='hoe');
          const free=[]; for(let y=8;y<30&&free.length<2;y++) for(let x=26;x<44&&free.length<2;x++) if(s.objects.getTileAt(x,y)?.index==null||s.objects.getTileAt(x,y).index===-1) if(!G.data.ground[x+','+y]&&s.baseGround[y][x]!==s.baseGround[0][0]-999) free.push([x,y]);
          const out=[]; const use=(x,y)=>{{ s.facingTile=()=>[x,y]; G.essence={{...G.essenceMax}}; G.data.fatigue=0; s.useItem(); return [G.data.ground[x+','+y]??'grass', s.groundLayer.getTileAt(x,y).index]; }}; const rc=(x,y)=>{{ s.facingTile=()=>[x,y]; s.current=null; G.essence={{...G.essenceMax}}; G.data.fatigue=0; s.interactNow(); return [G.data.ground[x+','+y]??'grass', s.groundLayer.getTileAt(x,y).index]; }};
          const a=free[0]; let c=null; for(let y=a[1]+2;y<30&&!c;y++) for(let x=26;x<44&&!c;x++){{ const o=s.objects.getTileAt(x,y)?.index??-1; if(o===-1&&!G.data.ground[x+','+y]&&s.baseGround[y][x]===s.baseGround[a[1]][a[0]]) c=[x,y]; }} const base=s.baseGround[a[1]][a[0]];
          out.push(['till',use(...a)]); out.push(['left again',use(...a)]); out.push(['right click',rc(...a), 'base', base]); out.push(['right on grass',rc(...a)]);
          use(...c); s.setGround(c[0],c[1],'wet'); out.push(['wet right',rc(...c)]);
          use(...c); G.data.crops[c[0]+','+c[1]]={{id:'Millet',day:G.dayNumber,dryNights:0}}; out.push(['crop right',rc(...c)]);
          return out; }})()""")
        for x in r: print(x)
        print(await pg.evaluate("window._log.join(' | ')"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
