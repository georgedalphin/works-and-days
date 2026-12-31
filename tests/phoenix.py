"""Dec 31: the Phoenix. Very rare, far out in the Desolate Desert by day: it dazzles on first sight, scorches any who
crowd it, sheds a feather for incense (one a day), and struck down burns to ash and rises days later. The feather,
swallowed, burns half your Vitality and mends a Life Thread."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
DESERT = "{terrain:8,special:false,feature:'Desert',cleared:[]}"
SHOT = "/home/claude/test/"
async def log(pg, n=2): return await pg.evaluate(f"window._log.slice(-{n}).join(' | ').slice(0, 500)")
async def to(pg, dx, dy=0):
    await pg.evaluate(f"(()=>{{ const s={Wd}, f=s.tera.phoenix.img; s.player.setPosition(f.x+{dx}, f.y+{dy}); s.player.body.reset(f.x+{dx}, f.y+{dy}); }})()")
async def act(pg):
    return await pg.evaluate(f"(()=>{{ const s={Wd}, t=s.targets.find(t=>/Phoenix|ashes/.test(t.label)); if(!t) return null; const l=t.label; t.act(); return l; }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; window.NYMPH_PCT=0; window.WILDFOLK_PCT=0; G.data.weather='clear'; G.data.clock=5; G.data.vitality=G.vitalityMax; 0")
        # Natural spawn rules: never near home, never outside the desert.
        await pg.evaluate("window.PHOENIX_PCT=1; 0")
        await visit(pg, 2, 1, DESERT, ""); await pg.wait_for_timeout(1500)
        if await pg.evaluate(f"!!{Wd}.tera.phoenix"): bad.append("phoenix near home")
        await visit(pg, 9, 1, "{terrain:2,special:false,feature:'Forest',cleared:[]}", ""); await pg.wait_for_timeout(1500)
        if await pg.evaluate(f"!!{Wd}.tera.phoenix"): bad.append("phoenix in a forest")
        await visit(pg, 9, 2, DESERT, ""); await pg.wait_for_timeout(2000)
        has = await pg.evaluate(f"!!{Wd}.tera.phoenix"); print("far desert, PCT 1:", has)
        if not has: bad.append("no phoenix in the far desert")
        await pg.evaluate("window.PHOENIX_PCT=undefined; 0")
        # Sight: walk within 150.
        await to(pg, -100); await pg.wait_for_timeout(800)
        print(" first sight:", await log(pg, 2))
        if await pg.evaluate("G.lore('phoenix')") < 1: bad.append("no lore on sight")
        mv = await pg.evaluate(f"{Wd}.marvels().some(m=>m.id==='phoenix')"); print(" marvel:", mv)
        if not mv: bad.append("not a marvel")
        await to(pg, -40, 8); await pg.wait_for_timeout(400); await pg.screenshot(path=SHOT + "phoenix_sight.png")
        # Crowding burns.
        await pg.evaluate("G.data.vitality=G.vitalityMax; 0"); v0 = await pg.evaluate("G.data.vitality")
        for _ in range(6): await to(pg, -10); await pg.wait_for_timeout(400)
        v1 = await pg.evaluate("G.data.vitality"); print(" crowd: vitality", v0, "->", v1)
        if v1 >= v0: bad.append("crowding didn't burn")
        # Incense: a feather once a day.
        await pg.evaluate("G.data.vitality=G.vitalityMax; G.addItem('Frankincense',2); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='Frankincense'); 0")
        await to(pg, -45); await pg.wait_for_timeout(200)
        l = await act(pg); print(" act:", l, "|", await log(pg, 1))
        l = await act(pg); print(" again:", l, "|", await log(pg, 1))
        f = await pg.evaluate("G.count('PhoenixFeather')"); print(" feathers:", f)
        if f != 1: bad.append(f"feathers {f}")
        # Swallow the feather.
        await pg.evaluate("G.data.lifeThread = G.data.threadMax - 2; G.data.vitality=G.vitalityMax; G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='PhoenixFeather'); 0")
        t0 = await pg.evaluate("[G.data.lifeThread, G.data.vitality]")
        await pg.evaluate(f"{Wd}.useGear('PhoenixFeather'); 0")
        t1 = await pg.evaluate("[G.data.lifeThread, G.data.vitality, G.count('PhoenixFeather')]"); print(" swallow:", t0, "->", t1, "|", await log(pg, 1))
        if not (t1[0] == t0[0] + 1 and t1[1] < t0[1] and t1[2] == 0): bad.append("feather didn't mend thread / burn")
        # Strike it down.
        await pg.evaluate("G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='sword'); G.data.vitality=G.vitalityMax; 0")
        a0 = await pg.evaluate("G.favor('Apollo')")
        for i in range(30):
            await pg.evaluate("G.data.vitality=G.vitalityMax; 0"); await to(pg, -30)
            l = await act(pg)
            if await pg.evaluate(f"{Wd}.tera.phoenix.down"): break
            await pg.wait_for_timeout(120)
        print(" struck down after", i + 1, "blows:", await log(pg, 1))
        await pg.wait_for_timeout(3600)
        await pg.screenshot(path=SHOT + "phoenix_ash.png")
        a1 = await pg.evaluate("G.favor('Apollo')"); back = await pg.evaluate("G.data.phoenix.back - G.dayNumber"); print(" Apollo", a0, "->", a1, "| rises in", back, "days")
        if not (a1 <= a0 - 6 and 1 <= back <= 13): bad.append("fall penalties wrong")
        l = await act(pg); ash = await pg.evaluate("G.count('PhoenixAsh')"); print(" ash:", l, ash)
        if ash != 1: bad.append("no ash")
        await pg.evaluate("G.data.vitality=1; 0"); await pg.evaluate(f"{Wd}.useGear('PhoenixAsh'); 0")
        v = await pg.evaluate("[G.data.vitality, G.vitalityMax]"); print(" ash heals:", v)
        if v[0] != v[1]: bad.append("ash didn't heal")
        # Gone till it rises: not on a new visit.
        await pg.evaluate("window.PHOENIX_HERE=true; 0"); await visit(pg, 9, 3, DESERT, ""); await pg.wait_for_timeout(1500)
        if await pg.evaluate(f"!!{Wd}.tera.phoenix"): bad.append("phoenix back too soon")
        await pg.evaluate("G.data.phoenix.back = 0; 0"); await visit(pg, 9, 4, DESERT, ""); await pg.wait_for_timeout(1500)
        if not await pg.evaluate(f"!!{Wd}.tera.phoenix"): bad.append("phoenix didn't rise again")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
