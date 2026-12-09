"""The map on M (Dec 9): a made-up world of walked screens (lands, a coast row with bays and a cape under open sea,
a citadel, Delphi, the Cyclops', Gorgon's, Hydra's and Pegasus' screens, the cave and spring), M opens it (map_marks.png),
any key closes it, M again opens; Shift+M mutes; the journal's map button without a Map item."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
WORLD = """(()=>{ const S=G.data.screens, put=(x,y,t,extra={})=>{ S[x+','+y]={terrain:t,special:false,feature:'x',cleared:[],...extra}; };
  for (let y=-1;y<=4;y++) for (let x=-4;x<=6;x++) if(!(x===0&&(y===0||y===1))) put(x,y,[2,3,4,1,9,5,11,8,10,12][(x*7+y*3+20)%10]);
  for (let x=-4;x<=6;x++) put(x,-3,6);
  const W=40,H=30, run=(n,a,b)=>Array.from({length:n},(_,i)=>i>=a&&i<b?'1':'0').join('');
  put(-4,-2,7,{shore:{N:'1',S:'0',W:'1',E:run(H,0,14)}});
  put(-3,-2,7,{shore:{N:'1',S:'0',W:run(H,0,14),E:run(H,0,8)}});
  put(-2,-2,7,{shore:{N:'1',S:run(W,10,26),W:run(H,0,8),E:run(H,0,10)}});
  put(-2,-1,7,{shore:{N:run(W,10,26),S:'0',W:'0',E:'0'}});
  put(-1,-2,7,{shore:{N:'1',S:'0',W:run(H,0,10),E:run(H,0,20)}});
  put(0,-2,7,{shore:{N:'1',S:'0',W:run(H,0,20),E:run(H,0,6)}});
  put(1,-2,7,{shore:{N:'1',S:'0',W:run(H,0,6),E:'1'}});
  put(2,-2,6); put(3,-2,7,{shore:{N:'1',S:'0',W:'1',E:run(H,0,12)}}); put(4,-2,7,{shore:{N:'1',S:'0',W:run(H,0,12),E:run(H,0,12)}}); put(5,-2,7,{shore:{N:'1',S:'0',W:run(H,0,12),E:run(H,0,12)}}); put(6,-2,7,{shore:{N:'1',S:'0',W:run(H,0,12),E:run(H,0,12)}});
  G.data.sites['F3,2']={kind:'fortress',name:'Tiryns',god:'Hera',line:'',x0:3,y0:2,w:3,h:3,seed:1,found:1,terrain:4,looted:[],marks:{}};
  for (let y=2;y<5;y++) for (let x=3;x<6;x++) S[x+','+y].site='F3,2';
  G.data.sites['D-4,2']={kind:'delphi',name:'Delphi',god:'Apollo',line:'',x0:-4,y0:2,w:2,h:2,seed:1,found:1,terrain:12,looted:[],marks:{}};
  for (let y=2;y<4;y++) for (let x=-4;x<-2;x++) S[x+','+y].site='D-4,2';
  Object.assign(G.data.anchors,{cyclops:'6,0',gorgon:'-1,4',hydra:'1,3',pegasus:'-3,0',cave:'2,0',spring:'-1,0'});
  G.data.wx=1; G.data.wy=1; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        await pg.evaluate(WORLD)
        print("Map item in pack:", await pg.evaluate("G.count('Map')"))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(500)
        print("M opens:", await pg.evaluate(f"!!{U}.mapPanel")); await pg.screenshot(path="/home/claude/test/map_marks.png")
        await pg.keyboard.press("x"); await pg.wait_for_timeout(300); print("a key closes:", not await pg.evaluate(f"!!{U}.mapPanel"))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(400); print("M again:", await pg.evaluate(f"!!{U}.mapPanel"))
        await pg.keyboard.press("m"); await pg.wait_for_timeout(300); print("M closes:", not await pg.evaluate(f"!!{U}.mapPanel"))
        await pg.keyboard.press("Shift+M"); await pg.wait_for_timeout(200); print("Shift+M:", await pg.evaluate("window._log.slice(-1)[0]"), "| map:", await pg.evaluate(f"!!{U}.mapPanel"))
        await pg.keyboard.press("Shift+M")
        await pg.evaluate(f"{U}.openJournal()"); print("journal options:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"))
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
asyncio.run(main())
