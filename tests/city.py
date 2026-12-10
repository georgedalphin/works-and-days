"""Living citadels (Dec 10): fates rolled, a thriving one walked into, its king, steward, merchant, households, gate. Shots city_*.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def go(pg, x, y):
    await pg.evaluate(f"G.data.wx={x};G.data.wy={y};G.data.entry='W';{Wd}.scene.restart()"); await pg.wait_for_timeout(1500)
    await pg.wait_for_function(f"{Wd}.player?.active && game.scene.isActive('Wild')", timeout=60000); await pg.wait_for_timeout(1200)
async def shot(pg, name, x, y, z=2):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom({z}); s.cameras.main.centerOn({x},{y}); }})()")
    await pg.wait_for_timeout(500); await pg.screenshot(path=f"/home/claude/test/city_{name}.png")
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); print("setup ok", flush=True)
        r = await pg.evaluate(f"""(()=>{{const s={Wd}, seen={{}}, fates={{}}; let first=null; for(let y=-40;y<=40;y++) for(let x=-40;x<=40;x++){{ const f=s.siteFns.fortressAt(G.data.seed,x,y); if(f && !seen[f.id]){{ seen[f.id]=1; fates[f.fate]=(fates[f.fate]??0)+1; if(f.fate==='thriving' && !first) first=f; }} }} return {{fates, first}}; }})()""")
        print("fates:", r["fates"]); f = r["first"]
        await go(pg, f["x0"] + 1, f["y0"] + 1)
        print("found:", await pg.evaluate("JSON.stringify(Object.values(G.data.sites).map(s=>[s.name,s.fate,s.king]))"), "|", (await pg.evaluate("window._log.filter(t=>/alive|Cyclopean/.test(t)).slice(-1)[0] ?? ''"))[-200:])
        print(" heart targets:", await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(Boolean).join(' / ')"))
        print(" folk:", await pg.evaluate(f"{Wd}.cityFolk.length"), "| monster:", await pg.evaluate(f"{Wd}.monster?.kind ?? null"), "| ways:", await pg.evaluate(f"{Wd}.ways.map(g=>g.def.id)"))
        t = await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(t=>t.label&&t.label.startsWith('Seek an audience')); return [t.x,t.y]; }})()")
        await shot(pg, "hall", t[0], t[1] + 40)
        await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(t=>t.label&&t.label.startsWith('Seek an audience')); s.player.setPosition(t.x, t.y+14); t.act(); }})()")
        print(" xenia:", (await pg.evaluate(f"{U}.talkLast.text"))[-200:], "| silver", await pg.evaluate("G.data.silver"))
        await choose(pg, "Back"); print(" opts:", await opts(pg))
        await choose(pg, "Dine"); print(" dine:", (await pg.evaluate(f"{U}.talkLast.text"))[-120:])
        await pg.evaluate(f"{U}.closeTalk(); G.npcRec('king:'+Object.values(G.data.sites)[0].name).rel=4; G.addItem('Amber',1)")
        await pg.evaluate(f"{Wd}.targets.find(t=>t.label&&t.label.startsWith('Seek an audience')).act()"); print(" at 4:", await opts(pg))
        await choose(pg, "Ask for the king's favor"); print(" favor:", (await pg.evaluate(f"{U}.talkLast.text"))[-90:])
        await pg.evaluate(f"{U}.closeTalk()")
        for lab in ["Trade with", "The king's treasury"]:
            r2 = await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(t=>t.label&&t.label.startsWith({json.dumps(lab)})); if(!t) return 'NONE'; t.act(); return 'ok'; }})()")
            print(f" {lab}:", r2, (await pg.evaluate("window._log.slice(-1)[0]"))[:100], "| modal", await pg.evaluate(f"!!{U}.modal"))
            await pg.evaluate(f"{U}.closeMarket && {U}.closeMarket(); {U}.closeTalk && {U}.closeTalk()")
        # a house screen
        for (ix, iy) in [(0, 1), (2, 1), (1, 0), (1, 2), (0, 0), (2, 2)]:
            await go(pg, f["x0"] + ix, f["y0"] + iy)
            k = await pg.evaluate(f"{Wd}.targets.filter(t=>t.label&&t.label.startsWith('Knock')).length")
            if k:
                print(f"screen {ix},{iy}: knocks {k}, folk {await pg.evaluate(f'{Wd}.cityFolk.length')}, targets:", await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(Boolean).slice(0,8).join(' / ')"))
                t = await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(t=>t.label&&t.label.startsWith('Knock')); t.act(); return [t.x,t.y]; }})()")
                print(" knock:", (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[:90], await opts(pg)); await pg.evaluate(f"{U}.closeTalk()")
                await shot(pg, "street", t[0], t[1])
                break
        print("errors:", [e for e in errs][:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
