"""Special places kept apart (Dec 9): citadels over a 160×160 stretch (pairwise gaps, how many), Delphi and Crete as
picked in a new world against the citadels and each other, and a Gorgon sign next to a citadel (it must settle 4+ off)."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup
from hints import fresh
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        r = await pg.evaluate("""(()=>{ const f={}; for(let y=-80;y<80;y++) for(let x=-80;x<80;x++){ const s=fortressAt(G.data.seed,x,y); if(s) f[s.id]=s; }
          const L=Object.values(f), gap=(a,b)=>Math.max(Math.max(0,a.x0-(b.x0+b.w-1),b.x0-(a.x0+a.w-1)),Math.max(0,a.y0-(b.y0+b.h-1),b.y0-(a.y0+a.h-1)));
          let min=99; for(let i=0;i<L.length;i++) for(let j=i+1;j<L.length;j++) min=Math.min(min,gap(L[i],L[j]));
          const A=G.data.anchors, rect=(k,w,h)=>{ if(!k) return null; const [x,y]=k.split(',').map(Number); return {x0:x,y0:y,w,h}; };
          const D=rect(A.delphi,2,2), C=rect(A.crete,6,3), near=(R)=>R? Math.min(...L.map(q=>gap(R,q))):null;
          return {forts:L.length, minGap:min, delphi:A.delphi, crete:A.crete, delphiToFort:near(D), creteToFort:near(C), delphiToCrete: D&&C? gap(D,C):null}; })()""")
        print(json.dumps(r))
        spot = await pg.evaluate("""(()=>{ for (let r=10;r<30;r++) for (let y=-r;y<=r;y++) for (let x=-r;x<=r;x++) { const f=fortressAt(G.data.seed,x,y); if(!f) continue;
            const cx=f.x0-2, cy=f.y0+1; if(Math.abs(cx)+Math.abs(cy)>=10 && !fortressAt(G.data.seed,cx,cy)) return [f.id,f.x0,f.y0,cx,cy]; } })()""")
        print("citadel and sign spot:", spot)
        fid, fx, fy, cx, cy = spot
        await fresh(pg, cx, cy, 8)
        g = await pg.evaluate("[G.data.anchors.gorgon, G.data.hints?.gorgon?.key]")
        print("gorgon anchor:", g)
        if g[0]:
            gx, gy = map(int, g[0].split(","))
            print(" gap to the citadel:", max(max(0, fx - gx, gx - (fx + 2)), max(0, fy - gy, gy - (fy + 2))))
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
asyncio.run(main())
