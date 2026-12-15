"""Contests (Dec 15, contests.ts): wrestling, the footrace and debate in their panel, played by a little bot that reads
the live state (window.CONTEST). Sections: wrestle race debate roll pray wager king festival gym. Shots contest_*.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
SC = "game.scene.getScenes(true).find(s=>s.goTo)"
BEATS = {"gods": "feeling", "feeling": "fact", "fact": "custom", "custom": "gods"}
async def to_scene(pg, key, extra=""):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='{key}'; G.data.px=-1; G.data.py=-1; {extra} {SC}.goTo('{key}')")
    await pg.wait_for_function(f"game.scene.isActive('{key}') && !!game.scene.getScene('{key}').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def bot(pg, shot=None):
    """Play whatever contest is up until its panel closes."""
    held = set(); t = 0; shotted = False
    async def hold(k, on):
        if on and k not in held: await pg.keyboard.down(k); held.add(k)
        if not on and k in held: await pg.keyboard.up(k); held.discard(k)
    while t < 400:
        t += 1
        if not await pg.evaluate(f"{U}.modal"): break
        s = await pg.evaluate("window.CONTEST || null")
        if not s: await pg.wait_for_timeout(60); continue
        if shot and not shotted and ((s["kind"] == "wrestle" and t > 25) or (s["kind"] == "race" and s.get("x", 0) > 30) or (s["kind"] == "debate" and s["phase"] == "choose")):
            shotted = True; await pg.screenshot(path=shot)
        if s["kind"] == "wrestle":
            if s["pause"] > 0: await hold("ArrowRight", False)
            else:
                if s["phase"] == "spent" or s["lean"] > 0.55: await pg.keyboard.press("Space")
                await hold("ArrowRight", s["phase"] in ("tell", "surge") or s["lean"] < -0.55 or (s["phase"] == "press" and s["st"] > 0.8 * s["stMax"]))
        elif s["kind"] == "race":
            if s["phase"] == "go" and not s["started"]: await pg.keyboard.press("Space")
            if not s["turned"] and abs(s["x"] - s["L"] / 2) <= s["zone"] - 1.5: await pg.keyboard.press("Space")
            if s["phase"] == "go" and s["started"] and (s["L"] - s["x"] < s["air"] / 15 * 10.2 or (s["air"] > 0.55 * s["max"] and s["L"] - s["x"] > 45)): await pg.keyboard.press("Shift")
        elif s["kind"] == "debate":
            if s["phase"] == "choose":
                best = max(range(len(s["hand"])), key=lambda i: s["hand"][i]["power"] + (2 if BEATS[s["hand"][i]["kind"]] == s["claim"] else -1 if BEATS[s["claim"]] == s["hand"][i]["kind"] else 0))
                await pg.keyboard.press(f"Digit{best + 1}"); await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(50)
    for k in list(held): await pg.keyboard.up(k)
    await pg.evaluate("window.CONTEST = null; 0")
    return t
RES = "window.__res"
def start(spec): return f"(()=>{{ window.__res = undefined; {U}.contest({spec}, r => window.__res = r ? JSON.stringify(r) : 'null'); }})()"
async def main():
    which = sys.argv[1:] or ["wrestle", "race", "debate", "roll", "pray", "wager", "king", "festival", "gym"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("G.data.lifeStage = 4; G.data.clock = 4; G.data.silver = 100; G.data.currencies.Kleos = 3; (()=>{ let p=game.scene.getScene('Wild'); while (p && !Object.prototype.hasOwnProperty.call(p, 'maybeChallenge')) p = Object.getPrototypeOf(p); p.maybeChallenge = () => false; })(); 0")
        async def play(name, spec, shot):
            await pg.evaluate("G.data.fatigue = 0; 0")
            await pg.evaluate(start(spec)); await pg.wait_for_timeout(300)
            print(f"{name} pre:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:220], "|", await opts(pg))
            await choose(pg, "Begin"); await pg.wait_for_timeout(300)
            n = await bot(pg, f"/home/claude/test/{shot}")
            await pg.wait_for_function(f"{RES} !== undefined", timeout=20000)
            r = json.loads(await pg.evaluate(RES)); print(f" {name}: {r} (bot ticks {n}) fatigue {await pg.evaluate('G.data.fatigue')}")
            return r
        if "wrestle" in which:
            for lv in (2, 6):
                r = await play(f"wrestle lv{lv}", f"{{ kind:'wrestle', title:'A test bout', sub:'test', foes:[{{name:'Lykon', lv:{lv}}}], crowd: 6 }}", f"contest_wrestle{lv}.png")
                if not r or r["place"] not in (1, 2): bad.append("wrestle")
        if "race3" in which:
            await pg.evaluate("console.log(JSON.stringify(G.data.aretai)); 0"); print("aretai:", await pg.evaluate("JSON.stringify([G.data.aretai.Aiolos, G.data.aretai.Kardia])"))
            for i in range(3):
                await play(f"race vs youths {i}", "{ kind:'race', title:'The stadion', sub:'test', foes:[{name:'Ladas', lv:3},{name:'Kreon', lv:4},{name:'Phylas', lv:5}], crowd: 2 }", f"contest_race{i}.png")
        if "race" in which:
            r = await play("race", "{ kind:'race', title:'The diaulos', sub:'test', foes:[{name:'Ladas', lv:3},{name:'Kreon', lv:5},{name:'Phylas', lv:7}], crowd: 6, long: true }", "contest_race.png")
            if not r or not (1 <= r["place"] <= 4): bad.append("race")
        if "debate" in which:
            r = await play("debate", "{ kind:'debate', title:'A dispute', sub:'test', foes:[{name:'old Mentor', lv:5}], crowd: 6, topic:'whether owls are lucky or unlucky' }", "contest_debate.png")
            if not r or r["place"] not in (1, 2): bad.append("debate")
        if "roll" in which:
            await pg.evaluate(start("{ kind:'race', title:'Quick', sub:'test', foes:[{name:'A', lv:3}], crowd: 2 }")); await pg.wait_for_timeout(200)
            await choose(pg, "Let your body"); await pg.wait_for_timeout(200); print("roll:", await pg.evaluate(RES))
            await pg.evaluate(start("{ kind:'race', title:'Quick', sub:'test', foes:[{name:'A', lv:3}], crowd: 2 }")); await pg.wait_for_timeout(200)
            await choose(pg, "Back out"); await pg.wait_for_timeout(200); print("back out:", await pg.evaluate(RES))
            if await pg.evaluate(RES) != "null": bad.append("back out")
        if "pray" in which:
            await pg.evaluate("G.data.favor.Athena = 3; G.data.contestPray = {}; 0")
            await pg.evaluate(start("{ kind:'debate', title:'Pray test', sub:'test', foes:[{name:'A', lv:3}], crowd: 2, topic: 'x' }")); await pg.wait_for_timeout(200)
            o = await opts(pg); print("pray opts:", o)
            if "Pray to Athena first" not in o: bad.append("no pray")
            else:
                await choose(pg, "Pray to Athena"); await pg.wait_for_timeout(200); print(" prayed:", (await pg.evaluate(f"{U}.talkLast.text"))[:160], await opts(pg))
            await choose(pg, "Back out")
        if "wager" in which:
            await to_scene(pg, "Village", "G.data.clock = 4;")
            await pg.evaluate("window.CONTEST_SURE = 1; G.data.silver = 50; 0")
            await pg.evaluate(f"(()=>{{ const s=game.scene.getScene('Village'), x=s.walkers.find(({{w}})=>w.folk.age!=='child'); window.__w=x; s.talkToFolk(x.w, x.h); }})()"); await pg.wait_for_timeout(300)
            o = await opts(pg); print("folk opts:", o)
            lab = next((x for x in o.split(" / ") if "for a wager" in x), None)
            if not lab: bad.append("no wager offer")
            else:
                await choose(pg, lab); await pg.wait_for_timeout(200); print(" proposal:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:300], await opts(pg))
                s0 = await pg.evaluate("G.data.silver")
                await choose(pg, "Take the wager"); await pg.wait_for_timeout(300); print(" ", await opts(pg))
                await choose(pg, "Let your body"); await pg.wait_for_timeout(400)
                print(" after:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:300], "| silver", s0, "->", await pg.evaluate("G.data.silver"), "| rivals", await pg.evaluate("JSON.stringify(G.data.rivals)"))
                o2 = await opts(pg); print(" offer again today?", "for a wager" in o2)
                if "for a wager" in o2: bad.append("offer twice")
            await pg.evaluate("window.CONTEST_SURE = undefined; 0")
        if "king" in which:
            await pg.evaluate(f"{U}.closeTalk(); window.__site = {{ name:'Mykenai', king:'Atreus', god:'Hera', marks:{{}} }}; {U}.kingContest(window.__site, ()=>{U}.showTalk('back','back','back',[])); 0"); await pg.wait_for_timeout(200)
            print("king:", await opts(pg))
            await choose(pg, "Dispute with"); await pg.wait_for_timeout(150); print(" boons:", await opts(pg))
            await choose(pg, "An answer"); await pg.wait_for_timeout(200); print(" pre:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:200])
            await pg.evaluate("G.data.fatigue = 0; for (const a of ['Logos']) G.data.aretai[a] = 9; 0")
            await choose(pg, "Begin"); await pg.wait_for_timeout(300); await bot(pg)
            await pg.wait_for_timeout(500); print(" result:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:400], "| rel", await pg.evaluate("G.rel('king:Mykenai')"))
        if "festival" in which:
            f = await pg.evaluate("JSON.stringify(villageFests().filter(f=>f.agon && f.agon.kind==='wrestle').map(f=>f.id))")
            print("wrestling festivals:", f)
            await pg.evaluate(f"(()=>{{ const f = villageFests().find(f=>f.agon && f.agon.kind==='wrestle'); window.__f=f; {U}.festWrestle(f); }})()"); await pg.wait_for_timeout(200)
            print(" bout 1:", (await pg.evaluate(f"{U}.talkLast.title")), (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:120])
            await pg.evaluate("G.data.fatigue = 0; G.data.aretai.Kratos = 12; 0")
            await choose(pg, "Let your body"); await pg.wait_for_timeout(300)
            print(" then:", await pg.evaluate(f"{U}.talkLast.title"), "|", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:200])
            if "final" in (await pg.evaluate(f"{U}.talkLast.title")):
                await choose(pg, "Let your body"); await pg.wait_for_timeout(300)
                print(" end:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:300])
        if "gym" in which:
            await to_scene(pg, "Gym", "G.data.clock = 4;"); await pg.evaluate("G.data.silver = 40; G.data.fatigue = 0; 0")
            await pg.evaluate("game.scene.getScene('Gym').offerWrestle()"); await pg.wait_for_timeout(200); print("gym wrestle:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:160])
            await choose(pg, "Begin"); await pg.wait_for_timeout(300); await bot(pg, "/home/claude/test/contest_gym.png"); await pg.wait_for_timeout(600)
            print(" result:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:200], "| silver", await pg.evaluate("G.data.silver"))
            await pg.evaluate("G.data.fatigue = 0; 0")
            await pg.evaluate("game.scene.getScene('Gym').offerRace()"); await pg.wait_for_timeout(200); await choose(pg, "Begin"); await pg.wait_for_timeout(300); await bot(pg); await pg.wait_for_timeout(1500)
            print(" race result:", (await pg.evaluate(f"{U}.talkLast.text")).replace("\n", " ")[:200])
        if errs: print("ERRORS:", errs[:6])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
