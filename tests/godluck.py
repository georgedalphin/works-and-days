"""Dec 31: a god's uncommon-or-rarer creature within 6 squares, with that god's favor +4: an hour of their luck (checks a
step easier, like the dolphins), unannounced, with a quiet sign of the god's own. Below +4, nothing; Common, nothing."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; G.data.clock=3; 0")
        await visit(pg, 2, 1, "{terrain:2,special:false,feature:'Forest',cleared:[]}", ""); await pg.wait_for_timeout(2500)
        await pg.evaluate(f"(()=>{{ window.__signs=[]; const o=SOUND.godSign.bind(SOUND); SOUND.godSign=(g)=>{{ window.__signs.push(g); o(g); }}; }})()")
        async def near(kind, fav_god, fav):
            return await pg.evaluate(f"""(async ()=>{{ const s={Wd}; G.data.godLuck=undefined; G.data.favor['{fav_god}']={fav}; G.data.favorPts['{fav_god}']=0;
              const w0 = wkNow(); const a=s.makeCreatureAt('{kind}', s.player.x+60, s.player.y); a.state='idle'; a.appeased=true; s.godLuckT=0;
              await new Promise(r=>setTimeout(r,1500)); const w1 = wkNow(); const out=[w0, w1, G.data.godLuck ? G.data.godLuck.god : null, window.__signs.slice()];
              a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); window.__signs.length=0; return out; }})()""")
        r1 = await near("owl", "Athena", 6); print(" owl, Athena +6:", r1)
        if not (r1[1] == r1[0] - 1 and r1[2] == "Athena" and r1[3] == ["Athena"]): bad.append("no luck from Athena's owl")
        r2 = await near("owl", "Athena", 2); print(" owl, Athena +2:", r2)
        if r2[2] or r2[3]: bad.append("luck below +4")
        r3 = await near("deer", "Artemis", 8); print(" deer (Common), Artemis +8:", r3)
        if r3[2]: bad.append("luck from a common beast")
        r4 = await near("lion", "Zeus", 5); print(" lion, Zeus +5:", r4)
        if r4[2] != "Zeus": bad.append("no luck from Zeus' lion")
        hrs = await pg.evaluate("G.data.godLuck.until - G.absHour"); print(" lasts (hours):", round(hrs, 2))
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
