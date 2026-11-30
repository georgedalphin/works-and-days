import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, log, Wd, U, spawn, G0
SHOT = "/home/claude/test/"

MAKE = """(kind,x,y)=>{const s=%s; const a=s.makeCreature(kind,x,y); return a;}""" % Wd
CLEAR = f"(()=>{{const s={Wd}; G.data.vitality=G.vitalityMax; G.data.fatigue=0; s.invuln=99; s.knock=0; {U}.closeTalk?.(); {U}.modal=false; for(const g of [...s.ways]) s.dropWay(g); for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} s.hunts=new Map(); s.monster=undefined; 0 }})()"

async def put(pg, name, kind, x, y, extra=""):
    await pg.evaluate(f"(()=>{{const mk={MAKE}; window.{name}=mk('{kind}',{x},{y}); {extra} }})()")

async def hunt_state(pg, name):
    return await pg.evaluate(f"(()=>{{const s={Wd}, a=window.{name}, h=s.hunts.get(a); return [a.state, h?h.phase:'-', Math.round(a.sprite.x), Math.round(a.sprite.y)].join(' ')}})()")

async def main():
    which = sys.argv[1:] or ["hunt", "people", "fear", "memory"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 10, 3, 0)
        await pg.evaluate(f"G.data.fatigue=0; {Wd}.player.setPosition(40, 40); {Wd}.invuln=99; 0")
        if "hunt" in which:
            for kind, prey in [("wolf", "hare"), ("wolf", "deer"), ("lion", "deer"), ("wolf", "deer")]:
                await pg.evaluate(CLEAR)
                await put(pg, "_p", prey, 360, 260)
                await put(pg, "_h", kind, 250, 260, "window._h.hungerT=0;")
                seen = []
                for i in range(16):
                    await pg.wait_for_timeout(1000)
                    st = await hunt_state(pg, "_h"); seen.append(st.split()[1])
                    if await pg.evaluate("window._p.state==='dead'"): break
                caught = await pg.evaluate("window._p.state==='dead'")
                print(f"{kind} after {prey}: phases {'>'.join(dict.fromkeys(seen))} | caught: {caught} | {await log(pg, 1)}", flush=True)
                if caught:
                    await pg.evaluate(f"{Wd}.hunts.get(window._h).dur=0"); await pg.wait_for_timeout(1500)
                    print("  left behind:", await pg.evaluate(f"{Wd}.pickups.map(p=>p.id+'x'+p.qty).join(', ')"), flush=True)
            # driving a feeding wolf off its kill: the carcass is whole
            await pg.evaluate(CLEAR)
            await put(pg, "_p", "hare", 300, 260)
            await put(pg, "_h", "wolf", 290, 260, "window._h.hungerT=0;")
            for i in range(8):
                await pg.wait_for_timeout(700)
                if await pg.evaluate(f"{Wd}.hunts.get(window._h)?.phase==='feed'"): break
            await pg.evaluate(f"{Wd}.pickups.forEach(p=>p.img.destroy()); {Wd}.pickups=[]; window._h.bolt({{x:200,y:260}}); 0")
            await pg.wait_for_timeout(1500)
            print("wolf driven off its kill:", await pg.evaluate(f"{Wd}.pickups.map(p=>p.id+'x'+p.qty).join(', ')"), "|", await log(pg, 1), flush=True)
            await pg.screenshot(path=SHOT + "predation_kill.png")
        if "rate" in which:
            for kind, prey in [("wolf", "hare"), ("wolf", "deer"), ("fox", "hare"), ("lion", "deer")]:
                n = 0; tags = []
                for t in range(6):
                    await pg.evaluate(CLEAR)
                    await put(pg, "_p", prey, 360, 260)
                    await put(pg, "_h", kind, 220, 240 + t * 8, "window._h.hungerT=0;")
                    sure = None
                    for i in range(14):
                        await pg.wait_for_timeout(800)
                        sure = await pg.evaluate(f"{Wd}.hunts.get(window._h)?.sure ?? {str(sure).lower() if sure is not None else 'null'}")
                        if await pg.evaluate(f"window._p.state==='dead' || !{Wd}.hunts.has(window._h)"): break
                    c = await pg.evaluate("window._p.state==='dead'"); n += c; tags.append(f"{'S' if sure else 's'}{'+' if c else '-'}")
                print(f"{kind} after {prey}: {n}/6 caught ({' '.join(tags)})", flush=True)
        if "people" in which:
            # a lion and a lone traveler: mauled, then rescued when you come near
            await pg.evaluate(CLEAR)
            ok = await spawn(pg, "herbwoman")
            await pg.evaluate(f"(()=>{{const w={G0}.people[0]; w.walk([]); w.sprite.setPosition(330,240); {G0}.anchor=[330,240]; }})()")
            await put(pg, "_h", "lion", 220, 240, f"window._h.hungerT=0; window._h.rolled=true;")
            for i in range(14):
                await pg.wait_for_timeout(1000)
                st = await hunt_state(pg, "_h")
                if "maul" in st: break
            print("lion on a traveler:", st, "| lying:", await pg.evaluate(f"{G0}?.people[0]?.lying"), "|", await log(pg, 2), flush=True)
            await pg.screenshot(path=SHOT + "predation_maul.png")
            wx = await pg.evaluate(f"[{G0}.people[0].sprite.x, {G0}.people[0].sprite.y]")
            await pg.evaluate(f"{Wd}.player.setPosition({wx[0]}+40, {wx[1]})")
            await pg.wait_for_timeout(500)
            await pg.evaluate("window._h.appeased=true; window._h.state='idle'; window._h.sprite.setVelocity(0,0); 0")
            await pg.wait_for_timeout(2000)
            print("you come near:", await hunt_state(pg, "_h"), "| lying:", await pg.evaluate(f"{G0}?.people[0]?.lying"), "|", await log(pg, 3), flush=True)
            # unrescued: left lying, mauled, and helped with cloth
            await pg.evaluate(CLEAR + f"; {Wd}.player.setPosition(40,40)")
            await spawn(pg, "herbwoman")
            await pg.evaluate(f"(()=>{{const w={G0}.people[0]; w.walk([]); w.sprite.setPosition(330,240); {G0}.anchor=[330,240]; }})()")
            await put(pg, "_h", "lion", 220, 240, "window._h.hungerT=0; window._h.rolled=true;")
            for i in range(14):
                await pg.wait_for_timeout(1000)
                if "maul" in await hunt_state(pg, "_h"): break
            await pg.evaluate(f"{Wd}.hunts.get(window._h).dur=0"); await pg.wait_for_timeout(800)
            print("left lying:", await pg.evaluate(f"[{G0}?.people[0]?.lying, !!{G0}.mauled, {Wd}.wayLabel({G0},{G0}.people[0])].join(' ')"), "|", await log(pg, 1), flush=True)
            await pg.evaluate("G.addItem('Cloth', 1)")
            await pg.evaluate(f"{Wd}.talkWay({G0}, {G0}.people[0])"); await pg.wait_for_timeout(300)
            print("  talk:", await pg.evaluate(f"{U}.talkLast?.text"), "|", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).join(' / ')"), flush=True)
            await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Bind')).fn()"); await pg.wait_for_timeout(500)
            print("  helped:", await pg.evaluate(f"{G0}?.people[0]?.lying"), "|", await log(pg, 2), "| modal:", await pg.evaluate(f"[{U}.modal, !!{U}.talkPanel, {Wd}.leaving].join(' ')"), flush=True)
            await pg.evaluate(f"{U}.closeTalk(); {U}.modal=false; 0")
            # hunters fend a beast off
            await pg.evaluate(CLEAR)
            await spawn(pg, "hunter")
            await pg.evaluate(f"(()=>{{const g={G0}; g.phase='loosed'; const w=g.people[0]; w.walk([]); w.sprite.setPosition(330,240); }})()")
            await put(pg, "_h", "lion", 250, 240, "window._h.hungerT=0; window._h.rolled=true;")
            for i in range(10):
                await pg.wait_for_timeout(1000)
                st = await hunt_state(pg, "_h")
                if st.startswith("flee") or "maul" in st: break
            print("lion on a hunter:", st, "|", await log(pg, 1), flush=True)
        if "fear" in which:
            await pg.evaluate(CLEAR + f"; {Wd}.player.setPosition(40,40)")
            await spawn(pg, "camp")
            ok = await pg.evaluate(f"(()=>{{const s={Wd}; const d=s.wayDefs.find(w=>w.id==='brigands'); const g=s.spawnWay(d,false); const c=s.ways[0]; g.foes.forEach((a,i)=>a.sprite.setPosition(c.anchor[0]+90+i*10, c.anchor[1])); return !!g }})()")
            await pg.wait_for_timeout(1500)
            print("camp near brigands:", await pg.evaluate(f"[{G0}.afraid, {G0}.people.map(w=>w.walking).join(',')].join(' ')"), "|", await log(pg, 1), flush=True)
            for i in range(30):
                await pg.wait_for_timeout(1000)
                if await pg.evaluate(f"!{Wd}.ways.some(g=>g.def.id==='camp')"): break
            print("  camp gone off the map:", await pg.evaluate(f"!{Wd}.ways.some(g=>g.def.id==='camp')"), flush=True)
            # a traveler sees a wolf charging you
            await pg.evaluate(CLEAR)
            await spawn(pg, "traveler")
            await pg.evaluate(f"(()=>{{const w={G0}.people[0]; w.sprite.setPosition(300,240); {Wd}.player.setPosition(250,240); }})()")
            await put(pg, "_h", "wolf", 330, 270, "window._h.rolled=true; window._h.charge(10);")
            await pg.wait_for_timeout(1200)
            print("traveler sees a wolf charge you:", await pg.evaluate(f"{G0}.afraid"), "|", await log(pg, 2), flush=True)
            await pg.evaluate(f"{Wd}.player.setPosition(40,40)")
        if "memory" in which:
            await pg.evaluate(CLEAR + f"; {Wd}.player.setPosition(320,240)")
            await put(pg, "_a", "deer", 200, 300, "window._a.appeased=true;")
            await put(pg, "_b", "boar", 420, 180, "window._b.appeased=true;")
            await put(pg, "_w", "wolf", 40, 240, "window._w.rolled=true;")
            await spawn(pg, "traveler")
            names = await pg.evaluate(f"{Wd}.wayNames({G0})")
            await pg.evaluate(f"{Wd}.player.setPosition(20, 240); window._w.sprite.setPosition(50, 240); window._w.charge(10)")
            await pg.wait_for_timeout(300)
            print("  wolf before leaving:", await pg.evaluate("window._w.state"), flush=True)
            t0 = await pg.evaluate('Date.now()'); await pg.evaluate(f"{Wd}.leaveFor(-1, 0, 'E')"); await pg.wait_for_function("game.scene.getScene('Wild').key==='2,0' && !game.scene.getScene('Wild').leaving", timeout=60000); await pg.wait_for_timeout(500)
            print("left west to", await pg.evaluate("G.data.wx+','+G.data.wy"), flush=True)
            await pg.evaluate(f"{Wd}.leaveFor(1, 0, 'W')"); await pg.wait_for_function("game.scene.getScene('Wild').key==='3,0' && !game.scene.getScene('Wild').leaving", timeout=60000); await pg.wait_for_timeout(1500); print('ms since memory:', await pg.evaluate('Date.now()') - t0)
            back = await pg.evaluate(f"(()=>{{const s={Wd}; return [s.key, s.animals.filter(a=>!a.def.flies).map(a=>a.kind+'@'+Math.round(a.sprite.x)+','+Math.round(a.sprite.y)+':'+a.state).join(' '), s.ways.map(g=>s.wayNames(g)).join('; ')].join(' | ')}})()")
            print("back (names before:", names, "):", back, flush=True)
            print("  remembered:", await pg.evaluate(f"{Wd}.memory?.creatures.map(c=>c.kind+(c.chasing?'!':'')).join(' ')"), "| now:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='wolf').map(a=>a.state+' '+Math.round(Math.hypot(a.sprite.x-{Wd}.player.x,a.sprite.y-{Wd}.player.y))).join(', ')"), flush=True)
            await pg.screenshot(path=SHOT + "predation_memory.png")
        print("errors:", errs[:3], flush=True)
        await b.close()

if __name__ == "__main__": asyncio.run(main())
