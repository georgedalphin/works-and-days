"""'Let the Fates decide': every point (Aretai, Expertise, favor) spread at random and fully spent, across stages and upbringings."""
import asyncio, json
from playwright.async_api import async_playwright
C = "game.scene.getScene('Creation')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1500)
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(400); await pg.keyboard.press("Enter")
        await pg.wait_for_function("game.scene.isActive('Creation')", timeout=30000); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(f"""(()=>{{const c={C}; const bad=[]; const samples=[];
          for (let n=0;n<600;n++) {{ c.stage = n % 12; c.rollAll();
            const pos=Object.values(c.favor).filter(v=>v>0).reduce((a,v)=>a+v,0), neg=Object.values(c.favor).filter(v=>v<0).reduce((a,v)=>a+v,0);
            const exStuck = c.exLeft()>0 && EXPERTISES_OPEN(c);
            const both = Object.keys(c.favor).some(g=>false);
            if (c.pointsLeft()!==0 || pos!==c.favorPool() || neg!==-2 || exStuck || c.resLeft()!==0 || c.pageBlock('skills') || c.pageBlock('aretai')) bad.push({{n, st:c.stage, left:c.pointsLeft(), pos, pool:c.favorPool(), neg, ex:c.exLeft(), res:c.resLeft(), blk:c.pageBlock('skills')}});
            if (n<4 || n===300) samples.push({{stage:c.stage, aretai:c.aretai, favor:c.favor, ex:c.exPts}});
          }}
          return {{bad: bad.slice(0,5), nbad: bad.length, samples}};
          function EXPERTISES_OPEN(c){{ return !!c.pageBlock('skills'); }}
        }})()""")
        print("failures:", r["nbad"], json.dumps(r["bad"]))
        for s in r["samples"]: print(json.dumps(s))
        # the guide buttons
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        for page in ["aretai", "skills", "gods"]:
            await pg.evaluate(f"(()=>{{const c={C}; c.page='{page}'; c.draw();}})()"); await pg.wait_for_timeout(300)
            before = await pg.evaluate(f"JSON.stringify([{C}.aretai,{C}.exPts,{C}.favor])")
            btn = await pg.evaluate(f"(()=>{{const t={C}.root.list.find(o=>o.type==='Text'&&o.text==='Let the Fates choose'); if(!t) return null; const ev={{stopPropagation(){{}}}}; t.emit('pointerdown',{{}},0,0,ev); t.emit('pointerup',{{}},0,0,ev); return true;}})()")
            await pg.wait_for_timeout(300)
            after = await pg.evaluate(f"JSON.stringify([{C}.aretai,{C}.exPts,{C}.favor])")
            print(page, "button:", btn, "changed:", before != after, "| block:", repr(await pg.evaluate(f"{C}.pageBlock('{page}')")))
            await pg.screenshot(path=f"/home/claude/test/fates_{page}.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
