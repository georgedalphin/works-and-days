"""The crafting window's rows wrap inside it: the workbench and the forge with a chest close by (long 'in chests' lists);
every text's right edge inside the window; a row clicked still makes the thing. Shots craftwrap_*.png."""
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
        await pg.evaluate(f"""(()=>{{ const s={F}; const st=Array(20).fill(null); ['Wood','Stone','Copper','Fiber','Clay','Hide','Cloth','Wool','GoldDust','Lead'].forEach((id,i)=>st[i]={{id,qty:20}});
          G.data.placed.push({{id:'Chest', where:'farm', x:Math.floor(s.player.x/16)+1, y:Math.floor(s.player.y/16), store:st}});
          ['Wood','Stone','Copper','Fiber','Clay','Hide'].forEach(id=>G.addItem(id,3)); G.data.fatigue=0; G.essence={{...G.essenceMax}}; }})()""")
        for at in ["workbench", "forge"]:
            await pg.evaluate(f"{U}.openCraft('{at}')"); await pg.wait_for_timeout(400)
            res = await pg.evaluate(f"""(()=>{{ const u={U}, bg=u.craft.list[0], right=bg.x+bg.width; const c=u.children.list.filter(c=>c.type==='Container'&&c.depth===u.craft.depth+0.5)[0];
              const over=c.list.filter(o=>o.text && c.x+o.x+o.width > right-8).map(o=>o.text.slice(0,40)); const multi=c.list.filter(o=>o.text&&o.text.includes('\\n')||(o.text&&o.height>24&&o.style.fontSize==='15px')).length;
              return 'rows '+c.list.filter(o=>o.text&&o.style.fontSize==='15px').length+' | wrapped '+multi+' | past the edge: '+(over.length?over.join(' / '):'none'); }})()""")
            print(f"{at}:", res)
            await pg.screenshot(path=f"/home/claude/test/craftwrap_{at}.png")
            await pg.evaluate(f"{U}.craft?.destroy(); {U}.craft=undefined; {U}.modal=false")
        await pg.evaluate(f"{U}.openCraft('workbench')"); await pg.wait_for_timeout(300)
        made = await pg.evaluate(f"""(()=>{{ const u={U}; const c=u.children.list.filter(c=>c.type==='Container'&&c.depth===u.craft.depth+0.5)[0]; const t=c.list.find(o=>o.text&&o.text.startsWith('Chest')&&o.input&&o.input.enabled); if(!t) return 'no row'; const n0=G.count('Chest'); t.emit('pointerdown'); return n0+' -> '+G.count('Chest'); }})()""")
        print("made a chest by clicking its row:", made)
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
