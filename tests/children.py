"""Dec 29: children. A child begun and born; the cradle; the Amphidromia and the naming (typed); illness, tending,
and a death only after days untended; training at seven; grown at eighteen into a hut of their own; a foundling;
the heir's screen at a final death, and taking up the life (inherit)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from katabasis import go
from playwright.async_api import async_playwright
SHOT = "/home/claude/test/"
Hs = "game.scene.getScene('House')"
LOOK = "look:{tunic:'#6f8a3a',hair:'#2a1d14',skin:'#b88a62'},extras:{}"
YEAR = 354
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"(()=>{{ (G.data.friends??=[]).push({{id:'sp1',name:'Melantho',female:true,age:'adult',{LOOK},from:'village',trade:'weaver',title:'a weaver',role:'spouse',since:1}}); G.data.name='Philon'; G.data.lifeStage=5; G.data.weather='clear'; window.CHILD_SURE=true; }})()")
        n1 = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/child/i.test(n)); })()"); print("begun:", n1)
        if not any("on the way" in n for n in n1): bad.append("no child begun")
        await pg.evaluate("window.CHILD_SURE=false; G.data.expecting.due=G.dayNumber+1")
        n2 = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/born/i.test(n)); })()"); print("born:", n2)
        if not n2: bad.append("no birth")
        await go(pg, "House", "G.data.scene='House'; G.data.clock=3")
        cr = await pg.evaluate(f"{Hs}.targets.filter(t=>t.label&&t.label.startsWith('The cradle')).map(t=>t.label)"); print("cradle:", cr)
        if not cr: bad.append("no cradle")
        # the rites
        r = await pg.evaluate(f"""(()=>{{ const s={Hs}, u={U}, k=G.data.kids[0]; k.born-=6; s.kidMenu(k); const o1=u.talkOpts.map(o=>o.label).join(' | '); u.talkOpts.find(o=>o.label.startsWith('Carry')).fn(); const t1=(u.talkLast?.text||'').slice(0,160);
          k.born-=5; s.kidMenu(k); const o=u.talkOpts.find(o=>o.label==='Name the baby'); if(!o) return 'NO NAMING: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); return [o1, t1, !!document.querySelector('input')]; }})()""")
        print("rites:", r)
        if isinstance(r, str) or not r[2]: bad.append("rites failed")
        await pg.fill("input", "Kallisto"); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
        nm = await pg.evaluate("[G.data.kids[0].name, G.data.kids[0].named, G.data.kids[0].amphi]"); print("named:", nm)
        if nm[0] != "Kallisto" or not nm[1]: bad.append("naming failed")
        await pg.evaluate(f"{U}.closeTalk()")
        # illness, tended: mends
        await pg.evaluate("window.KID_SICK=true")
        s1 = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/Kallisto/.test(n)); })()"); print("ill:", s1)
        await pg.evaluate("window.KID_SICK=false")
        t = await pg.evaluate(f"(()=>{{ const s={Hs}, u={U}, k=G.data.kids[0]; G.essence={{...G.essenceMax}}; s.kidMenu(k); const o=u.talkOpts.find(o=>o.label.startsWith('Tend')); if(!o) return 'NO TEND'; o.fn(); return (u.talkLast?.text||'').slice(0,120); }})()"); print("tend:", t)
        well = None
        for i in range(30):
            ns = await pg.evaluate(f"(()=>{{ const k=G.data.kids[0]; if (k.sick) k.sick.tended=G.dayNumber; G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/Kallisto/.test(n)); }})()")
            if any("well again" in n for n in ns): well = i + 1; break
            if any("died" in n for n in ns): bad.append("a tended child died"); break
        print("well after", well, "tended days")
        if not well: bad.append("never mended")
        # a second child left untended, worsening every day: dies, but only after days
        await pg.evaluate("(()=>{ G.data.kids.push({...JSON.parse(JSON.stringify(G.data.kids[0])), id:'kid2', name:'Glaukos', female:false, sick:{since:G.dayNumber, sev:1, what:'a fever'}}); window.KID_WORSE=true; })()")
        died = None
        for i in range(6):
            ns = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/Glaukos/.test(n)); })()")
            if any("died" in n for n in ns): died = i + 1; print("died:", [n for n in ns if "died" in n][0][:140]); break
        await pg.evaluate("window.KID_WORSE=false")
        print("untended death after", died, "nights")
        if not died or died < 3: bad.append(f"untended death too quick or never ({died})")
        # training at seven; the walker in the house
        await pg.evaluate(f"(()=>{{ const k=G.data.kids[0]; k.sick=undefined; k.born-=7*{YEAR}; }})()")
        await go(pg, "House", "G.data.scene='House'; G.data.clock=3")
        tr = await pg.evaluate(f"""(()=>{{ const s={Hs}, u={U}, k=G.data.kids[0]; const w=s.kidWalk.length; s.kidMenu(k); const o=u.talkOpts.find(o=>o.label.startsWith('Choose')); if(!o) return 'NO TRAINING: '+u.talkOpts.map(o=>o.label).join(' | '); o.fn(); u.talkOpts.find(o=>o.label.startsWith('Farming')).fn(); u.closeTalk(); return [w, k.training]; }})()""")
        print("walkers, training:", tr)
        if isinstance(tr, str) or tr[1] != "Farming": bad.append("training failed")
        await pg.wait_for_timeout(800); await pg.screenshot(path=SHOT + "children_house.png")
        # grown: into an empty hut
        await pg.evaluate(f"(()=>{{ G.data.placed.push({{id:'Hut',where:'farm',x:40,y:30}}); const k=G.data.kids[0]; k.born-=11*{YEAR}; }})()")
        gr = await pg.evaluate("(()=>{ G.data.scene='House'; return G.sleep(false,false).notes.filter(n=>/hut/.test(n)); })()"); print("grown:", gr)
        if not any("moved into the empty hut" in n for n in gr): bad.append("grown child didn't move out")
        # a foundling
        await go(pg, "Wild", "G.data.wx=3; G.data.wy=0; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3; window.FOUNDLING_SURE=true")
        fd = await pg.evaluate(f"""(()=>{{ const s={Wd}, u={U}; window.FOUNDLING_SURE=false; const t=s.targets.find(t=>t.label==="A baby's cry from the brush"); if(!t) return 'NO FOUNDLING'; t.act(); u.talkOpts.find(o=>o.label.startsWith('Take')).fn(); u.closeTalk(); return G.data.kids.map(k=>k.kind+':'+k.named).join(','); }})()""")
        print("foundling:", fd)
        if "found" not in fd: bad.append("no foundling")
        # the heir: the screen, then taking up the life
        hr = await pg.evaluate("(()=>{ const k=heirOf(G); return k ? k.name : null; })()"); print("heir:", hr)
        await pg.evaluate(f"{U}.death('wolf')"); await pg.wait_for_timeout(500)
        ds = await pg.evaluate(f"(()=>{{ const ts=[]; for (const o of {U}.children.list) if (typeof o.text==='string') ts.push(o.text); return ts.filter(t=>/thread goes on|Take up the life/.test(t)).join(' || '); }})()")
        print("death screen:", ds[:200])
        if "Take up the life" not in ds: bad.append("no heir screen")
        await pg.screenshot(path=SHOT + "children_heir.png")
        inh = await pg.evaluate("(()=>{ const k=heirOf(G); const s0=G.data.silver; const notes=inherit(G, k, 'Philon'); return [G.data.name, G.age, G.data.lifeStage, G.data.lifeThread, G.data.silver===s0, (G.data.friends||[]).some(f=>f.role==='spouse'), G.data.family? G.data.family.parents.map(p=>p.name+':'+p.id).join(','):null, notes.join(' ').slice(0,300), G.data.kids.map(k=>k.name+(k.sib?':sib':'')).join(',')]; })()")
        print("inherit:", inh)
        if inh[0] != "Kallisto": bad.append("heir not taken up")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
