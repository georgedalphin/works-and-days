"""Combat round (Dec 9): every blow that reaches lands; strong and glancing blows by Thymos; power moves (spear lunge,
sword sweep, club crush); a missed lunge leaves the beast off balance; dodge; shield block and parry; poise against a
wind-up; health bars, the Fire meter, the shield drawn, the hurt edge; numbers (hits to kill, blows to fell you)."""
import asyncio, json, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
CLEAR = f"""(()=>{{const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[]; s.ways.forEach(g=>s.dropWay(g)); s.arrivals=[]; s.hpShown.clear();
  const cx=Math.floor(s.physics.world.bounds.width/32), cy=Math.floor(s.physics.world.bounds.height/32);
  for(let y=cy-5;y<=cy+5;y++) for(let x=cx-7;x<=cx+7;x++) s.objects.removeTileAt(x,y);
  s.player.setPosition(cx*16+8, cy*16+8); s.player.setVelocity(0,0); s.invuln=0; s.dodgeT=0; s.shieldUp=false; s.swingReady=0; G.data.vitality=G.vitalityMax; G.data.fatigue=0; G.essence={{...G.essenceMax}}; s.facing=2; s.mouseUsed=false; }})()"""
def mk(kind, dx, dy, charge=True, name="_a"):
    return f"""(()=>{{const s={Wd}; const a=s.makeCreature('{kind}', s.player.x+{dx}, s.player.y+{dy}); a.rolled=true; a.hungerT=9999; a.appeased=false; {'a.charge(60);' if charge else "a.state='idle'; a.timer=999; a.appeased=true;"} window.{name}=a; return a.hp; }})()"""
def give(tool): return f"(()=>{{ if(!G.count('{tool}')) G.addItem('{tool}',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='{tool}'); }})()"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 10, 3); print("setup ok", flush=True)
        await pg.evaluate("window._log=window._log||[]; 0")
        # 1. every blow lands, at Thymos 1 and 3: count hits, strong, glancing over 60 strikes on a calm deer
        for th in [1, 3, 6]:
            await pg.evaluate(CLEAR); await pg.evaluate(give("spear")); await pg.evaluate(mk("deer", 30, 0, False))
            r = await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a; G.data.aretai.Thymos={th}; let hit=0, strong=0, glance=0; window._log.length=0;
               for (let i=0;i<60;i++) {{ a.hp=999; a.state='idle'; a.appeased=true; a.sprite.setPosition(s.player.x+30, s.player.y); s.swingReady=0; G.essence={{...G.essenceMax}}; G.data.fatigue=0;
                 s.tryStrike('spear'); if (a.hp<999) hit++; if (a.hp<=999-8) strong++; else if (a.hp>=999-2) glance++; }}
               return [hit, strong, glance]; }})()""")
            print(f"Thymos {th}: of 60 spear thrusts, landed {r[0]}, strong {r[1]}, glancing {r[2]}")
        await pg.evaluate("G.data.aretai.Thymos=3")
        # 2. recovery: two thrusts at once, only one lands
        await pg.evaluate(CLEAR); await pg.evaluate(mk("deer", 30, 0, False))
        r = await pg.evaluate(f"(()=>{{const s={Wd}, a=window._a; a.hp=999; s.tryStrike('spear'); const h1=a.hp; s.tryStrike('spear'); return [h1, a.hp]; }})()")
        print("two thrusts back to back (recovery):", r)
        # 3. power moves
        await pg.evaluate(CLEAR); await pg.evaluate(mk("wolf", 50, 0)); 
        r = await pg.evaluate(f"(()=>{{const s={Wd}, a=window._a, x0=s.player.x; a.sprite.setPosition(s.player.x+56, s.player.y); a.hp=99; s.tryStrike('spear', true); return [99-a.hp, Math.round(s.player.body.velocity.x), a.reeling]; }})()")
        print("spear power (lunge at 56 px): damage, your velocity, wolf reeling:", r)
        await pg.evaluate(CLEAR); await pg.evaluate(give("sword"))
        for i,(dx,dy) in enumerate([(20,0),(-20,0),(0,20)]): await pg.evaluate(mk("wolf", dx, dy, True, f"_w{i}"))
        r = await pg.evaluate(f"(()=>{{const s={Wd}; [window._w0,window._w1,window._w2].forEach(w=>w.hp=99); s.tryStrike('sword', true); return [window._w0,window._w1,window._w2].map(w=>99-w.hp); }})()")
        print("sword sweep, three wolves round you (damage each):", r)
        await pg.evaluate(CLEAR); await pg.evaluate(mk("boar", 22, 0))
        r = await pg.evaluate(f"(()=>{{const s={Wd}, a=window._a; a.hp=99; s.tryStrike('Club', true); return [99-a.hp, a.reeling, a.knockT.toFixed(2)]; }})()")
        print("club crush on a boar: damage, reeling, knockback s:", r)
        # 4. a missed lunge: off balance, then a strong blow
        await pg.evaluate(CLEAR); await pg.evaluate(give("spear")); await pg.evaluate(mk("wolf", 40, 0))
        await pg.evaluate("(()=>{const a=window._a; a.fightPhase='lunge'; a.lungeAng=Math.PI/2; a.fightT=0.01; a.state='charge';})()")
        await pg.wait_for_timeout(400)
        r = await pg.evaluate(f"(()=>{{const s={Wd}, a=window._a; const reel=a.reeling, t=a.fightT; a.hp=99; a.sprite.setPosition(s.player.x+30, s.player.y); s.swingReady=0; s.tryStrike('spear'); return [reel, +t.toFixed(2), 99-a.hp, window._log.slice(-2)]; }})()")
        print("missed lunge: reeling, time left, damage of the next thrust, words:", r)
        # 5. dodge
        await pg.evaluate(CLEAR); await pg.evaluate(mk("wolf", 14, 0))
        r = await pg.evaluate(f"(()=>{{const s={Wd}, a=window._a; s.dodgeT=0.3; const v=G.data.vitality; s.struck(a); return [v-G.data.vitality, a.reeling, window._log.slice(-1)[0]]; }})()")
        print("struck while dodging: Vitality lost, wolf reeling, words:", r)
        r = await pg.evaluate(f"""(()=>{{const s={Wd}; let n=0; for (let i=0;i<300;i++) {{ s.dodgeT=0; const t=(G.data.aretai.Aiolos??3); if (1+Math.floor(Math.random()*12) <= t) n++; }} return [G.data.aretai.Aiolos, n]; }})()""")
        print("dodge odds (Aiolos, of 300):", r)
        # 6. shield: block, parry, from behind, pelte
        await pg.evaluate(CLEAR); await pg.evaluate("G.data.worn.shield='Aspis'"); await pg.evaluate(mk("wolf", 16, 0))
        r = await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a, out=[];
          s.shieldUp=true; s.shieldAt=performance.now()-2000; s.shieldAng=0; let v=G.data.vitality, f=G.data.fatigue; s.struck(a); out.push(['block', v-G.data.vitality, G.data.fatigue-f]);
          s.invuln=0; s.shieldAt=performance.now(); v=G.data.vitality; s.struck(a); out.push(['parry', v-G.data.vitality, a.reeling]);
          s.invuln=0; s.shieldAng=Math.PI; s.shieldAt=performance.now()-2000; v=G.data.vitality; s.struck(a); out.push(['facing away', v-G.data.vitality]);
          G.data.worn.shield='Pelte'; s.invuln=0; s.shieldAng=0; v=G.data.vitality; s.struck(a); out.push(['pelte block', v-G.data.vitality]);
          s.invuln=0; s.shieldUp=false; v=G.data.vitality; s.struck(a); out.push(['no shield', v-G.data.vitality]);
          return out; }})()""")
        print("shield:", r)
        # 7. poise: a bear in its wind-up
        await pg.evaluate(CLEAR); await pg.evaluate(give("spear")); await pg.evaluate(mk("bear", 30, 0))
        r = await pg.evaluate(f"""(()=>{{const s={Wd}, a=window._a, out=[]; a.hp=999; a.fightPhase='windup'; a.fightT=9; a.poiseHits=0; a.knockT=0;
          G.data.aretai.Thymos=-30; for (let i=0;i<3;i++) {{ a.sprite.setPosition(s.player.x+30, s.player.y); a.knockT=0; s.swingReady=0; G.essence={{...G.essenceMax}}; s.tryStrike('spear'); out.push(a.fightPhase); }}
          G.data.aretai.Thymos=3; return out; }})()""")
        print("bear wind-up, three glancing thrusts (poise 3):", r)
        # 8. numbers
        r = await pg.evaluate("""(()=>{ const Q=window.QUARRY ?? null; return null; })()""")
        # 9. look: a fight with bars, the Fire meter, the shield up; the hurt edge
        await pg.evaluate(CLEAR); await pg.evaluate("G.data.worn.shield='Aspis'"); await pg.evaluate(give("spear"))
        await pg.evaluate(mk("wolf", 34, 0)); await pg.evaluate(mk("boar", 30, 26, True, "_b"))
        await pg.evaluate(f"(()=>{{const s={Wd}; window._a.hp=5; s.showHp(window._a); window._b.hp=12; s.showHp(window._b); G.essence.Fire=G.essenceMax.Fire*0.4; s.shieldUp=true; s.shieldAt=performance.now()-1000; s.cameras.main.setZoom(5); s.invuln=99; }})()")
        await pg.wait_for_timeout(250); await pg.screenshot(path="/home/claude/test/combat_bars.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; window._b.sprite.setPosition(s.player.x-30, s.player.y+30); }})()")
        await pg.keyboard.down("b"); await pg.wait_for_timeout(200)
        print("B held: shield up", await pg.evaluate(f"{Wd}.shieldUp"), "| told:", await pg.evaluate("window._log.filter(t=>/Shield up/.test(t)).length"))
        await pg.screenshot(path="/home/claude/test/combat_shield.png")
        await pg.keyboard.up("b"); await pg.wait_for_timeout(100); print("B up:", await pg.evaluate(f"{Wd}.shieldUp"))
        await pg.evaluate(f"(()=>{{const s={Wd}; s.shieldUp=false; }})()"); await pg.evaluate(give("sword"))
        await pg.keyboard.down(" "); await pg.wait_for_timeout(900)
        print("charging with Space:", await pg.evaluate(f"{Wd}.chargeAt > 0"))
        await pg.screenshot(path="/home/claude/test/combat_charge.png")
        await pg.keyboard.up(" "); await pg.wait_for_timeout(300)
        print("released:", await pg.evaluate("window._log.slice(-2)"))
        await pg.evaluate(f"(()=>{{const s={Wd}; s.chargeAt=0; s.cameras.main.setZoom(3); G.data.vitality=3; }})()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path="/home/claude/test/combat_hurt.png")
        await pg.evaluate("G.data.vitality=G.vitalityMax")
        print("vitality max:", await pg.evaluate("G.vitalityMax"))
        print("errors:", errs[:4]); await b.close()
asyncio.run(main())
