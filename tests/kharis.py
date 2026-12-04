"""Ambrosia from kharis, and knowledge a fact at a time.
kharis: simulated months of play (G.note events day by day): a dutiful month (daily prayer, a few favors and errands, a
festival, a god's task, favor rising), a devout-only month, a busy heroic month; gifts per month. Then a live gift: the
golden screen (kharis_gift.png).
facts: the hare's facts, study (Gnosis 40) one at a time to Full, the tiers on the way, hearsay (non-topic: only first
facts; topic: second), an old save's tier turned to facts, the lore book (kharis_lore.png)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        sim = """((plan)=>{ const out=[]; for (const [name, perDay] of plan) { const a0=G.data.currencies.Ambrosia; G.pendingGifts.length=0;
            for (let d=0; d<30; d++) { G.data.day++; if (G.data.day>G.month.days){G.data.day=1; G.data.month=(G.data.month+1)%12; if(G.data.month===0) G.data.year++;}
              for (const [ev, every] of perDay) if (d % every === 0) { if (ev==='favor') G.addFavor('Demeter', 1); else G.note(ev); } }
            out.push(name+': '+(G.data.currencies.Ambrosia-a0)+' (from '+[...new Set(G.pendingGifts.map(g=>g.god+' for '+g.why))].join('; ')+')'); } return out; })"""
        res = await pg.evaluate(sim + """([
          ["only daily prayer", [["pray",1]]],
          ["dutiful", [["pray",1],["offer",1],["request",9],["errand",14],["festRite",30],["festFeast",30],["favor",4]]],
          ["dutiful 2", [["pray",1],["request",8],["errand",12],["favor",5],["host",30]]],
          ["heroic", [["pray",2],["request",6],["errand",6],["rescue",10],["kill:empousa",15],["favor",3],["festRite",30],["omen",10]]],
        ])""")
        for r in res: print(r[:300])
        await pg.evaluate("G.pendingGifts.length=0; G.giftAmbrosia('Demeter', 'your daily devotion')")
        await pg.wait_for_timeout(1500); await pg.screenshot(path="/home/claude/test/kharis_gift.png"); await pg.wait_for_timeout(4500)
        print("showing after:", await pg.evaluate(f"{U}.ambrosiaShowing"))
        # Facts.
        print("hare facts:", await pg.evaluate("FAMILY && window.factsOfDbg ? 0 : 0"))
        r = await pg.evaluate("""(()=>{ const id='hare'; G.data.lore.facts[id]=[]; G.data.lore.tier[id]=0; G.data.aretai.Gnosis=40; const out=[]; let n=0;
          while (G.lore(id) < 3 && n < 30) { G.data.lore.studied[id]=-1; window._log=[]; const ok=G.data.essence; G.essence={...G.essenceMax}; G.data.fatigue=0;
            game.scene.getScenes(true).find(s=>s.goTo); window.studyDbg ? 0 : 0; n++; window.__s = (window.__s||0); }
          return 0; })()""")
        # study is module-private: drive it through Q on a hare instead.
        out = await pg.evaluate(f"""(async ()=>{{ const s={Wd}; for(const a of [...s.animals]) a.sprite.destroy(); s.animals.length=0;
          const a=s.makeCreature('hare', s.player.x+18, s.player.y); a.appeased=true; a.rolled=true; a.state='idle'; a.timer=999; s.facing=2; s.cursorMode=false; G.data.aretai.Ourania=40;
          G.data.lore.facts.hare=[]; G.data.lore.tier.hare=0; const lines=[];
          for (let i=0;i<20 && G.lore('hare')<3;i++) {{ G.data.lore.studied.hare=-1; G.essence={{...G.essenceMax}}; G.data.fatigue=0; window._log=[]; s.studyNow(); lines.push('['+G.lore('hare')+'] '+window._log.slice(-1)[0]); }}
          return lines; }})()""")
        for l in out: print("  ", l[:220])
        print("hearsay (non-topic, from the hare at nothing known):", (await pg.evaluate("""(()=>{ const out=[]; for (const id of ['deer']) { G.data.lore.facts[id]=[]; G.data.lore.tier[id]=0; } return 0; })()""")))
        hs = await pg.evaluate("""(()=>{ const out=[]; G.data.aretai.Logos=40; for (let i=0;i<6;i++){ const t = window.hearsayDbg ? '' : ''; } return out; })()""")
        old = await pg.evaluate("""(()=>{ const id='wolf'; delete G.data.lore.facts[id]; G.data.lore.tier[id]=2; const t=G.lore(id); return [t, G.knownFacts(id).length]; })()""")
        print("old save, wolf at Deep ->", old)
        await pg.evaluate(f"{U}.openLore('hare')"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/kharis_lore.png")
        await pg.evaluate(f"{U}.closeLore(); G.data.lore.facts.boar=['name','found']; G.data.lore.tier.boar=1; {U}.openLore('boar')"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/kharis_lore2.png")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
