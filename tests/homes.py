"""Your home in three steps: a new life starts in the hovel (screenshot inside and out); building it into a cottage
with too little, then enough (from the pack and a chest on the farm), the table and chest inside kept or moved;
then into a house; at each level, nothing indoors drawn over you when you stand in front of it (the infront check),
sleeping wakes you beside the bed, and the shots homes_<level>_in.png / homes_<level>_out.png."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from infront import CHECK
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"; Hs = "game.scene.getScene('House')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e) + " " + (e.stack or "")[:300]))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
        await pg.wait_for_function(f"{U}?.help && game.scene.getScenes(true).some(s=>s.player)", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3")
        print("new life: level", await pg.evaluate("G.data.homeLevel"), "| scene", await pg.evaluate("G.data.scene"))
        async def go(scene):
            await pg.evaluate(f"game.scene.getScenes(true).find(s=>s.goTo).goTo('{scene}')")
            await pg.wait_for_function(f"game.scene.isActive('{scene}') && game.scene.getScene('{scene}').player && !game.scene.getScene('{scene}').leaving", timeout=60000); await pg.wait_for_timeout(1500)
        async def inside(lvl):
            await go("House")
            await pg.evaluate(f"(()=>{{ const s={Hs}; s.player.setPosition(s.L.DOOR*16+8, (s.L.H-3)*16); s.player.body.reset(s.L.DOOR*16+8, (s.L.H-3)*16); }})()"); await pg.wait_for_timeout(500)
            print(f"  level {lvl} inside: room {await pg.evaluate(f'{Hs}.L.W+\"x\"+{Hs}.L.H')} ({await pg.evaluate(f'{Hs}.L.name')}) | {await pg.evaluate(CHECK)}")
            print("  targets:", await pg.evaluate(f"{Hs}.targets.map(t=>t.label).join(' / ')"), "| placed:", await pg.evaluate("JSON.stringify(G.data.placed.filter(p=>p.where==='house').map(p=>[p.id,p.x,p.y]))"))
            await pg.screenshot(path=f"/home/claude/test/homes_{lvl}_in.png")
        async def outside(lvl):
            await go("Farm")
            await pg.evaluate(f"(()=>{{ const s={F}; const x=24*16, y=12*16; s.player.setPosition(x,y); s.player.body.reset(x,y); }})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f"/home/claude/test/homes_{lvl}_out.png", clip={"x":280,"y":120,"width":400,"height":300})
            print(f"  level {lvl} outside: hut texture", await pg.evaluate(f"{F}.hutImg.texture.key"), "| build target:", await pg.evaluate(f"{F}.targets.find(t=>t.label.startsWith('Build'))?.label ?? '(none)'"), "| door:", await pg.evaluate(f"{F}.targets[0].label"))
        await inside(0)
        # furniture in the hovel: a table and a chest with something in it
        await pg.evaluate(f"(()=>{{ G.data.placed.push({{id:'Table',where:'house',x:4,y:7}}); const st=Array(20).fill(null); st[0]={{id:'Figs',qty:3}}; G.data.placed.push({{id:'Chest',where:'house',x:9,y:7,store:st}}); }})()")
        await outside(0)
        await pg.evaluate(f"{F}.buildHome()"); await pg.wait_for_timeout(200)
        print("too little:", await pg.evaluate(f"{U}.talkLast.text.slice(0,330)"), "| options", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"))
        await pg.evaluate(f"(()=>{{ {U}.closeTalk(); G.addItem('Wood',40); G.addItem('Stone',40); G.addItem('Clay',10); const st=Array(20).fill(null); st[0]={{id:'Wood',qty:20}}; G.data.placed.push({{id:'Chest',where:'farm',x:30,y:20,store:st}}); G.data.fatigue=0; G.essence={{...G.essenceMax}}; G.data.clock=1; }})()")
        await pg.evaluate(f"{F}.buildHome()"); await pg.wait_for_timeout(200)
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Build it')).fn()"); await pg.wait_for_timeout(300)
        print("built:", await pg.evaluate(f"{U}.talkLast.text.slice(0,300)"), "| level", await pg.evaluate("G.data.homeLevel"), "| wood left", await pg.evaluate("G.count('Wood')"), "| farm chest wood", await pg.evaluate("G.data.placed.find(p=>p.where==='farm'&&p.id==='Chest').store[0]?.qty ?? 0"), "| clock", await pg.evaluate("G.data.clock.toFixed(1)"))
        await pg.evaluate(f"{U}.closeTalk()")
        await outside(1); await inside(1)
        await pg.evaluate(f"(()=>{{ G.addItem('Wood',120); G.addItem('Stone',100); G.addItem('Clay',30); G.addItem('Copper',4); G.data.fatigue=0; G.essence={{...G.essenceMax}}; G.data.clock=1; }})()")
        await go("Farm")
        await pg.evaluate(f"{F}.buildHome()"); await pg.wait_for_timeout(200)
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Build it')).fn()"); await pg.wait_for_timeout(300)
        print("built again: level", await pg.evaluate("G.data.homeLevel"), "|", await pg.evaluate(f"{U}.talkLast.text.slice(0,120)"))
        await pg.evaluate(f"{U}.closeTalk()")
        await outside(2); await inside(2)
        # Sleeping wakes you beside the bed.
        await pg.evaluate(f"(()=>{{ G.data.scene='House'; {U}.sleep({Hs}, false); }})()"); await pg.wait_for_timeout(3000)
        print("woke at:", await pg.evaluate("[Math.round(G.data.px), Math.round(G.data.py)]"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
