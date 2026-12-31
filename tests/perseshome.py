"""Dec 31: Perses freed, brought home. He follows you; what charges you hits him; struck down he waits to be helped up;
at the farm he's home and wants a hut; the first hut is his; a week on, his friend from the road; the next hut is theirs."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"; Fm = "game.scene.getScene('Farm')"
SHOT = "/home/claude/test/"
async def go(pg, x, y):
    await pg.evaluate(f"(()=>{{G.data.wx={x};G.data.wy={y};G.data.entry='W'; const s=game.scene.getScenes(true).find(s=>s.goTo); if (s.scene.key==='Wild') s.scene.restart(); else s.goTo('Wild'); }})()"); await pg.wait_for_timeout(1800)
    await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player?.active", timeout=90000); await pg.wait_for_timeout(3500)
async def log(pg, n=1): return await pg.evaluate(f"window._log.slice(-{n}).join(' | ').slice(0, 500)")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.PERSES=true; G.data.day=2; G.data.clock=G.daylight-1; G.data.wx=0; G.data.wy=0; game.scene.getScene('Wild').goTo('Farm')")
        await pg.wait_for_function(f"!!{U}.talkPanel", timeout=40000); await pg.wait_for_timeout(500)
        await choose(pg, "Welcome him"); await choose(pg, "Read the tablet"); await choose(pg, "Put it away")
        await pg.evaluate(f"{U}.closeTalk(); G.data.perses.step = 2; G.data.perses.trail = undefined; G.data.clock = 2; G.data.silver = 400; G.data.vitality = G.vitalityMax; 0")
        pr = await pg.evaluate("G.data.perses.b")
        await go(pg, pr["x"], pr["y"])
        await pg.evaluate(f"(()=>{{const s={Wd}; s.targets.find(t=>t.label&&t.label.includes('Perses')).act(); }})()"); await pg.wait_for_timeout(300)
        await choose(pg, "Pay them"); await pg.wait_for_timeout(2200)
        await choose(pg, "Come home"); print(" home:", (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[-220:])
        await pg.evaluate(f"{U}.closeTalk()")
        st = await pg.evaluate(f"[G.data.perses.home, G.data.perses.escort, {Wd}.mates.map(m=>m.f.id)]"); print(" escort:", st)
        if st[0] != "escort" or "perses" not in st[2]: bad.append("not escorting")
        # A wolf charges: it goes for him.
        await pg.evaluate(f"""(()=>{{ const s={Wd}, m=s.mates.find(q=>q.f.id==='perses'); const a=s.makeCreatureAt('lion', m.s.x+6, m.s.y); a.state='charge'; a.sprite.setVelocity(0,0); window.__wolf=a; s.persesHitT=0; }})()""")
        for _ in range(40):
            await pg.evaluate(f"(()=>{{ const s={Wd}, m=s.mates.find(q=>q.f.id==='perses'), a=window.__wolf; if (m) {{ a.sprite.setPosition(m.s.x+6, m.s.y); a.state='charge'; a.appeased=false; a.hp=9999; }} G.data.vitality=G.vitalityMax; }})()"); await pg.wait_for_timeout(500)
            if await pg.evaluate("!!G.data.perses.escort.down"): break
        print(" after the lion:", await pg.evaluate("JSON.stringify(G.data.perses.escort.down || G.data.perses.escort.hp)"), "|", await log(pg))
        if not await pg.evaluate("!!G.data.perses.escort.down"): bad.append("never struck down")
        await pg.evaluate(f"(()=>{{ const a=window.__wolf; a.sprite.destroy(); {Wd}.animals.splice({Wd}.animals.indexOf(a),1); }})()")
        await pg.screenshot(path=SHOT + "perses_down.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}, d=G.data.perses.escort.down; s.player.setPosition(d.x-14, d.y); s.targets.find(t=>t.label==='Help Perses up (Kardia)').act(); }})()"); await pg.wait_for_timeout(300)
        up = await pg.evaluate(f"[G.data.perses.escort.hp, !!G.data.perses.escort.down, {Wd}.mates.some(m=>m.f.id==='perses')]"); print(" helped up:", up, "|", await log(pg))
        if up[1] or not up[2]: bad.append("not helped up")
        # Home to the farm.
        await pg.evaluate(f"G.data.wx=0; G.data.wy=0; G.data.entry=''; G.data.px=20*16; G.data.py=20*16; {Wd}.goTo('Farm')"); await pg.wait_for_function(f"game.scene.isActive('Farm') && {Fm}.player?.active", timeout=60000); await pg.wait_for_timeout(3000)
        print(" at the farm:", await pg.evaluate("G.data.perses.home"), "|", await log(pg))
        if await pg.evaluate("G.data.perses.home") != "waiting": bad.append("didn't arrive")
        # A hut: his. A week on, the friend; another hut: theirs.
        await pg.evaluate("G.data.placed.push({id:'Hut', where:'farm', x:30, y:30}); window.__n = G.sleep(); 0")
        h = await pg.evaluate("[G.data.perses.home, (G.data.hamlet?.res||[]).map(r=>r.name+':'+r.kind+':'+r.from), window.__n.notes.filter(n=>/Perses/.test(n))]"); print(" first hut:", h)
        if h[0] != "settled": bad.append("Perses didn't take the hut")
        await pg.evaluate("G.data.perses.settledDay -= 8; window.__n = G.sleep(); 0")
        f = await pg.evaluate("[G.data.perses.friend, window.__n.notes.filter(n=>/friend/.test(n))]"); print(" a week on:", f)
        if not f[0]: bad.append("no friend asked")
        await pg.evaluate("G.data.placed.push({id:'Hut', where:'farm', x:36, y:30}); window.__n = G.sleep(); 0")
        g2 = await pg.evaluate("[(G.data.hamlet?.res||[]).map(r=>r.name+':'+r.kind+':'+r.from), window.__n.notes.filter(n=>/Perses/.test(n))]"); print(" second hut:", g2)
        if len(g2[0]) < 2: bad.append("friend didn't come")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())

