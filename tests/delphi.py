"""Dec 29: Delphi, three screens by three. Offline: every place to visit can be walked to from the road in (blocking
tiles and pictures' footprints counted). In the game: the centre screen's targets; washing at Castalia (NE); the
Pythia answers the clean; the Sibyl and Gaia's cleft (W); the laurel sprig and the Kassotis (N); the site record."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def at(pg, x0, y0, ix, iy):
    await pg.evaluate(f"G.data.wx={x0+ix};G.data.wy={y0+iy};G.data.entry='S'; {Wd}.scene.restart()"); await pg.wait_for_timeout(5000)
    return await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(Boolean)")
async def act(pg, prefix):
    return await pg.evaluate(f"(()=>{{const s={Wd}; const t=s.targets.find(t=>t.label && t.label.startsWith({prefix!r})); if(!t) return 'NO TARGET'; t.act(); return ({U}.talkLast?.text||'').slice(0,240); }})()")
async def opt(pg, prefix):
    return await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) return 'NO OPTION: '+{U}.talkOpts.map(o=>o.label).join(' | '); o.fn(); return ({U}.talkLast?.text||'').slice(-260); }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3, 2, 0); bad = []
        # Offline: can everything be reached on foot from the Sacred Way's foot?
        reach = await pg.evaluate("""(()=>{ const L=DELPHI_LAYOUT(), W=120, H=90, T=T_TILES, bl=new Set(BLOCKING); bl.add(T.WATER);
          const block=new Uint8Array(W*H); for (let y=0;y<H;y++) for (let x=0;x<W;x++) { const c=L.cells[y][x]; if (c && c.o!==undefined && c.o!==-1 && bl.has(c.o)) block[y*W+x]=1; }
          for (const d of L.deco) if (d.block) { const fx=d.p[0]*16+8+(d.dx??0), fy=d.p[1]*16+8+(d.dy??0); for (let y=Math.floor((fy-d.block[1])/16); y<=Math.floor((fy-1)/16); y++) for (let x=Math.floor((fx-d.block[0]/2)/16); x<=Math.floor((fx+d.block[0]/2-1)/16); x++) if (x>=0&&y>=0&&x<W&&y<H) block[y*W+x]=1; }
          const seen=new Uint8Array(W*H), q=[[60,89]]; seen[89*W+60]=1;
          while (q.length) { const [x,y]=q.shift(); for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx=x+dx, ny=y+dy; if (nx<0||ny<0||nx>=W||ny>=H) continue; const i=ny*W+nx; if (seen[i]||block[i]) continue; seen[i]=1; q.push([nx,ny]); } }
          const out={}; const near=(p)=>{ const [px,py]=[Math.floor(p[0]),Math.floor(p[1])]; for (let r=0;r<=1;r++) for (let y=py-r;y<=py+r;y++) for (let x=px-r;x<=px+r;x++) if (seen[y*W+x]) return true; return false; };
          for (const [k,p] of Object.entries(L.at)) out[k]=near(p); for (const [n,p] of L.treasuries) out[n]=near(p);
          out._edges=[[0,75],[0,44],[119,66]].map(([x,y])=>!!seen[y*W+x]); return out; })()""")
        print("reachable:", reach)
        for k, v in reach.items():
            if k == "_edges":
                if not all(v): bad.append(f"edge roads not joined: {v}")
            elif not v and k not in ("pythia", "tripod", "gate", "temple") : bad.append(f"can't reach {k}")
        if not reach.get("temple"): bad.append("can't reach the temple door")
        a = await pg.evaluate("G.data.anchors.delphi"); x0, y0 = map(int, a.split(","))
        G0 = f"G.data.silver=100; G.addOrDrop('OliveOil',1)"
        await pg.evaluate(G0)
        t = await at(pg, x0, y0, 1, 1); print("centre:", t)
        rec = await pg.evaluate("JSON.stringify([G.data.sites.Delphi?.w, G.data.sites.Delphi?.h])"); print("site:", rec)
        if rec != "[3,3]": bad.append("site record not 3x3")
        for want in ["Consult the Pythia", "Make an offering", "Lay your hand on the omphalos", "The stone Kronos swallowed"]:
            if not any(x.startswith(want) for x in t): bad.append(f"centre lacks {want}")
        await pg.screenshot(path=SHOT + "delphi_arrive.png")
        print("consult unwashed:", await act(pg, "Consult")); print("  ", await opt(pg, "Ask where")); await pg.evaluate(f"{U}.closeTalk()")
        print("kronos:", await act(pg, "The stone Kronos")); k = await opt(pg, "Pour olive oil"); print("  ", k); await pg.evaluate(f"{U}.closeTalk()")
        if "Zeus" not in k: bad.append("kronos oil")
        print("omphalos:", await act(pg, "Lay your hand"))
        t = await at(pg, x0, y0, 2, 0); print("NE:", t)
        print("wash:", await act(pg, "Wash in the Castalian")); 
        if not await pg.evaluate("G.data.sites.Delphi.marks.pure === G.dayNumber"): bad.append("not washed")
        t = await at(pg, x0, y0, 1, 0); print("N:", t)
        print("laurel:", await act(pg, "Apollo's laurel")); l = await opt(pg, "Ask the priest"); print("  ", l); await pg.evaluate(f"{U}.closeTalk()")
        if "Laurel" not in l and "laurel" not in l: bad.append("no sprig")
        print("kassotis:", await act(pg, "Drink from the Kassotis"))
        t = await at(pg, x0, y0, 0, 1); print("W:", t)
        print("sibyl:", await act(pg, "Listen to the Sibyl")); await pg.evaluate(f"{U}.closeTalk()")
        print("gaia:", await act(pg, "Kneel at Gaia")); await pg.evaluate(f"{U}.closeTalk()")
        if not any(x.startswith("Look into the gift-house") for x in t): bad.append("no gift-house targets in W")
        t = await at(pg, x0, y0, 1, 1)
        print("consult washed:", await act(pg, "Consult")); o = await opt(pg, "Ask where"); print("  ", o); await pg.evaluate(f"{U}.closeTalk()")
        if "silver" not in o: bad.append("the oracle didn't answer")
        print("ERRS", errs[:3]); print("BAD", bad)
        await b.close()
asyncio.run(main())
