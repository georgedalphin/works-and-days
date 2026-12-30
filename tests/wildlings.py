"""Dec 30: nymphs and satyrs as living people. A dwelling dryad goes about her day; creep up (or sing) to get her
attention, then talk about what she loves, ask about herself, her wish. A satyr piper met by chance stays: listen,
talk, answer his pipes. A satyr thief steals and is caught. The revel's satyrs at home at dusk. Where they go by day."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
FOREST = "{terrain:2,special:false,cleared:[]}"
SHOT = "/home/claude/test/"
WILD = f"{Wd}.wildHere"
async def opts(pg): return await pg.evaluate(f"({U}.talkOpts||[]).map(o=>o.label)")
async def choose(pg, rx):
    return await pg.evaluate(f"(()=>{{ const o=({U}.talkOpts||[]).find(o=>/{rx}/.test(o.label)); if(!o) return 'NO OPTION {rx}'; o.fn(); return ({U}.talkLast.text||'').slice(0,260); }})()")
async def main():
    which = sys.argv[1:] or ["nymph", "satyr", "thief", "revel", "grotto", "schedule"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; G.data.weather='clear'; G.data.clock=5; 0")
        if "nymph" in which:
            await visit(pg, 4, 1, FOREST, "window.NYMPH_PCT=100; window.NYMPH_KIND='dryad'; window.WILDFOLK_PCT=0; G.data.clock=5;")
            await pg.wait_for_timeout(3000)
            r = await pg.evaluate(f"[Object.keys(G.data.wild||{{}}), {WILD}.map(w=>w.w.id+':'+w.doing+':'+Math.round(w.img.alpha*10)/10)]"); print("registry, here:", r)
            if not r[1]: bad.append("dryad not here")
            else:
                w = await pg.evaluate(f"(()=>{{ const w={WILD}[0].w; return [w.temper, w.interests, w.wish]; }})()"); print("she is:", w)
                # Creep up on her.
                r = await pg.evaluate(f"""(()=>{{ const s={Wd}, ws={WILD}[0]; window.SNEAK.on=true; ws.nh.seenUntil=s.time.now+20000; s.player.setPosition(ws.img.x+30, ws.img.y); return 1; }})()"""); await pg.wait_for_timeout(900)
                r = await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}[0]; s.player.setPosition(ws.img.x+30, ws.img.y); return s.wildLabel(ws) + ' | alpha ' + ws.img.alpha.toFixed(2); }})()")
                print("creeping close:", r)
                if "Speak softly" not in r: bad.append("no creep label")
                await pg.evaluate(f"window.WILD_CALM=true; (()=>{{ const ws={WILD}[0]; {Wd}.wildApproach(ws); }})()"); await pg.wait_for_timeout(300)
                o = await opts(pg); print("talk options:", o)
                if not any("Talk about" in x for x in o): bad.append("no topics")
                interest = await pg.evaluate(f"{WILD}[0].w.interests[0]")
                rel0 = await pg.evaluate(f"{WILD}[0].nh.rec.rel")
                t = await choose(pg, f"Talk about {interest}" if any(f"Talk about {interest}" in x for x in o) else "Talk about")
                rel1 = await pg.evaluate(f"{WILD}[0].nh.rec.rel"); t = await pg.evaluate("window._log.slice(-1)[0] || ''"); print("topic:", t[:200], "| rel", rel0, "->", rel1)
                await pg.evaluate(f"{WILD}[0].nh.rec.rel = 2.5; 0")
                await pg.evaluate(f"{U}.closeTalk(); {Wd}.wildTalk({WILD}[0]); 0"); await pg.wait_for_timeout(200)
                print("  ask about:", (await choose(pg, "Ask about"))[:160])
                print("  wish:", (await choose(pg, "wishes for"))[:160])
                wish = await pg.evaluate(f"{WILD}[0].w.wish"); await pg.evaluate(f"G.addItem('{wish}',1); {U}.closeTalk(); {Wd}.wildTalk({WILD}[0]); 0")
                g = await choose(pg, "wished for"); print("  gave the wish:", g[:160], "| rel now", await pg.evaluate(f"{WILD}[0].nh.rec.rel"))
                if "NO OPTION" in g: bad.append("wish give")
                await pg.evaluate(f"{U}.closeTalk(); window.SNEAK.on=false; 0")
                # Music: a second nymph (elusive) stops to listen.
                await pg.evaluate(f"(()=>{{ const ws={WILD}[0]; ws.nh.rec.won=false; ws.nh.rec.rel=0; }})()")
                r = await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}[0]; s.player.setPosition(ws.img.x+120, ws.img.y); const m=s.wildHearMusic(true); return [m, '']; }})()"); await pg.wait_for_timeout(900)
                r[1] = await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}[0]; return s.wildLabel(ws) + ' | a=' + ws.img.alpha.toFixed(2) + ' vis=' + ws.img.visible + ' going=' + ws.going + ' listen=' + Math.round((ws.nh.listen||0)-s.time.now) + ' d=' + Math.round(Math.hypot(ws.img.x-s.player.x, ws.img.y-s.player.y)) + ' active=' + ws.img.active; }})()"); print("song:", r)
                if "listen" not in r[0] or "Come slowly" not in r[1]: bad.append("music doesn't draw her")
                await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}[0]; s.cameras.main.setZoom(4); s.cameras.main.centerOn(ws.img.x, ws.img.y-10); }})()"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=SHOT + "wild_dryad.png")
                await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); window.WILD_CALM=false; }})()")
        if "satyr" in which:
            await visit(pg, 5, 1, FOREST, "window.NYMPH_PCT=0; window.WILDFOLK_PCT=100; window.WILDFOLK_KIND='piper'; G.data.clock=5;")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"{WILD}.map(w=>[w.w.id, w.doing, w.w.special, {Wd}.wildLabel(w)])"); print("here:", r)
            await pg.evaluate(f"{Wd}.wildHere.sort((a,b)=>(b.w.special==='piper')-(a.w.special==='piper')); 0")
            r = [x for x in r if x[2] == "piper"]
            if not r or r[0][1] != "pipe": bad.append("no piper")
            else:
                await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}[0]; s.player.setPosition(ws.img.x+24, ws.img.y); s.wildApproach(ws); }})()"); await pg.wait_for_timeout(300)
                o = await opts(pg); print("talk options:", o)
                if not any("Answer" in x for x in o) or not any("Talk about" in x for x in o): bad.append("satyr options")
                print("  answer:", (await choose(pg, "Answer"))[:180])
                await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}[0]; s.cameras.main.setZoom(4); s.cameras.main.centerOn(ws.img.x, ws.img.y-10); }})()"); await pg.wait_for_timeout(400)
                await pg.screenshot(path=SHOT + "wild_satyr.png")
                await pg.evaluate(f"{U}.closeTalk(); (()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
                # He's still there tomorrow, at home or about.
                n = await pg.evaluate("Object.values(G.data.wild).filter(w=>w.special==='piper').length"); print("pipers registered:", n)
        if "thief" in which:
            await visit(pg, 6, 1, FOREST, "window.NYMPH_PCT=0; window.WILDFOLK_PCT=100; window.WILDFOLK_KIND='thief'; G.data.clock=5; G.addItem('Figs', 3);")
            await pg.wait_for_timeout(1500)
            r = await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}.find(w=>w.doing==='thief'); if (!ws) return 'none'; ws.bx=s.player.x+60; ws.by=s.player.y; return 'ok'; }})()"); print("thief:", r)
            if r != "ok": bad.append("no thief")
            else:
                await pg.wait_for_timeout(1300)
                st = await pg.evaluate(f"(()=>{{ const ws={WILD}.find(w=>w.w.special==='thief'); return [ws.stole, Math.round(ws.bx), Math.round({Wd}.player.x)]; }})()"); print("stole:", st, "|", await pg.evaluate("window._log.slice(-1)[0]"))
                if not st[0]: bad.append("didn't steal")
                else:
                    await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}.find(w=>w.w.special==='thief'); ws.t=-1; s.player.setPosition(ws.bx+4, ws.by-4); }})()"); await pg.wait_for_timeout(500)
                    print("caught:", (await pg.evaluate(f"({U}.talkLast.text||'')"))[:200])
                    if "catch" not in (await pg.evaluate(f"({U}.talkLast.text||'')")): bad.append("not caught")
                    await pg.evaluate(f"{U}.closeTalk(); 0")
        if "revel" in which:
            await visit(pg, 4, 4, FOREST, "G.data.anchors.satyrs='4,4'; window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; G.data.clock=G.daylight+0.5;")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"{WILD}.map(w=>w.w.id+':'+w.doing)"); print("the revel at dusk:", r)
            if sum(1 for x in r if x.startswith("revel") and x.endswith(":revel")) < 3: bad.append("revel not dancing")
            await pg.evaluate(f"(()=>{{ const s={Wd}, ws={WILD}.find(w=>w.w.id==='revel0'); if (ws) {{ s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(ws.img.x+20, ws.img.y-10); }} }})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "wild_revel.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
            # Strike one, and every satyr about turns on you.
            await pg.evaluate("G.data.clock=5; 0")
        if "grotto" in which:
            await visit(pg, 7, 1, FOREST, "window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; window.LAIR_PCT=100; window.LAIR_KIND='grotto'; G.data.clock=5;")
            await pg.wait_for_timeout(2500)
            r = await pg.evaluate(f"[{Wd}.rec.lair && {Wd}.rec.lair.id, Object.values(G.data.wild).filter(w=>w.place==='grotto').map(w=>w.nymKind+':'+w.temper+':'+w.interests.join('/')), {WILD}.filter(w=>w.w.place==='grotto').map(w=>w.doing)]"); print("grotto:", r)
            if not r[1]: bad.append("grotto nymphs not registered")
            await pg.evaluate("window.LAIR_PCT=0; window.LAIR_KIND=undefined; 0")
        if "schedule" in which:
            r = await pg.evaluate("""(()=>{ const out={}; window.WILD_HOME=false; const ws=Object.values(G.data.wild); for (const w of ws) { const days=[]; for (let d=0; d<6; d++) for (const h of [0.5, 3, 6, 9, 12.5, 14.5, 19]) { const x=window.__wildWhere(w, G.dayNumber+d, h); days.push(x.key===w.home?'H':'A'); } out[w.id+':'+w.kind]=days.join(''); } window.WILD_HOME=true; return out; })()""")
            for k, v in r.items(): print(" ", k, v)
            print("a satyr's day:", await pg.evaluate("(()=>{ const w=Object.values(G.data.wild).find(w=>w.kind==='satyr'); return [0.5,3,6,9,12.5,14,18,22].map(h=>h+':'+window.__wildWhere(w, G.dayNumber, h).doing).join(' '); })()"))
            print("a nymph's day:", await pg.evaluate("(()=>{ const w=Object.values(G.data.wild).find(w=>w.kind==='nymph'); return w ? [0.5,3,6,9,12.5,14,18,22].map(h=>h+':'+window.__wildWhere(w, G.dayNumber, h).doing).join(' ') : 'none'; })()"))
        print("BAD:", bad); print("ERRORS:", errs); await b.close()
asyncio.run(main())
