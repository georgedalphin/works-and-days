"""The months' threads, second and third years (Dec 15, threadkit.ts): every one walked from its hook to its keepsake,
each step done where it happens (a talk, the country, the shore, the shrine or the well, the farm, the hearth, a king's
hall), with what it wants given and the hour set. Then: the year cycle picks the right story; journal hints; a failed
roll; the year's reckoning after Skirophorion. Args: thread ids (default all), or "cycle". Shots kit_*.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit as _visit
from playwright.async_api import async_playwright
async def visit(pg, *a):
    await pg.evaluate(f"{U}.closeTalk(); 0"); await _visit(pg, *a)
SC = "game.scene.getScenes(true).find(s=>s.goTo)"
async def to_scene(pg, key, extra=""):
    await pg.evaluate(f"{U}.closeTalk(); G.data.entry='N'; G.data.scene='{key}'; G.data.px=-1; G.data.py=-1; {extra} {SC}.goTo('{key}')")
    await pg.wait_for_function(f"game.scene.isActive('{key}') && !!game.scene.getScene('{key}').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
HOUR = {"night": "G.daylight + 2", "day": "4", "dawn": "1", "dusk": "G.daylight - 1", "noon": "G.daylight / 2", None: "4"}
async def step(pg, kid, shots):
    st = json.loads(await pg.evaluate(f"(()=>{{ const k=THREADKIT.find(k=>k.id==='{kid}'), r=G.data.godThread; return JSON.stringify(k.steps[r.stage]); }})()"))
    for ids, n in st.get("bring") or []:
        i = ids.split("|")[0]; await pg.evaluate(f"G.addItem('{'seed_Millet' if i == 'seed' else i}', {n}); 0")
    day = f"G.data.day = {st['days'][0]};" if st.get("days") else ""
    setclock = f"G.data.clock = {HOUR[st.get('when')]}; G.data.godThread.gate = 0; G.data.fatigue = 0; {day}"
    await pg.evaluate(setclock + " 0")
    at = st["at"]; lab = await pg.evaluate(f"kitFill({json.dumps(st['label'])}, G.data.godThread.vars)")
    if at == "talk":
        who = await pg.evaluate(f"(()=>{{ const r=G.data.godThread; {SC}.kitNow(); return {json.dumps(st.get('who'))}==='house' ? r.vars.hId : {json.dumps(st.get('who'))}; }})()")
        await pg.evaluate("window.__t = ''; 0")
        o = await pg.evaluate(f"(()=>{{ const o=[]; {SC}.threadTalk('{who}', o, t=>window.__t=t); window.__o=o; return o.map(x=>x.label); }})()")
        if lab not in o: return f"talk: no '{lab}' with {who}: {o}"
        await pg.evaluate(f"{U}.closeTalk(); window.__o.find(x=>x.label==={json.dumps(lab)}).fn(); 0"); txt = await pg.evaluate("window.__t || ''")
        if not await pg.evaluate("G.data.godThread.done") and not txt: txt = await pg.evaluate(f"{U}.talkLast?.text || ''")
        return txt
    if at in ("shrine", "well"): await to_scene(pg, "Village", setclock)
    elif at == "farm": await to_scene(pg, "Farm", setclock)
    elif at == "hearth": await to_scene(pg, "House", setclock)
    elif at == "wild":
        hx, hy = await pg.evaluate("[G.data.godThread.vars.hx, G.data.godThread.vars.hy]")
        await visit(pg, hx, hy, "{terrain:3,special:false,cleared:[]}", setclock)
    elif at == "coast":
        await visit(pg, 4, 0, "{terrain:7,shore:{N:'0',S:'1',W:'0',E:'0'},special:false,feature:'Beach',cleared:[]}", setclock)
    elif at == "hall":
        await pg.evaluate(f"{U}.closeTalk(); {SC}.kitHall({{ name: G.data.godThread.vars.city, king: 'Nestor' }}); 0")
        await choose(pg, lab); return await pg.evaluate(f"{U}.talkLast.text")
    await pg.evaluate(setclock + " 0")
    T = f"{SC}.targets.find(t=>t.label && t.label.startsWith({json.dumps(lab)}))"
    if not await pg.evaluate(f"!!{T}"):
        return f"{at}: no target '{lab}': " + str(await pg.evaluate(f"{SC}.targets.map(t=>t.label).filter(Boolean).slice(0,12)"))
    if kid not in shots and st.get("sprite"):
        shots.add(kid); await pg.evaluate(f"(()=>{{ const s={SC}, t={T}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x, t.y - 10); }})()")
        await pg.wait_for_timeout(400); await pg.screenshot(path=f"/home/claude/test/kit_{kid}.png")
        await pg.evaluate(f"(()=>{{ const s={SC}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
    await pg.evaluate(f"{U}.closeTalk(); {T}.act(); 0"); await pg.wait_for_timeout(100)
    return await pg.evaluate(f"{U}.talkLast?.text || ''")
async def walk(pg, kid, shots, bad):
    d = json.loads(await pg.evaluate(f"JSON.stringify((({{id,month,cycle,steps,keepsake}})=>({{month,cycle,n:steps.length,ks:keepsake.id}}))(THREADKIT.find(k=>k.id==='{kid}')))"))
    yr = d["cycle"]
    await pg.evaluate(f"{U}.closeTalk(); G.data.slots = G.data.slots.map(()=>null); G.data.godThread=null; G.data.threadLog=[]; G.data.year={yr}; G.data.month={d['month']}; G.data.day=3; G.data.lifeStage=3; for (const a of Object.keys(G.data.aretai)) G.data.aretai[a]=12; G.data.vitality=G.vitalityMax; 0")
    await pg.evaluate(f"(()=>{{ const o=[]; {SC}.threadTalk('nobody', o, ()=>0); }})()")
    got = await pg.evaluate("G.data.godThread?.id")
    if got != kid: bad.append(f"{kid}: year {yr} month {d['month']} opened {got}"); return
    for guard in range(16):
        s0 = await pg.evaluate("G.data.godThread.stage")
        txt = await step(pg, kid, shots)
        done = await pg.evaluate("!!G.data.godThread.done"); s1 = await pg.evaluate("G.data.godThread.stage")
        print(f"  [{s0}] {txt.replace(chr(10), ' ')[:150]}")
        if done: break
        if s1 == s0 and ("needed" not in txt): bad.append(f"{kid}: stuck at {s0}: {txt[:120]}"); return
    ok = await pg.evaluate(f"G.data.godThread.done && G.count('{d['ks']}')===1")
    print(f" {kid}: done={ok} hint-after:", await pg.evaluate("JSON.stringify(G.data.threadLog.slice(-1))"))
    if not ok: bad.append(f"{kid}: not done")
async def main():
    args = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []; shots = set()
        await pg.evaluate("G.data.currencies.Kleos = 0; window.CRAFT_SURE = true; (()=>{ let p=game.scene.getScene('Wild'); while (p && !Object.prototype.hasOwnProperty.call(p, 'maybeChallenge')) p = Object.getPrototypeOf(p); p.maybeChallenge = () => false; })(); 0")
        ids = [a for a in args if a != "cycle"] or await pg.evaluate("THREADKIT.map(k=>k.id)")
        if not args or "cycle" in args:
            cyc = await pg.evaluate("""(()=>{ const out=[]; for (const y of [1,2,3,4,5]) { G.data.godThread=null; G.data.threadLog=[]; G.data.year=y; G.data.month=8; G.data.lifeStage=3; const o=[]; game.scene.getScenes(true).find(s=>s.goTo).threadTalk('x', o, ()=>0); out.push(y+':'+G.data.godThread?.id); } return out.join(' '); })()""")
            print("Elaphebolion by year:", cyc)
            if cyc != "1:dionysus_goatsong 2:hades_stranger 3:hecate_supper 4:dionysus_goatsong 5:hades_stranger": bad.append("cycle: " + cyc)
            # a hint with counts, and a failed roll
            await pg.evaluate(f"{U}.closeTalk(); G.data.godThread=null; G.data.threadLog=[]; G.data.year=3; G.data.month=0; G.data.day=3; 0")
            await pg.evaluate(f"(()=>{{ const o=[]; {SC}.threadTalk('myrrhine', o, t=>window.__t=t); o[0].fn(); }})()")
            print("journal:", await pg.evaluate("(()=>{ const t=G.data.godThread, d=THREADKIT.find(k=>k.id===t.id); return d.title; })()"), "|", await pg.evaluate(f"(()=>{{ const o=[]; {SC}.threadTalk('myrrhine', o, t=>window.__t=t); return o.map(x=>x.label).join(' / '); }})()"))
        for kid in ids:
            if kid == "cycle": continue
            print("==", kid, flush=True)
            await walk(pg, kid, shots, bad)
        if not args or "cycle" in args:
            print("reckoning panel:", (await pg.evaluate(f"(()=>{{ {SC}.yearReckoning(2); return {U}.talkLast.text; }})()")).replace("\n", " ")[:400])
            # a failed roll
            await pg.evaluate(f"{U}.closeTalk(); G.data.slots = G.data.slots.map(()=>null); G.data.godThread=null; G.data.threadLog=[]; G.data.year=2; G.data.month=5; G.data.day=3; for (const a of Object.keys(G.data.aretai)) G.data.aretai[a]=-20; 0")
            await pg.evaluate(f"(()=>{{ const o=[]; {SC}.threadTalk('nobody', o, ()=>0); {SC}.kitNow(); const h=G.data.godThread.vars.hId; const o2=[]; {SC}.threadTalk(h, o2, t=>window.__t=t); o2[0].fn(); G.addItem('Wood',3); const o3=[]; {SC}.threadTalk(h, o3, t=>window.__t=t); o3[0].fn(); G.data.clock=G.daylight+2; G.data.godThread.gate=0; {SC}.kitTry(t=>window.__t=t); }})()")
            print("fail:", (await pg.evaluate("window.__t")).replace("\n", " ")[-200:], "| tries", await pg.evaluate("G.data.godThread.tries"))
            await pg.evaluate("for (const a of Object.keys(G.data.aretai)) G.data.aretai[a]=4; 0")
            print("keepsake ex: cooking", await pg.evaluate("G.ex('cooking')"), "->", await pg.evaluate("(G.addItem('HearthEmber',1), G.ex('cooking'))"), "| icon:", await pg.evaluate("ITEMS.HearthEmber.desc"))
        if errs: print("ERRORS:", errs[:6])
        print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
