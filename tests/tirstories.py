"""Dec 27: Tiresias tells a story once a day and goes through all of them before repeating; the omen task is gone (old saves move past it)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        r = await pg.evaluate(f"""(()=>{{ const u={U}; G.data.tir.met=true; const titles=[]; let offered=0, again=0;
          const opt=()=>{{ u.talkTiresias(); return u.talkPanel ? [...(u.talkOpts ?? [])] : []; }};
          let said=''; const st=u.showTalk.bind(u); u.showTalk=(n,sub,line,...rest)=>{{ said=line; return st(n,sub,line,...rest); }};
          for (let d=0; d<50; d++) {{
            G.data.tir.ev.storyDay = -1; /* a new day */
            u.closeTalk?.(); u.talkTiresias();
            const find = () => (u.talkOpts ?? []).find(o=>o.label==='Ask him for a story');
            const o = find(); if (!o) continue; offered++;
            o.fn();
            titles.push((said.match(/\\n\\n([A-Z' ,]+)\\n\\n"/)||[])[1]);
            if (find()) again++;
            if (d===0) window._first = said;
          }}
          u.closeTalk?.();
          return {{offered, again, titles, first: window._first}}; }})()""")
        t = r["titles"]
        print("offered", r["offered"], "offered again same day", r["again"], "told", len(t), "distinct in first 44", len(set(t[:44])), "repeat 45th", t[44] if len(t) > 44 else None, "==", t[0])
        print(r["first"][:600])
        if r["offered"] < 44 or r["again"] or len(set(t[:44])) != 44 or t[44] != t[0]: bad.append("story cycle")
        m = await pg.evaluate("""(()=>{ const M=G.constructor.migrate.bind(G.constructor), base=JSON.parse(JSON.stringify(G.data));
          const run=(step,said)=>{ const d=JSON.parse(JSON.stringify(base)); d.tir={step,said,ev:{},base:{x:1},doneDay:-1,spot:0,met:true}; const o=M(d).tir; return [o.step,o.said]; };
          const twice=(()=>{ const d=JSON.parse(JSON.stringify(base)); d.tir={step:12,said:12,ev:{},base:{},doneDay:-1,spot:0,met:true}; return M(M(d)).tir.step; })();
          return {past: run(12,12), on: run(10,10), before: run(9,9), notAsked: run(10,9), twice}; })()""")
        print("migrate", m)
        if m["past"] != [11, 11] or m["on"] != [10, -1] or m["before"] != [9, 9] or m["twice"] != 11: bad.append(f"migrate {m}")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
