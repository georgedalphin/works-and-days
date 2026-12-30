"""Nymphs at home (Dec 9). Sections: sheet, dryad, court, wed, others.
sheet: the four nymphs' six poses at 6x (nymphs_sheet.png).
dryad: a dryad's oak forced on a fresh forest screen; her idling sampled (states and frames), a shot (nymphs_dryad.png).
court: gifts (neutral returned, liked, loved, hated), the name and the first love's hint, talk's hints, heart 3 (her boon,
  the nearness refilling Earth), heart 6 (keepsake), the O list.
wed: heart 10, Artemis 8, a garland: married; the Farm with her oak (nymphs_farm.png); the morning's gift; her boon.
others: an oread's crag, the spring's naiad (migrated from the old Naiad), a Nereid in the shallows (nymphs_<kind>.png)."""
import asyncio, json, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
LOG = "window._log.slice(-1)[0]"
async def visit(pg, x, y, rec, extra=""):
    await pg.evaluate(f"G.data.screens['{x},{y}']={rec}; G.data.wx={x}; G.data.wy={y}; G.data.entry='W'; {extra} game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
    await pg.wait_for_timeout(1500); await pg.wait_for_function("game.scene.isActive('Wild') && game.scene.getScene('Wild').player?.active", timeout=60000); await pg.wait_for_timeout(1500)
async def shot(pg, path, zoom=4):
    await pg.evaluate(f"(()=>{{const s=game.scene.getScenes(true).find(s=>s.goTo), n=s.nymphHere; s.cameras.main.stopFollow(); s.cameras.main.setZoom({zoom}); if(n) s.cameras.main.centerOn(n.img.x, n.img.y - 10); }})()")
    await pg.wait_for_timeout(300); await pg.screenshot(path=path)
    await pg.evaluate("(()=>{const s=game.scene.getScenes(true).find(s=>s.goTo); s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);})()")
def give(item): return f"(()=>{{ if(!G.count('{item}')) G.addItem('{item}',1); G.data.selected=G.data.slots.findIndex(s=>s&&s.id==='{item}'); }})()"
async def main():
    which = sys.argv[1:] or ["sheet", "dryad", "court", "wed", "others"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        await pg.evaluate("window.WILD_HOME=true; 0")
        if "sheet" in which:
            await pg.evaluate("""(()=>{ const cv=document.createElement('canvas'); cv.id='sheet'; cv.width=96*6; cv.height=20*6*4+12; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.fillStyle='#7a9a48'; c.fillRect(0,0,cv.width,cv.height);
              ['dryad','naiad','nereid','oread'].forEach((k,i)=>{ const im=game.textures.get('nymph_'+k).getSourceImage(); c.drawImage(im,0,0,96,20,0,i*(120+4),576,120); });
              cv.style.position='fixed'; cv.style.left='0'; cv.style.top='0'; cv.style.zIndex=99; document.body.appendChild(cv); })()""")
            await pg.locator("#sheet").screenshot(path="/home/claude/test/nymphs_sheet.png"); await pg.evaluate("document.getElementById('sheet').remove()")
            print("sheet done")
        if any(w in which for w in ["dryad", "court", "wed"]):
            await visit(pg, 5, 3, "{terrain:2,special:false,feature:'Wild wood',cleared:[]}", "window.NYMPH_PCT=100; window.NYMPH_KIND='dryad';")
            n = await pg.evaluate(f"(()=>{{const r=G.data.screens['5,3'].nymph; return r && [r.kind, r.name, r.loves, r.likes, r.hates, !!{Wd}.nymphHere]; }})()")
            print("dryad home:", n)
            if "dryad" in which or "court" in which:
                seen = {}
                for i in range(30):
                    st = await pg.evaluate(f"(()=>{{const n={Wd}.nymphHere; return n.st+':'+n.img.frame.name; }})()"); seen[st] = seen.get(st, 0) + 1
                    await pg.wait_for_timeout(350)
                print("her idling (state:frame x samples):", seen)
                await shot(pg, "/home/claude/test/nymphs_dryad.png")
        if "court" in which or "wed" in which:
            await pg.evaluate(f"(()=>{{const s={Wd}, n=s.nymphHere; s.player.setPosition(n.img.x - 20, n.img.y); G.data.favor.Artemis = 0; }})()")
            await pg.evaluate(give("Stone")); await pg.evaluate(f"{Wd}.talkNymph()"); print(" first:", (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[:160].replace("\n", " "), "|", await opts(pg))
            await choose(pg, "Give her"); print(" stone:", await pg.evaluate("G.count('Stone')"), (await pg.evaluate(f"{U}.talkLast.text"))[:100])
            r = await pg.evaluate("G.data.screens['5,3'].nymph"); like, love, hate = r["likes"][0], r["loves"][0], r["hates"][0]
            await pg.evaluate(give(like)); await pg.evaluate(f"{Wd}.talkNymph()"); await choose(pg, "Give her")
            print(" liked", like, "rel", await pg.evaluate("G.data.screens['5,3'].nymph.rel"), "| gift again today offered:", "Give her" in await opts(pg))
            await pg.evaluate("G.data.screens['5,3'].nymph.giftDay=-1"); await pg.evaluate(give(love)); await pg.evaluate(f"{Wd}.talkNymph()"); await choose(pg, "Give her")
            t = await pg.evaluate(f"{U}.talkLast.text"); print(" loved", love, "rel", await pg.evaluate("G.data.screens['5,3'].nymph.rel"), "|", t[:400].replace("\n", " "))
            await choose(pg, "Talk with her"); print(" talk:", (await pg.evaluate(f"{U}.talkLast.text"))[:300].replace("\n", " "))
            await pg.evaluate("G.data.screens['5,3'].nymph.giftDay=-1"); await pg.evaluate(give(hate)); await pg.evaluate(f"{Wd}.talkNymph()"); await choose(pg, "Give her")
            print(" hated", hate, "rel", await pg.evaluate("G.data.screens['5,3'].nymph.rel"))
            # heart 3
            await pg.evaluate(f"(()=>{{const r=G.data.screens['5,3'].nymph; r.rel=2.5; r.giftDay=-1; }})()"); await pg.evaluate(give(love)); await pg.evaluate(f"{Wd}.talkNymph()"); await choose(pg, "Give her")
            print(" to heart 3:", (await pg.evaluate(f"{U}.talkLast.text"))[-260:].replace("\n", " "), "| Artemis", await pg.evaluate("G.data.favor.Artemis"))
            print(" options:", await opts(pg))
            await choose(pg, "Rest in the shade"); print(" boon:", (await pg.evaluate(f"{U}.talkLast.text"))[:220], "| blessed:", await pg.evaluate("G.blessed('nymph_dryad')"))
            await pg.evaluate(f"{U}.closeTalk(); G.essence.Earth=0; 0"); await pg.wait_for_timeout(1500)
            print(" Earth refilling near her, after 1.5 s:", await pg.evaluate("[G.essence.Earth.toFixed(2), G.essenceMax.Earth]"), "|", await pg.evaluate("window._log.filter(t=>/comes back quickly/.test(t)).length"))
            # heart 6
            await pg.evaluate(f"(()=>{{const r=G.data.screens['5,3'].nymph; r.rel=5.5; r.giftDay=-1; }})()"); await pg.evaluate(give(love)); await pg.evaluate(f"{Wd}.talkNymph()"); await choose(pg, "Give her")
            print(" to heart 6:", (await pg.evaluate(f"{U}.talkLast.text"))[-200:].replace("\n", " "))
            await pg.evaluate(f"{U}.closeTalk(); {U}.openQuests()"); await pg.wait_for_timeout(200)
            print(" O:", [l for l in (await pg.evaluate(f"{U}.talkLast.text")).split("\n") if "dryad" in l or "NYMPHS" in l])
            await pg.evaluate(f"{U}.closeTalk()")
        if "wed" in which:
            await pg.evaluate(f"(()=>{{const r=G.data.screens['5,3'].nymph; r.rel=10; G.data.favor.Artemis=7; G.data.friends=(G.data.friends??[]).filter(f=>f.role!=='spouse'); }})()")
            await pg.evaluate(f"{Wd}.talkNymph()"); print(" at 10, Artemis 7:", [o for o in (await opts(pg)).split(" / ") if "hand" in o or "favor" in o or "garland" in o])
            await pg.evaluate("G.data.favor.Artemis=8"); await pg.evaluate(give("Garland")); await pg.evaluate(f"{U}.closeTalk(); {Wd}.talkNymph()")
            await choose(pg, "Offer her a garland"); print(" wed:", (await pg.evaluate(f"{U}.talkLast.text"))[:300].replace("\n", " "))
            print(" spouse:", await pg.evaluate("[G.spouse?.name, G.spouse?.nymph, !!G.data.nymphWife, G.data.screens['5,3'].nymph.married]"))
            await pg.evaluate(f"{U}.closeTalk(); G.data.scene='Farm'; game.scene.getScenes(true).find(s=>s.goTo).goTo('Farm')")
            try: await pg.wait_for_function("game.scene.isActive('Farm') && game.scene.getScene('Farm').player?.active", timeout=40000)
            except Exception: print("farm didn't start:", errs[:3]); raise
            await pg.wait_for_timeout(1500)
            print(" farm: wife here", await pg.evaluate("!!game.scene.getScene('Farm').nymphHere && game.scene.getScene('Farm').nymphHere.img.visible"))
            await pg.wait_for_timeout(6000); await shot(pg, "/home/claude/test/nymphs_farm.png", 3)
            notes = await pg.evaluate("(()=>{ const n=[]; G.chores(n); return n.filter(t=>/honey|thyme|salt|water/i.test(t)); })()"); print(" morning:", notes)
            await pg.evaluate("(()=>{ const w=G.data.nymphWife; w.talkDay=-1; w.boonDay=-1; w.giftDay=-1; })()"); await pg.evaluate(give("Honey"))
            await pg.evaluate("game.scene.getScene('Farm').talkNymph()"); print(" wife:", (await pg.evaluate(f"{U}.talkLast.title + ' | ' + {U}.talkLast.subtitle + ' | ' + {U}.talkLast.text"))[:200], "|", await opts(pg))
            await choose(pg, "Sit and talk"); print(" love noted:", await pg.evaluate("(G.data.tir.ev['love'] ?? 0)"))
            await pg.evaluate(f"{U}.closeTalk()")
        if "others" in which:
            await visit(pg, 6, 3, "{terrain:4,special:false,feature:'Bare hills',cleared:[]}", "window.NYMPH_PCT=100; window.NYMPH_KIND='oread';")
            print("oread:", await pg.evaluate(f"!!{Wd}.nymphHere && {Wd}.nymphHere.rec.kind"), "| errors", errs[:2]); await shot(pg, "/home/claude/test/nymphs_oread.png")
            sp = await pg.evaluate("G.data.anchors.spring"); sx, sy = map(int, sp.split(","))
            await pg.evaluate("G.data.myth.naiad = { days: 3, name: 'Pegaia', last: -1, gift: -1 }")
            await visit(pg, sx, sy, "{terrain:1,special:false,feature:'Spring',cleared:[]}", "window.NYMPH_KIND=undefined;")
            print("spring naiad:", await pg.evaluate(f"(()=>{{const n={Wd}.nymphHere; return n && [n.rec.kind, n.rec.name, n.rec.rel, n.rec.told, !!n.water]; }})()")); await shot(pg, "/home/claude/test/nymphs_naiad.png")
            await visit(pg, 7, 3, "{terrain:7,special:false,feature:'Beach',cleared:[],shore:{N:'0',S:'1',E:'0',W:'0'}}", "window.NYMPH_PCT=100; window.NYMPH_KIND='nereid';")
            print("nereid:", await pg.evaluate(f"(()=>{{const n={Wd}.nymphHere; return n && [n.rec.kind, !!n.water]; }})()"), await pg.evaluate("JSON.stringify(G.data.screens['7,3'].nymph)"))
            await pg.evaluate(f"(()=>{{const n={Wd}.nymphHere; if(n) {{ n.st='bathe'; n.t=20; n.gx=n.water[0]; n.gy=n.water[1]+6; }} }})()"); await pg.wait_for_timeout(2500)
            await shot(pg, "/home/claude/test/nymphs_nereid.png")
        print("errors:", errs[:4]); await b.close()
if __name__ == "__main__": asyncio.run(main())
