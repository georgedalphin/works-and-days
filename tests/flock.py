"""The flock's year: lambs and kids, the crook, the rams' rut. Sections (args): lambs, herd, rut, hook.
lambs: spring nights until ewes and nannies bear (G.sleep), the young in the pen (small, at their mothers' heels; /home/claude/test/flock_lambs.png),
their label and status, growing up, selling one to Theron, Theron's crook.
herd: with a crook, the pen gate target, leading the flock out, following you, grazing their fill (the clock nudged), the night without fodder,
bringing them home (/home/claude/test/flock_out.png).
rut: two rams in autumn on a hills screen: squaring up, the crack (and the lore), standing between them as they charge (/home/claude/test/flock_rut.png).
hook: a charging ram turned aside with the crook (Kardia)."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, log, opts, choose, U, Wd
Fa = "game.scene.getScene('Farm')"; Vi = "game.scene.getScene('Village')"
SHOT = "/home/claude/test/"
SPY = "window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0"

async def to_farm(pg):
    await pg.evaluate(f"G.data.entry='W'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
    await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fa}.player && {Fa}.goats", timeout=90000)
    await pg.wait_for_timeout(2500); await pg.evaluate(f"{U}.closeTalk()")

async def main():
    which = sys.argv[1:] or ["lambs", "herd", "hook", "rut"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 2, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        if "lambs" in which:
            await pg.evaluate("G.data.goats.push({name:'Leuke', tint:0xffffff, affection:5, fed:true, pettedDay:-1, milkedDay:-1, sheep:true, shornDay:0}); G.data.goats.forEach(g=>g.affection=5); G.data.month=9; G.data.day=1; G.data.manger=10; G.data.trough=10")
            births = []
            for night in range(60):
                await pg.evaluate("G.data.manger=10; G.data.trough=10; G.data.clock=G.daylight+2")
                n = await pg.evaluate("G.sleep(false,false).notes.filter(n=>/gave birth/.test(n)).join(' | ')")
                if n: births.append(f"night {night+1}: {n}")
                if await pg.evaluate("G.data.goats.filter(g=>g.born!==undefined).length") >= 3: break
            print("births:", *births, sep="\n  ", flush=True)
            print("flock:", await pg.evaluate("G.data.goats.map(g=>g.name+(g.sheep?' ewe':' goat')+(g.born!==undefined?' (young of '+g.dam+')':'')).join(', ')"), flush=True)
            await pg.evaluate("G.data.clock = 3")
            await to_farm(pg)
            print(" pen:", await pg.evaluate(f"{Fa}.goats.map(o=>o.g.name+':'+o.a.kind+'@'+o.a.sprite.scaleX.toFixed(2)).join(' ')"), flush=True)
            yg = f"{Fa}.goats.find(o=>o.g.born!==undefined)"
            print(" label:", await pg.evaluate(f"{Fa}.goatLabel({yg}.g)"), flush=True)
            await pg.evaluate(f"(()=>{{const o={yg}; {Fa}.tendGoat(o.g,o.a); {Fa}.tendGoat(o.g,o.a);}})()")
            print(" pet, status:", await log(pg, 2), flush=True)
            await pg.wait_for_timeout(5000)
            d = await pg.evaluate(f"{Fa}.goats.filter(o=>o.g.born!==undefined).map(o=>{{const m={Fa}.goats.find(x=>x.g.name===o.g.dam).a.sprite; return o.g.name+' '+Math.round(Math.hypot(m.x-o.a.sprite.x,m.y-o.a.sprite.y))+'px from '+o.g.dam}}).join(', ')")
            print(" after 5 s:", d, flush=True)
            await pg.evaluate(f"(()=>{{const f={Fa}; f.player.setPosition(17*16, 21*16+10); f.cameras.main.setZoom(4);}})()"); await pg.wait_for_timeout(800)
            await pg.screenshot(path=SHOT + "flock_lambs.png")
            await pg.evaluate(f"{Fa}.cameras.main.setZoom(3)")
            # grown
            await pg.evaluate("(()=>{ const y=G.data.goats.find(g=>g.born!==undefined); y.born = G.dayNumber - 55; G.data.clock=G.daylight+2; })()")
            print(" grown:", await pg.evaluate("G.sleep(false,false).notes.filter(n=>/grown/.test(n)).join(' | ')"), flush=True)
            await pg.evaluate("G.data.clock = 3")
            await pg.evaluate(f"G.data.silver=50; {U}.livestock({{id:'theron', name:'Theron'}})"); await pg.wait_for_timeout(200)
            print(" livestock:", await opts(pg), flush=True)
            sell = [o for o in (await opts(pg)).split(" / ") if o.startswith("Sell")][0]
            await choose(pg, sell); print(" sold:", await pg.evaluate(f"{U}.talkLast.text"), "| silver", await pg.evaluate("G.data.silver"), flush=True)
            await choose(pg, "Buy a shepherd"); print(" crook:", (await pg.evaluate(f"{U}.talkLast.text"))[:200], "| crook", await pg.evaluate("G.count('Crook')"), flush=True)
            await pg.evaluate(f"{U}.closeTalk()")
        if "herd" in which:
            if not await pg.evaluate("game.scene.isActive('Farm')"):
                await pg.evaluate("G.data.clock = 3"); await to_farm(pg)
            await pg.evaluate("G.count('Crook') || G.addItem('Crook',1); G.data.clock = 3; G.data.goats.forEach(g=>g.grazedDay=undefined)")
            gate = f"{Fa}.targets.find(t=>/flock/.test(t.label||''))"
            print("gate target:", await pg.evaluate(f"{gate}?.label"), flush=True)
            await pg.evaluate(f"{gate}.act()"); print(" out:", await log(pg, 1), flush=True)
            await pg.evaluate(f"{Fa}.player.setPosition(24*16, 18*16)"); await pg.wait_for_timeout(5000)
            print(" after 5 s:", await pg.evaluate(f"{Fa}.goats.map(o=>o.g.name+'@'+(o.a.sprite.x/16|0)+','+(o.a.sprite.y/16|0)+' '+o.a.state).join(' ')"), "| herding", await pg.evaluate(f"{Fa}.herding"), flush=True)
            # walk off: they follow
            await pg.evaluate(f"{Fa}.player.setPosition(28*16, 24*16)"); await pg.wait_for_timeout(6000)
            print(" followed:", await pg.evaluate(f"{Fa}.goats.map(o=>Math.round(Math.hypot(o.a.sprite.x-{Fa}.player.x,o.a.sprite.y-{Fa}.player.y))).join(',')"), "px from you", flush=True)
            await pg.evaluate(f"(()=>{{const f={Fa}; f.cameras.main.setZoom(3);}})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "flock_out.png")
            await pg.evaluate(f"{Fa}.goats.forEach(o=>{Fa}.grazeT.set(o.g, 36))"); await pg.wait_for_timeout(8000)
            print(" grazed:", await pg.evaluate("G.data.goats.map(g=>g.name+':'+(g.grazedDay===G.dayNumber)).join(' ')"), "|", await pg.evaluate("window._log.filter(t=>/grazed her fill/.test(t)).length"), "messages", flush=True)
            # night: fodder saved
            await pg.evaluate("G.data.manger=10; G.data.trough=10; G.data.clock=G.daylight+2; G.sleep(false,false); G.data.clock=3")
            print(" night: manger 10 ->", await pg.evaluate("G.data.manger"), "| trough 10 ->", await pg.evaluate("G.data.trough"), "| fed", await pg.evaluate("G.data.goats.map(g=>g.fed).join(',')"), flush=True)
            await pg.evaluate("G.data.clock = 3")
            await pg.evaluate(f"{Fa}.player.setPosition(22*16, 17*16+10)")
            await pg.evaluate(f"{gate}.act()"); print(" home:", await log(pg, 1), flush=True)
            await pg.wait_for_timeout(12000)
            print(" penned:", await pg.evaluate(f"{Fa}.goats.map(o=>o.g.name+'@'+(o.a.sprite.x/16|0)+','+(o.a.sprite.y/16|0)).join(' ')"), "| herding", repr(await pg.evaluate(f"{Fa}.herding")), flush=True)
        if "hook" in which or "rut" in which:
            await pg.evaluate("G.data.month = 4; G.data.clock = 3; G.data.favor.Poseidon = 12")
            await pg.evaluate("G.data.screens['6,6']={terrain:4,special:false,cleared:[]}; G.data.wx=6; G.data.wy=6; G.data.entry='W'; G.data.scene='Wild'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
            await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player && !{Wd}.leaving", timeout=90000); await pg.wait_for_timeout(2000)
            await pg.evaluate(f"{U}.closeTalk()")
            print("hills in autumn: rams", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='ram').length"), flush=True)
            clear = f"(()=>{{const s={Wd}; for(let y=8;y<24;y++) for(let x=6;x<34;x++) s.objects.putTileAt(-1,x,y); for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} s.ruts=[]; s.hunts=new Map(); s.player.setPosition(20*16, 21*16); s.invuln=0; G.data.fatigue=0; G.essence={{...G.essenceMax}}; }})()"
        if "hook" in which:
            await pg.evaluate(clear)
            await pg.evaluate("(()=>{ const i=G.data.slots.findIndex(s=>s&&s.id==='Crook'); if(i<0){ G.addItem('Crook',1); } G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Crook'); })()")
            res = []
            for i in range(6):
                await pg.evaluate(f"(()=>{{const s={Wd}; s.summon('ram'); const a=s.animals[s.animals.length-1]; window._ram=a; a.sprite.setPosition(s.player.x+18, s.player.y); s.facing=0; s.player.setFlipX(false); G.data.fatigue=0; G.essence={{...G.essenceMax}}; }})()")
                await pg.evaluate(f"{Wd}.tryStrike('Crook')")
                res.append(await pg.evaluate("[window._ram.state, window._log.slice(-1)[0]].join(' :: ')"))
                await pg.evaluate(f"(()=>{{const s={Wd}; const a=window._ram; a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); s.invuln=0; }})()")
            print("hook:", *res, sep="\n  ", flush=True)
        if "rut" in which:
            await pg.evaluate(clear)
            await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.makeCreature('ram', 17*16, 14*16), b=s.makeCreature('ram', 24*16, 14*16); window._r=[a,b]; s.player.setPosition(20*16, 21*16); s.rutLook=0; const e0=s.endRut.bind(s); s.endRut=(r,c)=>{{ window._end=[r.phase,r.n,r.t.toFixed(2),c,r.a.state,r.b.state,s.alive(r.a),s.alive(r.b),s.hunts.has(r.a)].join(' '); e0(r,c); }}; }})()")
            for i in range(30):
                await pg.wait_for_timeout(700)
                st = await pg.evaluate(f"{Wd}.ruts.map(r=>r.phase+' n'+r.n).join(';') + ' | ' + window._r.map(a=>a.state).join(',')")
                if i % 3 == 0: print(f"  t{i*0.7:.1f}s:", st, flush=True)
                if await pg.evaluate("window._log.some(t=>/Crack!/.test(t))"): break
            print(" crack:", await pg.evaluate("window._log.filter(t=>/Crack!/.test(t)).join(' | ')"), "| ram lore", await pg.evaluate("G.lore('ram')"), flush=True)
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(4)"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=SHOT + "flock_rut.png")
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)")
            # step between them for the next charge
            v0 = await pg.evaluate("G.data.vitality")
            for i in range(30):
                ph = await pg.evaluate(f"{Wd}.ruts[0]?.phase ?? 'none'")
                print("   ", ph, await pg.evaluate(f"{Wd}.ruts[0] ? [{Wd}.ruts[0].n, {Wd}.ruts[0].t.toFixed(1), Math.round(Math.hypot({Wd}.ruts[0].a.sprite.x-{Wd}.ruts[0].b.sprite.x, {Wd}.ruts[0].a.sprite.y-{Wd}.ruts[0].b.sprite.y))].join(' ') : ''"), flush=True)
                if ph in ("face", "clash"):
                    await pg.evaluate(f"(()=>{{const r={Wd}.ruts[0]; {Wd}.player.setPosition(r.mx, r.my);}})()")
                if ph == "none": break
                await pg.wait_for_timeout(300)
            print(" between them:", await pg.evaluate("window._log.filter(t=>/between the rams|butts you|too close/.test(t)).join(' | ')"), "| vitality", v0, "->", await pg.evaluate("G.data.vitality"), flush=True)
            print(" end:", await pg.evaluate("window._end"), flush=True)
            print(" rams after:", await pg.evaluate("window._r.map(a=>a.state+(a.appeased?' appeased':'')).join(', ')"), flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
