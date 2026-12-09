"""The wild folk one by one (Dec 9): a satyrs' den's satyrs and a grotto's nymphs, each named with a moving talk target;
chats (Aiolos/Pneuma) going well and badly; a satyr gone wild dancing at you and kicking; wine calming him; the group's
welcome counting; and peaceful travelers backing away from a drawn spear."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose, spawn
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def main():
    which = sys.argv[1:] or ["den", "grotto", "armed"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        if "den" in which:
            await visit(pg, 5, 4, "{terrain:2,special:false,feature:'Wild wood',cleared:[]}", "window.NYMPH_PCT=0; window.LAIR_PCT=100; window.LAIR_KIND='den';")
            print("den folk:", await pg.evaluate("JSON.stringify(G.data.screens['5,4'].lair.folk.map(f=>f.name))"))
            print("targets:", await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(l=>/satyr|Speak|den/i.test(l))"))
            # moving target follows the dancer
            xs = []
            for i in range(4): xs.append(await pg.evaluate(f"(()=>{{const t={Wd}.targets.find(t=>t.label==='Approach the satyr'); return Math.round(t.x)+','+Math.round(t.y); }})()")); await pg.wait_for_timeout(250)
            print("a target's place as he dances:", xs)
            fr = "G.data.screens['5,4'].lair.folk[0]"
            await pg.evaluate("G.data.aretai.Aiolos = 40")
            await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Approach the satyr').act()"); print(" opts:", await opts(pg))
            await choose(pg, "Fool around"); print(" good chat:", (await pg.evaluate(f"{U}.talkLast.text"))[:220], "| rel", await pg.evaluate(f"{fr}.rel"), "| den days", await pg.evaluate("G.data.screens['5,4'].lair.rel"))
            await pg.evaluate("G.data.aretai.Aiolos = -30")
            for k in range(4):
                await pg.evaluate(f"{fr}.talkDay = -1; {U}.closeTalk(); 0"); await pg.evaluate(f"{Wd}.talkFolk('satyr', {fr}, {Wd}.lairGroup(G.data.screens['5,4'].lair))")
                if "Fool around" not in await opts(pg): break
                await choose(pg, "Fool around")
            print(" after bad chats:", (await pg.evaluate(f"{U}.talkLast.text"))[:200], "| rel", await pg.evaluate(f"{fr}.rel"))
            await pg.evaluate(f"{U}.closeTalk(); G.data.vitality = G.vitalityMax; window._log.length = 0; 0")
            v0 = await pg.evaluate("G.data.vitality")
            await pg.wait_for_timeout(9000)
            print(" wild satyr: kicks", [t for t in await pg.evaluate("window._log") if "kicks" in t][:2], "| vitality", v0, "->", await pg.evaluate("G.data.vitality"))
            await pg.evaluate("G.addItem('Wine', 1); G.data.selected = G.data.slots.findIndex(s=>s&&s.id==='Wine')")
            await pg.evaluate(f"{Wd}.talkFolk('satyr', {fr}, {Wd}.lairGroup(G.data.screens['5,4'].lair))"); await choose(pg, "Give him")
            print(" wine:", (await pg.evaluate(f"{U}.talkLast.text"))[:160], "| rel", await pg.evaluate(f"{fr}.rel")); await pg.evaluate(f"{U}.closeTalk()")
        if "grotto" in which:
            await visit(pg, 6, 4, "{terrain:2,special:false,feature:'Wild wood',cleared:[]}", "window.NYMPH_PCT=0; window.LAIR_PCT=100; window.LAIR_KIND='grotto';")
            print("grotto folk:", await pg.evaluate("JSON.stringify(G.data.screens['6,4'].lair.folk.map(f=>f.name))"))
            await pg.evaluate("G.data.aretai.Pneuma = 40")
            await pg.evaluate(f"{Wd}.targets.find(t=>t.label==='Approach the nymph').act()"); print(" opts:", await opts(pg))
            await choose(pg, "Speak softly"); print(" chat:", (await pg.evaluate(f"{U}.talkLast.title + ' | ' + {U}.talkLast.text"))[:240])
            await pg.evaluate(f"{U}.closeTalk()"); print(" labels now:", await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(l=>/Speak with|nymph/.test(l))"))
        if "armed" in which:
            await visit(pg, 7, 4, "{terrain:3,special:false,feature:'Fields',cleared:[]}", "window.NYMPH_PCT=0; window.LAIR_PCT=0;")
            await spawn(pg, "traveler")
            await pg.evaluate(f"(()=>{{const s={Wd}, g=s.ways[0], w=g.people[0]; window._w=w; w.hold=99; s.player.setPosition(w.sprite.x-30, w.sprite.y); if(!G.count('spear')) G.addItem('spear',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='spear'); window._log.length=0; }})()")
            x0 = await pg.evaluate("window._w.sprite.x"); await pg.wait_for_timeout(2000)
            print("traveler with a spear 30 px off: moved", round(await pg.evaluate("window._w.sprite.x") - x0, 1), "px |", await pg.evaluate("window._log.filter(t=>/backs away/.test(t))"))
            await pg.evaluate("G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='hoe'); window._log.length=0"); await pg.wait_for_timeout(1500)
            print(" hoe in hand instead:", await pg.evaluate("window._log.filter(t=>/backs away/.test(t)).length"))
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
