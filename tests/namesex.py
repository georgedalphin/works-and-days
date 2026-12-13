# Names fit sex: across 40 worlds, every village household member's name is from the right list (men, women, boys,
# girls); and a person reusing an id (v0a in a new world, the theater's benches the next day) gets their own figure,
# not the one drawn for whoever had the id before.
import asyncio, sys, re
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
src = open("src/folk.ts").read()
L = {k: re.findall(r'"([^"]+)"', re.search(rf"export const {k} = \[([^\]]*)\]", src).group(1)) for k in ["MEN", "WOMEN", "BOYS", "GIRLS"]}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        people = await pg.evaluate("""(()=>{ const s0=G.data.seed, out=[]; for (let k=0;k<40;k++) { G.data.seed = (s0 ^ (k*7919+13)) >>> 0;
            for (const c of villageCallers()) if (!c.villager) out.push([c.name, c.folk.female, c.folk.age]); } G.data.seed=s0; return out; })()""")
        bad = [x for x in people if x[0] not in (L["GIRLS"] if x[2] == "child" and x[1] else L["BOYS"] if x[2] == "child" else L["WOMEN"] if x[1] else L["MEN"])]
        kids = [x for x in people if x[2] == "child"]
        print(f"{len(people)} villagers in 40 worlds ({len(kids)} children): mismatched names {bad[:5]} ({len(bad)})")
        print("girls named:", sorted({x[0] for x in kids if x[1]})); print("boys named:", sorted({x[0] for x in kids if not x[1]}))
        # one id, two people: a bearded man, then a woman
        r = await pg.evaluate("""(()=>{ const s=game.scene.getScene('Wild'); const W=s.ways?.[0]?.people?.[0]?.constructor ?? null;
            const man={id:'v0a', name:'Kimon', age:'adult', female:false, look:{tunic:'#b0412f',hair:'#2a1d14',skin:'#a8744a'}, extras:{beard:true}};
            const woman={id:'v0a', name:'Gorgo', age:'adult', female:true, look:{tunic:'#7a3a6a',hair:'#8a4a2a',skin:'#e0b08a'}, extras:{long:true}};
            return [folkTexKey(man.id, man.look, man.extras), folkTexKey(woman.id, woman.look, woman.extras)]; })()""")
        print("texture keys for the same id:", r, "distinct:", r[0] != r[1])
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
