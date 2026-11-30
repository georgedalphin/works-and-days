"""Slopes and cliffs. Sections (args): maps, seams, slope, drop.
maps: several screens of each land: heights, cliff edges and faces, open ground cut off by cliffs (should be none but
rock pockets); a shot of each whole screen at zoom 1.5 (/home/claude/test/relief_<terrain>_<n>.png).
seams: heights along the shared edge of two neighbouring screens agree.
slope: on a steep hillside, your pace walking up, down and across (key held 1 s each).
drop: at a cliff, pushing over from above (held, then the drop and the hurt), pushing up from below (held, no way)."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U
SHOT = "/home/claude/test/"

async def go(pg, x, y, terrain):
    await pg.evaluate(f"G.data.screens['{x},{y}'] ??= {{terrain:{terrain},special:false,cleared:[]}}; G.data.wx={x}; G.data.wy={y}; G.data.scene='Wild'; {U}.closeTalk(); {Wd}.scene.restart()")
    await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player && !{Wd}.leaving", timeout=90000)
    await pg.wait_for_timeout(1500)
    await pg.evaluate(f"{U}.closeTalk(); G.data.favor.Poseidon=12; for (const a of [...{Wd}.animals]) {{ a.sprite.destroy(); {Wd}.animals.splice({Wd}.animals.indexOf(a),1); }}")

STATS = f"""(()=>{{ const s={Wd}, r=s.relief, W=40, H=30; let edges=0, faces=0, hmin=1e9, hmax=-1e9;
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) {{ const h=r.corner[y*41+x]; hmin=Math.min(hmin,h); hmax=Math.max(hmax,h); if (r.face[y*W+x]) faces++; if (x<W-1 && s.cliffStep(x,y,x+1,y)) edges++; if (y<H-1 && s.cliffStep(x,y,x,y+1)) edges++; }}
  // open ground reachable from the middle without crossing a cliff, against open ground reachable at all
  const open=(x,y)=>{{ const t=s.objects.getTileAt(x,y)?.index ?? -1; return t===-1 || ![4,5,6,7,8,9,11,13,16,21,23,30,31,32,43,45,46].includes(t) || [4,31,32,7,13,30,5].includes(t); }};
  const bfs=(cliffs)=>{{ const seen=new Uint8Array(W*H), q=[[20,15]]; seen[15*W+20]=1; while(q.length){{ const [x,y]=q.pop(); for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {{ const nx=x+dx, ny=y+dy; if (nx<1||ny<1||nx>=W-1||ny>=H-1||seen[ny*W+nx]||!open(nx,ny)) continue; if (cliffs && s.cliffStep(x,y,nx,ny)) continue; seen[ny*W+nx]=1; q.push([nx,ny]); }} }} return seen.reduce((a,b)=>a+b,0); }};
  return {{edges, faces, hmin:hmin.toFixed(1), hmax:hmax.toFixed(1), reach:bfs(true), reachAll:bfs(false)}}; }})()"""

async def main():
    which = sys.argv[1:] or ["maps", "seams", "slope", "drop"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        cliffy = None
        if "maps" in which:
            for terrain, n in [(9, 2), (4, 3), (11, 2), (2, 1)]:
                for k in range(n):
                    x, y = 30 + terrain, 10 + k * 3
                    await go(pg, x, y, terrain)
                    st = await pg.evaluate(STATS)
                    print(f"terrain {terrain} #{k}: {st}", flush=True)
                    if st["edges"] > 10 and not cliffy: cliffy = (x, y, terrain)
                    await pg.evaluate(f"(()=>{{const c={Wd}.cameras.main; c.stopFollow(); c.setZoom(1.5); c.centerOn(320, 240);}})()"); await pg.wait_for_timeout(600)
                    await pg.screenshot(path=SHOT + f"relief_{terrain}_{k}.png")
            print("a cliffy screen:", cliffy, flush=True)
        if "seams" in which:
            await go(pg, 50, 20, 9)
            right = await pg.evaluate(f"Array.from({{length:31}}, (_,y)=>{Wd}.relief.corner[y*41+40])")
            await go(pg, 51, 20, 4)
            left = await pg.evaluate(f"Array.from({{length:31}}, (_,y)=>{Wd}.relief.corner[y*41+0])")
            print("seam (mountains | hills): largest difference along the shared edge:", max(abs(a - b) for a, b in zip(right, left)), flush=True)
        if "slope" in which:
            await go(pg, 39, 10, 9)
            # the steepest open spot near the middle
            spot = await pg.evaluate(f"""(()=>{{ const s={Wd}; let best=null; for (let y=6;y<24;y++) for (let x=6;x<34;x++) {{ const t=s.objects.getTileAt(x,y)?.index ?? -1; if (t!==-1) continue;
              const ok=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dy])=>(s.objects.getTileAt(x+dx,y+dy)?.index ?? -1)===-1 && !s.cliffStep(x,y,x+dx,y+dy));
              if (!ok) continue; const [h,gx,gy]=[0,0,0]; const f=s.slopeFactor(x*16+8, y*16+8, 1, 0), g=s.slopeFactor(x*16+8, y*16+8, 0, 1); const st=Math.abs(1-f)+Math.abs(1-g); if (!best||st>best[2]) best=[x,y,st]; }} return best; }})()""")
            print("steepest open spot:", spot, flush=True)
            for key, label in [("d", "east"), ("a", "west"), ("s", "south"), ("w", "north")]:
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition({spot[0]}*16+8, {spot[1]}*16+3); s.player.setVelocity(0,0); G.data.fatigue=0; s.dashLvl=0;}})()"); await pg.wait_for_timeout(300)
                x0 = await pg.evaluate(f"[{Wd}.player.x, {Wd}.player.y]")
                await pg.keyboard.down(key); await pg.wait_for_timeout(1000); await pg.keyboard.up(key)
                x1 = await pg.evaluate(f"[{Wd}.player.x, {Wd}.player.y]")
                f = await pg.evaluate(f"{Wd}.slopeFactor({spot[0]}*16+8, {spot[1]}*16+8, {1 if key=='d' else -1 if key=='a' else 0}, {1 if key=='s' else -1 if key=='w' else 0})")
                print(f"  walking {label}: moved {abs(x1[0]-x0[0])+abs(x1[1]-x0[1]):.0f} px in 1 s (slope factor there {f:.2f})", flush=True)
        if "drop" in which:
            x, y, terrain = cliffy or (39, 10, 9)
            await go(pg, x, y, terrain)
            # an east-west cliff edge with open ground both sides, or a south face with open ground above and below
            e = await pg.evaluate(f"""(()=>{{ const s={Wd}, r=s.relief, W=40; const free=(x,y)=>(s.objects.getTileAt(x,y)?.index ?? -1)===-1;
              for (let y=3;y<27;y++) for (let x=3;x<36;x++) {{ const d=s.cliffStep(x,y,x+1,y); if (d && free(x,y) && free(x+1,y) && free(x-1,y) && free(x+2,y)) return {{kind:'side', x, y, d}}; }}
              for (let y=3;y<26;y++) for (let x=3;x<37;x++) if (r.face[(y+1)*W+x] && free(x,y) && free(x,y+2)) return {{kind:'face', x, y}};
              return null; }})()""")
            print("a cliff to try:", e, flush=True)
            if e:
                if e["kind"] == "side":
                    hi, lo = (e["x"], e["x"] + 1) if e["d"] > 0 else (e["x"] + 1, e["x"])
                    key = "d" if lo > hi else "a"; back = "a" if key == "d" else "d"
                    await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition({hi}*16+8, {e['y']}*16+3); G.data.vitality=G.vitalityMax;}})()"); await pg.wait_for_timeout(300)
                else:
                    key, back = "s", "w"
                    await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition({e['x']}*16+8, {e['y']}*16+3); G.data.vitality=G.vitalityMax;}})()"); await pg.wait_for_timeout(300)
                await pg.evaluate(f"(()=>{{const c={Wd}.cameras.main; c.setZoom(4); c.startFollow({Wd}.player);}})()"); await pg.wait_for_timeout(400)
                v0 = await pg.evaluate("G.data.vitality")
                await pg.keyboard.down(key); await pg.wait_for_timeout(250)
                held = await pg.evaluate(f"[{Wd}.player.x|0, {Wd}.player.y|0, {Wd}.dropPush.toFixed(2)]")
                await pg.screenshot(path=SHOT + "relief_edge.png")
                await pg.wait_for_timeout(2500); await pg.keyboard.up(key)
                after = await pg.evaluate(f"[{Wd}.player.x|0, {Wd}.player.y|0]")
                print(f" pushing {key}: held at {held} -> after {after}; vitality {v0} -> {await pg.evaluate('G.data.vitality')}", flush=True)
                print(" messages:", await pg.evaluate("window._log.filter(t=>/drop/.test(t)).join(' | ')"), flush=True)
                print(" edge now:", await pg.evaluate(f"[{Wd}.cliffStep({e['x']},{e['y']},{e['x']}+1,{e['y']}), {Wd}.cliffStep({e['x']}+1,{e['y']},{e['x']},{e['y']}), {Wd}.relief.any]") if e["kind"] == "side" else "", flush=True)
                await pg.evaluate(f"(()=>{{const s={Wd}; window._tr=[]; const g0=s.cliffGuard.bind(s); s.cliffGuard=(dt)=>{{ const b=[s.player.x|0, (s.player.y+5)/16|0]; g0(dt); if (window._tr.length<400) window._tr.push(b[0]+'>'+(s.player.x|0)+'@'+b[1]); }}; }})()")
                await pg.keyboard.down(back); await pg.wait_for_timeout(2500); await pg.keyboard.up(back)
                tr = await pg.evaluate("window._tr"); print(" trace (last):", [t for t in tr if True][-12:], flush=True)
                print(f" pushing back up ({back}) for 2.5 s:", await pg.evaluate(f"[{Wd}.player.x|0, {Wd}.player.y|0]"), "(should stay below)", flush=True)
                await pg.screenshot(path=SHOT + "relief_below.png")
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
