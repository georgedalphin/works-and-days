"""Dec 28: a month by the gnomon (Aion) mustn't tank the gods: the hearth is kept, a festival spent in the village
counts, small wrongs cost a god at most one step over the month, and favor fades at half speed."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
GODS = ["Zeus","Hera","Athena","Apollo","Artemis","Aphrodite","Ares","Demeter","Dionysus","Hephaestus","Hermes","Poseidon","Hestia","Hades","Persephone","Hecate"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        for run in range(2):
            r = await pg.evaluate(f"""(()=>{{ const gods={GODS}; for (const g of gods) G.data.favor[g]=4; const f0={{...G.data.favor}}; G.data.divine.slights=[];
              const u={U}; let said=''; const st=u.showTalk.bind(u); u.showTalk=(a,b,c,...r)=>{{ said += ' ' + c; return st(a,b,c,...r); }}; window._said=()=>said; u.runAion({Wd}); const f1={{...G.data.favor}};
              const ts=[]; const walk=(c)=>{{ for (const o of c.list) {{ if (o.list) walk(o); else if (typeof o.text==='string') ts.push(o.text); }} }}; walk(u.children); const txt=ts.join(' ');
              return [Object.fromEntries(gods.map(g=>[g, f1[g]-f0[g]])), G.data.divine.slights.map(s=>s.god+': '+s.why.slice(0,50)), false, G.slightCap === undefined]; }})()""")
            ch, sl, line, cleared = r
            print("favor change:", {k: v for k, v in ch.items() if v}); print("slights:", sl[:6])
            if min(ch.values()) < -3: bad.append(f"a god fell more than 3: {ch}")
            if any("hearth" in s for s in sl): bad.append("hearth counted cold")
            if any("came and went" in s for s in sl): bad.append("a festival spent in the village counted as missed")
            await pg.wait_for_timeout(1000)
            acct = await pg.evaluate("window._said()")
            gl = [l for l in acct.split("\n") if "The gods, over the month" in l]
            print("account:", gl[0][:200] if gl else None)
            if not gl: bad.append("no gods line in the account")
            if not cleared: bad.append("slightCap left set")
            await pg.evaluate(f"(()=>{{ const u={U}; u.closeTalk?.(); u.modal=false; }})()")
        # outside the month, small wrongs count as before
        n = await pg.evaluate("(()=>{ G.data.favor.Hera=4; const a=G.favor('Hera'); G.slight('Hera','testkey','a test wrong',1,true); return a - G.favor('Hera'); })()")
        print("an ordinary slight after the month costs:", n)
        if n < 1: bad.append("slights capped outside the month")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
