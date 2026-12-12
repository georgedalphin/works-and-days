# The map's caves: a small mark in the corner of every stretch with a way into the rock you've seen (the great cave,
# dens, hollows, workings), beside a village or citadel mark if one is there too.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        r = await pg.evaluate("""(()=>{ const caveLm = Object.entries(LANDMARKS).filter(([n,d])=>d.props.some(p=>p[0]==='cavemouth'||p[0]==='den')).map(([n])=>n);
          const plain = Object.entries(LANDMARKS).filter(([n,d])=>!d.props.some(p=>p[0]==='cavemouth'||p[0]==='den')).map(([n])=>n);
          const put=(k,t,f)=>{ G.data.screens[k]={terrain:t,special:false,feature:f,cleared:[]}; };
          for (let x=-3;x<=3;x++) for (let y=-2;y<=4;y++) if (!G.data.screens[x+','+y]) put(x+','+y, 2, plain[(x*7+y*3+50)%plain.length]);
          put('2,-1',4,caveLm[0]); put('-2,3',1,caveLm[1%caveLm.length]); put('3,3',4,caveLm[2%caveLm.length]); put('1,1',3,caveLm[0]);
          G.data.anchors.cave='-3,0'; put('-3,0',4,plain[0]);
          return [caveLm.length, caveLm.slice(0,8)]; })()""")
        print("landmarks with a way in:", r)
        await pg.evaluate(f"{U}.openMap()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path="/home/claude/test/map_caves.png")
        print("labels:", await pg.evaluate(f"{U}.children.list.flatMap(o=>o.list??[o]).filter(o=>o.type==='Text').map(o=>o.text).filter(t=>t.length<30)"))
        print("place in the village:", await pg.evaluate("(()=>{ const s0=G.data.scene; G.data.scene='Village'; const l=G.locationLabel(); G.data.scene=s0; return l; })()"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
