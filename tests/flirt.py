"""Dec 27: grown-ups sometimes flirt; never children, never with a young player; chances; flirting back; a spouse."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        print("chances:", await pg.evaluate("""(()=>{ const out={}; const f=(o)=>flirtChance(o);
          G.data.lifeStage=4; out.adult0=f({id:'a1',name:'Thalia',female:true,age:'adult',rel:0}); out.adult8=f({id:'a2',name:'Kleon',female:false,age:'adult',rel:8}); out.elder=f({id:'a3',name:'Nikias',female:false,age:'elder',rel:4}); out.child=f({id:'a4',name:'Myrto',female:true,age:'child',rel:4});
          G.data.lifeStage=2; out.youngPlayer=f({id:'a5',name:'Thalia',female:true,age:'adult',rel:8}); G.data.lifeStage=4;
          G.data.crown={mats:['myrtle'],until:G.absHour+50,gains:{}}; out.myrtle=f({id:'a6',name:'Io',female:true,age:'adult',rel:8}); return JSON.stringify(out); })()"""))
        print("odds (Phoenix x renown 0/10/25/55):", await pg.evaluate("""(()=>{ G.data.crown=undefined; const rows=[]; for (const ph of [1,3,6,9,12]) { G.data.aretai.Phoenix=ph; rows.push(ph+': '+[0,10,25,55].map(r=>{ G.data.renown=r; return Math.round(flirtOdds(0)*100)+'%'; }).join(' ')); } G.data.renown=0; G.data.aretai.Phoenix=3; return rows.join(' | '); })()"""))
        await pg.evaluate(f"(()=>{{ window.FLIRT_SURE=true; G.data.aretai.Phoenix=40; const u={U}; u.help?.setVisible(false); u.modal=false; u.talkTo(VILLAGERS.eudora); }})()"); await pg.wait_for_timeout(300)
        await choose(pg, "Chat a while"); print("eudora:", (await pg.evaluate(f"{U}.talkLast.text"))[-200:], "|", await opts(pg))
        await pg.evaluate(f"{U}.closeTalk(); 0")
        await pg.evaluate(f"(()=>{{ window.FLIRT_SURE=true; G.data.aretai.Phoenix=40; const u={U}; u.help?.setVisible(false); u.modal=false; window._back=null; u.flirtTurn({{id:'v9z',name:'Thalia',female:true,age:'adult',rel:3}}, 'You talk about the harvest.', (s)=>{{window._back=s; u.showTalk('Thalia','',s,[]);}}); }})()")
        await pg.wait_for_timeout(300)
        print("flirt:", (await pg.evaluate(f"{U}.talkLast.text"))[:260]); print("opts:", await opts(pg))
        await pg.screenshot(path="/home/claude/test/flirt.png")
        await choose(pg, "Flirt back"); print("back:", (await pg.evaluate("window._back"))[:200])
        print("child:", await pg.evaluate(f"{U}.flirtTurn({{id:'c1',name:'Myrto',female:true,age:'child',rel:5}}, 'x', ()=>{{}})"))
        print("ERRS", errs); await b.close()
asyncio.run(main())
