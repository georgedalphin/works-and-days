"""Dec 26: the hound fights like a wolf (feints, wind-up, lunge, a few in a row, then winded); and a shade waiting on a promise comes back where it asked, and shows in Your quests and on the map."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from katabasis import go
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
CLEAR = f"""(()=>{{const s={Wd}; for(let y=6;y<24;y++) for(let x=6;x<34;x++) s.objects.putTileAt(-1,x,y); s.player.setPosition(20*16, 15*16); s.player.setVelocity(0,0); for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} s.invuln=999; G.data.fatigue=0; }})()"""
async def main():
    which = sys.argv[1:] or ["guard", "bay", "ghost"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3)
        if "guard" in which or "bay" in which:
            await pg.evaluate("(()=>{ const h=window.newBeast('hound', G.dayNumber-60, []); h.follow=true; G.data.beasts=[h]; })()")
            await pg.wait_for_timeout(1500)
        if "guard" in which:
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"""(()=>{{ const s={Wd}; window._bites=[]; const ob=s.beastBite.bind(s); s.beastBite=(a,f,d)=>{{ window._bites.push(performance.now()); a.hp=Math.max(a.hp, 50); return ob(a,f,d); }};
              s.summon('boar'); const a=s.animals[s.animals.length-1]; window._foe=a; a.hp=60; a.sprite.setPosition(s.player.x+70, s.player.y); a.charge(60); s.struck=()=>{{}}; }})()""")
            rows = []
            for i in range(110):
                r = await pg.evaluate(f"(()=>{{ const h=[...{Wd}.herd.values()][0], a=window._foe; if(a.state!=='charge'&&a.state!=='recoil') a.charge(60); return [h.fp||'-', +(h.wind??0).toFixed(2), Math.round(Math.hypot(a.sprite.x-h.sprite.x,a.sprite.y-h.sprite.y)), h.mode||'-']; }})()")
                rows.append(r)
                if i in (20, 45): await pg.screenshot(path=f"/home/claude/test/hound_fight_{i}.png")
                await pg.wait_for_timeout(110)
            seq = []
            for r in rows:
                if not seq or seq[-1] != r[0]: seq.append(r[0])
            bites = await pg.evaluate("window._bites.length")
            print("phases:", " ".join(seq[:60]))
            print("bites:", bites, "| min wind", min(r[1] for r in rows), "| rests", seq.count("rest"), "| lunges", seq.count("lunge"), "| clinging samples (<10px):", sum(1 for r in rows if r[2] < 10), "of", len(rows))
        if "bay" in which:
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.summon('deer'); const a=s.animals[s.animals.length-1]; window._deer=a; a.sprite.setPosition(s.player.x-90, s.player.y-30); a.state='idle'; a.timer=99; a.rolled=true; a.heldCool=0; const h=[...s.herd.values()][0]; h.goal=undefined; h.mode=undefined; h.huntT=0; }})()")
            rows = []
            for i in range(70):
                r = await pg.evaluate(f"(()=>{{ const h=[...{Wd}.herd.values()][0], a=window._deer; return [h.mode||'-', h.fp||'-', +(a.held||0).toFixed(1), Math.round(Math.hypot(a.sprite.x-h.sprite.x,a.sprite.y-h.sprite.y))]; }})()")
                rows.append(r)
                if i == 18: await pg.screenshot(path="/home/claude/test/hound_bay.png")
                await pg.wait_for_timeout(110)
            print("bay:", [r for r in rows[::5]])
        if "ghost" in which:
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"""(()=>{{ const s={Wd}; s.summon('eidolon'); const a=s.animals[s.animals.length-1]; window._gh=a; a.sprite.setPosition(s.player.x+60, s.player.y); a.appeased=true; a.state='idle'; }})()""")
            await pg.wait_for_timeout(600)
            await pg.evaluate(f"(()=>{{ const s={Wd}, a=window._gh; a.shade ??= 'Kleon'; const pl=s.makePlea(a); pl.kind='pour'; pl.item='Wine'; pl.bones=undefined; window._pl=pl; }})()")
            print("plea:", await pg.evaluate("JSON.stringify(window._pl)"))
            await go(pg, "Wild", "G.data.wx=4;G.data.wy=0;G.data.entry='W';G.data.scene='Wild'")
            await go(pg, "Wild", "G.data.wx=3;G.data.wy=0;G.data.entry='E';G.data.scene='Wild'")
            await pg.wait_for_timeout(3000)
            print("back: shade here:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='eidolon').map(a=>a.shade+':'+a.state+':'+({Wd}.ghosts.get(a)?.way))"))
            print("said:", [t for t in await pg.evaluate("(window._log||[]).slice(-6)") if "shade" in t.lower()])
            await pg.evaluate(f"(()=>{{ const u={U}; u.help?.setVisible(false); u.modal=false; u.openTab('quests'); }})()"); await pg.wait_for_timeout(400)
            print("quests:", [l for l in (await pg.evaluate(f"{U}.talkLast?.text ?? ''")).split("\\n") if "shade" in l.lower()])
            print("spots:", await pg.evaluate(f"JSON.stringify({U}.questSpots())"))
        print("ERRS", errs); await b.close()
asyncio.run(main())
