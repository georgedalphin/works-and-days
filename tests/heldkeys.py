# A movement key held while walking off one screen keeps you walking on the next; brigands who run off steer round things;
# robbers who knock you down with an empty purse take something and go (the fight doesn't start up again).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, spawn, U, Wd
from playwright.async_api import async_playwright
G0 = f"{Wd}.ways[0]"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3)
        # 1. held key across a screen edge (Playwright sends one keydown, no auto-repeat: the worst case)
        start = await pg.evaluate(f"{Wd}.key")
        await pg.evaluate(f"(()=>{{ const s={Wd}, L=s.objLayer(); const y=Math.floor(s.player.y/16); for (let x=Math.floor(s.player.x/16)-2; x<L.layer.width; x++) for (let dy=-1; dy<=1; dy++) {{ const t=L.getTileAt(x,y+dy); if (t && t.collides) L.removeTileAt(x,y+dy); }} s.player.setPosition(L.tilemap.widthInPixels-30, s.player.y); }})()")
        await pg.keyboard.down("d")
        for _ in range(40):
            await pg.wait_for_timeout(500)
            if await pg.evaluate(f"{Wd}.key !== '{start}' && !!{Wd}.player && !{Wd}.leaving"): break
        await pg.wait_for_timeout(1200)
        # (the key is still held: put the player on open ground, in case the new screen has a rock where you came in)
        await pg.evaluate(f"(()=>{{ const s={Wd}, L=s.objLayer(); for (let y=13;y<=17;y++) for (let x=8;x<=20;x++) L.removeTileAt(x,y); s.trunks?.clear(true,true); s.trunks=undefined; s.trunkAt=new Map(); s.buildTrunks(); s.player.setPosition(9*16, 15*16); }})()")
        await pg.wait_for_timeout(300)
        x0 = await pg.evaluate(f"{Wd}.player.x"); await pg.wait_for_timeout(800); x1 = await pg.evaluate(f"{Wd}.player.x")
        print(f"held key: {start} -> {await pg.evaluate(f'{Wd}.key')}, still walking east: {x1 - x0 > 5} (moved {round(x1 - x0)} px)", await pg.evaluate(f"[{Wd}.paused, {Wd}.hold, {Wd}.knock, {U}.modal, Math.round({Wd}.player.x), Math.round({Wd}.player.y), {Wd}.player.body.blocked.right, window._log.slice(-3)]"))
        await pg.keyboard.up("d"); await pg.wait_for_timeout(400)
        x2 = await pg.evaluate(f"{Wd}.player.x"); await pg.wait_for_timeout(500); x3 = await pg.evaluate(f"{Wd}.player.x")
        print(f"  released: stopped {abs(x3 - x2) < 1}")
        # 2. routed robbers run off round obstacles
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(20*16, 15*16); }})()")
        await spawn(pg, "brigands")
        await pg.evaluate(f"(()=>{{ const s={Wd}, g={G0}; g.cutthroat=false; const L=s.objLayer(); g.foes.forEach((a,i)=>{{ a.sprite.setPosition(s.player.x+30, s.player.y+i*14); }});"
                          f" for (let x=18;x<=26;x++) L.putTileAt(8, x, 11); s.dressCrags(); s.brigandsAttack(g,'Test.'); G.data.vitality=99; s.invuln=999; }})()")
        await pg.wait_for_timeout(800)
        await pg.evaluate(f"(()=>{{ const s={Wd}, g={G0}; for (const a of g.foes) {{ a.sprite.setPosition(22*16, 12*16+8); s.rout(g, a); }} }})()")
        p0 = await pg.evaluate(f"{G0}.foes.map(a=>[Math.round(a.sprite.x), Math.round(a.sprite.y)])")
        await pg.wait_for_timeout(2500)
        p1 = await pg.evaluate(f"{G0} ? {G0}.foes.filter(a=>a.sprite.active).map(a=>[Math.round(a.sprite.x), Math.round(a.sprite.y)]) : 'gone'")
        print("routed under a crag, then:", p0, "->", p1)
        # 3. robbers knock you down with an empty purse
        await pg.evaluate(f"(()=>{{ const s={Wd}; for (const g of [...s.ways]) s.dropWay(g); s.player.setPosition(20*16, 18*16); }})()")
        await spawn(pg, "brigands")
        await pg.evaluate(f"(()=>{{ const s={Wd}, g={G0}; g.cutthroat=false; g.foes.forEach((a,i)=>a.sprite.setPosition(s.player.x+26, s.player.y+i*12)); s.brigandsAttack(g,'Test.'); G.data.silver=0; G.addItem('Amber',1); s.invuln=0; G.data.vitality=1; g.quarter=true; }})()")
        for _ in range(30):
            await pg.wait_for_timeout(300)
            if await pg.evaluate(f"!{Wd}.ways[0] || {Wd}.ways[0].phase==='paid'"): break
        print("knocked down, empty purse:", await pg.evaluate(f"{Wd}.ways[0] ? {Wd}.ways[0].phase : 'gone'"), "|", [l for l in await pg.evaluate("window._log.slice(-6)") if "purse" in l or "take" in l or "nothing" in l])
        await pg.wait_for_timeout(3000)
        print("  later:", await pg.evaluate(f"{Wd}.ways[0] ? [{Wd}.ways[0].phase, {Wd}.ways[0].foes.map(a=>a.state)] : 'gone'"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
