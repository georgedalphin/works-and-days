# Rough-trodden paths on the farm and in the village (Dec 22): shots, and every gate joined to the door/square by path.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
JOIN = """((key, starts, ends) => { const s=game.scene.getScene(key), L=s.groundLayer || s.children.list.find(o=>o.layer?.name==='ground');
  const W=L.layer.width, H=L.layer.height, P=(x,y)=>L.getTileAt(x,y)?.index===3 || L.getTileAt(x,y)?.index===44;
  const seen=new Set(), q=[...starts]; for (const [x,y] of q) seen.add(y*W+x);
  while(q.length){ const [x,y]=q.shift(); for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx=x+dx, ny=y+dy; if(nx<0||ny<0||nx>=W||ny>=H||seen.has(ny*W+nx)||!P(nx,ny)) continue; seen.add(ny*W+nx); q.push([nx,ny]); } }
  return ends.map(([x,y])=>seen.has(y*W+x)); })"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await go(pg, "Farm", "G.data.clock=3")
        print("farm joined:", await pg.evaluate(f"({JOIN})('Farm', [[24,11]], [[24,35],[47,16],[0,23],[27,0]])"))
        await pg.evaluate("(()=>{const s=game.scene.getScene('Farm'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1.25); s.cameras.main.centerOn(24*16, 18*16);})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=SHOT + "paths_farm.png")
        await go(pg, "Village", "G.data.clock=3")
        await pg.evaluate("(()=>{const s=game.scene.getScene('Village'); s.groundLayer = s.children.list.find(o=>o.layer?.name==='ground'); })()")
        print("village joined:", await pg.evaluate(f"({JOIN})('Village', [[20,15]], [[20,0],[20,29],[39,15],[0,15]])"))
        await pg.evaluate("(()=>{const s=game.scene.getScene('Village'); s.cameras.main.stopFollow(); s.cameras.main.setZoom(1.5); s.cameras.main.centerOn(20*16, 15*16);})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=SHOT + "paths_village.png")
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
