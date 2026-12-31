"""Dec 31: cattle. A wild cow haltered and led home into the herd (two head of room); milked, sacrificed; a farmstead's
cow rustled by night and the farmer following the trail; Erytheia (Geryon, Orthros, Eurytion, the red kine); Thrinacia
(the Sun's cattle won't be led; killing one costs Apollo ten and brings Zeus' storm)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
PLAINS = "{terrain:10,special:false,feature:'Plains',cleared:[]}"
SEA = "{terrain:6,special:false,cleared:[]}"
SHOT = "/home/claude/test/"
async def log(pg, n=1): return await pg.evaluate(f"window._log.slice(-{n}).join(' | ').slice(0, 420)")
async def opts(pg): return await pg.evaluate(f"({U}.talkOpts||[]).map(o=>o.label)")
async def choose(pg, rx):
    return await pg.evaluate(f"(()=>{{ const o=({U}.talkOpts||[]).find(o=>/{rx}/.test(o.label)); if(!o) return 'NO OPTION {rx}'; o.fn(); return ({U}.talkLast.text||'').slice(0,300); }})()")
async def farm(pg):
    await pg.evaluate("G.data.wx=0; G.data.wy=0; G.data.clock=4; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
    await pg.wait_for_timeout(2500); await pg.wait_for_function("game.scene.isActive('Farm') && game.scene.getScene('Farm').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def main():
    which = sys.argv[1:] or ["wild", "home", "rustle", "erytheia", "thrinacia"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; G.data.weather='clear'; G.data.clock=5; G.data.penRoom=12; 0")
        if "wild" in which or "rustle" in which:
            await visit(pg, 2, 1, PLAINS, "")
            await pg.wait_for_timeout(2000)
        if "wild" in which:
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.makeCreature('cow', s.player.x+30, s.player.y); a.sprite.setTint(0xb87850); s.cowTarget(a); const t=s.targets.find(t=>/Halter the cow/.test(t.label||'')); G.data.aretai.Kardia=30; t.act(); G.data.aretai.Kardia=4;
              const c=G.data.beasts.filter(b=>b.kind==='cow'); return [c.map(b=>[b.name, b.follow, b.tint]), s.herd.size]; }})()""")
            print("haltered:", r, "|", await log(pg))
            if not r[0]: bad.append("no haltered cow")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(s.player.x+40, s.player.y); s.cameras.main.setZoom(4); }})()"); await pg.wait_for_timeout(1800)
            await pg.screenshot(path=SHOT + "cattle_led.png")
        if "home" in which:
            await farm(pg)
            st = await pg.evaluate("[G.data.goats.filter(g=>g.cow).map(g=>g.name), G.flockUsed, G.flockMax, G.data.beasts.filter(b=>b.kind==='cow').length]"); print("home:", st, "|", await log(pg, 2))
            if not st[0]: bad.append("cow didn't join the herd")
            else:
                await pg.evaluate("G.month.season; G.data.goats.find(g=>g.cow).fed = true; 0")
                await pg.evaluate("(()=>{ const s=game.scene.getScene('Farm'); const e=s.goats.find(x=>x.g.cow); s.tendCow(e.g, e.a); })()"); await pg.wait_for_timeout(200)
                o = await opts(pg); print(" cow options:", o)
                t = await choose(pg, "Milk"); print(" milked:", (await log(pg))[:200])
                await pg.evaluate(f"{U}.closeTalk(); 0")
                await pg.evaluate("(()=>{ const s=game.scene.getScene('Farm'); const e=s.goats.find(x=>x.g.cow); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(e.a.sprite.x, e.a.sprite.y); })()"); await pg.wait_for_timeout(300)
                await pg.screenshot(path=SHOT + "cattle_home.png")
                await pg.evaluate("G.data.placed.push({ id:'Altar', x:36, y:8, where:'farm' }); (()=>{ const s=game.scene.getScene('Farm'); const e=s.goats.find(x=>x.g.cow); s.tendCow(e.g, e.a); })()"); await pg.wait_for_timeout(200)
                print(" with an altar:", await opts(pg))
                t = await choose(pg, "Sacrifice"); god = await pg.evaluate(f"({U}.talkOpts||[])[0].label.split(' ')[0]"); f0 = await pg.evaluate(f"G.favor('{god}')")
                await pg.evaluate(f"({U}.talkOpts||[])[0].fn()")
                print(" sacrificed:", (await log(pg))[:220], "|", god, f0, "->", await pg.evaluate(f"G.favor('{god}')"))
                if await pg.evaluate("G.data.goats.some(g=>g.cow)"): bad.append("sacrifice kept the cow")
        if "rustle" in which:
            if not await pg.evaluate(f"!!{Wd} && game.scene.isActive('Wild')"):
                await visit(pg, 2, 1, PLAINS, ""); await pg.wait_for_timeout(2000)
            await pg.evaluate("G.data.clock = G.daylight + 2; 0")
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.makeCreature('cow', s.player.x+30, s.player.y); a.appeased=true; s.cowTarget(a, false, {{stolen:'cattle:5,5'}}); const t=s.targets.find(t=>/Halter one of their cattle/.test(t.label||'')); G.data.aretai.Kardia=30; t.act(); G.data.aretai.Kardia=4; return !!t; }})()""")
            o = await opts(pg); print("rustle:", r, o)
            t = await choose(pg, "Straight home"); print(" ", (await log(pg))[:220])
            st = await pg.evaluate("[G.data.beasts.filter(b=>b.stolen).map(b=>b.stolen), G.data.theft.rustled['cattle:5,5']]"); print(" led:", st)
            if not st[0]: bad.append("rustled cow not led")
            await farm(pg)
            n = await pg.evaluate("G.data.goats.filter(g=>g.stolen==='cattle:5,5').length"); print(" at home, stolen:", n)
            back = await pg.evaluate("(()=>{ const r0=Math.random; Math.random=()=>0; G.data.theft.rustled['cattle:5,5'].day = G.dayNumber-1; const n=G.sleep(); Math.random=r0; return [n.notes.filter(x=>/farmer/.test(x)).map(x=>x.slice(0,160)), G.data.goats.filter(g=>g.stolen==='cattle:5,5').length]; })()")
            print(" dawn:", back)
            if back[1] != 0: bad.append("farmer didn't take back his cow")
        if "erytheia" in which:
            isle = await pg.evaluate("WORLD.namedIsles(G.data.seed).filter(n=>n.isle==='erytheia').map(n=>[n.x0,n.y0,n.w,n.h])[0]"); print("Erytheia at:", isle)
            if not isle: bad.append("no Erytheia")
            else:
                found = False
                for dx in range(isle[2]):
                    for dy in range(isle[3]):
                        await visit(pg, isle[0] + dx, isle[1] + dy, "undefined", "")
                        await pg.wait_for_timeout(2500)
                        r = await pg.evaluate(f"(()=>{{ const s={Wd}, T=s.tera; return [s.site?.isle, (T.herd||[]).length, !!T.geryon, !!T.orthros, !!T.eurytion]; }})()"); print(" screen", isle[0] + dx, isle[1] + dy, r)
                        if r[2]: found = True; break
                    if found: break
                if not found: bad.append("no Geryon on Erytheia")
                else:
                    await pg.evaluate(f"(()=>{{ const s={Wd}, g=s.tera.geryon; s.cameras.main.stopFollow(); s.cameras.main.setZoom(2.5); s.cameras.main.centerOn(g.sprite.x - 30, g.sprite.y + 10); }})()"); await pg.wait_for_timeout(400)
                    await pg.screenshot(path=SHOT + "cattle_geryon.png")
                    o = await pg.evaluate(f"(()=>{{ const s={Wd}; s.eurytionTalk(); return ({U}.talkOpts||[]).map(o=>o.label); }})()"); print(" Eurytion:", o)
                    await pg.evaluate(f"{U}.closeTalk(); 0")
                    st = await pg.evaluate(f"""(()=>{{ const s={Wd}, c=s.tera.herd.find(a=>a.sprite.active); s.tera.orthros && (s.tera.orthros.checkT = 99); s.player.setPosition(c.sprite.x-24, c.sprite.y); G.data.aretai.Kardia=30; s.haltCow(c, true, {{}}); G.data.aretai.Kardia=4; return [G.data.beasts.filter(b=>b.red).length, s.tera.geryon.state, s.site.marks.geryonWrath, s.site.marks.redTaken]; }})()""")
                    print(" took a red cow:", st, "|", await log(pg, 2))
                    if not st[0] or st[1] != "charge": bad.append(f"red cow / Geryon {st}")
                    await pg.evaluate(f"(()=>{{ const s={Wd}, g=s.tera.geryon; g.hp=0; s.kill(g); }})()"); await pg.wait_for_timeout(1200)
                    print(" Geryon slain:", await pg.evaluate(f"{Wd}.site.marks.geryon"), "|", await log(pg, 2))
                    if not await pg.evaluate(f"{Wd}.site.marks.geryon"): bad.append("Geryon not marked slain")
        if "thrinacia" in which:
            isle = await pg.evaluate("WORLD.namedIsles(G.data.seed).filter(n=>n.isle==='thrinacia').map(n=>[n.x0,n.y0,n.w,n.h])[0]"); print("Thrinacia at:", isle)
            if not isle: bad.append("no Thrinacia")
            else:
                await visit(pg, isle[0], isle[1], "undefined", "")
                await pg.wait_for_timeout(2500)
                n = await pg.evaluate(f"({Wd}.tera.herd||[]).filter(a=>a.kind==='suncow').length"); print(" Sun's cattle:", n)
                if not n: bad.append("no Sun's cattle")
                else:
                    await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.herd[0]; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3.5); s.cameras.main.centerOn(c.sprite.x, c.sprite.y); }})()"); await pg.wait_for_timeout(400)
                    await pg.screenshot(path=SHOT + "cattle_sun.png")
                    await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.herd[0]; s.haltCow(c, false, {{sun:true}}); }})()")
                    print(" halter:", (await log(pg))[:160], "| led:", await pg.evaluate("G.data.beasts.filter(b=>b.kind==='cow').length"))
                    a0 = await pg.evaluate("G.favor('Apollo')")
                    await pg.evaluate(f"(()=>{{ const s={Wd}, c=s.tera.herd[0]; c.hp=0; s.kill(c); }})()"); await pg.wait_for_timeout(3000)
                    st = await pg.evaluate("[G.favor('Apollo'), G.data.sunWrath]"); print(" killed one: Apollo", a0, "->", st, "|", await log(pg, 2))
                    if st[0] > a0 - 8 or st[1] is None: bad.append(f"Sun's cattle kill {a0} {st}")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
