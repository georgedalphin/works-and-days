# Excellent work: a low Techne roll (d12 <= skill-4) makes an excellent piece: golden icon, twice the price,
# and +1 at its work (weapons +1 damage, tools a fifth less effort, armor +1 where it covers, furniture +1 comfort).
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        # find one recipe of each sort (not quality-rolled, not upgrades or dyes)
        kinds = await pg.evaluate("""(()=>{ const ok=r=>!r.quality&&!r.dye&&!r.upgrade; const R=window.RECIPES.filter(ok); const I=window.ITEMS;
          const pick=f=>{ const r=R.find(f); return r?r.out:null };
          return JSON.stringify({ tool: pick(r=>I[r.out]?.kind==='tool'&&r.out!=='bow'), armor: pick(r=>window.WEAR[r.out]?.cover), all: R.map(r=>r.out+(r.at?'@'+r.at:'')).join(' ') }); })()""")
        print("recipes:", kinds)
        def craft(rfilter, roll, techne=8):
            return pg.evaluate(f"""(()=>{{ const r=window.RECIPES.find(r=>!r.quality&&!r.dye&&!r.upgrade&&({rfilter}));
              G.data.slots=G.data.slots.map(()=>null); for (const [id,n] of r.needs) G.addItem(id, n); G.essence={{...G.essenceMax}}; G.data.fatigue=0;
              G.data.aretai.Techne={techne}; G.data.favor.Hephaestus=0; G.data.divine.charges.Hephaestus=0; window.CRAFT_ROLL={roll};
              window._log=[]; game.scene.getScene('UI').makeRecipe(r); const s=G.data.slots.find(s=>s&&s.id===r.out);
              return JSON.stringify({{out:r.out, q:s?.q, say:window._log.slice(-1)[0]}}); }})()""")
        print(" arrows, roll 1:", await craft("r.out==='Arrow'", 1))
        print(" bow, roll 1:", await craft("r.out==='bow'", 1))
        print(" armor, roll 1:", await craft("window.WEAR[r.out]?.cover", 1))
        print(" armor, roll 9:", await craft("window.WEAR[r.out]?.cover", 9))
        print(" tool, roll 1:", await craft("window.ITEMS[r.out]?.kind==='tool'&&r.out!=='bow'", 1))
        # tint on the slot
        await craft("window.WEAR[r.out]?.cover", 1); await asyncio.sleep(0.3)
        print(" golden tint:", await pg.evaluate("(()=>{ const ui=game.scene.getScene('UI'); const c=ui.hotbar.find(c=>c.icon&&c.icon.visible&&c.icon.isTinted); return c? c.icon.tintTopLeft.toString(16):'none' })()"))
        # price
        print(" price ordinary vs excellent:", await pg.evaluate("(()=>{ const id=G.data.slots.find(s=>s).id; const s=G.data.slots.find(s=>s); const ui=game.scene.getScene('UI'); return id+' value '+(window.ITEMS[id].value??0)+'; excellent name: '+(ui.itemName?.text||'') })()"))
        # tool effort
        res = await pg.evaluate("""(()=>{ const r=window.RECIPES.find(r=>!r.quality&&!r.dye&&!r.upgrade&&window.ITEMS[r.out]?.kind==='tool'&&r.out!=='bow'); const out={};
          for (const q of [undefined,3]) { G.data.slots=G.data.slots.map(()=>null); G.addItem(r.out,1,q); G.data.selected=G.data.slots.findIndex(s=>s);
            G.essence={...G.essenceMax}; const b={...G.essence}; G.data.fatigue=0; window.labor(4, 1, 'Kratos');
            out[q??'plain']=Object.keys(b).map(k=>(b[k]-G.essence[k]).toFixed(2)).filter(x=>x!=='0.00').join(',')+' fat '+G.data.fatigue.toFixed(2); }
          return r.out+': '+JSON.stringify(out); })()""")
        print(" tool effort:", res)
        # armor kept quality through wear/unwear
        res = await pg.evaluate("""(()=>{ const id=Object.keys(window.WEAR||{}).find(k=>window.WEAR[k].cover); if(!id) return 'no WEAR'; const sl=window.WEAR[id].slot;
          G.data.slots=G.data.slots.map(()=>null); G.addItem(id,1,3); G.data.selected=0; G.wear(id); const wq=JSON.stringify(G.data.wornQ);
          G.unwear(sl); const back=G.data.slots.find(s=>s&&s.id===id); return id+' worn q '+wq+'; back in pack q '+back?.q; })()""")
        print(" armor:", res)
        # furniture
        res = await pg.evaluate("""(()=>{ const c0=G.homeComfort; const id=(G.data.placed.find(p=>p.where==='house')||{}).id; if(!id) return 'no furniture placed: base '+c0;
          const p=G.data.placed.find(p=>p.where==='house'); p.q=3; const c1=G.homeComfort; delete p.q; return id+': '+c0+' -> '+c1; })()""")
        print(" comfort:", res)
        res = await pg.evaluate("""(()=>{ const c0=G.homeComfort; G.data.placed.push({id:'Table',where:'house',x:3,y:3},{id:'Rug',where:'house',x:5,y:5});
          const c1=G.homeComfort; for (const p of G.data.placed.slice(-2)) p.q=3; const c2=G.homeComfort; G.data.placed.splice(-2); return 'none '+c0+', table+rug '+c1+', both excellent '+c2; })()""")
        print(" comfort with furniture:", res)
        # rates
        for t in [5, 7, 9]:
            n = await pg.evaluate(f"""(()=>{{ delete window.CRAFT_ROLL; let ex=0; for (let i=0;i<300;i++) {{ const r=window.RECIPES.find(r=>!r.quality&&!r.dye&&!r.upgrade&&window.WEAR[r.out]?.cover);
              G.data.slots=G.data.slots.map(()=>null); for (const [id,n] of r.needs) G.addItem(id,n); G.essence={{...G.essenceMax}}; G.data.fatigue=0; G.data.aretai.Techne={t}; G.data.favor.Hephaestus=0;
              game.scene.getScene('UI').makeRecipe(r); if (G.data.slots.some(s=>s&&s.id===r.out&&s.q===3)) ex++; }} return ex; }})()""")
            print(f" Techne {t}: {n} of 300 excellent (expect about {max(0,t-4)*25})")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
