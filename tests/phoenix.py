"""Dec 31: the Phoenix. Very rare, far out in the Desolate Desert by day: it dazzles on first sight, scorches any who
crowd it, sheds a feather for incense (one a day), and struck down (very hard) burns to ash that waits for the next full moon, leaving a feather. The feather,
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
    await pg.evaluate(f"(()=>{{ const s={Wd}, f=s.tera.phoenix.a.sprite; s.player.setPosition(f.x+{dx}, f.y+{dy}); s.player.body.reset(f.x+{dx}, f.y+{dy}); }})()")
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
        print(" first sight:", await log(pg, 2), await pg.evaluate(f"(()=>{{ const F={Wd}.tera.phoenix; return [F.seen, G.lore('phoenix'), F.a&&F.a.state]; }})()"))
        if await pg.evaluate("G.lore('phoenix')") < 1: bad.append("no lore on sight")
        mv = await pg.evaluate(f"{Wd}.animals.some(a=>a.kind==='phoenix')"); print(" a creature:", mv)
        if not mv: bad.append("not a creature")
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
        # Fire can't hurt it; normal blows do.
        await pg.evaluate("G.addItem('sword',1); G.data.vitality=G.vitalityMax; 0")
        hp = lambda: pg.evaluate(f"{Wd}.tera.phoenix.a.hp")
        await to(pg, -18); await pg.evaluate(f"{Wd}.facing=2; {Wd}.hitOne({Wd}.tera.phoenix.a, 'torch', false, {{knock:0}}); 0"); h0 = await hp(); print(" torch:", h0, "|", await log(pg, 1))
        if h0 != 36: bad.append("torch hurt it")
        # A strike, then the pyre: heals 5, burns you 5.
        await pg.evaluate(f"{Wd}.facing=2; G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='sword'); {Wd}.tryStrike('sword'); 0"); await pg.wait_for_timeout(300)
        h1 = await hp(); print(" sword blow: 36 ->", h1, "|", await log(pg, 2))
        if not (h1 <= 33): bad.append("sword blow too weak")
        v0 = await pg.evaluate("G.data.vitality"); await pg.evaluate(f"{Wd}.tera.phoenix.pyreT=0; 0"); await pg.wait_for_timeout(300)
        h2 = await hp(); v1 = await pg.evaluate("G.data.vitality"); gap = await pg.evaluate(f"{Wd}.tera.phoenix.pyreT"); print(" pyre:", h1, "->", h2, "| you", v0, "->", v1, "| next in", round(gap, 1), "s |", await log(pg, 1))
        if not (h2 == min(36, h1 + 3) and v0 - v1 >= 2 and 0.79 < gap <= 14): bad.append("pyre wrong")
        a0 = await pg.evaluate("G.favor('Apollo')"); f0 = await pg.evaluate("G.count('PhoenixFeather')")
        for i in range(80):
            await pg.evaluate(f"G.data.vitality=G.vitalityMax; G.data.lifeThread=G.data.threadMax; G.addFatigue(-100); for (const k in G.essence) G.essence[k]=G.essenceMax[k]; 0"); await to(pg, -18)
            await pg.evaluate(f"{Wd}.facing=2; {Wd}.tryStrike('sword'); 0")
            if await pg.evaluate(f"{Wd}.tera.phoenix.down"): break
            await pg.wait_for_timeout(350)
        print(" struck down after", i + 2, "sword blows:", await log(pg, 1))
        await pg.wait_for_timeout(3800)
        a1 = await pg.evaluate("G.favor('Apollo')"); back = await pg.evaluate("[G.data.phoenix.back - G.dayNumber, G.data.day, G.data.month]")
        full = await pg.evaluate("(()=>{ const P=G.data.phoenix; return P.back > G.dayNumber; })()")
        f1 = await pg.evaluate("G.count('PhoenixFeather')"); print(" Apollo", a0, "->", a1, "| rises in", back, "| feathers", f0, "->", f1, "|", await log(pg, 1))
        if not (a1 <= a0 - 6 and full): bad.append("fall penalties wrong")
        if f1 != f0 + 1: bad.append("no feather on death")
        l = await act(pg); print(" ash:", l, "|", await log(pg, 1), "| items with Ash:", await pg.evaluate("Object.keys(ITEMS).filter(k=>/Ash/.test(k)&&/Phoenix/.test(k))"))
        if await pg.evaluate("G.data.slots.some(s=>s&&/PhoenixAsh/.test(s.id))"): bad.append("ash picked up")
        # The next-full-moon reckoning.
        fm = await pg.evaluate("(()=>{ const r=[], d0=G.data.day; for (const d of [1,12,13,15,18,19,28]) { G.data.day=d; r.push([d, "+Wd+".constructor.nextFullMoon()-G.dayNumber]); } G.data.day=d0; return r; })()"); print(" next full moon from day:", fm)
        # Ash stays on its screen until then; nowhere else.
        await pg.evaluate("window.PHOENIX_HERE=true; 0"); await visit(pg, 9, 3, DESERT, ""); await pg.wait_for_timeout(1500)
        if await pg.evaluate(f"!!{Wd}.tera.phoenix"): bad.append("phoenix back too soon")
        await visit(pg, 9, 2, DESERT, ""); await pg.wait_for_timeout(1500)
        st = await pg.evaluate(f"(()=>{{ const F={Wd}.tera.phoenix; return F ? [F.down, !!F.ash, {Wd}.marvels().some(m=>m.id==='phoenix')] : null; }})()"); print(" ash screen revisited:", st)
        await pg.evaluate(f"(()=>{{ const s={Wd}, P=G.data.phoenix; s.animals.forEach(a=>a.sprite.setAlpha(0)); s.player.setPosition(P.ashX-36, P.ashY); s.player.body.reset(P.ashX-36, P.ashY); }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=SHOT + "phoenix_ash.png")
        if not (st and st[0] and st[1] and st[2]): bad.append("ash not waiting")
        await pg.evaluate("window.PHOENIX_HERE=false; G.data.phoenix.back = G.dayNumber; G.data.clock=5; 0"); await visit(pg, 9, 3, DESERT, ""); await pg.wait_for_timeout(800)
        await visit(pg, 9, 2, DESERT, ""); await pg.wait_for_timeout(2000)
        st = await pg.evaluate(f"(()=>{{ const F={Wd}.tera.phoenix; return F ? [F.down, F.a && F.a.hp] : null; }})()"); print(" full moon, reborn:", st, "|", await log(pg, 1))
        if not (st and not st[0] and st[1] == 36): bad.append("phoenix didn't rise from its ash")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
