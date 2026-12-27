"""Dec 27: rowing off every edge of a map takes you on (the look-ahead used to stop the boat a pixel short of the W and E lines)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
KEY = {"W": "a", "E": "d", "N": "w", "S": "s"}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        await pg.evaluate("G.data.favor.Poseidon = 12; 0")
        for side in ["W", "E", "W", "E", "N", "S", "W", "E"]:
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}, o=s.objects, WWt=o.layer.width, WHt=o.layer.height; for (const k of Object.keys(s.open)) s.open[k]=true;
              const cx=Math.floor(WWt/2), cy=Math.floor(WHt/2); const cells=[];
              if ('{side}'==='W') for (let x=0;x<=cx;x++) for (let y=cy-2;y<=cy+2;y++) cells.push([x,y]);
              if ('{side}'==='E') for (let x=cx;x<WWt;x++) for (let y=cy-2;y<=cy+2;y++) cells.push([x,y]);
              if ('{side}'==='N') for (let y=0;y<=cy;y++) for (let x=cx-2;x<=cx+2;x++) cells.push([x,y]);
              if ('{side}'==='S') for (let y=cy;y<WHt;y++) for (let x=cx-2;x<=cx+2;x++) cells.push([x,y]);
              for (const [x,y] of cells) {{ o.putTileAt(20, x, y); s.removeTrunk?.(x,y); }}
              s.player.setPosition(cx*16+8, cy*16+8); G.data.boatCarry = true;
              const okL = s.landBoat(); const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop(); if (!p0) return ['noboat', okL, JSON.stringify(G.data.placed.slice(-2))];
              s.spawnPlaced?.(p0); const bo = s.placedObjs.find(q=>q.p===p0); if (bo) s.boardBoat(bo, true); s.arrivedAt = -1e9;
              return [G.data.wx, G.data.wy, !!s.boat]; }})()""")
            await pg.keyboard.down(KEY[side]); await pg.wait_for_timeout(9000); await pg.keyboard.up(KEY[side])
            await pg.wait_for_timeout(1800)
            after = await pg.evaluate(f"[G.data.wx, G.data.wy, G.data.scene, !!{Wd}?.boat, Math.round({Wd}.player.x), Math.round({Wd}.player.y)]")
            moved = (after[0], after[1]) != (r[0], r[1])
            print(side, "from", r, "→", after, "moved" if moved else "STUCK")
            if not moved: bad.append(side)
            if after[2] != "Wild": break
        print("ERRS", errs); print("BAD", bad); await b.close()
if __name__ == "__main__" and "--edge" not in sys.argv: asyncio.run(main())

async def edge_push():
    """Frame-rate free: a boat 7.5 px from the west (and east) line must still be pushed outward by rowing."""
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, o=s.objects, Wt=o.layer.width, Ht=o.layer.height, cy=Math.floor(Ht/2);
          for (let x=0;x<Wt;x++) for (let y=cy-2;y<=cy+2;y++) {{ o.putTileAt(20, x, y); s.removeTrunk?.(x,y); }}
          s.player.setPosition(Math.floor(Wt/2)*16+8, cy*16+8); G.data.boatCarry = true; s.landBoat();
          const p0 = G.data.placed.filter(q=>q && q.id==='Boat' && q.where===s.placeKey()).pop(); s.spawnPlaced?.(p0); s.boardBoat(s.placedObjs.find(q=>q.p===p0), true);
          s.scene.pause(); const out=[];
          for (const [x, dx] of [[7.5, -1], [Wt*16-7.5, 1]]) {{ s.player.setPosition(x, cy*16+4); s.strokeT=0.5; s.row(1/144, dx, 0); out.push(Math.round(s.player.body.velocity.x)); }}
          s.scene.resume(); return out; }})()""")
        print("velocity at the W and E lines:", r)
        await b.close()
        return r
if __name__ == "__main__":
    v = asyncio.run(edge_push())
    print("EDGE", "OK" if v[0] < 0 and v[1] > 0 else "STUCK")
