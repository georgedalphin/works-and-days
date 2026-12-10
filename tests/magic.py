"""Magic on the Thaumas model (Dec 9). Sections: plan, consecrate, great, almanac, wonder.
plan: the crop blessing's and solar witness' plans (moment / place / what you bring / would help), resonant extras.
consecrate: laurel laid on the house altar, ready next day (+2 in the plan).
great: prophecy on a sacred peak; flight with a Pegasus feather (over a tree, then down); invisibility (no notice,
ended by a strike); the shapeshifting dance (a wolf); beast speech with a deer. Aretai 40 for certain success.
almanac: the page, and the next eclipse. wonder: the sky's hours in a wonder's plan."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from rural import perform
from playwright.async_api import async_playwright
S = "game.scene.getScenes(true).find(s=>s.goTo)"
async def plan(pg, name):
    await pg.evaluate(f"{U}.closeTalk(); {U}.openArts()"); await pg.wait_for_timeout(150); await choose(pg, name)
    return await pg.evaluate(f"{U}.talkLast.text"), await opts(pg)
def show(t):
    return "\n   ".join(l for l in t.split("\n") if l.startswith(("The moment", "The place", "What you", "Would", "Altogether", "   ")))
async def main():
    which = sys.argv[1:] or ["plan", "consecrate", "great", "almanac", "wonder"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); print("setup ok", flush=True)
        await pg.evaluate("G.data.fatigue=0; G.essence={...G.essenceMax}; G.data.favor.Poseidon=12; G.data.currencies.Kleos=40; G.data.currencies.Pathos=40")
        if "plan" in which:
            await pg.evaluate("G.data.arts.push('crop','solar'); G.data.month=10; G.data.day=16; G.data.clock=0.5; G.addItem('Wine',2); G.addItem('Millet',3); G.addItem('Frankincense',2); G.addItem('Laurel',2)")
            t, o = await plan(pg, "Crop Blessing"); print("CROP (farm, spring dawn, full moon):\n  ", show(t)); print("  opts:", o)
            await pg.evaluate("G.data.clock=G.daylight/2")
            t, o = await plan(pg, "Solar Witness"); print("SOLAR (noon):\n  ", show(t)); print("  opts:", o)
            await choose(pg, "[ ] Lay in frankincense"); t = await pg.evaluate(f"{U}.talkLast.text"); print("  + frankincense:", [l for l in t.split("\n") if l.startswith(("What you", "Altogether"))])
        if "consecrate" in which:
            await pg.evaluate(f"G.data.arts.push('solar'); G.addItem('Laurel',2); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='Laurel'); {U}.openAltar('home')")
            o = await opts(pg); print("altar opts:", o)
            await choose(pg, "Lay your laurel"); print(" ", (await pg.evaluate(f"{U}.talkLast.text"))[:160], "|", await pg.evaluate("G.data.consecrated"))
            await pg.evaluate("G.data.day+=1"); t, o = await plan(pg, "Solar Witness")
            print("  next day:", [l for l in t.split("\n") if l.startswith(("What you", "Altogether"))], "|", [x for x in o.split(" / ") if "laurel" in x.lower() or "Incense" in x])
        if "great" in which:
            await pg.evaluate("for (const k of ['Aiolos','Phoenix','Metis','Thymos','Techne','Gnosis','Ourania','Pneuma','Oikos']) G.data.aretai[k]=40; G.data.arts.push('prophecy','flight','invisibility','shapeshift','beastspeech'); for (const [i,n] of [['Lyre',1],['Laurel',1],['Frankincense',1],['Figs',2],['PegasusFeather',1],['EagleFeather',2],['OliveOil',3],['FoxFur',1],['Hide',1],['SnakeSkin',1],['Wine',2],['Honey',2],['Meat',1],['Syrinx',1]]) G.addItem(i,n); G.data.month=1; G.data.day=16; G.data.clock=G.daylight/2")
            await visit(pg, 4, -6, "{terrain:9,special:false,feature:'x',cleared:[]}")
            r = await perform(pg, "Prophetic Verses"); print("PROPHECY:", r[:420].replace("\n", " "))
            await pg.evaluate(f"{U}.closeTalk(); G.data.clock=0.5")
            t, o = await plan(pg, "Flight"); print("FLIGHT plan:\n  ", show(t))
            r = await perform(pg, "Flight"); print(" flight:", r[:160].replace("\n", " "), "| flying:", await pg.evaluate(f"{S}.flying()"))
            await pg.evaluate(f"{U}.closeTalk()"); x0 = await pg.evaluate(f"{S}.player.x")
            await pg.keyboard.down("d"); await pg.wait_for_timeout(1200); await pg.keyboard.up("d")
            print("  moved", round(await pg.evaluate(f"{S}.player.x") - x0), "px in 1.2 s | collisions off:", await pg.evaluate(f"{S}.player.body.checkCollision.none"))
            await pg.evaluate(f"(()=>{{const s={S}; s.objLayer().removeTileAt(Math.floor(s.player.x/16), Math.floor((s.player.y+5)/16)); s.useNow(); }})()"); await pg.wait_for_timeout(200)
            print("  down:", await pg.evaluate("window._log.slice(-1)[0]"), "| spell", await pg.evaluate("G.data.spell"))
            await pg.evaluate("G.data.clock=G.daylight+ (24-G.daylight)/2; G.data.day=2")
            t, o = await plan(pg, "Invisibility"); print("INVIS plan:\n  ", show(t))
            r = await perform(pg, "Invisibility"); print(" invis:", r[:120].replace("\n", " "))
            await pg.evaluate(f"{U}.closeTalk()")
            print("  wolf notices?", await pg.evaluate(f"(()=>{{const s={S}; const a=s.makeCreature('wolf', s.player.x+40, s.player.y); a.hungerT=99; return [s.aggressionRoll(a, 10), s.hiddenFrom(a), s.player.alpha.toFixed(2)]; }})()"))
            await pg.evaluate(f"(()=>{{const s={S}; s.swingReady=0; s.tryStrike(null); }})()"); print("  after a strike:", await pg.evaluate("G.data.spell"), await pg.evaluate(f"{S}.player.alpha"))
            await visit(pg, -5, 3, "{terrain:2,special:false,feature:'x',cleared:[]}")
            await pg.evaluate("G.data.day=16; G.data.clock=G.daylight-1")
            t, o = await plan(pg, "Shapeshifting Dance"); print("SHAPE plan:\n  ", show(t))
            r = await perform(pg, "Shapeshifting Dance"); print(" shape:", r[:100].replace("\n", " "), "| opts:", await opts(pg))
            await choose(pg, "Become a wolf"); await pg.wait_for_timeout(300)
            print("  texture:", await pg.evaluate(f"{S}.player.texture.key"), "| form", await pg.evaluate(f"{S}.beastForm"))
            x0 = await pg.evaluate(f"{S}.player.x"); await pg.keyboard.down("a"); await pg.wait_for_timeout(1000); await pg.keyboard.up("a"); print("  wolf ran", round(x0 - await pg.evaluate(f"{S}.player.x")), "px in 1 s")
            await pg.screenshot(path="/home/claude/test/magic_wolf.png")
            await pg.evaluate(f"{S}.endSpell()"); print("  back:", await pg.evaluate(f"{S}.player.texture.key"))
            await pg.evaluate(f"(()=>{{const s={S}; const a=s.makeCreature('deer', s.player.x+30, s.player.y); a.appeased=true; a.state='idle'; }})()"); await pg.wait_for_timeout(200)
            r = await perform(pg, "Beast Speech"); print("BEAST:", r[:300].replace("\n", " "), "| deer lore:", await pg.evaluate("G.lore('deer')"))
        if "almanac" in which:
            await pg.evaluate(f"{U}.closeTalk(); {U}.openAlmanac()"); print("ALMANAC:", (await pg.evaluate(f"{U}.talkLast.text"))[:900])
            e = await pg.evaluate("(()=>{ for (let n=0;n<400;n++){ const e=eclipseToday(n); if(e) return [n,e,dateAhead(n)]; } })()"); print(" next eclipse:", e)
            if e:
                await pg.evaluate(f"(()=>{{const [m,d]=dateAhead({e[0]}); G.data.month=m; G.data.day=d; G.data.clock={"G.daylight/2" if e[1]=="sun" else "G.daylight+(24-G.daylight)/2"}; }})()"); await pg.wait_for_timeout(1500)
                print(" during it:", await pg.evaluate("skyNow()"), "|", await pg.evaluate("window._log.slice(-2).join(' / ')")[:300] if False else (await pg.evaluate("window._log.slice(-2).join(' / ')"))[:300])
                await pg.screenshot(path="/home/claude/test/magic_eclipse.png")
        if "wonder" in which:
            plan_ = await pg.evaluate("(()=>{ const W=window.WONDERS.keen; G.data.clock=0.5; const p=window.UIScene.wonderPlan(W,{clock:0.5,daylight:G.daylight,isDay:true,season:G.month.season,moon:G.moon,weather:'clear',festival:'',terrain:3,where:'home',crossroads:false,graveyard:false},''); return p.conds; })()")
            print("WONDER keen at dawn:", plan_)
        print("errors:", [e for e in errs if "has no frame" not in e][:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
