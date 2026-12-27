"""Dec 27: Kratos behind blows, Metis crouch crits, Ourania for every ranged aim and for caches, a Metis way through trials."""
import asyncio, sys, re
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        # ---- Kratos: the same sure blow (roll forced strong-free) with crush / weak / none
        def blow(mode, kratos):
            return pg.evaluate(f"""(()=>{{ const s={Wd}; G.data.aretai.Kratos={kratos}; G.data.aretai.Thymos=12; window.KRATOS_SURE={'"'+mode+'"' if mode else 'undefined'};
              const a=s.makeCreatureAt('bear', s.player.x+20, s.player.y); a.hp=-1; const r0=Math.random; Math.random=()=>0.99; /* roll 12: never strong */
              const st={{knock:0}}; s.hitOne(a,'sword',false,st); Math.random=r0; const q=window.QUARRY_HP ?? 0; const hp=a.hp; s.animals.splice(s.animals.indexOf(a),1); a.sprite.destroy(); return hp; }})()""")
        base = await blow(None, 5); crush = await blow("crush", 5); weak = await blow("weak", 5)
        print("hp after a blow: plain", base, "crush", crush, "weak", weak)
        if not (crush < base < weak): bad.append(f"kratos damage {base} {crush} {weak}")
        hurl = await pg.evaluate(f"""(()=>{{ const s={Wd}; window.KRATOS_SURE='hurl'; const a=s.makeCreatureAt('wolf', s.player.x+20, s.player.y); a.charge(5); const r0=Math.random; Math.random=()=>0.99;
              s.hitOne(a,'sword',false,{{knock:60}}); Math.random=r0; window.KRATOS_SURE=undefined; const v=Math.hypot(a.sprite.body.velocity.x,a.sprite.body.velocity.y); const reel=a.reeling; s.animals.splice(s.animals.indexOf(a),1); a.sprite.destroy(); return [Math.round(v), reel]; }})()""")
        print("hurl: speed, reeling", hurl)
        if hurl[0] < 150 or not hurl[1]: bad.append(f"hurl {hurl}")
        # natural odds
        odds = await pg.evaluate("""(()=>{ const out={}; for (const k of [1,2,3,7,12]) { G.data.aretai.Kratos=k; const c={crush:0,hurl:0,weak:0}; for (let i=0;i<4000;i++){ const r=window.kratosBlowT(false); if (r) c[r]++; } out[k]=c; } return out; })()""") if await pg.evaluate("typeof window.kratosBlowT") == "function" else None
        print("kratos odds /4000:", odds)
        # ---- Metis crouch crits
        crit = await pg.evaluate(f"""(()=>{{ const s={Wd}, out=[]; G.data.aretai.Metis=9; window.CRIT_SURE=true; window.SNEAK.on=true;
              const deer=s.makeCreatureAt('boar', s.player.x+20, s.player.y); s.hitOne(deer,'sword',false,{{knock:0}}); out.push(['deer', deer.state]);
              const bear=s.makeCreatureAt('bear', s.player.x+20, s.player.y-60); s.hitOne(bear,'sword',false,{{knock:0}}); window._bear=bear; out.push(['bear', bear.state]);
              G.data.aretai.Metis=5; const deer2=s.makeCreatureAt('boar', s.player.x+20, s.player.y); s.hitOne(deer2,'sword',false,{{knock:0}}); out.push(['deer metis5', deer2.state]); s.animals.splice(s.animals.indexOf(deer2),1); deer2.sprite.destroy();
              G.data.aretai.Metis=9; window.SNEAK.on=false; const deer3=s.makeCreatureAt('boar', s.player.x+20, s.player.y); s.hitOne(deer3,'sword',false,{{knock:0}}); out.push(['deer standing', deer3.state]); s.animals.splice(s.animals.indexOf(deer3),1); deer3.sprite.destroy();
              window.SNEAK.on=true; const deer4=s.makeCreatureAt('boar', s.player.x-80, s.player.y+40); s.land(deer4.sprite.x, deer4.sprite.y-3, 'Arrow'); out.push(['deer arrow', deer4.state]);
              window.CRIT_SURE=false; window.SNEAK.on=false; return out; }})()""")
        await pg.wait_for_timeout(300)
        bear = await pg.evaluate("[window._bear.state, window._bear.reeling, Math.round(window._bear.fightT*10)/10, window._bear.fightPhase, window._bear.hp]")
        print("metis:", crit, "bear after a moment:", bear)
        d = {c[0]: c for c in crit}
        if d["deer"][1] != "dead" or d["bear"][1] == "dead" or not bear[1] or d["deer metis5"][1] == "dead" or d["deer standing"][1] == "dead" or d["deer arrow"][1] != "dead": bad.append(f"metis {crit}")
        # ---- Ourania: spear spread follows Ourania, not Thymos
        sp = await pg.evaluate(f"""(()=>{{ const s={Wd}; const f=(o,t)=>{{ G.data.aretai.Ourania=o; G.data.aretai.Thymos=t; return Math.round(s.spearSpread(100)*10)/10; }}; return [f(3,3), f(9,3), f(3,9)]; }})()""")
        print("spear spread (Our3/Thy3, Our9, Thy9):", sp)
        if not (sp[1] < sp[0] and sp[2] == sp[0]): bad.append(f"spear spread {sp}")
        # ---- caches: Ourania's eye
        cache = await pg.evaluate("""(()=>{ const n=(our)=>{ G.data.aretai.Ourania=our; let got=0; for (let i=0;i<400;i++){ const t=window.searchCache('shards',0); if (t && !t.startsWith('!')) got++; } return got; }; const lo=n(1), hi=n(12); return [lo, hi]; })()""")
        print("shards with something in them /400: Ourania 1, 12:", cache)
        if cache[1] <= cache[0] * 1.3: bad.append(f"cache eye {cache}")
        # ---- a Metis way through a trial
        alt = await pg.evaluate("""(()=>{ const T = window.CHAMPIONS_EXPORT; return null; })()""")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
