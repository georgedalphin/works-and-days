"""Boats only on water worth rowing (Dec 15): a pool refuses a boat (boatSpot says why); a river or lake that runs on
off the stretch takes one; a found boat is only ever left on such water."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
CHECK = f"""(()=>{{ const s={Wd}, o=s.objLayer(), out=[], seen=new Set();
  for (const [x,y] of s.water) {{ const b=s.waterBody(x,y), key=b.n+(b.edge?'e':''); if (seen.has(key)) continue; seen.add(key);
    const shore=s.water.find(([p,q])=>s.waterBody(p,q).n===b.n && !s.boatSpot(p,q)) ;
    const any=[x,y];
    out.push(key + ':' + (s.boatWater(x,y) ? 'boat' : 'no') + ':' + (shore ? 'spot' : (s.boatSpot(any[0],any[1])||'').slice(0,40))); }}
  return out.join(' | '); }})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        for (x, y) in [(4, 1), (-8, 4), (-6, -2), (-4, -5)]:
            await visit(pg, x, y, "undefined")
            r = await pg.evaluate(CHECK); print(x, y, r)
            for part in r.split(" | "):
                if not part: continue
                n = part.split(":")[0]; big = n.endswith("e") and int(n[:-1]) >= 24 or int(n.rstrip("e")) >= 60
                if big != (":boat:" in part): bad.append(part)
                if not big and ":spot" in part: bad.append("small takes a boat: " + part)
        # a found boat: rolled on screens with water; it must sit on boat water
        found = 0
        for (x, y) in [(-6, -2), (4, 1), (-4, -5), (6, 2), (-2, 7)]:
            await visit(pg, x, y, "undefined")
            if not await pg.evaluate(f"{Wd}.water.length"): continue
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.rec.boatRolled=false; G.data.placed=G.data.placed.filter(q=>q.id!=='Boat'); const r=Math.random; Math.random=()=>0.01; try {{ s.setupLandmark(); }} finally {{ Math.random=r; }} }})()")
            got = await pg.evaluate(f"(()=>{{ const q=G.data.placed.find(q=>q.id==='Boat'); return q ? {Wd}.boatWater(q.x,q.y) : null; }})()")
            if got is not None: found += 1; print("found boat on boat water:", got); 
            if got is False: bad.append("found boat on a pool")
            print(" screen", x, y, "water", await pg.evaluate(f"{Wd}.water.length"), "found:", got)
            if found: break
        print("ERRORS:", errs[:4]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
