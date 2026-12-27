"""Dec 27: trial steps with a Metis way through: the fallen herm (Kratos, or Metis with rope and a lever)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
R = "G.data.champ.Hermes"
TALK = f"({U}.talkLast ? {U}.talkLast.text : '')"
async def choose(pg, prefix):
    await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) throw new Error('no option '+{prefix!r}+' in '+{U}.talkOpts.map(o=>o.label).join('|')); o.fn();}})()"); await pg.wait_for_timeout(200)
async def go(pg, scene, wx=None, wy=None):
    xy = f"G.data.wx={wx}; G.data.wy={wy};" if wx is not None else ""
    await pg.evaluate(f"(()=>{{ {U}.closeTalk && {U}.closeTalk(); {xy} G.data.scene='{scene}'; G.data.entry='S'; game.scene.getScenes(true).find(s=>s.goTo).goTo('{scene}'); }})()")
    for _ in range(80):
        await pg.wait_for_timeout(300)
        if await pg.evaluate(f"game.scene.isActive('{scene}') && !!game.scene.getScene('{scene}').player"): break
    await pg.wait_for_timeout(1500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ const P = Object.getPrototypeOf(Object.getPrototypeOf(game.scene.getScene('Wild'))); P.maybeChallenge = () => false; for (const a of ['Oikos','Logos','Pneuma','Kratos','Techne','Gnosis']) G.data.aretai[a] = 40; })()")
        n = await pg.evaluate("(()=>{ G.data.favor.Hermes = 6; G.data.favor.Apollo = 3; G.data.clock = G.daylight + 3; const n = G.sleep(false); return n.notes.filter(x=>/broad traveller's hat/.test(x)).length; })()")
        print("calling:", n)
        await pg.evaluate("G.data.aretai.Metis = 40; G.data.aretai.Kratos = 1; 0")
        await pg.evaluate("G.data.favor.Hermes = 6; G.data.clock = 3; 0")
        await go(pg, "Village")
        await pg.evaluate(f"{U}.talkTo(window.VILLAGERS.eudora)"); await pg.wait_for_timeout(200)
        await choose(pg, "Ask Eudora what the travellers")
        hx, hy, st0 = await pg.evaluate(f"[{R}.vars.hx, {R}.vars.hy, {R}.stage]")
        await pg.evaluate(f"{U}.closeTalk(); G.data.day += 1; G.addItem('Stone', 2); G.addItem('OliveOil', 1); G.data.clock = 4; G.data.favor.Hermes = 6; 0")
        await go(pg, "Wild", hx, hy)
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label&&t.label.startsWith('Raise the fallen')); if (!t) return 'no target'; t.act(); return {U}.talkOpts.map(o=>o.label); }})()""")
        print("choices:", r)
        if not isinstance(r, list) or not any("Metis" in o for o in r): bad.append(f"no Metis option {r}")
        else:
            await choose(pg, "Raise the herm with rope")
            t = await pg.evaluate(TALK); st1 = await pg.evaluate(f"[{R}.stage, {R}.trial]")
            print("after:", t[:260], "| stage", st0, "→", st1)
            if "Metis d12" not in t: bad.append("not a Metis roll")
        await pg.screenshot(path="/home/claude/test/trialmetis.png")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
