"""Dec 29: war songs. Soldiers on the road teach the marching song, and (once they've had your wine) the war cry.
The marching song: your side strikes harder. The war cry: road brigands rout or are shaken; a raid's beasts break."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd, spawn, talk, choose
from katabasis import go
from playwright.async_api import async_playwright
F = "game.scene.getScene('Farm')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.songs=[]")
        print("spawn soldiers:", await spawn(pg, "soldiers"))
        st, o = await talk(pg); print("opts:", o)
        if "what they sing" not in o: bad.append("no marching song ask")
        await choose(pg, "Ask them what they sing"); print("learned:", await pg.evaluate(f"[G.data.songs.join(','), {U}.talkLast?.text.slice(0,160)]"))
        st, o = await talk(pg)
        if "war cry" in o: bad.append("war cry offered before wine")
        await pg.evaluate("(()=>{ G.addOrDrop('Wine',1); G.data.selected = G.data.slots.findIndex(s=>s&&s.id==='Wine'); })()")
        st, o = await talk(pg); await choose(pg, "Offer them a drink")
        st, o = await talk(pg); print("after wine:", o)
        if "war cry" not in o: bad.append("no war cry after wine")
        else: await choose(pg, "Ask them for the war cry")
        songs = await pg.evaluate("G.data.songs.join(',')"); print("songs:", songs)
        if songs != "embaterion,alala": bad.append("songs not learned")
        await pg.evaluate(f"{U}.closeTalk()")
        # the marching song
        e = await pg.evaluate(f"(()=>{{ const r={Wd}.songEffect('embaterion', true); return [r, G.songOn('rally')]; }})()"); print("embaterion:", e)
        if not e[1]: bad.append("no rally buff")
        # a companion's blow, stronger with the song
        bl = await pg.evaluate(f"""(()=>{{ const s={Wd}; const a=s.animals.find(a=>a.state!=='dead'&&a.state!=='gone'); if(!a) return 'none'; a.hp=99; s.blowFrom(a, 1, a.sprite.x-5, a.sprite.y); const with_=99-a.hp; G.data.songBuff.rally=-1; a.hp=99; s.blowFrom(a, 1, a.sprite.x-5, a.sprite.y); return [with_, 99-a.hp]; }})()""")
        print("companion blow (rally, plain):", bl)
        if isinstance(bl, list) and not bl[0] > bl[1]: bad.append("rally doesn't strengthen companions")
        # the war cry, at road brigands
        print("spawn brigands:", await spawn(pg, "brigands"))
        await pg.evaluate(f"(()=>{{ const s={Wd}, g=s.ways[0]; s.brigandsAttack(g, 'Test.'); }})()"); await pg.wait_for_timeout(300)
        nf = await pg.evaluate(f"(()=>{{ const s={Wd}, g=s.ways[0]; for (const a of g.foes) {{ a.sprite.setPosition(s.player.x+40, s.player.y); a.state='charge'; }} return g.foes.length; }})()"); print("brigand foes:", nf)
        r1 = await pg.evaluate(f"(()=>{{ window.ALALA_BREAK=false; const s={Wd}, g=s.ways[0]; const r=s.songEffect('alala', false); return [r, g.foes.map(a=>((a.cowed??-1)>G.absHour)).join(',')]; }})()"); print("cry, shaken:", r1)
        if not r1[0] or "true" not in r1[1]: bad.append("war cry didn't shake")
        await pg.evaluate(f"(()=>{{ const s={Wd}; {U}.closeTalk?.(); G.say(s.songEffect('embaterion', true)); }})()"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"(()=>{{ const s={Wd}; G.say(window._log.filter(l=>/Enyalios/.test(l)).pop() ?? ''); }})()")
        await pg.screenshot(path="/home/claude/test/warsongs.png")
        fb = await pg.evaluate(f"(()=>{{ const s={Wd}, g=s.ways[0]; for (const a of g.foes) a.state='charge'; const r=s.warFumble('alala'); return [r, g.foes.map(a=>((a.bold??-1)>G.absHour)).join(','), g.foes.map(a=>((a.cowed??-1)>G.absHour)).join(',')]; }})()"); print("fumble:", fb)
        if "harder" not in fb[0] or "false" in fb[1] or "true" in fb[2]: bad.append("fumble didn't embolden")
        r2 = await pg.evaluate(f"(()=>{{ window.ALALA_BREAK=true; const s={Wd}, g=s.ways[0]; for (const a of g.foes) a.state='charge'; const r=s.songEffect('alala', true); return [r, g.foes.map(a=>!!a.routed).join(',')]; }})()"); print("cry, routed:", r2)
        if not r2[0] or "false" in r2[1]: bad.append("war cry didn't rout")
        await pg.evaluate("window.ALALA_BREAK=undefined")
        # nothing about: nothing
        await pg.evaluate(f"(()=>{{ const s={Wd}; for (const g of [...s.ways]) s.dropWay(g); }})()")
        # a raid of wolves on the farm: they break
        await go(pg, "Farm", "G.data.scene='Farm'; G.data.entry=''; G.data.clock=3"); await pg.wait_for_timeout(600)
        await pg.evaluate("(()=>{ G.data.hamlet={res:[],gone:[],next:9}; G.data.threat={kind:'wolves',n:3,day:G.dayNumber,at:G.data.clock,state:'coming',warned:true}; })()"); await pg.wait_for_timeout(600)
        rr = await pg.evaluate(f"(()=>{{ const s={F}; if(!s.raid) return 'NO RAID'; for (const f of s.raid.foes) f.a.sprite.setPosition(s.player.x+60, s.player.y); window.ALALA_BREAK=true; const r=s.songEffect('alala', true); window.ALALA_BREAK=undefined; return [r, s.raid.foes.map(f=>f.leaving).join(',')]; }})()"); print("raid cry:", rr)
        if isinstance(rr, str) or "false" in rr[1]: bad.append("raid wolves didn't break")
        print("ERRS", errs[:3]); print("BAD", bad)
        await b.close()
asyncio.run(main())
