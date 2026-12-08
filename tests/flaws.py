"""Hamartia and Astheneia: each flaw's trigger and mend, the -1 on checks, slower Essence, the HUD (shot), the P sheet, and the bodily weaknesses."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
SET = "(n)=>{ G.data.birth.hamartia=[n, '']; G.data.flaw={day:{love:G.dayNumber,pray:G.dayNumber,kleos:G.dayNumber,fight:G.dayNumber,far:G.dayNumber,mind:G.dayNumber},labor:[G.dayNumber,0],weak:null}; }"
CASES = [
  ("Love Thirst", "G.data.clock=G.daylight*0.6", "G.note('love')"),
  ("Unyielding Honor", "G.note('dishonor')", "G.note('honor')"),
  ("Ancestral Burden", "G.note('dead')", "G.note('graveOffer')"),
  ("Fatal Curiosity", "G.note('unexplored')", "G.note('landmark')"),
  ("Vengeful Persistence", "G.data.flaw.foe='wolf'; G.note('escaped')", "G.note('kill:wolf')"),
  ("Intellectual Pride", "G.note('studyFail')", "G.note('study')"),
  ("Legal Rigidity", "G.note('crime')", "G.note('justice')"),
  ("Far-Sightedness", "G.data.flaw.labor=[G.dayNumber,45]; G.data.flaw.day.mind=-1", "G.note('explore')"),
  ("Oracular Dependence", "G.data.clock=G.daylight*0.6; G.data.flaw.day.pray=-1", "G.note('pray')"),
  ("Wanderlust", "G.data.flaw.day.far=G.dayNumber-4", "G.note('far')"),
  ("Battle Ecstasy", "G.data.flaw.day.fight=G.dayNumber-5", "G.note('fight')"),
  ("Glory Hunger", "G.data.clock=G.daylight*0.6; G.data.flaw.day.kleos=-1", "G.earn('Kleos',1,'a test')"),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"window.setFlaw={SET}; 0")
        for name, hurt, mend in CASES:
            r = await pg.evaluate(f"""(()=>{{ setFlaw({name!r}); G.data.clock=3; window._log=[]; {hurt}; {Wd}.thaumTick(); const w=G.data.flaw.weak ? G.data.flaw.weak.why : null; {mend}; {Wd}.thaumTick(); return [w, G.data.flaw.weak ? 'STILL' : 'mended']; }})()""")
            print(f"{name:22} weak: {r[0]!s:60} -> {r[1]}")
        # Dawn mends a day flaw; the effects while weak.
        print("dawn:", await pg.evaluate(f"(()=>{{ setFlaw('Unyielding Honor'); G.note('dishonor'); G.data.scene='Wild'; G.sleep(false,true); return G.data.flaw.weak; }})()"))
        print("checks -1:", await pg.evaluate(f"(()=>{{ G.data.aretai.Kardia=6; setFlaw('Unyielding Honor'); const a=kardiaCheck(0).need; G.note('dishonor'); const b=kardiaCheck(0).need; const c=UIScene.cookSkill(); G.note('honor'); return [a,b,c,UIScene.cookSkill()]; }})()"))
        await pg.evaluate(f"setFlaw('Glory Hunger'); G.data.clock=G.daylight*0.6; G.data.flaw.day.kleos=-1; {Wd}.thaumTick()"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="/home/claude/test/flaw_hud.png")
        await pg.keyboard.press("p"); await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/flaw_sheet.png"); await pg.keyboard.press("p")
        # Astheneia.
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}; G.data.clock=3; G.data.flaw.weak=null; const out=[];
          const w=s.makeCreature('wolf', s.player.x+12, s.player.y);
          G.data.birth.astheneia=['Coin and blades','']; G.data.silver=50; s.invuln=0; let v=G.data.vitality=20; s.struck(w); out.push(['wolf bite, coin', v-G.data.vitality]);
          G.data.weather='rain'; G.data.birth.astheneia=['Rain and arrows','']; s.invuln=0; v=G.data.vitality=20; s.arrowAtYou(s.player.x, s.player.y+4, w); out.push(['arrow in rain', v-G.data.vitality]);
          G.data.weather='clear'; s.invuln=0; v=G.data.vitality=20; s.arrowAtYou(s.player.x, s.player.y+4, w); out.push(['arrow, clear', v-G.data.vitality]);
          G.data.birth.astheneia=['Fire in armor','']; G.data.worn.armor='Linothorax'; v=G.data.vitality=20; s.harm(3,'test','lightning',true); out.push(['lightning in armor', v-G.data.vitality]);
          return out; }})()""")
        print("astheneia:", r)
        print("foe remembered:", await pg.evaluate("G.data.flaw.foe"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
