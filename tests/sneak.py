"""Creeping (X). Sections (args): crouch, notice, travelers, dry, ambush, village.
crouch: X crouches (player_c texture), slows you, stops Shift runs, costs Water moving (less standing); X again stands.
  Screenshot of the standing and crouched figure: /home/claude/test/sneak_figure.png
notice: a deer at 0.8 of its scare distance bolts from you standing, and stays put while you creep.
travelers: a traveler who sees you creeping stops, calls out, and wants an explanation (Explain yourself: Logos).
dry: with your Water run out you stand up.
ambush: a blow at a creature that hasn't noticed you is +3 to hit and +1 damage.
village: a villager who sees you creeping thinks less of you (-1, once a day); a child just laughs."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U, spawn, opts
SHOT = "/home/claude/test/"
MK = f"((kind,x,y)=>{{const s={Wd}; const a=new window.Animal(s, kind, x, y, new Phaser.Geom.Rectangle(x-40,y-30,80,60)); s.animals.push(a); return a;}})"
V = "game.scene.getScene('Village')"
CLEAR = f"""(()=>{{const s={Wd}; for(let y=1;y<29;y++) for(let x=2;x<38;x++) s.objects.putTileAt(-1,x,y);
  for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }}
  for(const g of [...s.ways]) s.dropWay(g); s.wayT=9999; s.invuln=999; G.data.fatigue=0; }})()"""

async def main():
    which = sys.argv[1:] or ["crouch", "notice", "travelers", "dry", "ambush", "village"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 4, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate(CLEAR)
        sneak = lambda: pg.evaluate(f"{Wd}.player.texture.key")
        if "crouch" in which:
            await pg.evaluate(f"{Wd}.player.setPosition(10*16, 15*16); G.essence.Water=G.essenceMax.Water"); await pg.wait_for_timeout(300)
            await pg.keyboard.down("d"); await pg.wait_for_timeout(300); x0 = await pg.evaluate(f"{Wd}.player.x"); await pg.wait_for_timeout(1000)
            walk = await pg.evaluate(f"{Wd}.player.x") - x0
            await pg.keyboard.up("d")
            await pg.keyboard.press("x"); await pg.wait_for_timeout(200)
            print("after X:", await sneak(), "| HUD 'creeping' shown:", await pg.evaluate(f"{U}.sneakText?.visible"), flush=True)
            w0 = await pg.evaluate("G.essence.Water")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(300); x0 = await pg.evaluate(f"{Wd}.player.x")
            await pg.keyboard.press("Shift"); await pg.wait_for_timeout(1000)
            creep = await pg.evaluate(f"{Wd}.player.x") - x0
            await pg.keyboard.up("d")
            w1 = await pg.evaluate("G.essence.Water"); await pg.wait_for_timeout(2000); w2 = await pg.evaluate("G.essence.Water")
            print(f"pixels in 1 s: walking {walk:.0f}, creeping (Shift tapped) {creep:.0f} | dash {await pg.evaluate(f'{Wd}.dashLvl')}", flush=True)
            print(f"Water: {w0:.2f} -> {w1:.2f} after 1.3 s creeping -> {w2:.2f} after 2 s crouched still (max {await pg.evaluate('G.essenceMax.Water')})", flush=True)
            # The figure, standing and crouched, every facing, blown up.
            await pg.evaluate(f"""(()=>{{const s={Wd}; const out=[]; for(const k of ['player','player_c']) for(let f=0;f<4;f++) out.push(s.add.image(0,0,k,f*7).setOrigin(0,0));
              out.forEach((im,i)=>{{ im.setPosition(s.cameras.main.worldView.x+20+(i%4)*20, s.cameras.main.worldView.y+20+Math.floor(i/4)*20).setDepth(99999).setScale(1); }}); window._figs=out; }})()""")
            await pg.wait_for_timeout(300)
            z = await pg.evaluate("game.scale.displayScale ? 1/game.scale.displayScale.x : 1")
            await pg.screenshot(path=SHOT + "sneak_full.png")
            from PIL import Image
            im = Image.open(SHOT + "sneak_full.png"); zz = 960 / (await pg.evaluate("game.config.width")) * (await pg.evaluate(f"{Wd}.cameras.main.zoom"))
            box = (int(16 * zz), int(16 * zz), int(104 * zz), int(62 * zz))
            im.crop(box).resize(((box[2] - box[0]) * 2, (box[3] - box[1]) * 2), Image.NEAREST).save(SHOT + "sneak_figure.png")
            await pg.evaluate("window._figs.forEach(i=>i.destroy())")
            await pg.keyboard.press("x"); await pg.wait_for_timeout(200)
            print("after X again:", await sneak(), flush=True)
        if "notice" in which:
            for crouch in (False, True):
                await pg.evaluate(CLEAR)
                await pg.evaluate(f"""(()=>{{const s={Wd}; s.player.setPosition(10*16, 15*16); G.essence.Water=G.essenceMax.Water;
                  const A=s.animals.constructor; }})()""")
                if crouch != (await sneak() == "player_c"): await pg.keyboard.press("x")
                await pg.wait_for_timeout(150)
                await pg.evaluate(f"{MK}('deer', 10*16+58, 15*16)")
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(10*16, 15*16); const a=s.animals[s.animals.length-1]; a.sprite.setPosition(10*16+58, 15*16); window._st=[]; const iv=setInterval(()=>{{window._st.push(a.state); if(window._st.length>15) clearInterval(iv);}},100); }})()")
                await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.animals[s.animals.length-1]; a.state='idle'; a.timer=99; a.rolled=true; a.rerollT=999; }})()")
                await pg.wait_for_timeout(1500)
                print(" debug:", await pg.evaluate(f"(()=>{{const s={Wd}, a=s.animals[s.animals.length-1]; return [Math.round(Math.hypot(a.sprite.x-s.player.x,a.sprite.y-s.player.y)), s.paused, a.appeased, s.animals.length]; }})()"), flush=True)
                print(f"deer 58 px off (scare 72), {'creeping' if crouch else 'standing'}: fled {await pg.evaluate('window._st.includes(\'flee\')')}", flush=True)
            if await sneak() == "player_c": await pg.keyboard.press("x")
        if "travelers" in which:
            await pg.evaluate(CLEAR)
            await spawn(pg, "traveler", False); await pg.wait_for_timeout(400)
            await pg.evaluate(f"(()=>{{const s={Wd}, w=s.ways[0].people[0]; s.player.setPosition(w.sprite.x-90, w.sprite.y); G.essence.Water=G.essenceMax.Water; w.hold=99; }})()")
            if await sneak() != "player_c": await pg.keyboard.press("x")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(2200); await pg.keyboard.up("d")
            print("seen:", await pg.evaluate(f"{Wd}.ways[0].done.suspect"), "|", await pg.evaluate("window._log.filter(t=>/creeping/.test(t)).slice(-1)[0]"), flush=True)
            await pg.keyboard.press("x")
            await pg.evaluate(f"{Wd}.talkWay({Wd}.ways[0], {Wd}.ways[0].people[0])"); await pg.wait_for_timeout(200)
            print("talking:", await pg.evaluate(f"{U}.talkText?.text ?? ''"), "| options:", await opts(pg), flush=True)
            res = []
            for i in range(20):
                await pg.evaluate(f"(()=>{{const g={Wd}.ways[0]; g.done.suspect=1; delete g.done.spurned; G.essence.Water=G.essenceMax.Water; {Wd}.talkWay(g, g.people[0]); {U}.talkOpts.find(o=>o.label==='Explain yourself').fn(); }})()")
                res.append("believed" if await pg.evaluate(f"{Wd}.ways[0].done.suspect===undefined") else "spurned" if await pg.evaluate(f"{Wd}.ways[0].done.spurned!==undefined") else "nothing")
            print("explaining 20 times (Logos 3, need 1-5):", {k: res.count(k) for k in set(res)}, flush=True)
            await pg.evaluate(f"{U}.closeTalk && {U}.closeTalk()")
        if "dry" in which:
            await pg.evaluate(f"{Wd}.player.setPosition(10*16, 15*16); G.essence.Water=G.essenceMax.Water")
            if await sneak() != "player_c": await pg.keyboard.press("x")
            await pg.evaluate("G.essence.Water=0.25")
            print(" paused:", await pg.evaluate(f"{Wd}.paused"), await pg.evaluate(f"{U}.modal"), flush=True)
            await pg.keyboard.down("d")
            for i in range(5): await pg.wait_for_timeout(300); print("  water", round(await pg.evaluate("G.essence.Water"),3), await sneak(), flush=True)
            await pg.keyboard.up("d")
            print("Water ran out:", await sneak(), "|", await pg.evaluate("window._log.slice(-1)[0]"), flush=True)
        if "ambush" in which:
            for crouch in (False, True):
                await pg.evaluate(CLEAR)
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(10*16, 15*16); s.facing=2; G.essence.Water=G.essenceMax.Water; G.essence.Fire=G.essenceMax.Fire; const a={MK}('boar', 10*16+16, 15*16); a.state='idle'; a.timer=99; a.sprite.setVelocity(0,0); }})()")
                if crouch != (await sneak() == "player_c"): await pg.keyboard.press("x")
                await pg.wait_for_timeout(60)
                out = await pg.evaluate(f"""(()=>{{const s={Wd}, a=s.animals[s.animals.length-1]; a.rolled=false; a.state='idle'; a.sprite.setPosition(s.player.x+16, s.player.y); s.facing=2;
                  a.hp=6; const n=window._log.length; const ok=s.tryStrike('spear'); return [ok, window._log.slice(n).filter(t=>/strike|miss/.test(t)).join(' | '), 'hp 6 ->', a.hp]; }})()""")
                print(f"{'creeping' if crouch else 'standing'}: {out}", flush=True)
            if await sneak() == "player_c": await pg.keyboard.press("x")
        if "village" in which:
            await pg.evaluate(f"G.data.clock=4; G.data.entry='N'; G.data.scene='Village'; {Wd}.goTo('Village')"); await pg.wait_for_timeout(4000)
            await pg.wait_for_function(f"{V}.scene.isActive() && {V}.player", timeout=30000)
            await pg.evaluate(f"(()=>{{const v={V}; v.invuln=999; for(const {{w}} of v.walkers) w.update=()=>{{}}; }})()")
            who = await pg.evaluate(f"(()=>{{const v={V}; const e=v.walkers.find(({{w}})=>w.folk.age!=='child'&&w.sprite.visible); const c=v.walkers.find(({{w}})=>w.folk.age==='child'&&w.sprite.visible); return [e?.w.folk.id, e?.w.folk.name, c?.w.folk.id, c?.w.folk.name]; }})()")
            print("adult", who[1], "child", who[3], flush=True)
            for i, name in ((0, who[1]), (2, who[3])):
                if not who[i]: continue
                rel0 = await pg.evaluate(f"G.rel('{who[i]}')")
                await pg.evaluate(f"(()=>{{const v={V}; const w=v.walkers.find(({{w}})=>w.folk.id==='{who[i]}').w; v.player.setPosition(w.sprite.x-20, w.sprite.y); G.essence.Water=G.essenceMax.Water; }})()")
                if await pg.evaluate(f"{V}.player.texture.key") != "player_c": await pg.keyboard.press("x")
                await pg.wait_for_timeout(800)
                print(f"{name}: rel {rel0} -> {await pg.evaluate(f'G.rel(\'{who[i]}\')')} |", await pg.evaluate("window._log.slice(-1)[0]"), flush=True)
                await pg.wait_for_timeout(600)
                print("  again the same day:", await pg.evaluate(f"G.rel('{who[i]}')"), flush=True)
            await pg.screenshot(path=SHOT + "sneak_village.png")
        print("errors:", errs[:3], flush=True)
        await b.close()

asyncio.run(main())
