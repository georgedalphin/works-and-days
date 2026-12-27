"""Tending (Dec 15): every watering is an Oikos roll (with Demeter's boon and Farming); a crop can sicken and die on
any night, more often the worse it's doing; at harvest its rolls set its quality, poor to excellent.
Runs a field of millet through a summer at three skills and counts how it came in. Shots: tending_field.png
(sickly, withered and healthy plantings side by side) and tending_poor.png (a poor harvest in the pack)."""
import asyncio
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg = await b.new_page(viewport={"width": 960, "height": 640})
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto("file:///home/claude/works-and-days/dist/index.html"); await pg.wait_for_timeout(1200)
        await pg.mouse.click(480, 320); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(1500)
        if await pg.evaluate("game.scene.isActive('Creation')"): await pg.evaluate("(()=>{const c=game.scene.getScene('Creation');for(const a of Object.keys(c.aretai))c.aretai[a]=3;c.finish();})()"); await pg.wait_for_timeout(1800)
        await pg.evaluate("(()=>{ const u=game.scene.getScene('UI'); u.help.setVisible(false); u.modal=false; G.data.scene='Farm'; G.data.entry='house'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm'); })()"); await pg.wait_for_timeout(2000)
        await pg.evaluate("window._log=[]; const s0=G.say.bind(G); G.say=(t)=>{window._log.push(t); s0(t)}; 0")
        print("scene:", await pg.evaluate("G.data.scene"))
        bad = []
        # a summer month, held still; clear skies (no rain to tend for you)
        await pg.evaluate("(()=>{ for (let m=0;m<12;m++){ G.data.month=m; if (G.month.season==='Summer') break; } window._M=G.data.month; G.data.day=1; })()")
        run = """(cfg)=>{
          const f = %s, out = {fail:0, poor:0, ordinary:0, fine:0, excellent:0}, cells = [];
          G.data.aretai.Oikos = cfg.oikos; const b0 = G.boon.bind(G); G.boon = (g)=> g==='Demeter' ? cfg.dem : b0(g);
          for (const k of Object.keys(G.data.crops)) delete G.data.crops[k];
          for (let y=0;y<6;y++) for (let x=0;x<8;x++) { const tx=4+x, ty=16+y; G.data.ground[tx+','+ty]='tilled'; cells.push([tx,ty]); }
          G.addItem('seed_Millet', 60);
          for (const [x,y] of cells) { G.essence = {...G.essenceMax}; G.data.fatigue=0; f.plant(x,y,'seed_Millet'); }
          for (let n=0;n<34;n++) {
            for (const [x,y] of cells) { const k=x+','+y; if (G.data.crops[k] && !G.data.crops[k].withered && (n %% cfg.every)===0) { G.data.ground[k]='wet'; f.tendCrop(x,y); } }
            G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; G.data.fatigue=0;
            G.sleep(false); G.data.month=window._M; G.data.day=Math.min(G.data.day, 20); /* (held in summer) */
          }
          G.data.month=window._M; G.data.day=1;
          const qn = ['poor','ordinary','fine','excellent'];
          for (const [x,y] of cells) { const c = G.data.crops[x+','+y]; if (!c) continue; if (c.withered) { out.fail++; out[c.diedDay===undefined?"seasonDead":"sickDead"]=(out[c.diedDay===undefined?"seasonDead":"sickDead"]||0)+1; continue; }
            out.m = (out.m||[]); if (out.m.length<6) out.m.push([c.tends, c.tend, c.hourBonus, c.sign, c.dryNights, G.ex('farming')].join('/')); if (!f.isRipe(c)) { out.unripe=(out.unripe||0)+1; continue; }
            const before = G.data.slots.map(s=>s&&s.id==='Millet'?s.q+':'+s.qty:'').join(); for (let i=0;i<G.data.slots.length;i++) if (G.data.slots[i]?.id==='Millet') G.data.slots[i]=null;
            f.workCrop(x,y,null); const s = G.data.slots.find(s=>s&&s.id==='Millet'); out[qn[s.q ?? 1]]++; out.yield = (out.yield||0) + s.qty; }
          G.boon = b0; return out; }""" % F
        for cfg in [{"oikos": 4, "dem": 0, "every": 1}, {"oikos": 4, "dem": 0, "every": 3}, {"oikos": 7, "dem": 0, "every": 2}, {"oikos": 9, "dem": 3, "every": 2}]:
            r = await pg.evaluate(f"({run})({cfg})")
            print(f"Oikos {cfg['oikos']}, Demeter boon {cfg['dem']}, water every {cfg['every']} day(s):", r)
            if cfg["oikos"] == 4 and cfg["every"] == 1:
                if r["fail"] + r["poor"] < 20: bad.append("a poor farmer did too well")
                if r["excellent"] > 1: bad.append("a poor farmer got excellent crops")
            if cfg["oikos"] == 9 and r["excellent"] < 10: bad.append("a skilled, favored farmer rarely did excellently")
        # the hand's roll on a real jar watering, and the 12's warning
        t = await pg.evaluate(f"""(()=>{{ const f={F}; for (const k of Object.keys(G.data.crops)) delete G.data.crops[k];
            G.data.ground['10,14']='tilled'; G.addItem('seed_Millet',2); G.essence={{...G.essenceMax}}; f.plant(10,14,'seed_Millet');
            const j=G.data.slots.findIndex(s=>s&&s.id==='jar'); G.data.selected=j; G.data.jarWater=5; f.player.setPosition(10*16+8,13*16+3); f.facing=0;
            const r0=Math.random; Math.random=()=>11.5/12; f.useItem(); Math.random=r0;
            const c=G.data.crops['10,14']; return [c.pends, c.pend, c.tendDay===G.dayNumber, c.tends ?? 0]; }})()""")
        print("jar watering on a 12:", t)
        if t[0] != 1 or t[1] != -1 or not t[2] or t[3] != 0: bad.append(f"the jar didn't tend, or showed at once {t}")
        again = await pg.evaluate(f"(()=>{{ const f={F}; G.data.ground['10,14']='tilled'; G.data.jarWater=5; f.useItem(); return G.data.crops['10,14'].pends; }})()")
        if again != 1: bad.append("tended twice in a day")
        # look it over
        look = await pg.evaluate(f"(()=>{{ const f={F}, c=G.data.crops['10,14']; c.tend=-3; c.tends=3; f.workCrop(10,14,null); return window._log.slice(-1)[0]; }})()")
        print("looking:", look)
        if "sickly" not in look: bad.append("no sickly look")
        # rain tends what you didn't
        rn = await pg.evaluate("(()=>{ const c=G.data.crops['10,14']; c.tend=0; c.tends=0; c.pend=0; c.pends=0; G.data.ground['10,14']='wet'; c.tendDay=-1; G.data.weather='clear'; G.sleep(false); G.data.month=window._M; return c.tends; })()")
        if rn != 1: bad.append(f"rain didn't tend ({rn})")
        # the field to look at: healthy, sickly, withered at each size
        await pg.evaluate(f"""(()=>{{ for (const k of Object.keys(G.data.crops)) delete G.data.crops[k];
            const put=(x,y,id,g,w,t)=>{{ G.data.ground[x+','+y]='wet'; G.data.crops[x+','+y]={{id,growth:g,dryNights:0,dryStreak:0,hourBonus:false,withered:w,picks:0,tend:t,tends:t===undefined?0:4}}; }};
            const ids=['Millet','Chickpeas','Melon','Mint'];
            ids.forEach((id,i)=>{{ const y=13+i; put(24,y,id,6,false,4); put(25,y,id,6,false,-4); put(26,y,id,4,true); put(27,y,id,14,true); put(28,y,id,40,true); put(29,y,id,40,false,4); }});
            {F}.scene.restart(); }})()""")
        await pg.wait_for_timeout(900)
        await pg.evaluate(f"(()=>{{ const f={F}; f.player.setPosition(26*16, 19*16); f.cameras.main.setZoom(3); f.cameras.main.centerOn(26.5*16, 15*16); }})()")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/tending_field.png")
        print("frames:", await pg.evaluate(f"[...{F}.cropSprites.entries()].filter(([k])=>k.endsWith(',13')).map(([k,s])=>k+'='+s.frame.name).join(' ')"))
        # poor goods in the pack: the label, and the cook can use them
        lab = await pg.evaluate("(()=>{ G.addItem('Millet', 3, 0); const u=game.scene.getScene('UI'); const i=G.data.slots.findIndex(s=>s&&s.id==='Millet'&&s.q===0); return [u.constructor.countQ('Millet'), u.constructor.countQ('Millet',1), i]; })()")
        print("poor millet counted (any / ordinary+):", lab[:2])
        if lab[0] < 3 or lab[1] != lab[0] - 3: bad.append("poor counting wrong")
        await pg.evaluate(f"{F}.cameras.main.setZoom(1); game.scene.getScene('UI').openInventory && game.scene.getScene('UI').openInventory()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/tending_poor.png")
        print("ERRORS:", errs[:3]); print("BAD:", bad)
        await b.close()
asyncio.run(main())
