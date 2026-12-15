"""Wounds and wear (Dec 15): a night heals 1; food is mostly Energy, a few dishes mend; the salve and the kit heal.
Tools, weapons, armor and footwear wear hidden, show it at 60% and 20% (icon frames #1, #2), break at 0 and are gone;
mending at the right station (Techne). Shot wear_looks.png: each thing new, rough, nearly worn out."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
SC = "game.scene.getScenes(true).find(s=>s.goTo)"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        # --- healing
        r = await pg.evaluate("(()=>{ G.data.vitality = 5; G.data.fatigue = 50; G.data.weather='clear'; G.data.nextWeather='clear'; G.data.forecast=[]; G.data.clock = G.daylight + 3; const n = G.sleep(false,false); return [G.data.vitality, Math.round(G.data.fatigue), n.healed]; })()")
        print("after a night from 5 Vitality:", r);
        if r[0] != 6: bad.append(f"night healed {r[0]-5}")
        for dish in ["meal_Oikos", "dish_tisane", "Bread"]:
            t = await pg.evaluate(f"(()=>{{ G.data.vitality = 5; G.data.fatigue = 80; G.data.slots[9] = {{ id:'{dish}', qty:1 }}; G.data.selected = 9; const v=G.data.vitality, f=G.data.fatigue; eatHeld(); return [G.data.vitality - v, Math.round(f - G.data.fatigue), window._log.slice(-1)[0]]; }})()")
            print(f" eat {dish}: Vitality +{t[0]}, Energy +{t[1]} | {t[2][:120]}")
            if dish == "dish_tisane" and t[0] < 3: bad.append("tisane didn't mend")
            if dish == "meal_Oikos" and t[0] != 0: bad.append("plain dish healed")
        # --- wear: looks, breaking
        print("frames:", await pg.evaluate("['hoe','hoe#1','hoe#2','Cuirass#2','Boots#1','bow#2'].map(f=>game.textures.get('items').has(f))"))
        looks = await pg.evaluate("(()=>{ const s=G.data.slots, i=s.findIndex(x=>x&&x.id==='hoe'); G.data.selected=i; const out=[]; for (const w of [100,65,55,15]) { s[i].w = w; const u=game.scene.getScene('UI'); u.fillSlot(u.hotbar[i], i); out.push(w+':'+u.hotbar[i].icon.frame.name); } delete s[i].w; return out.join(' '); })()")
        print("hotbar hoe frame by wear:", looks)
        uses = await pg.evaluate("(()=>{ G.data.tools.hoe = 2; const s=G.data.slots, i=s.findIndex(x=>x&&x.id==='hoe'); G.data.selected=i; let n=0; const seen=[]; while (s[i] && s[i].id==='hoe' && n < 5000) { G.wearHeld(); n++; const l = s[i]?.w; if (l !== undefined && l <= 60 && !seen[1]) seen[1]=n; if (l !== undefined && l <= 20 && !seen[2]) seen[2]=n; } return [n, seen[1], seen[2], G.count('hoe'), G.data.tools.hoe ?? 'reset', window._log.slice(-1)[0]]; })()")
        print("hoe (reworked): uses to rough / worn / broken:", uses[1], uses[2], uses[0], "| left", uses[3], "| level", uses[4], "|", uses[5])
        if uses[3] != 0 or uses[4] != "reset": bad.append("hoe didn't break cleanly")
        # armor and boots
        ar = await pg.evaluate("(()=>{ G.addItem('Cuirass',1); G.wear('Cuirass'); G.addItem('Boots',1); G.wear('Boots'); let n=0; while (Object.values(G.data.worn).includes('Cuirass') && n<500) { landBlowTest(); n++; } let m=0; while (G.data.worn.feet==='Boots' && m<1000) { G.wearWorn('feet', 0.5); m++; } return [n, m, window._log.slice(-2).join(' | ')]; })()".replace("landBlowTest()", "G.wearWorn(Object.keys(G.data.worn).find(k=>G.data.worn[k]==='Cuirass'), 1.2)"))
        print("cuirass lasted", ar[0], "blows; boots", ar[1], "stadia |", ar[2][:200])
        # blows through landBlow wear what covers
        lb = await pg.evaluate("(()=>{ G.addItem('Kynee',1); G.wear('Kynee'); for (let i=0;i<60;i++) landBlow(5); return [G.data.worn.head, G.data.wornW?.head]; })()")
        print("helmet after 60 blows anywhere:", lb)
        # carried wear survives wearing and taking off, and the ground
        cw = await pg.evaluate(f"(()=>{{ G.addItem('Sandals',1,undefined,42); G.wear('Sandals'); const a=G.data.wornW.feet; G.unwear('feet'); const s=G.data.slots.find(x=>x&&x.id==='Sandals'); const sc={SC}; sc.leaveOnGround('Sandals',1,undefined,sc.player.x+40,sc.player.y,s.w); const d=(G.data.dropped[sc.groundKey()]||[]).slice(-1)[0]; return [a, s.w, d && d.w, sc.pickups.slice(-1)[0].w]; }})()")
        print("sandals wear: worn", cw[0], "| back in pack", cw[1], "| on the ground", cw[2], cw[3])
        if not (cw[0] == 42 and cw[1] == 42 and cw[2] == 42): bad.append("wear lost in moves")
        # mending at the forge
        await pg.evaluate("G.addItem('axe',1); (()=>{ const s=G.data.slots.find(x=>x&&x.id==='axe'); s.w = 30; })(); G.addItem('Copper',5); G.addItem('Wood',5); window.CRAFT_SURE = true; 0")
        rows = await pg.evaluate(f"(()=>{{ const u={U}; return UIScene.mendRows('forge').map(r=>r.label + ' <- ' + r.needs.map(n=>n.join(' ')).join(', ')).join(' | '); }})()")
        print("forge mend rows:", rows)
        if "Mend your bronze axe" not in rows: bad.append("no mend row")
        m = await pg.evaluate(f"(()=>{{ const u={U}; u.openCraft('forge'); const r=UIScene.mendRows('forge').find(r=>r.label.includes('axe')); u.makeRecipe(r); u.closeCraft(); const s=G.data.slots.find(x=>x&&x.id==='axe'); return [s.w ?? 'new', window._log.slice(-1)[0]]; }})()")
        print("mended:", m)
        if m[0] != "new": bad.append("mend failed")
        await pg.evaluate("window.CRAFT_SURE = false; G.data.aretai.Techne = -20; (()=>{ const s=G.data.slots.find(x=>x&&x.id==='axe'); s.w = 15; })(); 0")
        m2 = await pg.evaluate(f"(()=>{{ const u={U}; u.openCraft('forge'); const r=UIScene.mendRows('forge').find(r=>r.label.includes('axe')); const c0=G.count('Copper'); u.makeRecipe(r); u.closeCraft(); const s=G.data.slots.find(x=>x&&x.id==='axe'); return [s.w, c0 - G.count('Copper'), window._log.slice(-1)[0]]; }})()")
        print("failed mend:", m2)
        print("workbench rows (bow):", await pg.evaluate("(()=>{ G.addItem('bow',1,undefined,50); return UIScene.mendRows('workbench').map(r=>r.label).join(' | '); })()"))
        # the looks, side by side
        await pg.evaluate(f"""(()=>{{ const u={U}; const ids=['hoe','axe','mattock','sickle','spear','sword','bow','Sling','rod','Crook','Club','Kopis','Kynee','TuskHelm','Corinthian','Cuirass','Linothorax','Aspis','Pelte','Greaves','Sandals','Boots'].filter(id=>u.textures.get('items').has(id+'#1'));
          const g=u.add.container(0,0).setDepth(999); g.add(u.add.rectangle(0,0,960,640,0x1f1712).setOrigin(0,0));
          ids.forEach((id,k)=>{{ const x=40+(k%11)*82, y=40+Math.floor(k/11)*260; ['', '#1', '#2'].forEach((f,j)=>g.add(u.add.image(x+24, y+24+j*72, 'items', id+f).setScale(4))); g.add(u.add.text(x, y+230, id, {{fontSize:'11px', color:'#f2e6c9'}})); }}); window.__g=g; }})()""")
        await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/wear_looks.png"); await pg.evaluate("window.__g.destroy(); 0")
        print("ERRORS:", errs[:4]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
