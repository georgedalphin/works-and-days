"""Jan 1: wandering heroes: Heracles, Atalanta, Orpheus: their roads, word of them, meeting them, learning, errands, contests, wooing, fighting."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from holy import opt, said, shot
from playwright.async_api import async_playwright
async def labels(pg): return await pg.evaluate(f"({U}.talkOpts||[]).map(o=>o.label)")
async def bring(pg, hid):
    """Put a hero on a fresh screen next door and go there."""
    k = await pg.evaluate(f"""(()=>{{ for (let x=4;x<20;x++) for (let y=-6;y<6;y++) {{ const k=x+','+y; if (!G.data.screens[k] && seaField(G.seaPlan,x,y) < -1.5) {{ const h=G.data.heroes['{hid}']; h.x=x; h.y=y; h.day=G.dayNumber; return k; }} }} return null; }})()""")
    x, y = map(int, k.split(","))
    await visit(pg, x, y, "{terrain:3,special:false,feature:'Stone outcrop',cleared:[]}")
    return k
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.weather='clear'; 0")
        r = await pg.evaluate("(()=>{ heroesNow(); const a=JSON.parse(JSON.stringify(G.data.heroes)); G.data.day += 6; heroesNow(); const b=G.data.heroes; return Object.keys(b).map(k=>[k, a[k].x+','+a[k].y, b[k].x+','+b[k].y, b[k].hist.length]); })()")
        print("roads (then, six days on, history):", r)
        n = await pg.evaluate("heroNews({x:0,y:0,ours:'the village'})"); print("news:", n[:220]); print("seen:", await pg.evaluate("G.data.heroSeen"))
        # ---- Heracles
        k = await bring(pg, "heracles"); await pg.wait_for_timeout(3000)
        r = await pg.evaluate(f"[{Wd}.heroHere.map(h=>h.def.id+':'+h.state), {Wd}.targets.filter(t=>/Speak with/.test(t.label)).map(t=>t.label)]"); print("heracles here:", r)
        if not r[0]: bad.append("no heracles")
        H = f"{Wd}.heroHere[0]"
        await pg.evaluate(f"(()=>{{ const H={H}; {Wd}.player.setPosition(H.spr.x+30, H.spr.y); }})()"); await shot(pg, "heracles.png", *(await pg.evaluate(f"[{H}.spr.x, {H}.spr.y]")))
        await pg.evaluate(f"{Wd}.heroTalk({H})"); print(" ", (await said(pg))[:120]); print(" ", await labels(pg))
        await pg.evaluate("G.npcRec('hero:heracles').rel = 3; G.addItem('StymphalianFeather', 3); G.data.aretai.Kratos = 3; 0")
        await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroTalk({H})"); await opt(pg, "Ask Heracles to teach"); print(" teach:", (await said(pg))[-120:])
        await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroTalk({H})"); await opt(pg, "Ask if there's anything"); await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroTalk({H})"); await opt(pg, "Give him the bronze"); print(" errand:", (await said(pg))[:100], await pg.evaluate("G.data.heroes.heracles.quest"))
        await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroTalk({H})"); await opt(pg, "Challenge him to a wrestling"); print(" wrestle:", (await said(pg))[:120])
        # A fight: he yields when beaten low.
        await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroFight({H}, false)"); await pg.wait_for_timeout(500)
        r = await pg.evaluate(f"(()=>{{ const H={H}, a=H.foe; const full=a.hp; const d={Wd}.foeSoak(a, 10); a.hp = a.hp*0.2; return [full, d]; }})()"); print(" fight: hp, a 10-blow soaked to", r)
        await pg.wait_for_timeout(600)
        r = await pg.evaluate(f"[!!{H}.foe, G.data.heroes.heracles.beatAt, G.rel('hero:heracles'), window._log.slice(-1)[0].slice(0,80)]"); print(" yielded:", r)
        if r[0] or not r[1]: bad.append("yield")
        await pg.evaluate("G.npcRec('hero:heracles').rel = 7; 0"); await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroTalk({H})"); await opt(pg, "Ask Heracles to travel"); await opt(pg, "Travel with me")
        r = await pg.evaluate("[G.data.heroes.heracles.joined, (G.data.friends||[]).some(f=>f.id==='hero:heracles')]"); print(" joined:", r)
        if not all(r): bad.append("heracles join")
        # ---- Atalanta: the race, with golden apples.
        await pg.evaluate(f"{U}.closeTalk()")
        await bring(pg, "atalanta"); await pg.wait_for_timeout(2500)
        A = f"{Wd}.heroHere.find(h=>h.def.id==='atalanta')"
        await pg.evaluate("G.npcRec('hero:atalanta').rel = 7; G.addItem('GoldenApple', 1); 0")
        await pg.evaluate(f"{Wd}.heroTalk({A})"); await opt(pg, "Ask Atalanta to travel"); print(" atalanta before the race:", (await said(pg))[:80])
        await pg.evaluate(f"{U}.closeTalk(); {Wd}.heroTalk({A})"); await opt(pg, "Challenge her to a race"); print(" race:", (await said(pg))[:120])
        r = await pg.evaluate("G.data.heroes.atalanta.won"); print(" won:", r)
        if not r: bad.append("race")
        await shot(pg, "atalanta.png", *(await pg.evaluate(f"[{A}.spr.x, {A}.spr.y]")))
        # ---- Orpheus: the beasts round him; he won't fight.
        await pg.evaluate(f"{U}.closeTalk()")
        await bring(pg, "orpheus"); await pg.wait_for_timeout(2500)
        O = f"{Wd}.heroHere.find(h=>h.def.id==='orpheus')"
        r = await pg.evaluate(f"[{O}?.state, {O}?.calm.length]"); print("orpheus:", r)
        await shot(pg, "orpheus.png", *(await pg.evaluate(f"[{O}.spr.x, {O}.spr.y]")))
        await pg.evaluate(f"{Wd}.heroFight({O}, false)"); print(" fight:", (await pg.evaluate("window._log.slice(-1)[0]"))[:100])
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
if __name__ == "__main__": asyncio.run(main())
