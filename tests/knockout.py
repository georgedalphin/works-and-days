"""Knocked out: a full pack, struck down by a wolf in the woods (30 tries of knockoutLosses alone: things spilled and
lost; tools never lost); then a real knockdown: the spill lies where you fell (G.data.dropped for that screen), you
wake at home with half Vitality and Energy; back on the screen the things are there to pick up."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        fill = "(()=>{ for (const [id,n] of [['Wood',8],['Stone',6],['Fiber',10],['Meat',3],['Figs',4],['Honey',2],['Torch',3],['Amber',1]]) G.addItem(id,n); })()"
        res = await pg.evaluate(f"""(()=>{{ const s={Wd}; const out=[]; let toolsLost=0;
          for (let i=0;i<30;i++) {{ {fill}; const tools0=G.data.slots.filter(x=>x&&ITEMS[x.id].kind==='tool').reduce((a,x)=>a+x.qty,0); const key=s.groundKey(); const before=(G.data.dropped?.[key]??[]).reduce((a,d)=>a+d.qty,0);
            const words=s.knockoutLosses(); G.data.knockedOut=false; const after=(G.data.dropped?.[key]??[]).reduce((a,d)=>a+d.qty,0);
            const tools1=G.data.slots.filter(x=>x&&ITEMS[x.id].kind==='tool').reduce((a,x)=>a+x.qty,0)+(G.data.dropped[key]??[]).filter(d=>ITEMS[d.id].kind==='tool').reduce((a,d)=>a+d.qty,0) - (out.toolsOnGround||0);
            out.push([after-before, (words.match(/Lost for good: ([^.]*)/)||[,''])[1]]); }}
          return out.slice(0,8).map(x=>x[0]+' fell; lost: '+(x[1]||'nothing')).join(' || ') + ' || stacks on the ground: ' + (G.data.dropped[s.groundKey()]||[]).length; }})()""")
        print("30 tries:", res[:900])
        await pg.evaluate(f"(()=>{{ const s={Wd}; for (const p of [...s.pickups]) {{ p.img.destroy(); }} s.pickups.length=0; G.data.dropped[s.groundKey()]=[]; }})()")
        await pg.evaluate(fill)
        key = await pg.evaluate(f"{Wd}.groundKey()")
        await pg.evaluate("G.data.lifeThread=8; window._log=[]")
        await pg.evaluate(f"(()=>{{ const s={Wd}; const a=s.makeCreature('wolf', s.player.x+20, s.player.y); s.struckDown(a); }})()")
        await pg.wait_for_timeout(2500)
        print("the dawn screen:", (await pg.evaluate(f"{U}.children.list.filter(o=>o.text&&o.text.includes('struck down')).map(o=>o.text.split('\\n').slice(0,6).join(' / ')).join('')"))[:600])
        print("on the ground there:", await pg.evaluate(f"(G.data.dropped['{key}']||[]).map(d=>d.qty+' '+d.id).join(', ')"))
        await pg.keyboard.press("Enter"); await pg.wait_for_timeout(4000)
        print("woke:", await pg.evaluate("game.scene.getScenes(true).find(s=>s.goTo)?.scene.key"), "| vitality", await pg.evaluate("G.data.vitality"), "/", await pg.evaluate("G.vitalityMax"), "| energy", await pg.evaluate("100 - G.data.fatigue"))
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
