"""Nothing drawn over the player who stands in front of it: in the farm, the village, wild screens (forest, hills with a
hut, farmland with a farmstead) and a cave, the player is set just south of every solid thing (body top on its
bottom edge) and every image or tile layer drawn above the player there is reported. Shots infront_*.png of a few."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import U
from playwright.async_api import async_playwright
CHECK = """(()=>{ const s=game.scene.getScenes(true).find(x=>x.player); const p=s.player, out={};
  const spots=[];
  for (const b of s.physics.world.staticBodies.getArray()) if (b.enable && b.width>1 && b.gameObject!==p) spots.push([b.center.x, b.bottom-2+0.5, 'body']);
  for (const L of s.children.list.filter(o=>o.type==='TilemapLayer')) L.forEachTile(t=>{ if (t.collides) { const below=L.getTileAt(t.x, t.y+1); if (!below || !below.collides) spots.push([t.pixelX+8, t.pixelY+16-2+0.5, 'tile']); } });
  let n=0;
  for (const [x, y] of spots) {
    if (x<10 || y<10 || x>s.physics.world.bounds.width-10 || y>s.physics.world.bounds.height-10) continue;
    n++;
    const feet=y+8;
    for (const o of s.children.list) {
      if (o===p || !o.visible || (o.alpha??1)<0.05 || o.depth<=y || o.depth>=500) continue;
      if (o.type!=='Image' || !o.texture || ['puff','focusGlow','glint'].includes(o.texture.key)) continue; // (moving creatures, folk and smoke aside)
      const r=o.getBounds(); if (r.width<2) continue;
      if (r.right>x-4 && r.left<x+4 && r.bottom>y && r.top<feet && feet >= r.bottom - 3) { const k=o.texture.key+'@'+Math.round(o.x)+','+Math.round(o.y); out[k]=(out[k]||0)+1; }
    }
  }
  return 'checked '+n+' places | wrongly over the player: '+(Object.keys(out).length? Object.entries(out).slice(0,14).map(([k,v])=>k+(v>1?' x'+v:'')).join(' ; ') : 'nothing'); })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()")
        await pg.wait_for_function(f"{U}?.help", timeout=60000); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"{U}.help.setVisible(false); {U}.modal=false; G.data.clock=3; G.data.placed.push({{id:'Chest',where:'farm',x:30,y:14,store:Array(20).fill(null)}})")
        async def go(scene, setup=""):
            await pg.evaluate(f"{setup}; game.scene.getScenes(true).find(s=>s.goTo).goTo('{scene}')")
            await pg.wait_for_function(f"game.scene.isActive('{scene}') && game.scene.getScene('{scene}').player && !game.scene.getScene('{scene}').leaving", timeout=90000); await pg.wait_for_timeout(3000)
            await pg.evaluate(f"game.scene.getScene('{scene}').buildTrunks?.()")
        await go("Farm"); print("farm:", await pg.evaluate(CHECK))
        await go("Village", "G.data.entry='N'"); print("village:", await pg.evaluate(CHECK))
        for terrain, feat, tag in [(2, "Old oak", "forest"), (4, "Stone outcrop", "hills"), (3, "Stone outcrop", "farmland")]:
            await go("Wild", f"G.data.screens['5,{terrain}']={{terrain:{terrain},special:false,feature:'{feat}',cleared:[], }}; G.data.wx=5; G.data.wy={terrain}; G.data.entry='W'")
            print(f"wild {tag}:", await pg.evaluate(CHECK))
        await go("Gym"); print("gym:", await pg.evaluate(CHECK))
        await go("Wild", "Object.assign(window,{WILDFOLK_PCT:0,LAIR_PCT:0,GORGON_HERE:true}); G.data.screens['9,9']={terrain:11,special:false,feature:'Gully',cleared:[]}; G.data.wx=9; G.data.wy=9; G.data.entry='W'")
        print("gorgon's ruin:", await pg.evaluate(CHECK)); await pg.screenshot(path="/home/claude/test/infront_gorgon.png")
        await pg.evaluate("window.GORGON_HERE=false")
        f = await pg.evaluate("(()=>{const s=game.scene.getScene('Wild'); for(let r=3;r<40;r++) for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++){ const f=s.siteFns.fortressAt(G.data.seed,x,y); if(f) return f; } return null; })()")
        for iy in range(2):
            for ix in range(2):
                await go("Wild", f"G.data.wx={f['x0']+ix}; G.data.wy={f['y0']+iy}; G.data.entry='W'")
                print(f"citadel {ix},{iy}:", await pg.evaluate(CHECK))
        print("errors:", errs[:3]); await b.close()
if __name__ == '__main__': asyncio.run(main())
