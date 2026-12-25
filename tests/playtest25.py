# Dec 25 playtest fixes: [dirs, tower, small, spouse]
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
ARGS = sys.argv[1:] or ["dirs", "tower", "small", "spouse"]
TW = "game.scene.getScene('Tower')"
async def log(pg, pat, n=1): return await pg.evaluate(f"window._log.filter(l=>/{pat}/i.test(l)).slice(-{n})")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if "dirs" in ARGS:
            print("placeDir:", await pg.evaluate("[[1,-3],[0,-3],[2,2],[-4,1],[3,0]].map(([x,y])=>{const d=placeDir(x,y); return `${d.dist} stadia ${d.dir}`})"))
            print("lykos deed place:", await pg.evaluate("""(()=>{ const i=DEEDS.findIndex(d=>d.title==="A king's bronze"); const out=[]; for(let s=0;s<6;s++){ G.data.seed=1000+s*77; G.data.sites={}; const k=DEEDS[i].place(G); const [x,y]=k.split(',').map(Number); const si=fortressAt(G.data.seed, x-1, y-1)||fortressAt(G.data.seed,x,y); out.push(k+':'+(si?si.fate:'?')); } return out; })()"""))
            print("cyclops-near-sea threadFar sample:", await pg.evaluate("(()=>{ const s=game.scene.getScenes(true).find(x=>x.threadFar); let sea=0; for(let i=0;i<60;i++){ const f=s.threadFar(2,5); if (seaField(G.seaPlan,f.hx,f.hy)>=-0.3) sea++; } return sea+' of 60 on or near the sea'; })()") if False else "")
            print("hint:", await pg.evaluate("(()=>{ G.data.hintDay=-1; let h=''; for(let i=0;i<50&&!h;i++){ G.data.hintDay=-1; h=talkHint('Theron'); } return h.slice(0,160); })()"))
        if "tower" in ARGS:
            await go(pg, "Wild", "G.data.wx=2; G.data.wy=0; G.data.entry=''")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.enterTower('2,0:Test tower:0','Ruined watchtower', s.player.x, s.player.y, true); }})()")
            await pg.wait_for_function("game.scene.isActive('Tower') && game.scene.getScene('Tower').player", timeout=60000); await pg.wait_for_timeout(1200)
            info = await pg.evaluate(f"(()=>{{ const s={TW}, t=G.data.tower; return {{floors:t.floors, level:t.level, traps:s.traps.map(x=>x.kind), dead:s.animals.length, targets:s.targets.map(x=>x.label).filter(Boolean)}}; }})()")
            print("tower floor 1:", info)
            await pg.screenshot(path=SHOT + "tower_1.png")
            # spring a trap by standing on it (spot it first? no: force unspotted)
            sp = await pg.evaluate(f"(()=>{{ const s={TW}; G.data.aretai.Ourania=-30; const tr=s.traps[0]; if(!tr) return 'no trap'; s.player.setPosition(tr.x*16+8, tr.y*16+3); return tr.kind; }})()")
            await pg.wait_for_timeout(800); print("trap:", sp, await log(pg, "falls|stakes|rotten|give way"))
            await pg.wait_for_timeout(1500)
            await pg.evaluate(f"(()=>{{ G.data.vitality=G.vitalityMax; G.data.aretai.Ourania=40; }})()")
            # urn
            print("urn:", await pg.evaluate(f"(()=>{{ const s=game.scene.getScenes(true).find(x=>x.scene.key==='Tower'); const t=s.targets.find(x=>x.label==='Search the old urn'); if(!t) return 'none'; t.act(); return window._log.slice(-1)[0]; }})()"))
            # climb to the top
            for i in range(4):
                lvl = await pg.evaluate("G.data.tower.level+'/'+G.data.tower.floors")
                if lvl.split('/')[0] == lvl.split('/')[1]: break
                await pg.evaluate(f"(()=>{{ const s={TW}; const t=s.targets.find(x=>/^Climb/.test(x.label)); if(t) t.act(); }})()")
                await pg.wait_for_timeout(2500); await pg.wait_for_function("game.scene.isActive('Tower') && game.scene.getScene('Tower').player && !game.scene.getScene('Tower').leaving", timeout=60000); await pg.wait_for_timeout(1000)
                print("up:", await pg.evaluate("G.data.tower.level"), "dead:", await pg.evaluate(f"{TW}.animals.map(a=>a.kind)"))
                await pg.screenshot(path=SHOT + f"tower_{i+2}.png")
            await pg.evaluate(f"(()=>{{ const s={TW}; for (const a of s.animals) {{ a.state='dead'; a.sprite.setVisible(false); }} }})()")
            print("box:", await pg.evaluate(f"(()=>{{ const s={TW}; const t=s.targets.find(x=>/keeper/.test(x.label)); if(!t) return 'no box'; t.act(); return window._log.filter(l=>/lid comes up|dead keep/.test(l)).slice(-1)[0]; }})()"))
            await pg.evaluate(f"(()=>{{ const s={TW}; s.cameras.main.setZoom(3); }})()"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=SHOT + "tower_top.png")
            # down and out
            for i in range(5):
                if await pg.evaluate("G.data.tower.level") == 1: break
                await pg.evaluate(f"(()=>{{ const s={TW}; const t=s.targets.find(x=>/down the stair/.test(x.label)); if(t) t.act(); }})()")
                await pg.wait_for_timeout(2500); await pg.wait_for_function("game.scene.isActive('Tower') && game.scene.getScene('Tower').player && !game.scene.getScene('Tower').leaving", timeout=60000); await pg.wait_for_timeout(800)
            await pg.evaluate(f"(()=>{{ const s={TW}; const t=s.targets.find(x=>/Go out/.test(x.label)); t.act(); }})()")
            await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player && !game.scene.getScene('Wild').leaving", timeout=60000)
            print("out at wild:", await pg.evaluate("[G.data.wx,G.data.wy,G.data.scene]"))
        if "small" in ARGS:
            await go(pg, "Wild", "G.data.wx=1; G.data.wy=0; G.data.entry=''")
            # chest shove
            await go(pg, "Farm", "")
            r = await pg.evaluate("""(()=>{ const s=game.scene.getScene('Farm'); s.player.setPosition(30*16+8, 20*16+8); s.facing=2; const p={id:'Chest', where:'farm', x:32, y:20, store:Array(20).fill(null)}; p.store[0]={id:'Wood',qty:5}; G.data.placed.push(p); s.spawnPlaced(p);
              const i=G.data.slots.findIndex(x=>x&&x.id==='hoe'); G.data.selected=i; s.facingTile=()=>[32,20]; s.playerTile=()=>[31,20]; s.cursorMode=false; s.useNow(); return [p.x,p.y, window._log.slice(-1)[0]]; })()""")
            print("shove:", r)
            # cook several
            r = await pg.evaluate(f"""(()=>{{ const u={U}; G.addItem('Millet',10); G.addItem('Milk',10); G.essence={{...G.essenceMax}}; G.data.fatigue=0; u.cookAt='hearth'; u.openCook?.('hearth'); u.pot=['Millet','Milk']; const n=u.potBatches(); u.cook(5); return [n, G.count('Millet'), u.pot.join('+'), window._log.slice(-2)]; }})()""")
            print("cook x5:", r)
            await pg.evaluate(f"{U}.closeCook?.() ?? {U}.closeTalk()")
            # Artemis share after another offering
            r = await pg.evaluate(f"""(()=>{{ const u={U}; G.data.offered.Artemis=G.dayNumber; G.data.deerDebt=1; G.addItem('Antler',1); u.offer('home','Antler','Artemis',4); return [G.data.deerDebt, u.talkLast?.text?.slice(0,90)]; }})()""")
            print("artemis share:", r)
            # skeleton loot
            await go(pg, "Wild", "G.data.wx=1; G.data.wy=0; G.data.entry=''")
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; let drops=0; const o=s.dropItem.bind(s); s.dropItem=(id,n,x,y)=>{{ drops++; window._drop=(window._drop||[]).concat(id); return o(id,n,x,y); }}; for(let i=0;i<20;i++) s.graveGoods(s.player.x+30, s.player.y); return [drops, [...new Set(window._drop)].join(',')]; }})()""")
            print("skeleton grave goods over 20:", r)
            # shaft with rope
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; G.addItem('Rope',1); return typeof s.enterHollow; }})()""")
            print("rope/hollow ok:", r)
            # carcass study
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.summon('deer'); const a=s.animals[s.animals.length-1]; a.sprite.setPosition(s.player.x+18, s.player.y); s.slay(a); s.facing=2; s.cursorMode=false; s.creatureAhead=()=>null; const n0=window._log.length; for(let i=0;i<6;i++) s.investigate(); return window._log.slice(n0).filter(l=>/dead deer|crouch/.test(l)).slice(0,2); }})()""")
            print("carcass:", r)
            print("portion target:", await pg.evaluate(f"(()=>{{ G.addItem('Meat',1); const t={Wd}.targets.find(t=>/Artemis her share/.test(t.label)); if(!t) return 'none'; t.act(); return [G.data.deerDebt, window._log.slice(-1)[0].slice(0,80)]; }})()"))
            # inn stranger hospitality from the pack
            await go(pg, "Village", "")
            r = await pg.evaluate(f"""(()=>{{ G.data.stranger={{kind:1, god:'', arrived:G.dayNumber, hosted:false, sensed:true}}; G.addItem('meal_plain',1); return guestFare().slice(0,5); }})()""")
            print("guest fare:", r)
        if "spouse" in ARGS:
            await go(pg, "Village", "G.data.clock=3")
            fid = await pg.evaluate("(()=>{ const s=game.scene.getScene('Village'); const h=s.households.find(h=>h.members.some(m=>m.age==='adult')); const m=h.members.find(m=>m.age==='adult'); G.data.friends=[{id:m.id,name:m.name,female:m.female,age:'adult',look:m.look,extras:m.extras,from:'village',trade:(h.trade&&h.trade.id)||h.trade||'potter',title:'x',role:'spouse',since:1}]; return m.name+' '+JSON.stringify(h.trade).slice(0,40); })()")
            print("spouse:", fid)
            await go(pg, "Village", "G.data.clock=3")
            print("at work in village:", await pg.evaluate("game.scene.getScene('Village').workers.map(k=>k.w.sprite.visible+' '+k.f.name)"), await pg.evaluate("game.scene.getScene('Village').targets.filter(t=>/at /.test(t.label)&&/wife|husband/.test(t.label)).map(t=>t.label)"))
            await go(pg, "Farm", "G.data.clock=3")
            print("farm at hour 3:", await pg.evaluate("game.scene.getScene('Farm').mates.map(m=>m.f.name)"))
            await pg.evaluate("G.data.clock=8.2; 0"); await pg.wait_for_timeout(2500)
            print("farm at hour 8.2:", await pg.evaluate("game.scene.getScene('Farm').mates.map(m=>m.f.name+' '+Math.round(m.s.y))"), await log(pg, "comes up the road"))
        print("ERRORS:", errs)
        await b.close()
asyncio.run(main())
