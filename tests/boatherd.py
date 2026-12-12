# Your animals and the boat: tests/boatherd.py
# A hound and a donkey with you at a lake; board the boat: the hound sits in it (boatherd_boat.png), the donkey waits on
# the shore and ambles there; row out and step ashore: the hound gets out with you; leave the screen and come back: the
# donkey is where you left it; "Wait here" and "Come with me"; a whistle brings a waiting beast.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright

async def go(pg, x, y, entry="W"):
    await pg.evaluate(f"{U}.closeTalk(); G.data.wx={x}; G.data.wy={y}; G.data.entry='{entry}'; G.data.scene='Wild'; {Wd}.goTo('Wild')")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"game.scene.isActive('Wild') && !!{Wd}.player?.active && G.data.wx==={x}"): break
    await pg.wait_for_timeout(1500)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.evaluate("for (const k of ['hound','donkey']) { const b=window.newBeast(k, G.dayNumber - 60, []); b.follow=true; G.data.beasts.push(b); } 0")
        await go(pg, 3, 0)
        await pg.evaluate(f"""(()=>{{const s={Wd}, o=s.objects; for(let y=10;y<21;y++) for(let x=12;x<29;x++){{ const e=(y===10||y===20||x===12||x===28); o.putTileAt(e?42:20,x,y); s.removeTrunk?.(x,y);}}
          for(let x=10;x<31;x++) for (let y=21;y<24;y++) o.putTileAt(-1,x,y); s.player.setPosition(20*16+8, 21*16+6); }})()""")
        await pg.wait_for_timeout(2500)
        print("herd here:", await pg.evaluate(f"[...{Wd}.herd.values()].map(h=>h.b.kind+' '+Math.round(h.sprite.x)+','+Math.round(h.sprite.y))"))
        await pg.evaluate(f"(()=>{{const s={Wd}; G.addItem('Boat',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Boat'); s.mouseIn=false; s.facing=3; s.facingTile=()=>[20,20]; s.useNow(); delete s.facingTile; }})()")
        await pg.wait_for_timeout(300)
        await pg.evaluate(f"(()=>{{const s={Wd}; const o=s.placedObjs.find(o=>o.p.id==='Boat'); s.boardBoat(o);}})()"); await pg.wait_for_timeout(600)
        st = await pg.evaluate("JSON.stringify(G.data.beasts.map(b=>({k:b.kind, inBoat:b.inBoat, wait:b.wait&&[Math.round(b.wait.x),Math.round(b.wait.y),b.wait.place]})))")
        print("boarded:", st, "|", await pg.evaluate("window._log.slice(-2).join(' / ')"))
        # row out a little
        await pg.keyboard.down("w"); await pg.wait_for_timeout(1500); await pg.keyboard.up("w"); await pg.wait_for_timeout(400)
        print("rowing: player", await pg.evaluate(f"[Math.round({Wd}.player.x), Math.round({Wd}.player.y)]"), "herd", await pg.evaluate(f"[...{Wd}.herd.values()].map(h=>h.b.kind+' '+Math.round(h.sprite.x)+','+Math.round(h.sprite.y))"))
        await pg.screenshot(path="/home/claude/test/boatherd_boat.png")
        await pg.keyboard.down("s"); await pg.wait_for_timeout(1700); await pg.keyboard.up("s"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"{Wd}.disembark()"); await pg.wait_for_timeout(600)
        print("ashore:", await pg.evaluate("JSON.stringify(G.data.beasts.map(b=>({k:b.kind, inBoat:b.inBoat, wait:!!b.wait})))"), "| hound at", await pg.evaluate(f"(()=>{{const h=[...{Wd}.herd.values()].find(h=>h.b.kind==='hound'); return [Math.round(h.sprite.x),Math.round(h.sprite.y), Math.round({Wd}.player.x), Math.round({Wd}.player.y)]; }})()"))
        await pg.screenshot(path="/home/claude/test/boatherd_ashore.png")
        pos = []
        for i in range(4):
            pos.append(await pg.evaluate(f"(()=>{{const h=[...{Wd}.herd.values()].find(h=>h.b.kind==='donkey'); return h ? [Math.round(h.sprite.x),Math.round(h.sprite.y)] : null; }})()"))
            await pg.wait_for_timeout(1500)
        print("donkey ambling:", pos)
        await go(pg, 4, 0); print("next screen herd:", await pg.evaluate(f"[...{Wd}.herd.values()].map(h=>h.b.kind)"))
        await go(pg, 3, 0, "E"); print("back: herd", await pg.evaluate(f"[...{Wd}.herd.values()].map(h=>h.b.kind+' '+Math.round(h.sprite.x)+','+Math.round(h.sprite.y))"))
        r = await pg.evaluate(f"(()=>{{const s={Wd}, h=[...s.herd.values()].find(h=>h.b.kind==='donkey'); s.beastMenu(h.b); return {U}.talkOpts.map(o=>o.label); }})()")
        print("donkey menu:", r)
        await pg.evaluate(f"{U}.talkOpts.find(o=>/Come with me/.test(o.label)).fn(); 0")
        r = await pg.evaluate(f"(()=>{{const s={Wd}, h=[...s.herd.values()].find(h=>h.b.kind==='hound'); s.beastMenu(h.b); return {U}.talkOpts.map(o=>o.label); }})()")
        print("hound menu:", r)
        await pg.evaluate(f"{U}.talkOpts.find(o=>/Wait here/.test(o.label)).fn(); 0")
        print("hound waits:", await pg.evaluate("JSON.stringify(G.data.beasts.find(b=>b.kind==='hound').wait)"))
        await pg.evaluate(f"{Wd}.whistle(); 0"); await pg.wait_for_timeout(300)
        print("after whistle:", await pg.evaluate("JSON.stringify(G.data.beasts.map(b=>({k:b.kind, follow:b.follow, wait:!!b.wait})))"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
