# The Core Rules' Terrain Zones as places (places.ts): every place's data checked (items, prop textures, beasts,
# monsters, gods, huts); the d12 roll's share of specials; then a sample visited (forced rec.feature on fresh screens):
# its sight line, props, finds, targets, and the rest / drink / scry actions. Shots places_<name>.png.
import asyncio, sys, re
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
SAMPLE = sys.argv[1:] or ["Mirror pool", "Shaded grove", "Hunter's shrine", "Farmhouse", "Prospector's camp", "Marble quarry", "Witch's hut", "Sunken ruin", "Harbor", "Salt works", "Buried city", "Oracle cave", "Nomad camp", "Bandit stronghold", "Giant's scatter", "Titan's remnant", "Musicians' glen"]
N = [20]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3)
        bad = await pg.evaluate("""(()=>{ const out=[]; const tex=new Set(game.textures.getTextureKeys()); const gods=new Set([...Object.values(window.WONDERS).map(()=>0)]);
          for (const [t,L] of Object.entries(window.PLACES)) for (const name of [...L.mundane, ...L.special]) {
            const d=window.LANDMARKS[name]; if (!d) { out.push(t+': no landmark '+name); continue; }
            for (const [it] of d.finds) if (!window.ITEMS[it]) out.push(name+': item '+it);
            for (const [it] of d.cache?.items||[]) if (!window.ITEMS[it]) out.push(name+': cache item '+it);
            for (const [k] of d.props) if (!tex.has(k) && !k.startsWith('v_')) out.push(name+': prop '+k);
            for (const g of d.dangers) { if (g.kind==='beast' && !window.SPECIES[g.species]) out.push(name+': species '+g.species); if (g.kind==='monster' && !window.MONSTERS[g.monster]) out.push(name+': monster '+g.monster); }
            if (d.hut && !window.HUT_KINDS.find(k=>k.id===d.hut)) out.push(name+': hut '+d.hut);
            if (d.god && !['Zeus','Hera','Poseidon','Demeter','Athena','Apollo','Artemis','Ares','Aphrodite','Hephaestus','Hermes','Dionysus','Hades','Hecate'].includes(d.god)) out.push(name+': god '+d.god);
          }
          const counts = Object.fromEntries(Object.entries(window.PLACES).map(([t,L])=>[t, L.mundane.length+'+'+L.special.length]));
          return JSON.stringify({bad: out, counts}); })()""")
        print("data:", bad)
        for name in SAMPLE:
            ter = await pg.evaluate(f"(()=>{{ for (const [t,L] of Object.entries(window.PLACES)) if ([...L.mundane,...L.special].includes({name!r})) return +t; }})()")
            N[0] += 1; k = f"{N[0]},5"
            await pg.evaluate(f"""(()=>{{ {U}.closeTalk(); G.data.screens['{k}']={{terrain:{ter},special:false,feature:{name!r},cleared:[]}}; window.WILDFOLK_PCT=0;
              G.data.wx={N[0]}; G.data.wy=5; G.data.entry='W'; G.data.scene='Wild'; G.data.clock=3; G.data.fatigue=40; game.scene.getScenes(true).find(s=>s.player).goTo('Wild'); }})()""")
            for _ in range(50):
                await pg.wait_for_timeout(500)
                if await pg.evaluate(f"{Wd}.key==='{k}' && !!{Wd}.player?.active"): break
            await pg.wait_for_timeout(1500)
            info = await pg.evaluate(f"""(()=>{{ const s={Wd}, lm=s.lm; if (!lm) return null; const T=s.targets.filter(t=>t.label).map(t=>t.label).filter(l=>!/^(Talk|Approach)/.test(l));
              return {{x:lm.x, y:lm.y, hut:s.rec.hut?.kind||null, farm:!!s.rec.farm, lair:s.rec.lair?.id||null, targets:T.slice(0,6)}} }})()""")
            log = await pg.evaluate("window._log.filter(l=>/^New land/.test(l)).slice(-1)[0] || ''")
            print(f"== {name} (land {ter}):", info, "|", re.sub(r".*Here: ", "Here: ", log)[:90])
            if not info: continue
            await pg.evaluate(f"(()=>{{ const c={Wd}.cameras.main; c.stopFollow(); c.centerOn({info['x']}*16+8, {info['y']}*16+8); }})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f"/home/claude/test/places_{re.sub('[^a-z]+','_',name.lower())}.png")
            await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.startFollow(s.player); }})()")
            for verb in ["Rest a while", "Drink, and fill", "Look into the"]:
                t = await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label && t.label.startsWith({verb!r})); if (!t) return null; G.data.aretai.Pneuma=12; t.act(); return window._log.slice(-1)[0]; }})()")
                if t: print("   ", verb, "->", t[:200])
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
