"""Circe and Calypso (Dec 16). Aiaia: Hermes on the path with moly; the cup; drawing on her; the oath and the swine
made men; resting; her teaching (herb-Art, speaking with the dead, beast speech, shapeshifting); her stores; the
swine's day without moly. Ogygia: her cave, a night that runs to days, her offer refused, Hermes' word and the raft,
star-steering, a wife on her island. Shots goddess_*.png. World seed 4242 (Aiaia at 34,-3, Ogygia at 32,25)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
opts = lambda pg: pg.evaluate(f"{U}.talkOpts.map(o=>o.label)")
async def choose(pg, prefix):
    r = await pg.evaluate(f"(()=>{{const o={U}.talkOpts.find(o=>o.label.startsWith({prefix!r})); if(!o) return 'NO OPTION '+{prefix!r}; o.fn(); return o.label; }})()"); await pg.wait_for_timeout(250); return r
talk_text = lambda pg: pg.evaluate(f"({U}.talkLast && ({U}.talkLast.title + ' | ' + {U}.talkLast.text)) || ''")
async def act(pg, prefix):
    return await pg.evaluate(f"(()=>{{const s={Wd}; const t=s.targets.find(t=>t.label && t.label.startsWith({prefix!r})); if(!t) return 'NO TARGET'; s.player.setPosition(t.x, t.y+14); t.act(); return t.label; }})()")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.data.seed = 4242; G.data.screens = {}; G.data.anchors = {}; G.data.sites = {}; delete G.data.seaPlan; delete G.data.rivers; G.data.silver = 200; })()")
        await go(pg, 1, 0, "W")
        isl = await pg.evaluate("(()=>{ const W = window.WORLD, out = {}; for (let y = -40; y <= 40; y++) for (let x = -40; x <= 40; x++) { const i = W.isleAt(G.data.seed, x, y); if (i && i.name && !out[i.name]) out[i.name] = [i.x0, i.y0]; } return out; })()")
        print("isles:", isl)
        ax, ay = isl["Aiaia"]; ox, oy = isl["Ogygia"]
        # ---- Aiaia: Hermes on the path
        await pg.evaluate("(()=>{ G.data.favor.Hermes = 3; G.removeItem('Moly', 99); })()")
        await go(pg, ax, ay); await pg.wait_for_timeout(2200)
        t = await talk_text(pg); print("hermes:", t[:160])
        if "A young man" not in t: bad.append("no Hermes on the path")
        await choose(pg, "Take the herb"); moly = await pg.evaluate("G.count('Moly')"); print(" moly:", moly)
        if moly != 1: bad.append("no moly")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.centerOn(s.targets.find(t=>t.label==='Speak with Circe').x, s.targets.find(t=>t.label==='Speak with Circe').y - 20); }})()")
        await pg.wait_for_timeout(600); await pg.screenshot(path="/home/claude/test/goddess_aiaia.png")
        print(" swine shown:", await pg.evaluate(f"{Wd}.circeSwine.length"), "| tame beasts:", await pg.evaluate(f"{Wd}.animals.filter(a=>(a.kind==='wolf'||a.kind==='lion') && a.appeased).length"))
        # the cup, the blade, the oath
        print(" act:", await act(pg, "Speak with Circe")); print(" opts:", await opts(pg))
        print(" ", await choose(pg, "Drink from the cup")); print("  ", (await talk_text(pg))[:200])
        print(" ", await choose(pg, "Seize her") if "Seize" in " ".join(await opts(pg)) else await choose(pg, "Draw your"))
        print(" ", await choose(pg, "Make her swear"))
        t = await talk_text(pg); print("  sworn:", t[:240])
        c = await pg.evaluate("G.data.circe"); print("  circe:", c)
        if not c.get("sworn") or c.get("swine") != 0: bad.append("not sworn / swine left: " + str(c))
        await pg.evaluate(f"{U}.closeTalk()")
        # her teaching, a few days on
        await pg.evaluate("(()=>{ G.data.circe.rel = 5; G.data.circe.talkDay = G.dayNumber; G.pharm.taught = false; G.data.arts = G.data.arts.filter(a => !['speak','beastspeech','shapeshift'].includes(a)); })()")
        await act(pg, "Speak with Circe"); o = await opts(pg); print(" opts after:", o)
        for pre in ["Rest in her hall", "Ask her to teach you her herb-craft", "Ask how a living man", "Ask how she speaks", "Ask her to teach you the changing"]:
            r = await choose(pg, pre); print("  ", r, "->", (await talk_text(pg))[:90].replace("\n", " "))
            if r.startswith("NO OPTION"): bad.append(r)
        k = await pg.evaluate("[G.pharm.taught, ['speak','beastspeech','shapeshift'].map(a => G.data.arts.includes(a))]"); print("  learned:", k)
        if not k[0] or not all(k[1]): bad.append("teaching: " + str(k))
        await choose(pg, "Buy from her herb-stores"); print("  stores:", await opts(pg)); await choose(pg, "Mandrake"); print("  bought:", (await talk_text(pg))[:120])
        await choose(pg, "Ask her for a parting gift"); print("  gift:", (await talk_text(pg))[:160])
        await pg.evaluate(f"{U}.closeTalk()")
        # the swine's day: a fresh Circe, no moly
        await pg.evaluate("(()=>{ G.data.circe = { swine: 4, rel: 0, hermes: true }; G.removeItem('Moly', 99); })()")
        await go(pg, ax + 1, ay); await go(pg, ax, ay)
        await act(pg, "Speak with Circe"); await choose(pg, "Drink from the cup")
        await pg.wait_for_timeout(1500)
        v = await pg.evaluate(f"[{Wd}.player.visible, {Wd}.frozenT > 0]"); print(" a swine:", v)
        await pg.screenshot(path="/home/claude/test/goddess_swine.png")
        if v[0]: bad.append("not turned into a swine")
        await pg.wait_for_timeout(6500)
        v2 = await pg.evaluate(f"[{Wd}.player.visible, window._log.slice(-1)[0]]"); print(" after:", v2[0], v2[1][:150])
        if not v2[0]: bad.append("still a swine")
        # ---- Ogygia
        await pg.evaluate("(()=>{ G.data.favor.Hermes = 2; G.addItem('Wood', 12); G.addItem('Fiber', 6); })()")
        await go(pg, ox, oy); await pg.wait_for_timeout(800)
        await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label==='Speak with Calypso'); s.cameras.main.stopFollow(); s.cameras.main.centerOn(t.x, t.y - 30); }})()")
        await pg.wait_for_timeout(600); await pg.screenshot(path="/home/claude/test/goddess_ogygia.png")
        await act(pg, "Speak with Calypso"); print(" calypso:", (await talk_text(pg))[:200]); print(" opts:", await opts(pg))
        await choose(pg, "Ask her to let you go"); print("  let go (Hermes 2):", (await talk_text(pg))[:120])
        day0 = await pg.evaluate("G.dayNumber")
        await choose(pg, "Rest in her cave"); await pg.keyboard.press("y"); await pg.wait_for_timeout(2500); await pg.keyboard.press("Enter"); await pg.wait_for_timeout(4000)
        day1 = await pg.evaluate("G.dayNumber"); print(" a night in her cave: days", day0, "->", day1, "| stays", await pg.evaluate("G.data.calypso.stays"))
        if day1 - day0 < 28: bad.append("not a month or more lost on Ogygia: " + str(day1 - day0))
        print("  ->", await pg.evaluate("window._log.filter(t => /months? ha/.test(t)).slice(-1)[0] || ''"))
        await pg.evaluate("(()=>{ G.data.calypso.stays = 2; G.data.calypso.restDay = G.dayNumber; G.data.favor.Hermes = 7; })()")
        if not await pg.evaluate("game.scene.isActive('Wild')"): await go(pg, ox, oy)
        await act(pg, "Speak with Calypso"); print(" opts:", await opts(pg))
        await choose(pg, "Listen to what she offers"); await choose(pg, "Tell her you will go home"); print("  refused:", (await talk_text(pg))[:120])
        await choose(pg, "Ask her to let you go"); print("  let go (Hermes 7):", (await talk_text(pg))[:120])
        await pg.evaluate(f"{U}.closeTalk()")
        r = await act(pg, "Build the raft"); print(" raft:", r, "|", (await talk_text(pg))[:140])
        cs = await pg.evaluate("G.data.calypso"); print("  calypso:", cs)
        if not (cs.get("raft") and cs.get("stars")): bad.append("no raft: " + str(cs))
        await pg.evaluate(f"{U}.closeTalk()"); await act(pg, "Speak with Calypso"); await choose(pg, "Ask her to be your wife"); print("  wed:", (await talk_text(pg))[:120], await pg.evaluate("G.data.calypso.wed"))
        await pg.evaluate(f"{U}.closeTalk()"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/goddess_raft.png")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none"); await b.close()
asyncio.run(main())
