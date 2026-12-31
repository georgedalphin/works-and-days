"""Dec 31: the ship's hold. Ashore, "Open the hold" from her menu; aboard out on the water, E opens it (near a shore, E
still takes you ashore); what's in it stays with her across screens; the rowing boat has none; if she founders, it's lost."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; G.data.nextWeather='clear'; 0")
        await pg.evaluate(f"{U}.closeTalk(); G.data.wx=3; G.data.wy=0; G.data.entry='W'; G.data.scene='Wild'; {Wd}.goTo('Wild')")
        await pg.wait_for_timeout(1500); await pg.wait_for_function(f"game.scene.isActive('Wild') && !!{Wd}.player?.active && G.data.wx===3", timeout=90000); await pg.wait_for_timeout(9000)
        await pg.evaluate(f"""(()=>{{const s={Wd}, o=s.objects; for(let y=6;y<25;y++) for(let x=6;x<36;x++){{ const e=(y===6||y===24||x===6||x===35); o.putTileAt(e?42:20,x,y); s.removeTrunk?.(x,y);}}
          for(let x=4;x<38;x++) for (let y=25;y<28;y++) o.putTileAt(-1,x,y); s.player.setPosition(20*16+8, 25*16+6); }})()""")
        await pg.wait_for_timeout(2000)
        await pg.evaluate(f"(()=>{{const s={Wd}; G.addItem('SailBoat',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='SailBoat'); s.mouseIn=false; s.facing=3; s.facingTile=()=>[20,24]; s.useNow(); delete s.facingTile; }})()")
        await pg.wait_for_timeout(300)
        # Ashore: the menu offers the hold.
        labels = await pg.evaluate(f"(()=>{{ const s={Wd}, o=s.placedObjs.find(o=>o.p.id==='SailBoat'); s.boatMenu(o); const u={U}; return (u.talkOpts||[]).map(x=>x.label); }})()")
        print(" ship menu:", labels)
        await pg.evaluate(f"(()=>{{ const s={Wd}; {U}.closeTalk(); s.openHold(); }})()"); await pg.wait_for_timeout(300)
        t = await pg.evaluate(f"[{U}.chestTitle, ({U}.chestOf||{{}}).store?.length]"); print(" opened:", t)
        if t[0] != "The ship's hold" or t[1] != 30: bad.append("hold didn't open ashore")
        # Put things in, close, board, sail out, E opens it.
        await pg.evaluate(f"{U}.closeChest(); G.data.shipHold[0] = {{id:'Wood', qty:20}}; G.data.shipHold[1] = {{id:'Wine', qty:3}}; 0")
        await pg.evaluate(f"(()=>{{const s={Wd}; const o=s.placedObjs.find(o=>o.p.id==='SailBoat'); s.boardBoat(o); }})()"); await pg.wait_for_timeout(800)
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(20*16+8, 15*16+3); {U}.closedByE = -1e9; s.interactNow(); }})()"); await pg.wait_for_timeout(300)
        t2 = await pg.evaluate(f"[!!{Wd}.boat, {U}.chestTitle, ({U}.chestOf||{{}}).store?.filter(Boolean).map(x=>x.id)]"); print(" E at sea:", t2, "|", await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.screenshot(path=SHOT + "shiphold.png")
        if not (t2[0] and t2[1] == "The ship's hold" and t2[2] == ["Wood", "Wine"]): bad.append("E aboard didn't open the hold")
        await pg.evaluate(f"{U}.closeChest(); 0")
        # She founders: the hold goes down with her.
        await pg.evaluate(f"{Wd}.founder('A test sea.'); 0"); await pg.wait_for_timeout(200)
        print(" after founder:", await pg.evaluate("G.data.shipHold"), "|", await pg.evaluate("window._log.slice(-1)[0]"))
        if await pg.evaluate("!!G.data.shipHold"): bad.append("hold survived the wreck")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
