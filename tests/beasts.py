# Bulls, vipers and Pegasus. Sections: sheet, bull, snake, pegasus. Shots /home/claude/test/beasts_*.png.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)
ARGS = sys.argv[1:] or ["sheet", "bull", "snake", "pegasus"]
N = [1]

async def go(pg, terrain, hooks="{}", key=None):
    N[0] += 1; k = key or f"{N[0]},4"
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {{WILDFOLK_PCT:0, LAIR_PCT:0, ...{hooks}}}); G.data.screens['{k}']={{terrain:{terrain},special:false,feature:'Stone outcrop',cleared:[]}};
      const [x,y]='{k}'.split(',').map(Number); G.data.wx=x; G.data.wy=y; G.data.entry='W'; G.data.scene='Wild'; G.data.fatigue=0; G.essence={{...G.essenceMax}}; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && {Wd}.key==='{k}' && !!{Wd}.player"): break
    await pg.wait_for_timeout(1500)
    await pg.evaluate(f"(()=>{{ const s={Wd}; for (const a of [...s.animals]) if (a!==s.pegasus) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} s.ways?.forEach(g=>g.people.forEach(w=>w.sprite.destroy())); s.ways=[]; s.arrivals=[]; s.player.setPosition(30*16+8, 20*16+8); s.objLayer().removeTileAt(30,20); s.objLayer().removeTileAt(32,20); s.objLayer().removeTileAt(33,20); }})()")
    return k

async def shot(pg, name, x, y, z=4):
    await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.setZoom({z}); c.centerOn({x},{y}); }})()"); await pg.wait_for_timeout(400)
    await pg.screenshot(path=f"/home/claude/test/beasts_{name}.png", clip={"x": 240, "y": 160, "width": 480, "height": 320})
    await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.cameras.main; c.setZoom(3); c.startFollow(s.player); }})()")

async def log(pg, n=1): return " | ".join(await pg.evaluate(f"window._log.slice(-{n})"))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        if "sheet" in ARGS:
            await pg.evaluate("""(()=>{ const cv=document.createElement('canvas'); cv.id='sheet'; cv.width=8*16*8; cv.height=16*8; cv.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#7a9a4a;image-rendering:pixelated'; document.body.appendChild(cv);
              const x=cv.getContext('2d'); x.imageSmoothingEnabled=false; let i=0;
              for (const k of ['bull','snake','pegasus']) { const src=game.textures.get(k).getSourceImage(); x.drawImage(src,0,0,32,16,i*128,0,256,128); i+=2; }
              const ic=game.textures.get('icons'); const f=ic.get('SnakeSkin'); if (f) x.drawImage(ic.getSourceImage(), f.cutX, f.cutY, 16, 16, i*128, 0, 128, 128); })()""")
            await pg.locator("#sheet").screenshot(path="/home/claude/test/beasts_sheet.png")
            await pg.evaluate("document.getElementById('sheet').remove()")
            print("sheet done; SnakeSkin icon frame:", await pg.evaluate("!!game.textures.get('icons').get('SnakeSkin')"))
        if "bull" in ARGS:
            await go(pg, 10)
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.makeCreature('bull', s.player.x+40, s.player.y); window._b=a; return [a.kind, SPECIES_NAME=a.def.name]; }})()""") if False else None
            await pg.evaluate(f"(()=>{{ const s={Wd}; window._b=s.makeCreature('bull', s.player.x+40, s.player.y); 0; }})()")
            await shot(pg, "bull", await pg.evaluate("window._b.sprite.x"), await pg.evaluate("window._b.sprite.y"))
            await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.vitality=24; s.invuln=0; s.aggressionRoll ? 0 : 0; window._b.rolled=true; window._b.charge(8); }})()")
            for _ in range(30):
                await pg.wait_for_timeout(300)
                if any("bull" in l and ("toss" in l) for l in await pg.evaluate("window._log.slice(-4)")): break
            print("bull fight:", await log(pg, 3))
            await pg.evaluate(f"(()=>{{ const s={Wd}; const a=window._b; if (a.sprite.body) {{ a.hp=1; s.kill(a); }} }})()"); await pg.wait_for_timeout(1500)
            print("bull drops:", await pg.evaluate(f"{Wd}.pickups.map(p=>p.id).join(',')"))
        if "snake" in ARGS:
            await go(pg, 8)
            print("desert fauna (summer):", await pg.evaluate(f"{Wd}.fauna.map(f=>f[0]).join(',')"))
            await pg.evaluate(f"(()=>{{ const s={Wd}; window._s=s.makeCreature('snake', s.player.x+18, s.player.y+2); G.data.vitality=24; G.data.fatigue=0; s.invuln=0; }})()")
            await shot(pg, "snake", await pg.evaluate("window._s.sprite.x"), await pg.evaluate("window._s.sprite.y"), 6)
            await pg.evaluate("window._s.rolled=true; window._s.charge(6); 0")
            for _ in range(30):
                await pg.wait_for_timeout(300)
                if any("venom" in l for l in await pg.evaluate("window._log.slice(-3)")): break
            print("snake bite:", await log(pg, 3), "| Energy", await pg.evaluate("100-Math.round(G.data.fatigue)"))
            await pg.evaluate(f"(()=>{{ const s={Wd}; window._s.hp=1; if (window._s.sprite.body) s.kill(window._s); }})()"); await pg.wait_for_timeout(1500)
            print("snake drops:", await pg.evaluate(f"{Wd}.pickups.map(p=>p.id).join(',')"))
            await pg.evaluate("G.data.month = 7; 0")  # winter
            await go(pg, 8)
            print("desert fauna (winter):", await pg.evaluate(f"{Wd}.fauna.map(f=>f[0]).join(',')"), await pg.evaluate("G.month.season"))
            await pg.evaluate("G.data.month = 0; 0")
        if "pegasus" in ARGS:
            k = "0,9"
            await pg.evaluate(f"G.data.anchors.pegasus='{k}'; G.data.screens['{k}']={{terrain:9,special:false,feature:'Mountain spring',cleared:[]}}; G.data.companion=null; 0")
            await go(pg, 9, "{PEGASUS_HERE:true}", k)
            ok = await pg.evaluate(f"!!{Wd}.pegasus && {Wd}.pegasus.sprite.active")
            print("pegasus here:", ok, "|", await log(pg, 2))
            if ok:
                px, py = await pg.evaluate(f"[{Wd}.pegasus.sprite.x, {Wd}.pegasus.sprite.y]")
                await shot(pg, "pegasus", px, py)
                # no favor: he goes
                await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.slots[0]={{id:'Oats',qty:5}}; G.data.selected=0; s.player.setPosition({px}-140, {py}); s.pegasusTick(); }})()")
                print(" unfavored:", await log(pg, 3), "| lured", await pg.evaluate(f"{Wd}.lured({Wd}.pegasus)"))
                await pg.wait_for_timeout(1500)
                print(" his state after:", await pg.evaluate(f"{Wd}.pegasus.state"))
                # come back another time, favored
                await pg.evaluate("G.data.favor.Poseidon = 7; G.data.pegasus.hint = -1; 0")
                await go(pg, 9, "{PEGASUS_HERE:true}", "0,10")
                await go(pg, 9, "{PEGASUS_HERE:true}", k)
                print(" favored: lured", await pg.evaluate(f"{Wd}.lured({Wd}.pegasus)"))
                for d in range(3):
                    await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.pegasus; if (!a || !a.sprite.active) return; G.data.slots[0]={{id:'Oats',qty:5}}; G.data.selected=0; s.player.setPosition(a.sprite.x-14, a.sprite.y); if (G.data.tame?.pegasus) G.data.tame.pegasus.day=-1; s.feedWild(a); }})()")
                    print("  feed", d + 1, ":", (await log(pg, 1))[:240])
                print(" companion:", await pg.evaluate("JSON.stringify(G.data.companion)"), "| record", await pg.evaluate("JSON.stringify(G.data.pegasus)"))
                # ride, fly over water
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.mount(); }})()"); await pg.wait_for_timeout(300)
                water = await pg.evaluate(f"""(()=>{{ const s={Wd}, L=s.objLayer(); for (let y=3;y<L.layer.height-3;y++) for (let x=3;x<L.layer.width-3;x++) {{ const t=L.getTileAt(x,y); if (t&&t.index===20) return [x,y]; }} L.putTileAt(20,10,10); L.putTileAt(20,11,10); return [10,10]; }})()""")
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition({water[0]}*16+8, {water[1]}*16+3); }})()"); await pg.wait_for_timeout(400)
                print(" flying:", await pg.evaluate(f"{Wd}.flying()"), "underfoot", await pg.evaluate(f"{Wd}.underfoot()"), "real depth", await pg.evaluate(f"{Wd}.depthAt({Wd}.player.x,{Wd}.player.y+5)"), "swimming", await pg.evaluate(f"{Wd}.swimming"))
                await pg.evaluate(f"{Wd}.dismount()"); print(" land on water:", await log(pg, 1), "| still riding", await pg.evaluate(f"{Wd}.pet.riding"))
                await shot(pg, "flying", await pg.evaluate(f"{Wd}.player.x"), await pg.evaluate(f"{Wd}.player.y"))
                # speed
                await pg.keyboard.down("d"); await pg.wait_for_timeout(600)
                v = await pg.evaluate(f"Math.round({Wd}.player.body.velocity.length())"); await pg.keyboard.up("d")
                print(" flying speed px/s:", v)
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(20*16+8, 20*16+8); s.objLayer().removeTileAt(20,20); s.dismount(); }})()")
                print(" landed:", await log(pg, 1), "| riding", await pg.evaluate(f"{Wd}.pet.riding"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
