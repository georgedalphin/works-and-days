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
          s.facing=2; let turned=0; for (let i=0;i<8;i++) {{ a.hp=QUARRY.lion.hp; a.fightPhase='close'; a.fightT=0; a.state='idle'; a.sleepT=0; s.hitOne(a,'sword',false,{{knock:0}}); if (a.hp===QUARRY.lion.hp) turned++; }} out.push(turned); window.KRATOS_SURE=undefined; a.hp=QUARRY.lion.hp; a.reeling=true; a.fightPhase='reel'; s.hitOne(a,'sword',false,{{knock:0}}); out.push(a.hp); a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); return out; }})()""")
        print(" lion: weak sword blows turned (of 8):", r[0], "| after a strong one", r[1], "|", await log(pg, 2))
        if not (r[0] >= 1) or not (r[1] < 52): bad.append("armor vs weak/strong blows")
        # A lion's blow: halved.
        bl = await pg.evaluate("[creatureBlow('lion'), creatureBlow('wolf'), creatureBlow('cyclops')]") if await pg.evaluate("typeof creatureBlow==='function'") else None
        print(" blows lion/wolf/cyclops:", bl)
        # Meals: a Health bump (greatest Vitality up a while); a meal every two hours; bumps stack.
        f = await pg.evaluate("""(()=>{ G.data.ateAt=-99; G.data.fed=undefined; G.data.vitality=G.vitalityMax; const m0=G.vitalityMax; G.addItem('dish_sagemeat',2,1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='dish_sagemeat');
          const u=game.scene.getScene('Wild'); u.useItem ? 0 : 0; return m0; })()""")
        await pg.evaluate(f"{Wd}.player.setPosition({Wd}.player.x, {Wd}.player.y); 0")
        await pg.evaluate("(()=>{ const s=G.data.slots[G.data.selected]; window.__eat ? __eat() : 0; })()")
        r1 = await pg.evaluate(f"(()=>{{ const s={Wd}; s.useNow(); return [G.vitalityMax, G.data.vitality, G.count('dish_sagemeat')]; }})()"); l1 = await log(pg, 1)
        r2 = await pg.evaluate(f"(()=>{{ const s={Wd}; s.useNow(); return [G.vitalityMax, G.count('dish_sagemeat')]; }})()"); l2 = await log(pg, 1)
        print(" meal: max", f, "->", r1, "|", l1); print(" again at once:", r2, "|", l2)
        fh = await pg.evaluate('G.fedHealth')
        if not (fh == 2 and r1[0] >= f + 2 and r1[2] == 1 and r2[1] == 1): bad.append("meal health bump / one an hour")
        # Two hours on, a second meal: the bumps add up.
        r3 = await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.ateAt -= 2.01; G.addItem('dish_sagemeat',1,1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='dish_sagemeat'); s.useNow(); return [G.fedHealth, G.count('dish_sagemeat')]; }})()"); print(" second meal after 2 h: fed Health", r3, "|", await log(pg, 1))
        if r3[0] != 4: bad.append("bumps didn't stack")
        exp = await pg.evaluate("(()=>{ for (const b of G.data.fed) b.until = G.absHour - 0.01; return G.vitalityMax; })()"); await pg.wait_for_timeout(300)
        print(" bump over: max", exp, "vitality", await pg.evaluate("G.data.vitality"))
        if await pg.evaluate("G.fedHealth") != 0 or exp > r1[0] - 2: bad.append("bump didn't end")
        # Special damage on the new scale: the Chimaera's fire (15 -> 3).
        v0 = await pg.evaluate("G.data.vitality=G.vitalityMax"); await pg.evaluate(f"{Wd}.harm(15, 'test fire', 'fire', true); 0"); v1 = await pg.evaluate("G.data.vitality"); print(" chimaera fire:", v0, "->", v1)
        if v0 - v1 != 3: bad.append("body harm not rescaled")
        await pg.evaluate("G.data.vitality=G.vitalityMax; 0")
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
