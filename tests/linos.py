"""The Linos song (Dec 15): sickening crops near you lift (to ordinary; to fine when sung beautifully); sung
beautifully it also calls back a planting that withered since yesterday. Farm only; nothing to do → null."""
import asyncio
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("game.scene.isActive('Creation')"): await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()"); await pg.wait_for_timeout(1800)
        await pg.evaluate("(()=>{ for (let m=0;m<12;m++){ G.data.month=m; if (G.month.season==='Summer') break; } G.data.day=5; const u=game.scene.getScene('UI'); u.help.setVisible(false); u.modal=false; G.data.scene='Farm'; G.data.entry='house'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm'); })()"); await pg.wait_for_timeout(2000)
        bad = []
        setup = f"""(()=>{{ const f={F}; for (const k of Object.keys(G.data.crops)) delete G.data.crops[k];
            const put=(x,y,o)=>{{ G.data.ground[x+','+y]='tilled'; G.data.crops[x+','+y]=Object.assign({{id:'Millet',growth:6,dryNights:0,dryStreak:0,hourBonus:false,withered:false,picks:0,tend:-4,tends:4}},o); }};
            put(26,16,{{}}); put(27,16,{{tend:6}}); put(29,16,{{withered:true, diedDay:G.dayNumber-1}}); put(28,16,{{withered:true, diedDay:G.dayNumber-5}}); put(40,16,{{}});
            f.player.setPosition(27*16+8, 17*16+8); }})()"""
        st = f"(()=>{{ const c=G.data.crops; return ['26,16','27,16','29,16','28,16','40,16'].map(k=>c[k].withered?'dead':(c[k].tend/c[k].tends).toFixed(2)).join(' '); }})()"
        for strong in (False, True):
            await pg.evaluate(setup)
            out = await pg.evaluate(f"{F}.songEffect('linos', {str(strong).lower()})")
            s = await pg.evaluate(st)
            print("strong" if strong else "plain ", "|", s, "|", out)
            v = s.split()
            if strong:
                if v[0] != "0.00" or v[2] == "dead" or v[3] != "dead" or v[4] != "-1.00": bad.append("strong wrong")
            else:
                if v[0] != "-0.40" or v[2] != "dead" or v[1] != "1.50" or v[4] != "-1.00": bad.append("plain wrong")
        none = await pg.evaluate(f"(()=>{{ for (const k of Object.keys(G.data.crops)) delete G.data.crops[k]; return {F}.songEffect('linos', true); }})()")
        if none is not None: bad.append("not null on an empty field")
        print("ERRORS:", errs[:3]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
