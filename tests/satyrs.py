# The satyr thief, striking satyrs, and beasts that turn on travelers: tests/satyrs.py [hold] [chase] [strike] [beasts]
# hold: the thief appears and holds you (you can't walk off, D held), grabbed by a click on him: nothing taken.
# chase: he tears free with something, dance-runs for a way out (positions sampled, satyrs_run_*.png), caught by touch;
#        then a second thief let go all the way (the item lost).
# strike: a satyrs' den (LAIR_KIND den), a sword blow at one: every satyr's rel goes to WILD_REL; three blows send him off.
# beasts: a traveler between you and a charging boar: the boar goes for him, he's knocked down; a far group runs.
import asyncio, sys, os
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd, spawn
from playwright.async_api import async_playwright
os.makedirs("/home/claude/test", exist_ok=True)
ARGS = sys.argv[1:] or ["strike", "beasts"]  # (Dec 30: the old thief, hold and chase, is now a wildling: tests/wildlings.py thief)
N = [40]

async def go(pg, terrain, hooks):
    N[0] += 1; k = f"{N[0]},3"
    await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); Object.assign(window, {hooks}); G.data.screens['{k}']={{terrain:{terrain},special:false,feature:'Stone outcrop',cleared:[]}};
      G.data.wx={N[0]}; G.data.wy=3; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3; G.data.fatigue=0; G.essence={{...G.essenceMax}}; {Wd}.goTo('Wild'); }})()""")
    for _ in range(60):
        await pg.wait_for_timeout(500)
        if await pg.evaluate(f"(()=>{{ const s={Wd}; return game.scene.isActive('Wild') && s.player?.active && s.key==='{k}'; }})()"): break
    await pg.wait_for_timeout(800)

async def thief(pg):
    await pg.evaluate("G.data.slots=G.data.slots.map(()=>null); G.addItem('Honey',3); G.addItem('Amber',1); G.addItem('sword',1); G.data.selected=2; 0")
    await go(pg, 1, "{WILDFOLK_PCT:100, WILDFOLK_KIND:'thief', LAIR_PCT:0}")
    for _ in range(20):
        if await pg.evaluate(f"!!{Wd}.folkMeet?.grab"): break
        await pg.wait_for_timeout(200)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        await pg.evaluate("window.WILD_HOME=true; 0")
        if "hold" in ARGS:
            await thief(pg)
            x0 = await pg.evaluate(f"[{Wd}.player.x, {Wd}.player.y]")
            await pg.evaluate(f"{Wd}.folkMeet.grab.t = 99"); await pg.keyboard.down("d"); await pg.wait_for_timeout(300); await pg.keyboard.up("d")
            x1 = await pg.evaluate(f"[{Wd}.player.x, {Wd}.player.y, {Wd}.folkMeet?.grab?.t]")
            print("hold: before", x0, "after D held", x1, "|", await pg.evaluate("window._log.slice(-1)[0]"))
            await pg.screenshot(path="/home/claude/test/satyrs_hold.png")
            await pg.evaluate(f"{Wd}.folkMeet.grab && ({Wd}.folkMeet.grab.t = 99)")  # (the test is slower than a player: hold him there)
            # click him
            await pg.evaluate(f"(()=>{{ const s={Wd}, t=s.folkMeet.imgs[0], c=s.cameras.main; window._clk=[(t.x-c.worldView.x)*c.zoom, (t.y-c.worldView.y)*c.zoom]; }})()")
            xy = await pg.evaluate("window._clk")
            await pg.mouse.move(xy[0], xy[1]); await pg.wait_for_timeout(100); await pg.mouse.click(xy[0], xy[1]); await pg.wait_for_timeout(300)
            st = await pg.evaluate(f"(()=>{{ const f={Wd}.folkMeet; return JSON.stringify({{grab:!!f?.grab, run:f?.run&&{{empty:f.run.empty}}, item:f?.item, honey:G.count('Honey'), amber:G.count('Amber')}}); }})()")
            print("clicked:", st, "|", await pg.evaluate("window._log.slice(-1)[0]"))
        if "chase" in ARGS:
            for catch in [True, False]:
                await thief(pg)
                await pg.wait_for_timeout(2400)
                st = await pg.evaluate(f"(()=>{{ const f={Wd}.folkMeet; return JSON.stringify({{item:f?.item, run:f?.run && [Math.round(f.run.gx), Math.round(f.run.gy)]}}); }})()")
                print(f"chase ({'catch' if catch else 'escape'}): torn free:", st, "|", await pg.evaluate("window._log.slice(-1)[0]"))
                pos = []
                for i in range(4):
                    pos.append(await pg.evaluate(f"(()=>{{ const f={Wd}.folkMeet; return f?.run ? [Math.round(f.run.x), Math.round(f.run.y), f.imgs[0].frame.name, Math.round(f.run.pause*10)/10] : null; }})()"))
                    if catch and i == 1: await pg.screenshot(path="/home/claude/test/satyrs_run.png")
                    await pg.wait_for_timeout(700)
                print("  run:", pos)
                if catch:
                    await pg.evaluate(f"(()=>{{ const s={Wd}, f=s.folkMeet; s.player.setPosition(f.run.x+6, f.run.y); }})()"); await pg.wait_for_timeout(400)
                    print("  caught:", await pg.evaluate("window._log.slice(-1)[0]"), "| items", await pg.evaluate("[G.count('Honey'), G.count('Amber')]"))
                else:
                    for _ in range(60):
                        if await pg.evaluate(f"!{Wd}.folkMeet?.run"): break
                        await pg.wait_for_timeout(500)
                    print("  gone:", await pg.evaluate("window._log.slice(-1)[0]"), "| items", await pg.evaluate("[G.count('Honey'), G.count('Amber')]"))
        if "strike" in ARGS:
            await go(pg, 1, "{WILDFOLK_PCT:0, LAIR_PCT:100, LAIR_KIND:'den'}")
            await pg.evaluate("G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='sword'); 0")
            info = await pg.evaluate(f"(()=>{{ const s={Wd}; return JSON.stringify({{lair:s.rec.lair?.id, folk:s.wildHere.filter(w=>w.w.kind==='satyr').length, rels:(s.rec.lair?.folk||[]).map(f=>f.rel)}}); }})()")
            print("strike: den", info)
            for i in range(3):
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}, ws=s.wildHere.find(w=>w.w.kind==='satyr' && !w.going), f=ws.img; s.invuln=99; s.swingReady=0; G.data.fatigue=0; G.essence={{...G.essenceMax}};
                  s.player.setPosition(f.x-14, f.y); s.facing=2; s.lookPoint=()=>[f.x,f.y]; s.aimAngle=()=>0; const hit=s.tryStrike('sword');
                  return JSON.stringify({{hit, hp:f.getData('hp'), down:!!ws.going, rels:s.rec.lair.folk.map(x=>x.rel)}}); }})()""")
                print(f"  blow {i+1}:", r, "|", await pg.evaluate("window._log.slice(-2).join(' | ')"))
                await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(1200)
            await pg.screenshot(path="/home/claude/test/satyrs_wild.png")
            print("  favor Dionysus", await pg.evaluate("G.data.favor.Dionysus"))
        if "beasts" in ARGS:
            await go(pg, 10, "{WILDFOLK_PCT:0, LAIR_PCT:0, ANGRY_PCT:100}")
            await pg.evaluate(f"(()=>{{ const s={Wd}, L=s.objLayer(); for (let y=10;y<22;y++) for (let x=8;x<26;x++) L.removeTileAt(x,y); s.buildTrunks?.(); }})()")
            await spawn(pg, "herbwoman")
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.invuln=999; const g=s.ways[0], w=g.people[0]; g.anchor=[300,250]; for (const p of g.people) {{ p.walk([]); }}
              const px=300, py=250; s.player.setPosition(px, py); w.sprite.setPosition(px-50, py); for (let i=1;i<g.people.length;i++) g.people[i].sprite.setPosition(px-56, py+14);
              for (const a of [...s.animals]) {{ a.sprite.destroy(); }} s.animals=[];
              const a=s.makeCreature('boar', px-110, py); a.appeased=false; a.rolled=true; a.charge(10); window._boar=a; return g.def.id+' x'+g.people.length; }})()""")
            print("beasts:", r)
            for i in range(10):
                await pg.wait_for_timeout(600)
                st = await pg.evaluate(f"(()=>{{ const s={Wd}, a=window._boar, h=s.hunts.get(a), w=s.ways[0]?.people[0]; return [a.state, h?h.phase:null, w? w.lying : 'gone', Math.round(a.sprite.x), Math.round(a.sprite.y), w&&Math.round(w.sprite.x), w&&Math.round(w.sprite.y)]; }})()")
                print("  ", st)
                if i == 4: await pg.screenshot(path="/home/claude/test/satyrs_boar.png")
            print("  said:", await pg.evaluate("window._log.slice(-4).join(' | ')"))
        print("errors:", errs[:5])
        await b.close()

asyncio.run(main())
