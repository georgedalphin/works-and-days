"""Dec 29: threats to the village. Scheduling at dawn; the warning by distance; reckoned while away (and the report
at home); on the farm: raiders in at an edge, your armed people out of the weapon rack, archers on the tower,
parley and paying brigands off, fighting them down; walls: beasts find no way in, brigands batter a stretch; a
walled farm keeps beasts out while you're away; a death in a raid."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
F = "game.scene.getScene('Farm')"
LOOK = "look:{tunic:'#6f8a3a',hair:'#2a1d14',skin:'#b88a62'},extras:{}"
YEAR = 354
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"""(()=>{{ G.data.renown=0; const H=[[30,24],[38,24],[30,31],[38,31]]; for (const [x,y] of H) G.data.placed.push({{id:'Hut',where:'farm',x,y}});
          const st=Array(20).fill(null); st[0]={{id:'Millet',qty:200}}; st[1]={{id:'Wood',qty:200}}; G.data.placed.push({{id:'Chest',where:'house',x:3,y:5,store:st}});
          const rk=Array(12).fill(null); rk[0]={{id:'spear',qty:3}}; rk[1]={{id:'Aspis',qty:2}}; rk[2]={{id:'bow',qty:1}}; rk[3]={{id:'Arrow',qty:20}}; G.data.placed.push({{id:'WeaponRack',where:'farm',x:26,y:20,store:rk}}, {{id:'Watchtower',where:'farm',x:24,y:26}});
          G.data.hamlet={{res:[],gone:[],next:9}}; const k=['laborer','weaver','potter','shepherd'];
          H.forEach(([x,y],i)=>G.data.hamlet.res.push({{id:'r'+i,name:['Dion','Ione','Bion','Lyra'][i],female:i%2==1,kind:k[i],hut:x+','+y,came:1,content:7,short:0,wish:'Honey',kin:0,bornDay:G.dayNumber-30*{YEAR},reqNext:99999,young:i===1?[{{name:'Melitta',female:true,bornDay:G.dayNumber-6*{YEAR},{LOOK}}}]:[],{LOOK}}}));
          G.data.weather='clear'; G.data.nextWeather='clear'; window.THREAT_SURE='wolves'; }})()""")
        n = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes; })()")
        t = await pg.evaluate("JSON.stringify(G.data.threat)"); print("scheduled:", t, [x for x in n if 'wol' in x.lower()])
        if '"wolves"' not in t: bad.append("no threat scheduled")
        await pg.evaluate("window.THREAT_SURE=undefined")
        # the warning, 2 stadia out
        await go(pg, "Wild", "G.data.wx=2; G.data.wy=0; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3")
        await pg.evaluate("(()=>{ const t=G.data.threat; t.day=G.dayNumber; t.state='coming'; t.warned=false; t.at=G.data.clock+1.5; window._log.length=0; })()"); await pg.wait_for_timeout(500)
        w = await pg.evaluate("window._log.filter(l=>/home|runs|farm/.test(l))"); print("warning:", w)
        if not any("direction of home" in x for x in w): bad.append("no warning heard")
        # too late: reckoned while away; the report at home
        await pg.evaluate("G.data.clock = G.data.threat.at + 1.6"); await pg.wait_for_timeout(500)
        rep = await pg.evaluate("[G.data.threat.state, G.data.threat.report]"); print("away:", rep)
        if rep[0] != "done" or not rep[1]: bad.append("not reckoned while away")
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3"); await pg.wait_for_timeout(600)
        shown = await pg.evaluate(f"{U}.talkLast?.title"); print("report shown:", shown)
        if shown != "While you were away": bad.append("report not shown at home")
        await pg.evaluate(f"{U}.closeTalk()")
        # brigands on the farm: parley, pay them off
        await pg.evaluate("(()=>{ G.data.silver=500; G.data.threat={kind:'brigands',n:4,day:G.dayNumber,at:G.data.clock,state:'coming',warned:true,treat:true}; })()"); await pg.wait_for_timeout(600)
        r = await pg.evaluate(f"(()=>{{ const s={F}; const R=s.raid; return R ? [R.foes.length, R.defs.length, R.defs.filter(d=>d.archer).length, R.defs.filter(d=>d.d.weapon).length] : null; }})()"); print("raid (foes, defenders, archers, armed):", r)
        if not r or r[0] != 4 or r[1] < 3: bad.append("raid didn't spawn properly")
        await pg.evaluate(f"(()=>{{ const s={F}, a=s.raid.foes[0].a; s.player.setPosition(Math.min(Math.max(a.sprite.x + 60, 90), 46*16-90), Math.min(Math.max(a.sprite.y, 90), 36*16-90)); s.raid.holdT=0; }})()"); await pg.wait_for_timeout(2500); await pg.evaluate(f"(()=>{{ const s={F}, a=s.raid.foes[0].a; s.cameras?.main.stopFollow(); s.cameras?.main.centerOn(a.sprite.x + 80, a.sprite.y); }})()"); await pg.wait_for_timeout(200); await pg.screenshot(path=SHOT + "threats_raid.png")
        py = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; s.parley(); const o=u.talkOpts.find(o=>o.label.startsWith('Pay')); if(!o) return 'NO PAY: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); u.closeTalk(); for (let i=0;i<60;i++) {{ for (const f of s.raid?.foes||[]) f.a.sprite.setPosition(f.edge[0], f.edge[1]); s.raid && s.raidTick(0.1); }} return [G.data.silver, !!s.raid, G.data.threat.state]; }})()""")
        print("paid:", py)
        if isinstance(py, str) or py[1] or py[2] != "done": bad.append("paying off failed")
        # brigands fought down
        await pg.evaluate("(()=>{ G.data.threat={kind:'brigands',n:3,day:G.dayNumber,at:G.data.clock,state:'coming',warned:true,treat:false}; })()"); await pg.wait_for_timeout(500)
        fg = await pg.evaluate(f"""(()=>{{ const s={F}, u={U}; const k0=G.data.currencies.Kleos; for (const f of s.raid.foes) s.raidHurt(f.a, 99); s.raidTick(0.1); return [!!s.raid, (u.talkLast?.text||'').slice(0,200), G.data.currencies.Kleos-k0]; }})()""")
        print("fought:", fg)
        if fg[0] or "driven off" not in fg[1]: bad.append("fight didn't end well")
        await pg.evaluate(f"{U}.closeTalk()")
        # walls: wall in the whole farm; beasts give up; brigands batter a stretch
        await pg.evaluate(f"""(()=>{{ const s={F}; for (let x=3;x<45;x++) for (const y of [3,33]) {{ const p={{id:'StoneWall',where:'farm',x,y}}; if (!s.placedAt(x,y)) {{ G.data.placed.push(p); s.spawnPlaced(p); }} }} for (let y=4;y<33;y++) for (const x of [3,44]) {{ const p={{id:'StoneWall',where:'farm',x,y}}; if (!s.placedAt(x,y)) {{ G.data.placed.push(p); s.spawnPlaced(p); }} }} s.markWalled(); }})()""")
        wl = await pg.evaluate("G.data.hamlet.walled"); print("walled in:", wl)
        if not wl: bad.append("farm not counted as walled in")
        await pg.evaluate("(()=>{ G.data.threat={kind:'wolves',n:3,day:G.dayNumber,at:G.data.clock,state:'coming',warned:true}; })()"); await pg.wait_for_timeout(500)
        gu = await pg.evaluate(f"""(()=>{{ const s={F}; if (!s.raid) return 'NO RAID'; for (const f of s.raid.foes) f.a.sprite.setPosition(8*16, 1*16+8); for (let i=0;i<16 && s.raid;i++) s.raidTick(2); return [s.raid ? s.raid.foes.map(f=>f.leaving).join(',') : 'over']; }})()""")
        print("wolves at the walls:", gu, "ERRS so far:", errs[-3:])
        if gu == "NO RAID" or "false" in str(gu): bad.append("wolves didn't give up at the walls")
        await pg.evaluate(f"(()=>{{ const s={F}; if (s.raid) {{ for (const f of s.raid.foes) {{ f.leaving=true; f.a.sprite.setPosition(f.edge[0], f.edge[1]); }} s.raidTick(0.1); }} {U}.closeTalk(); }})()")
        await pg.evaluate("(()=>{ G.data.threat={kind:'brigands',n:3,day:G.dayNumber,at:G.data.clock,state:'coming',warned:true,treat:false}; })()"); await pg.wait_for_timeout(500)
        bt = await pg.evaluate(f"""(()=>{{ const s={F}; if (!s.raid) return 'NO RAID'; const f=s.raid.foes[0]; s.raid.holdT=0; s.player.setPosition(30*16,20*16);
          for (let i=0;i<3;i++) s.raidTick(2); const tgt=f.batter; if (!tgt) return 'NO BATTER: '+[s.paused, f.a.state, f.leaving, f.path.length, f.a.sprite.x|0, f.a.sprite.y|0, f.stuckT].join(','); tgt.hp=1; const bx=tgt.x*16+8, by=(tgt.y+1)*16; f.a.sprite.setPosition(bx, by-8); f.hitT=0; s.raidTick(0.1); return [tgt.id+'@'+tgt.x+','+tgt.y, G.data.placed.includes(tgt)]; }})()""")
        print("battered:", bt)
        if isinstance(bt, str) or bt[1]: bad.append("brigands didn't break the wall")
        await pg.evaluate(f"(()=>{{ const s={F}; if (s.raid) {{ for (const f of s.raid.foes) {{ s.raidHurt(f.a, 99); }} s.raidTick(0.1); }} {U}.closeTalk(); }})()")
        # walled in, while away: beasts find no way
        await pg.evaluate("(()=>{ G.data.hamlet.walled=true; G.data.threat={kind:'wolves',n:4,day:G.dayNumber,at:G.data.clock,state:'coming'}; })()")
        aw = await pg.evaluate("(()=>{ return window.resolveAwayT ? 1 : 0; })()")
        await go(pg, "House", "G.data.scene='House'; G.data.clock=3")
        await pg.evaluate("G.data.clock = G.data.threat.at + 1.6"); await pg.wait_for_timeout(500)
        print("walled, away:", await pg.evaluate("G.data.threat.report"))
        if "no way in" not in (await pg.evaluate("G.data.threat.report") or ""): bad.append("walls didn't keep beasts out")
        await pg.evaluate(f"{U}.closeTalk()")
        # a bad raid while away: someone killed (forced)
        await pg.evaluate("(()=>{ G.data.hamlet.walled=false; G.data.placed=G.data.placed.filter(p=>p.id!=='StoneWall'&&p.id!=='WeaponRack'); G.data.threat={kind:'brigands',n:8,day:G.dayNumber-1,at:3,state:'coming'}; window.RAID_DEATH=true; })()")
        dn = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/brigands/.test(n)); })()")
        await pg.evaluate("window.RAID_DEATH=false")
        print("bad raid:", [x[:400] for x in dn])
        if not dn or not any(w in dn[0] for w in ["died", "killed"]): bad.append("no death in a bad raid")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
