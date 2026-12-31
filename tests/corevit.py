"""Dec 31: Vitality on the AEGIS core rules' scale. Vitality = Kardia + Aiolos + Kratos + Health + Life Stage; monsters at
their Terata Vitality; creature blows halved; Armor turns only weak blows; wounded past half Vitality (checks a step
harder); struck down, you come to where you fell hours or days later with threats gone and Vitality = Kardia; in water,
at the water's edge."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
async def log(pg, n=2): return await pg.evaluate(f"window._log.slice(-{n}).join(' | ').slice(0, 600)")
async def press_on(pg):
    await pg.wait_for_timeout(1600); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(6000)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; G.data.weather='clear'; G.data.clock=3; 0")
        v = await pg.evaluate("(()=>{ const A=G.data.aretai; return [A.Kardia, A.Aiolos, A.Kratos, G.data.health, G.stage.vit, G.vitalityMax]; })()"); print("Vitality: Ka Ai Kr Health stage -> max", v)
        if v[5] != max(6, sum(v[:5])): bad.append("vitality formula")
        q = await pg.evaluate("[QUARRY.lion.hp, QUARRY.phoenix.hp, QUARRY.cerberus.hp, QUARRY.hare.hp]"); print(" lion/phoenix/cerberus/hare hp (halves):", q)
        if q[:3] != [52, 36, 68]: bad.append("terata hp")
        w0 = await pg.evaluate("(()=>{ G.data.vitality=G.vitalityMax; const a=wkNow(); G.data.vitality=Math.floor(G.vitalityMax/2)-1; const b2=wkNow(); G.data.vitality=G.vitalityMax; return [a,b2]; })()") if await pg.evaluate("typeof wkNow==='function'") else None
        print(" wounded penalty (full, under half):", w0)
        await visit(pg, 2, 1, "{terrain:10,special:false,feature:'Plains',cleared:[]}", ""); await pg.wait_for_timeout(2500)
        # Armor turns a weak blow on a lion; a strong one goes through.
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.makeCreatureAt('lion', s.player.x+18, s.player.y); a.hp=QUARRY.lion.hp; window.KRATOS_SURE='weak';
          const out=[]; G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='sword'); if (G.data.selected<0) {{ G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='sword'); }}
          s.facing=2; s.hitOne(a,'sword',false,{{knock:0}}); out.push(a.hp); window.KRATOS_SURE=undefined; a.hp=QUARRY.lion.hp; a.reeling=true; a.fightPhase='reel'; s.hitOne(a,'sword',false,{{knock:0}}); out.push(a.hp); a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); return out; }})()""")
        print(" lion: after a weak sword blow", r[0], "| after a strong one", r[1], "|", await log(pg, 2))
        if not (r[0] == 52 or r[0] >= 50) or not (r[1] < 52): bad.append("armor vs weak/strong blows")
        # A lion's blow: halved.
        bl = await pg.evaluate("[creatureBlow('lion'), creatureBlow('wolf'), creatureBlow('cyclops')]") if await pg.evaluate("typeof creatureBlow==='function'") else None
        print(" blows lion/wolf/cyclops:", bl)
        # Struck down on land: wake here, hours later, Vitality = Kardia, threats gone.
        await pg.evaluate(f"""(()=>{{ const s={Wd}; s.makeCreatureAt('wolf', s.player.x+40, s.player.y).state='charge'; window.KO_HOURS=6; window._t0=[G.dayNumber, G.data.clock, G.data.lifeThread, G.data.wx, G.data.wy, Math.round(s.player.x), Math.round(s.player.y)]; s.struckDown('a test blow'); }})()""")
        await pg.screenshot(path=SHOT + "corevit_ko.png")
        await press_on(pg)
        st = await pg.evaluate(f"(()=>{{ const s={Wd}; return [window._t0, [G.dayNumber, Math.round(G.data.clock*10)/10, G.data.lifeThread, G.data.wx, G.data.wy, Math.round(s.player.x), Math.round(s.player.y)], G.data.vitality, G.data.aretai.Kardia, s.scene.key, s.animals.filter(a=>a.kind==='wolf').length]; }})()")
        print(" knockout on land:", st, "|", await log(pg, 1))
        t0, t1 = st[0], st[1]
        if not (st[4] == "Wild" and t1[3:5] == t0[3:5] and abs(t1[5]-t0[5]) < 4 and abs(t1[6]-t0[6]) < 4): bad.append("didn't wake where I fell")
        if t1[2] != t0[2] - 1: bad.append("thread not -1")
        if st[2] != min(st[3], 999): bad.append("vitality not Kardia")
        if st[5]: bad.append("wolf still here")
        if abs(((t1[0]*24 + t1[1]) - (t0[0]*24 + t0[1])) - 6) > 0.6: bad.append("hours wrong")
        # Two days.
        await pg.evaluate(f"window.KO_HOURS=40; window._d0=G.dayNumber; {Wd}.struckDown('a second test'); 0"); await press_on(pg)
        d = await pg.evaluate("G.dayNumber - window._d0"); print(" 40 hours out: days passed", d)
        if d < 1: bad.append("days didn't pass")
        # In water: at the water's edge.
        await visit(pg, 3, 1, "{terrain:5,special:false,feature:'Marsh',cleared:[]}", ""); await pg.wait_for_timeout(2500)
        ok = await pg.evaluate(f"""(()=>{{ const s={Wd}; for (let y=40; y<s.physics.world.bounds.height-40; y+=16) for (let x=40; x<s.physics.world.bounds.width-40; x+=16) if (s.depthAt(x,y)>=2) {{ s.player.setPosition(x,y); s.player.body.reset(x,y); s.swimming=true; return [x,y]; }} return null; }})()""")
        print(" water at:", ok)
        if ok:
            await pg.evaluate(f"window.KO_HOURS=5; {Wd}.struckDown('the drowning cold'); 0"); await press_on(pg)
            w = await pg.evaluate(f"(()=>{{ const s={Wd}, x=s.player.x, y=s.player.y; return [Math.round(x), Math.round(y), s.depthAt(x,y), [[16,0],[-16,0],[0,16],[0,-16]].some(([a,b])=>s.depthAt(x+a,y+b)>0)]; }})()")
            print(" woke at", w, "|", await log(pg, 1))
            if not (w[2] == 0 and w[3]): bad.append("not at the water's edge")
        await pg.screenshot(path=SHOT + "corevit_shore.png")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
