# Crags (dressCrags): boulders drawn as joined 22×22 rocks; crag growth on rocky screens; a bronze-mattock boulder takes
# three blows and its neighbors redraw; cave ore takes three; creature hp. Shots /home/claude/test/crags_*.png.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def go(pg, k, ter):
    x, y = k.split(",")
    await pg.evaluate(f"(()=>{{ G.data.screens['{k}']={{terrain:{ter},special:false,feature:'Stone outcrop',cleared:[]}}; G.data.wx={x}; G.data.wy={y}; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3; window.WILDFOLK_PCT=0; window.LAIR_PCT=0; game.scene.getScenes(true).find(s=>s.player).goTo('Wild'); }})()")
    for _ in range(50):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"{Wd}.key==='{k}' && !!{Wd}.player?.active"): break
    await pg.wait_for_timeout(1000)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        print("hp:", await pg.evaluate("JSON.stringify(Object.fromEntries(['wolf','boar','bear','lion','brigand','centaur','minotaur','cyclops','skeleton','deer','hare'].map(k=>[k, (window.QUARRY||{})[k]?.hp])))"))
        for k, ter in [("4,4", 4), ("5,4", 11), ("6,4", 9)]:
            await go(pg, k, ter)
            info = await pg.evaluate(f"""(()=>{{ const s={Wd}; let n=0, joined=0; s.objects.forEachTile(t=>{{ if (t.index===8) {{ n++; if ([[0,-1],[1,0],[0,1],[-1,0]].some(([dx,dy])=>s.isCrag(t.x+dx,t.y+dy))) joined++; }} }});
              // the biggest group, by flood fill
              const seen=new Set(); let best=null, bs=0; s.objects.forEachTile(t=>{{ if (t.index!==8 || seen.has(t.y*1000+t.x)) return; const q=[[t.x,t.y]], g=[]; seen.add(t.y*1000+t.x);
                while(q.length){{ const [x,y]=q.pop(); g.push([x,y]); for (const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {{ const k2=(y+dy)*1000+x+dx; if (!seen.has(k2) && s.isCrag(x+dx,y+dy)) {{ seen.add(k2); q.push([x+dx,y+dy]); }} }} }}
                if (g.length>bs) {{ bs=g.length; best=g; }} }});
              return {{boulders:n, added:s.cragAdded, joined, images:s.crags.size, biggest:bs, at:best && best[0]}}; }})()""")
            print(f"== {k} terrain {ter}:", info)
            if info["at"]:
                x, y = info["at"]
                await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom(3); c.centerOn({x}*16+8, {y}*16+8); }})()"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=f"/home/claude/test/crags_{ter}.png")
        # break a boulder in the biggest crag of the last screen
        x, y = info["at"]
        await pg.evaluate(f"(()=>{{ const s={Wd}; G.addItem('mattock',1); G.data.tools.mattock=2; G.data.selected=G.data.slots.findIndex(sl=>sl&&sl.id==='mattock'); }})()")
        frames0 = await pg.evaluate(f"(()=>{{ const s={Wd}; return [[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>s.crags.get(({y}+dy)*1000+{x}+dx)?.frame.name ?? null) }})()")
        out = []
        for i in range(3):
            await pg.evaluate("G.essence={...G.essenceMax}; G.data.fatigue=0; 0")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({x}*16+8, {y}*16+8+16); s.facing=3; s.cursorMode=false; s.useItem(); }})()")
            await pg.wait_for_timeout(200); out.append(await pg.evaluate("window._log.slice(-1)[0]"))
        print("   blows:", out)
        frames1 = await pg.evaluate(f"(()=>{{ const s={Wd}; return [[0,-1],[1,0],[0,1],[-1,0]].map(([dx,dy])=>s.crags.get(({y}+dy)*1000+{x}+dx)?.frame.name ?? null) }})()")
        print("   tile now:", await pg.evaluate(f"{Wd}.objects.getTileAt({x},{y})?.index"), "| neighbor frames before/after:", frames0, frames1)
        await pg.screenshot(path="/home/claude/test/crags_broken.png")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
