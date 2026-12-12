# No sea within three stadia of home: walk out east and around with the last land forced to coast before each step.
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0,'tests'); from wayfarers import setup, U, Wd
ROUTE = [(2,0),(3,0),(4,0),(5,0),(4,1),(4,-1),(3,1),(5,1),(4,2),(3,-1),(-3,4),(-4,4)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3, 1, 0)
        print("rumor terrains near home (60 makeRumor for a seafolk trade):", await pg.evaluate("""(()=>{ const out={}; for(let i=0;i<60;i++){ const r=game.scene.getScene('UI').constructor.makeRumor('eudora',[6,7]); if(!r) break; const [x,y]=r.key.split(',').map(Number); const d=Math.max(Math.abs(x),Math.min(Math.abs(y),Math.abs(y-1))); out[d<=3?'near':'far']=(out[d<=3?'near':'far']||[]); out[d<=3?'near':'far'].push(r.terrain); } G.data.rumors=[]; return JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,[...new Set(v)]]))); })()"""))
        for (x,y) in ROUTE:
            k=f"{x},{y}"
            await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.lastTerrain=7; G.data.wx={x}; G.data.wy={y}; G.data.entry='W'; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.player).goTo('Wild'); }})()""")
            for _ in range(60):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"{Wd}.key==='{k}' && !!{Wd}.player?.active"): break
            r = await pg.evaluate(f"(()=>{{const r=G.data.screens['{k}']; return [r.terrain, r.shore?JSON.stringify(r.shore):'']}})()")
            d = max(abs(x), min(abs(y), abs(y-1)))
            print(k, "depth", d, "terrain", r[0], r[1], "BAD" if d<=3 and r[0] in (6,7) else "")
        # every coast found: its sides toward the home country must be dry
        print("coast sides facing home country:", await pg.evaluate("""(()=>{ const out=[]; const dh=(x,y)=>Math.max(Math.abs(x),Math.min(Math.abs(y),Math.abs(y-1)))<=3;
           for (const [k,r] of Object.entries(G.data.screens)) { if (r.terrain!==7||!r.shore) continue; const [x,y]=k.split(',').map(Number);
             for (const [sd,dx,dy] of [['N',0,-1],['S',0,1],['E',1,0],['W',-1,0]]) if (dh(x+dx,y+dy)) out.push(k+' '+sd+'='+r.shore[sd]); } return out; })()"""))
        print("reserved sea near home:", await pg.evaluate("Object.keys(G.data.seaReserved||{}).filter(k=>{const [x,y]=k.split(',').map(Number); return Math.max(Math.abs(x),Math.min(Math.abs(y),Math.abs(y-1)))<=3;})"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
