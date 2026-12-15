"""Hamartia balance: the everyday ways a new player keeps each day-flaw quiet (Love Thirst, Glory Hunger, Wanderlust, Vengeful Persistence)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
SET = "(n)=>{ G.data.birth.hamartia=[n, '']; G.data.flaw={day:{love:-1,pray:G.dayNumber,kleos:-1,fight:G.dayNumber,far:G.dayNumber,mind:G.dayNumber},labor:[G.dayNumber,0],weak:null}; G.data.clock=G.daylight*0.6; }"
def case(name, act):
    return f"""(()=>{{ setFlaw({name!r}); {Wd}.thaumTick(); const w=G.data.flaw.weak ? G.data.flaw.weak.why : null; {act}; {Wd}.thaumTick(); return [w, G.data.flaw.weak ? 'STILL' : 'mended']; }})()"""
CASES = [
  ("Love Thirst", "chat with an acquaintance (rel 1)", "G.data.npc[V]={...(G.data.npc[V]||{}),rel:1}; G.note('chat:'+V)"),
  ("Love Thirst", "chat with a friend (rel 4)", "G.data.npc[V]={...(G.data.npc[V]||{}),rel:4}; G.note('chat:'+V)"),
  ("Love Thirst", "a warm talk with anyone", "const r=Math.random; Math.random=()=>0; chatWarmth(1); Math.random=r"),
  ("Love Thirst", "a liked gift", "giftCharm(2)"),
  ("Love Thirst", "a merely okay gift", "giftCharm(1)"),
  ("Glory Hunger", "deeds told", "G.note('praise')"),
  ("Glory Hunger", "an errand done", "G.note('errand')"),
  ("Glory Hunger", "Kleos earned", "G.earn('Kleos',1,'a test')"),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate(f"window.setFlaw={SET}; window.V=Object.keys(VILLAGERS)[0]; 0")
        for name, what, act in CASES:
            r = await pg.evaluate(case(name, act))
            print(f"{name:14} {what:36} weak: {r[0]!s:40} -> {r[1]}")
        # Wanderlust: weak after 4 days without 2 stadia; 3 days is fine.
        print("wander 3 days:", await pg.evaluate(f"(()=>{{ const wx=G.data.wx,wy=G.data.wy; G.data.wx=G.data.wy=0; setFlaw('Wanderlust'); G.data.flaw.day.far=G.dayNumber-3; {Wd}.thaumTick(); return !!G.data.flaw.weak; }})()"))
        print("wander 4 days, then 2 stadia out:", await pg.evaluate(f"(()=>{{ G.data.wx=G.data.wy=0; setFlaw('Wanderlust'); G.data.flaw.day.far=G.dayNumber-4; {Wd}.thaumTick(); const a=!!G.data.flaw.weak; G.data.wx=2; {Wd}.thaumTick(); return [a, !!G.data.flaw.weak]; }})()"))
        # Vengeful: the grudge dulls after three dawns.
        print("vengeful:", await pg.evaluate(f"""(()=>{{ setFlaw('Vengeful Persistence'); G.data.flaw.foe='wolf'; G.note('escaped'); const out=[!!G.data.flaw.weak];
          for (let i=0;i<3;i++) {{ G.data.scene='Wild'; G.sleep(false,true); out.push(!!G.data.flaw.weak); }} return out; }})()"""))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
