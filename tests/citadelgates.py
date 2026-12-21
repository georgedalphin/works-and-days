# Is there a way in? For a few citadels, build all nine of their screens as the game does, stitch the collision grids
# into one 120x90 map, and walk from the road at the site's edge to the gate in the walls and on to the palace hearth.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def load(pg, x, y):
    await pg.evaluate(f"(()=>{{ G.data.wx={x}; G.data.wy={y}; G.data.entry=''; G.data.px=20*16; G.data.py=15*16; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()")
    await pg.wait_for_timeout(1200); await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=90000); await pg.wait_for_timeout(1000)
async def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        forts = await pg.evaluate("""(()=>{ const out={}; for(let y=-24;y<=24;y++) for(let x=-24;x<=24;x++){ const f=WORLD.fortressAt(G.data.seed,x,y); if(f&&!out[f.id]) out[f.id]={x0:f.x0,y0:f.y0,gate:f.gate,fate:f.fate}; } return Object.values(out).sort((a,b)=>Math.abs(a.x0)+Math.abs(a.y0)-Math.abs(b.x0)-Math.abs(b.y0)); })()""")
        picked, gates = [], set()
        for f in forts:
            if f["gate"] not in gates: picked.append(f); gates.add(f["gate"])
            if len(picked) >= n: break
        for f in picked:
            await pg.evaluate("window._grid = []; window._fort = null; 0")
            for sy in range(3):
                for sx in range(3):
                    await load(pg, f["x0"] + sx, f["y0"] + sy)
                    await pg.evaluate(f"""(()=>{{ const s={Wd}, L=s.objLayer(); for(let y=0;y<30;y++) for(let x=0;x<40;x++) {{ const t=L.getTileAt(x,y); (window._grid[{sy}*30+y] ??= [])[{sx}*40+x] = t?.collides ? (t.index) : 0; }} if (s.fort) window._fort = {{ gate: s.fort.gateAt, hearth: s.fort.hearth }}; }})()""")
            res = await pg.evaluate("""(()=>{ const g=window._grid, F=window._fort, W=120, H=90, gate=WORLD.fortressAt(G.data.seed, %d, %d).gate;
              const ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!g[y][x];
              const starts = gate==='S'?[[59,89],[60,89],[61,89]]:gate==='N'?[[59,0],[60,0],[61,0]]:gate==='W'?[[0,44],[0,45],[0,46]]:[[119,44],[119,45],[119,46]];
              const seen=new Uint8Array(W*H), q=[]; for (const [x,y] of starts) if(ok(x,y)){q.push([x,y]);seen[y*W+x]=1;}
              const open = q.length;
              while(q.length){const [x,y]=q.shift(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy; if(ok(nx,ny)&&!seen[ny*W+nx]){seen[ny*W+nx]=1;q.push([nx,ny]);}}}
              const near=(p)=>[[0,0],[0,1],[1,0],[-1,0],[0,-1],[0,2],[0,-2]].some(([dx,dy])=>seen[(p[1]+dy)*W+p[0]+dx]);
              // where the reachable region stops: the furthest point along the road toward the gate
              let best=null, bd=1e9; for(let y=0;y<H;y++) for(let x=0;x<W;x++) if(seen[y*W+x]) { const d=Math.hypot(x-F.gate[0], y-F.gate[1]); if(d<bd){bd=d; best=[x,y];} }
              return { gate, startOpen: open, gateAt: F.gate, toGate: near(F.gate), toHearth: near(F.hearth), closest: best, dist: Math.round(bd),
                around: best ? [-2,-1,0,1,2].map(dy=>[-3,-2,-1,0,1,2,3].map(dx=>{const v=g[best[1]+dy]?.[best[0]+dx]; return v===undefined?'#':v?String(v%%100).padStart(2,' '):' .';}).join('')) : [] };
            })()""" % (f["x0"], f["y0"]))
            print("citadel", f, "->", {k: v for k, v in res.items() if k != "around"})
            if not res["toGate"]:
                for row in res["around"]: print("   ", row)
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
