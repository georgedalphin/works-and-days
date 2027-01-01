"""Jan 1: Aesop turns up on the sixth day, wanders the farm, follows animals, tells one fable a day; tortoises come; Tiresias no longer tells stories."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"; F = "game.scene.getScene('Farm')"
SHOT = "/home/claude/test/"
async def farm(pg):
    await pg.evaluate("G.data.clock=3; G.data.weather='clear'; G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
    await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player", timeout=90000); await pg.wait_for_timeout(2500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        await pg.evaluate("delete G.data.aesop; window.AESOP_TORT_N = 2")
        await farm(pg)
        r = await pg.evaluate(f"[!!{F}.aes, G.data.aesop && G.data.aesop.at - G.dayNumber]")
        print("first visit: here", r[0], "arrives in", r[1], "days")
        if r[0] or r[1] != 5: bad.append(f"arrival {r}")
        # Five days on.
        await pg.evaluate("G.data.aesop.at = G.dayNumber; game.scene.getScene('Farm').scene.restart()")
        await pg.wait_for_function(f"{F}.scene.isActive() && {F}.player && {F}.aes", timeout=90000); await pg.wait_for_timeout(2000)
        t = await pg.evaluate(f"{F}.animals.filter(a=>a.aesopTort).length")
        print("tortoises", t)
        if t != 2: bad.append("tortoises")
        # Talk: welcome, fable, no second fable the same day.
        r = await pg.evaluate(f"""(()=>{{ const u={U}; let said=''; const st=u.showTalk.bind(u); u.showTalk=(n,sub,line,...rest)=>{{ said=n+' | '+line; return st(n,sub,line,...rest); }};
          const labels=()=>(u.talkOpts??[]).map(o=>o.label); const out={{}};
          u.talkAesop(); out.first=labels(); out.firstSaid=said.slice(0,120);
          u.talkOpts.find(o=>o.label.startsWith('Welcome')).fn(); out.met=G.data.aesop.met; out.after=labels();
          u.talkOpts.find(o=>o.label==='Ask him for a fable').fn(); out.fable=said; out.again=labels().includes('Ask him for a fable');
          const titles=[]; for (let d=0; d<70; d++) {{ G.data.aesop.storyDay=-1; u.aesopFable(); titles.push((said.match(/\\n\\n([A-Z' ,]+)\\n\\n"/)||[])[1]); }}
          out.n=titles.length; out.distinct=new Set(titles.slice(0,32)).size; out.rep=titles[32]===titles[0];
          G.data.tir.met=true; u.closeTalk(); u.talkTiresias(); out.tir=labels(); u.closeTalk();
          return out; }})()""".replace("{0}", "32"))
        print(r["first"], "|", r["firstSaid"]); print("met", r["met"], r["after"]); print(r["fable"][:500]); print("offered again", r["again"], "distinct", r["distinct"], "33rd repeats 1st", r["rep"]); print("tiresias", r["tir"])
        if not r["met"] or r["again"] or r["distinct"] != 32 or not r["rep"] or any("story" in x for x in r["tir"]): bad.append("talk")
        # Wandering: he moves over the farm and sometimes follows an animal.
        await pg.evaluate(f"(()=>{{ const s={F}; s.player.setPosition(40,40); s.aes.rest=0; }})()")
        spots = []; followed = 0
        for i in range(24):
            await pg.wait_for_timeout(1000)
            v = await pg.evaluate(f"(()=>{{ const A={F}.aes; if (A.rest>3 && !A.going) A.rest=0.2; return [Math.round(A.s.x),Math.round(A.s.y),!!A.follow]; }})()")
            spots.append(v[:2]); followed += v[2]
        span = max(s[0] for s in spots) - min(s[0] for s in spots) + max(s[1] for s in spots) - min(s[1] for s in spots)
        print("moved across", span, "px; seconds following an animal", followed)
        if span < 60: bad.append("wander")
        await pg.evaluate(f"(()=>{{ const s={F}, A=s.aes; s.player.setPosition(A.s.x+24, A.s.y+6); s.cameras.main.setZoom(3); }})()"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=SHOT + "aesop.png")
        await pg.evaluate(f"(()=>{{ const A={F}.aes; A.going=false; A.rest=99; A.sat=true; A.s.setVelocity(0,0).setTexture('aesopSit',1); }})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=SHOT + "aesop_sit.png")
        # Mythologos has the fables.
        c = await pg.evaluate("(()=>{ const c=buildMythologos?.(); return c ? c.map(x=>x.name+':'+x.articles.length) : null; })()") if await pg.evaluate("typeof buildMythologos !== 'undefined'") else None
        print("mythologos", c)
        print("ERRS", errs); print("BAD", bad or "none"); await b.close()
asyncio.run(main())
