"""The far lairs of the myths (Dec 9). Sections: chiron, sphinx, graiai, nemea, stym, chimaera, hint.
Each lair is forced by setting its anchor on a fresh screen of its land; shots myth_<kind>.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from hints import fresh
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
LOG = "window._log.slice(-1)[0]"
async def lair(pg, kind, x, y, t):
    await visit(pg, x, y, f"{{terrain:{t},special:false,feature:'x',cleared:[]}}", f"G.data.anchors.{kind}='{x},{y}';")
async def shot(pg, name, x=None, y=None):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn({x if x is not None else 's.player.x'}, {y if y is not None else 's.player.y'}); }})()")
    await pg.wait_for_timeout(400); await pg.screenshot(path=f"/home/claude/test/myth_{name}.png")
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.startFollow(s.player);}})()")
async def near(pg, x, y):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition({x},{y}); s.invuln=0; }})()"); await pg.wait_for_timeout(200)
async def act(pg, label):
    return await pg.evaluate(f"(()=>{{const s={Wd}, t=s.targets.find(q=>q.label && q.label.startsWith({json.dumps(label)})); if(!t) return 'NO TARGET: '+s.targets.map(q=>q.label).filter(Boolean).join('|'); t.act(); return 'ok'; }})()")
async def main():
    which = sys.argv[1:] or ["chiron", "sphinx", "graiai", "nemea", "stym", "chimaera", "hint"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        await pg.evaluate("window.WILD_HOME=true; 0")
        await pg.evaluate("G.data.fatigue=0; G.data.favor.Poseidon=12; G.essence={...G.essenceMax}")
        if "chiron" in which:
            await lair(pg, "chiron", 6, 2, 2); await shot(pg, "chiron", 20*16+8, 11*16)
            await near(pg, 23*16+8, 13*16+8); print("chiron:", await act(pg, "Speak with"))
            print(" first:", (await pg.evaluate(f"{U}.talkLast.text"))[:120], "|", await opts(pg))
            await choose(pg, "Sit with him"); print(" sit:", (await pg.evaluate(f"{U}.talkLast.text"))[-120:].replace("\n", " "))
            await pg.evaluate(f"{U}.closeTalk(); G.npcRec('chiron').rel=6; G.data.vitality=3"); await act(pg, "Speak with"); print(" at 6:", await opts(pg))
            await choose(pg, "Ask him to tend"); print(" healed:", await pg.evaluate("[G.data.vitality, G.vitalityMax]"))
            await choose(pg, "Back"); await choose(pg, "Ask him to teach"); print(" teach list:", await opts(pg))
            a0 = await pg.evaluate("G.ex('archery')"); await choose(pg, "Archery"); print(" archery", a0, "->", await pg.evaluate("G.ex('archery')"), "| pts", await pg.evaluate("G.data.ex.pts.archery"))
            await choose(pg, "Back"); await choose(pg, "Ask him about the monsters"); print(" tells:", (await pg.evaluate(f"{U}.talkLast.text"))[:260].replace("\n", " "), "| told:", await pg.evaluate("G.data.told"), "| anchor nemea:", await pg.evaluate("G.data.anchors.nemea"))
            await pg.evaluate(f"{U}.closeTalk()")
        if "sphinx" in which:
            print(" state before:", await pg.evaluate(f"[{Wd}.leaving, {U}.modal, !!{U}.talkPanel, game.scene.getScenes(true).map(s=>s.scene.key), G.data.wx, G.data.wy]"))
            await lair(pg, "sphinx", -6, 5, 10); await shot(pg, "sphinx", 20*16+8, 9*16)
            await near(pg, 20*16+8, 12*16); print("sphinx:", await act(pg, "Call up"))
            o = await opts(pg); print(" riddle:", (await pg.evaluate(f"{U}.talkLast.text"))[:200].replace("\n", " "), "|", o)
            r = await pg.evaluate(f"(()=>{{ const t={U}.talkLast.text; return window._riddles ?? null; }})()")
            right = await pg.evaluate("""(()=>{ const RID = window.__R; return null; })()""")
            # find the right answer: the riddle's first answer
            ans = await pg.evaluate(f"(()=>{{ const t={U}.talkLast.text; const ls={U}.talkOpts.map(o=>o.label); return ls; }})()")
            q = await pg.evaluate(f"{U}.talkLast.text")
            await pg.evaluate("G.data.aretai.Gnosis=40")  # (next time she asks, recall is certain)
            await pg.evaluate(f"{U}.closeTalk(); {Wd}.meeting=''"); await pg.wait_for_timeout(300)
            st = await pg.evaluate(f"{Wd}.rockSphinx?.state"); print(" after walking off:", st, (await pg.evaluate(LOG))[:80])
            await lair(pg, "sphinx", -6, 5, 10); await near(pg, 20*16+8, 12*16); await act(pg, "Call up"); o = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print(" again:", o)
            star = [x for x in o if "✦" in x]
            if star: await choose(pg, star[0][:20]); await pg.wait_for_timeout(1800); print(" answered:", await pg.evaluate("G.data.sphinxRock"), "| silver", await pg.evaluate("G.data.silver"), "|", (await pg.evaluate(LOG))[:100])
        if "graiai" in which:
            await pg.evaluate("G.data.aretai.Aiolos=40; delete G.data.told; G.data.anchors.gorgon=undefined")
            await lair(pg, "graiai", 7, -4, 12); await shot(pg, "graiai", 20*16+8, 10*16)
            await near(pg, 20*16+8, 12*16+6)
            print("graiai watch:", await act(pg, "Watch"), (await pg.evaluate(LOG))[:90])
            await pg.wait_for_function(f"{Wd}.graiaiSt?.passing", timeout=20000); print(" snatch:", await act(pg, "Snatch"))
            print(" ", (await pg.evaluate(f"{U}.talkLast.text"))[:140], "|", await opts(pg))
            await choose(pg, '"Tell me'); print(" told:", (await pg.evaluate(f"{U}.talkLast.text"))[:200], "| gorgon anchor:", await pg.evaluate("G.data.anchors.gorgon"), "| forced:", await pg.evaluate("G.data.forceTerrain[G.data.anchors.gorgon]"))
            await pg.evaluate(f"{U}.closeTalk()"); await pg.keyboard.press("m"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/myth_map.png"); await pg.keyboard.press("x")
        if "nemea" in which:
            await lair(pg, "nemea", -7, -3, 10); await shot(pg, "nemea", 20*16+8, 10*16)
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.nemean; a.appeased=true; a.rolled=true; s.player.setPosition(a.sprite.x-16, a.sprite.y); s.facing=2; G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='sword'); s.swingReady=0; s.tryStrike('sword'); }})()")
            print("nemea sword:", (await pg.evaluate(LOG))[:110], "| hp", await pg.evaluate(f"{Wd}.nemean.hp"))
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.nemean; s.land(a.sprite.x, a.sprite.y+3); }})()"); print(" arrow:", (await pg.evaluate(LOG))[:90])
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.nemean; a.hp=10; s.player.setPosition(a.sprite.x-16, a.sprite.y); G.data.aretai.Kratos=40; }})()"); await pg.wait_for_timeout(100)
            print(" wrestle:", await act(pg, "Wrestle")); print(" ", (await pg.evaluate(LOG))[:200], "| state", await pg.evaluate("G.data.nemea"))
            await pg.wait_for_timeout(500)
            await pg.evaluate(f"(()=>{{const s={Wd}; for (const p of s.pickups) if (p.id==='NemeanPelt') {{ s.player.setPosition(p.img?.x ?? p.x, p.img?.y ?? p.y); }} }})()"); await pg.wait_for_timeout(800)
            print(" pelt in pack:", await pg.evaluate("G.count('NemeanPelt')"), "| pickups:", await pg.evaluate(f"{Wd}.pickups.map(p=>p.id)"))
            if await pg.evaluate("G.count('NemeanPelt')"):
                await pg.evaluate("G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='NemeanPelt'); G.wear('NemeanPelt')"); print(" worn back:", await pg.evaluate("G.data.worn.back"))
        if "stym" in which:
            await pg.evaluate("G.data.favor.Athena=1")
            await lair(pg, "stymphalos", 5, 6, 5); await shot(pg, "stym", 20*16+8, 13*16)
            print("stym birds:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='stymphalian').length"))
            await near(pg, 13*16+8, 10*16+6); print(" altar:", await act(pg, "Athena's old altar"), (await pg.evaluate(LOG))[:120], "| Krotala", await pg.evaluate("G.count('Krotala')"))
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(22*16, 10*16); s.rattleAt=-1e9; s.rattle(); }})()"); print(" rattle:", (await pg.evaluate(LOG))[:120], "| reeling:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='stymphalian'&&a.reeling).length"))
            await pg.evaluate(f"(()=>{{const s={Wd}; for (const a of s.animals.filter(a=>a.kind==='stymphalian'&&a.state!=='dead')) {{ a.hp=0; s.kill(a); }} }})()")
            print(" cleared:", await pg.evaluate("G.data.stym"), "|", (await pg.evaluate(LOG))[:100])
        if "chimaera" in which:
            await pg.evaluate("G.data.vitality=G.vitalityMax; G.data.favor.Poseidon=12")
            await lair(pg, "chimaera", -4, -9, 11); await shot(pg, "chimaera", 20*16+8, 13*16)
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.chim; s.player.setPosition(a.sprite.x+80, a.sprite.y); a.charge(30); s.breathCd=0; s.invuln=0; }})()")
            await pg.wait_for_function(f"{Wd}.chim.breathing", timeout=20000); v0 = await pg.evaluate("G.data.vitality")
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.chim; s.player.setPosition(a.sprite.x + Math.cos(a.breathAng)*70, a.sprite.y + Math.sin(a.breathAng)*70); s.invuln=0; }})()")
            await pg.wait_for_function(f"!{Wd}.chim.breathing", timeout=10000); await pg.wait_for_timeout(100)
            print("chimaera fire: vitality", v0, "->", await pg.evaluate("G.data.vitality"), "|", (await pg.evaluate("window._log.slice(-3).join(' / ')"))[:200])
            await shot(pg, "chimaera_fire")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.breathCd=0; s.invuln=99; }})()"); await pg.wait_for_function(f"{Wd}.chim.breathing", timeout=20000)
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.chim; G.addItem('Lead',1); s.landSpear(a.sprite.x, a.sprite.y+3); }})()")
            print(" spear in the jaws:", (await pg.evaluate(LOG))[:160], "| state", await pg.evaluate("G.data.chimaera"))
        if "hint" in which:
            await pg.evaluate("G.data.anchors.nemea=undefined; delete G.data.hints?.nemea")
            await fresh(pg, 14, 0, 10)
            print("hint:", await pg.evaluate("[G.data.hints?.nemea, G.data.anchors.nemea]"), "|", await act(pg, "A broken sword"), (await pg.evaluate(LOG))[:120])
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
