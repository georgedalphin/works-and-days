# Ore and special stones as streaks in crags: cave crags with veins inside them, deposits in the wild set into crags.
# Sections: cave, wild, mine. Shots /home/claude/test/cv_*.png.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)
ARGS = sys.argv[1:] or ["cave", "wild", "mine"]
C = "game.scene.getScene('Cave')"

async def into_cave(pg, key, ctype, level=1):
    await pg.evaluate(f"G.data.caves['{key}']={{type:'{ctype}',boss:'appeased',hoard:false,mined:{{}}}}; G.data.cave={{key:'{key}',level:{level}}}; G.data.torchLit=true; G.data.entry=''; G.data.px=-1; game.scene.getScenes(true).find(s=>s.goTo).goTo('Cave')")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Cave') && !!{C}.player && {C}.rec===G.data.caves['{key}'] && {C}.level==={level}"): break
    await pg.wait_for_timeout(1500)

STATS = """((s)=>{ const L=s.objects, V=[...Object.keys(window.VEIN_LOOK_)]; let veins=0, joined=0, boulders=0, alone=0, imgs=s.crags.size, ov=s.cragVeins.size;
  L.forEachTile(t=>{ if(t.index<0) return; const isV = window.VEIN_LOOK_[t.index]; const crag = (x,y)=>s.isCrag(x,y);
    if (isV) { veins++; if (crag(t.x+1,t.y)||crag(t.x-1,t.y)||crag(t.x,t.y+1)||crag(t.x,t.y-1)) joined++; else alone++; }
    if (t.index===window.BOULDER_) boulders++; });
  return {veins, joined, alone, boulders, imgs, ov}; })"""

async def lit_shot(pg, sc, name, x, y, z=3):
    await pg.evaluate(f"(()=>{{ const s={sc}; if (s.dark) s.dark.setVisible(false); const c=s.cameras.main; c.stopFollow(); c.setZoom({z}); c.centerOn({x},{y}); }})()")
    await pg.wait_for_timeout(500); await pg.screenshot(path=f"/home/claude/test/cv_{name}.png")
    await pg.evaluate(f"(()=>{{ const s={sc}; if (s.dark) s.dark.setVisible(true); const c=s.cameras.main; c.setZoom(3); c.startFollow(s.player); }})()")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        await pg.evaluate("window.VEIN_LOOK_ = {23:'ore',51:'lead',52:'silver',53:'crystal',54:'sulphur',55:'electrum',56:'obsidian'}; 0")
        await pg.evaluate("window.BOULDER_ = (()=>{ return 24 })(); 0")
        bi = await pg.evaluate("Object.entries(window.T_||{}).length")
        if "cave" in ARGS or "mine" in ARGS:
            n = 0
            for ct in ["common", "sacred", "chthonic"]:
                for lv in [1, 2]:
                    n += 1; await into_cave(pg, f"{n},9", ct, lv)
                    if n == 1:
                        bb = await pg.evaluate(f"(()=>{{ const s={C}; let b=-1; s.objects.forEachTile(t=>{{ if(t.index>=0 && s.isCrag(t.x,t.y) && !window.VEIN_LOOK_[t.index]) b=t.index; }}); return b; }})()")
                        await pg.evaluate(f"window.BOULDER_={bb}; 0"); print("boulder tile", bb)
                    st = await pg.evaluate(f"{STATS}({C})")
                    print(f"cave {ct} L{lv}:", st)
                    v = await pg.evaluate(f"(()=>{{ const s={C}; let at=null; s.objects.forEachTile(t=>{{ if(!at && window.VEIN_LOOK_[t.index] && s.isCrag(t.x+1,t.y)+s.isCrag(t.x-1,t.y)+s.isCrag(t.x,t.y+1)+s.isCrag(t.x,t.y-1)>=1) at=[t.x,t.y]; }}); return at; }})()")
                    if v and lv == 1: await lit_shot(pg, C, f"cave_{ct}", v[0]*16+8, v[1]*16+8)
            if "mine" in ARGS:
                # break into a crag in the last cave: a plain piece, then its vein
                await pg.evaluate("G.data.tools = G.data.tools || {}; 0")
                r = await pg.evaluate(f"""(()=>{{ const s={C}; let at=null; s.objects.forEachTile(t=>{{ if(!at && t.index===window.BOULDER_ && s.objects.getTileAt(t.x,t.y-1)===null) at=[t.x,t.y]; }}); return at; }})()""")
                print("plain crag at", r)
                if r:
                    await pg.evaluate(f"""(()=>{{ const s={C}; G.data.slots[0]={{id:'mattock',qty:1}}; G.data.selected=0; G.data.tools.mattock=2;
                      s.player.setPosition({r[0]}*16+8, ({r[1]}-1)*16+8); s.facing=0; }})()""")
                    for i in range(4):
                        await pg.evaluate(f"G.essence={{...G.essenceMax}}; G.data.fatigue=0; {C}.facing = 0; (()=>{{ const s={C}; s.facingTile = () => [{r[0]},{r[1]}]; s.useItem(); }})()")
                        print("  ", (await pg.evaluate("window._log.slice(-1)[0]")) or "")
                    print("  tile now", await pg.evaluate(f"{C}.objects.getTileAt({r[0]},{r[1]})?.index ?? -1"), "image gone", await pg.evaluate(f"!{C}.crags.has({r[1]}*1000+{r[0]})"))
        if "wild" in ARGS:
            for ter, want in [(9, "crystal"), (9, "marble"), (11, "obsidian")]:
                for tries in range(2):
                    k = f"{30+tries+ter*10},7"
                    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); window.WILDFOLK_PCT=0; window.LAIR_PCT=0; window.FORAGE_ONLY=['{want}']; G.data.screens['{k}']={{terrain:{ter},special:false,feature:'Stone outcrop',cleared:[]}};
                      const [x,y]='{k}'.split(',').map(Number); G.data.wx=x; G.data.wy=y; G.data.entry='W'; G.data.scene='Wild'; G.data.lore.tier['{want}']=1; {Wd}.goTo('Wild'); }})()""")
                    for _ in range(60):
                        await pg.wait_for_timeout(500)
                        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
                    await pg.wait_for_timeout(1500)
                    sp = await pg.evaluate(f"{Wd}.spots.filter(s=>s.def.id==='{want}').map(s=>({{x:s.tx,y:s.ty,crag:!!s.crag,tile:{Wd}.objects.getTileAt(s.tx,s.ty)?.index, img:{Wd}.crags.has(s.ty*1000+s.tx), vein:{Wd}.cragVeins.get(s.ty*1000+s.tx)?.frame.name, nb:[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>{Wd}.isCrag(s.tx+a,s.ty+b)).length}}))")
                    if sp:
                        print(f"wild {want} on {k}:", sp)
                        s0 = sp[0]
                        await lit_shot(pg, Wd, f"wild_{want}", s0["x"]*16+8, s0["y"]*16+8)
                        # gather it, then see the streak go dull
                        await pg.evaluate(f"""(()=>{{ const s={Wd}; G.essence={{...G.essenceMax}}; G.data.fatigue=0; s.gather({s0['x']},{s0['y']}, null); }})()""")
                        print("  gathered:", (await pg.evaluate("window._log.slice(-1)[0]")) or "", "| streak now", await pg.evaluate(f"{Wd}.cragVeins.get({s0['y']}*1000+{s0['x']})?.frame.name"))
                        break
                else: print(f"wild {want}: none found in 6 screens")
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
