# Vipers and scorpions (Dec 25): quick strikes, venom that works on, the cure; rubbish heaps' odds and what lives in them.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 8, 3)
        r = await pg.evaluate("""(()=>{ const s0=G.say; G.say=()=>{}; const c={nothing:0,junk:0,snake:0,scorpion:0,fine:0}; for(let i=0;i<1000;i++){ G.data.slots=G.data.slots.map(()=>null); const g=searchCache('heap',0); if(!g) c.nothing++; else if(g==='!snake') c.snake++; else if(g==='!scorpion') c.scorpion++; else if(/Fiber|Stone|Clay|Wood|arrowhead/i.test(g)) c.junk++; else c.fine++; } G.say=s0; return c; })()""")
        print("heap x1000:", r)
        for kind in ["snake", "scorpion"]:
            await pg.evaluate(f"""(()=>{{ const s={Wd}; for (const a of s.animals) {{ a.sprite.destroy(); }} s.animals=[]; s.ways?.forEach?.(g=>s.dropWay?.(g)); G.data.envenom=undefined; G.data.vitality=G.vitalityMax; G.data.fatigue=0; window._log.length=0;
              const a = new (window._A || (()=>{{ s.summon('{kind}'); return s.animals[s.animals.length-1].constructor; }})())(s,'{kind}', s.player.x+22, s.player.y, new Phaser.Geom.Rectangle(s.player.x-80,s.player.y-80,160,160)); if(!s.animals.includes(a)) s.animals.push(a);
              window._A = a.constructor; a.appeased=false; a.charge(30); window._c=a; window._hits=0; const o=a.strikes; a.strikes=(x)=>{{ window._hits++; (o||((y)=>s.struck(y)))(x); }}; }})()""")
            t0 = await pg.evaluate("performance.now()")
            for i in range(24):
                await pg.wait_for_timeout(500)
                await pg.evaluate("(()=>{ const s=" + Wd + "; if (G.data.vitality < 4) G.data.vitality = G.vitalityMax; G.data.fatigue=0; const a=window._c; if (a.state!=='charge'&&a.state!=='recoil') a.charge(30); if (Math.hypot(a.sprite.x-s.player.x,a.sprite.y-s.player.y)>40) a.sprite.setPosition(s.player.x+20, s.player.y); })()")
            res = await pg.evaluate(f"""(()=>{{ const L=window._log; return {{ bites: window._hits, venomTicks: L.filter(l=>/burns through you/.test(l)).length, envenom: JSON.stringify(G.data.envenom||null) }}; }})()""")
            print(kind, "in 12 s:", res)
            if kind == "snake":
                await pg.screenshot(path="/home/claude/test/venom_viper.png")
                print("speed with venom:", await pg.evaluate("G.data.envenom ? G.data.envenom.numb : 'none'"))
                print("healer kit:", await pg.evaluate(f"(()=>{{ G.data.envenom={{left:3,t:2,numb:0.7,name:\"viper's venom\",every:4}}; G.addItem('HealerKit',1); const s={Wd}; s.useGear('HealerKit'); return [G.data.envenom, window._log.slice(-1)[0].slice(0,70)]; }})()"))
        # a heap's lodger
        print("critter:", await pg.evaluate(f"(()=>{{ const s={Wd}; s.cacheCritter('snake', s.player.x+20, s.player.y); const a=s.animals[s.animals.length-1]; return [a.kind, a.state, a.fightPhase, window._log.slice(-1)[0].slice(0,60)]; }})()"))
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
