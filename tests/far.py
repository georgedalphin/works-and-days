"""Farther lairs, hamlets and the far wonders (Dec 10). Sections: dist, hamlet, fleece, hesp, apple.
Shots far_<name>.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from myth import lair, shot, near, act, Wd, LOG
from hints import fresh
from playwright.async_api import async_playwright
async def shot2(pg, name, x, y):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3); s.cameras.main.centerOn({x},{y}); }})()")
    await pg.wait_for_timeout(400); await pg.screenshot(path=f"/home/claude/test/far_{name}.png")
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.startFollow(s.player);}})()")
async def main():
    which = sys.argv[1:] or ["dist", "hamlet", "fleece", "hesp", "spring", "fhint", "apple"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        await pg.evaluate("G.data.fatigue=0; G.essence={...G.essenceMax}")
        if "dist" in which:
            print("lairs:", await pg.evaluate("MYTH_LAIRS.map(l=>l.kind+':'+l.depth).join(' ')"), "| cyclops/gorgon/hydra/pegasus:", await pg.evaluate("['cyclops','gorgon','hydra','pegasus'].map(k=>lairDef(k).depth)"))
            r = await pg.evaluate("""(()=>{ const s=G.data.seed; let minF=99, minH=99, nH=0, onF=0; for(let y=-30;y<=30;y++) for(let x=-30;x<=30;x++){ const d=Math.abs(x)+Math.abs(y); if(fortressAt(s,x,y)) minF=Math.min(minF,d); const h=hamletAt(s,x,y); if(h){ nH++; minH=Math.min(minH,d); if(fortressAt(s,x,y)) onF++; } } return {minF,minH,nH,onF}; })()""")
            print(" nearest citadel / hamlet:", r)
        if "hamlet" in which:
            h = await pg.evaluate("""(()=>{ const s=G.data.seed; for(let r=4;r<20;r++) for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) if(Math.abs(x)+Math.abs(y)===r){ const h=hamletAt(s,x,y); if(h) return h; } })()""")
            print("hamlet:", h)
            await visit(pg, h["x"], h["y"], "{terrain:1,special:false,feature:'x',cleared:[]}", "")
            print(" hamlet here:", await pg.evaluate(f"{Wd}.hamlet?.name"), "| folk:", await pg.evaluate(f"{Wd}.hamletFolk.length"), "| log:", (await pg.evaluate(LOG))[:120])
            await shot2(pg, "hamlet", 20*16, 14*16)
            print(" targets:", await pg.evaluate(f"{Wd}.targets.map(t=>t.label).filter(Boolean).slice(0,12).join(' | ')"))
            await pg.evaluate(f"(()=>{{const s={Wd}; const t=s.targets.find(q=>q.label&&/wine|Wine/.test(q.label)); if(t) s.player.setPosition(t.x,t.y+6); }})()")
            r = await act(pg, "The wine-shop"); print(" shop:", r, await opts(pg) if r=='ok' else '')
            await pg.evaluate(f"{U}.closeTalk && {U}.closeTalk()")
            r = await act(pg, "Knock"); print(" knock:", r, (await pg.evaluate(f"{U}.talkLast?.text ?? ''"))[:120], await opts(pg) if r=='ok' else '')
            await pg.evaluate(f"{U}.closeTalk && {U}.closeTalk()")
            await pg.keyboard.press("m"); await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/far_map.png"); await pg.keyboard.press("m"); await pg.wait_for_timeout(200)
        if "fleece" in which:
            await lair(pg, "fleece", 9, 8, 2); await shot2(pg, "fleece", 20*16+8, 11*16)
            print("fleece:", (await pg.evaluate(LOG))[:100], "| serpent:", await pg.evaluate(f"{Wd}.serpent?.kind"))
            await near(pg, 20*16+16, 12*16+16); await pg.wait_for_timeout(300)
            print(" guard charges:", await pg.evaluate(f"{Wd}.serpent.state"))
            await pg.evaluate(f"(()=>{{const s={Wd}; s.serpent.state='idle'; s.serpent.sprite.setPosition(20*16+8, 13*16+14); }})()")
            print(" take awake:", await act(pg, "Take the Golden"), (await pg.evaluate(LOG))[:80])
            await pg.evaluate(f"(()=>{{const s={Wd}; s.serpent.state='idle'; s.serpent.sprite.setVelocity(0,0); s.serpent.sprite.setPosition(20*16+8, 13*16+14); s.player.setPosition(20*16+8, 15*16+10); G.addItem('Lyre',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='Lyre'); G.data.aretai.Pneuma=40; G.essence={{...G.essenceMax}}; }})()")
            print(" lull:", await act(pg, "Play the serpent"), (await pg.evaluate(LOG))[:110], "| sleepT", await pg.evaluate(f"{Wd}.serpent.sleepT"))
            await pg.wait_for_timeout(500); await shot2(pg, "fleece_asleep", 20*16+8, 11*16)
            await pg.evaluate(f"{Wd}.player.setPosition(20*16+16, 13*16)"); await pg.wait_for_timeout(300)
            print(" still asleep near tree:", await pg.evaluate(f"[{Wd}.serpent.sleepT>0, {Wd}.serpent.state]"))
            print(" take:", await act(pg, "Take the Golden"), (await pg.evaluate(LOG))[:120], "| fleece", await pg.evaluate("G.count('GoldenFleece')"), await pg.evaluate("G.data.fleece"))
            await pg.evaluate("G.wear('GoldenFleece')"); print(" worn:", await pg.evaluate("G.data.worn.back"))
            # strike while asleep: a strong blow, it wakes
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.serpent; a.sleepT=50; G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='sword'); s.player.setPosition(a.sprite.x-16, a.sprite.y); s.facing=2; s.swingReady=0; s.hitOne(a,'sword',false,{{knock:0}}); }})()")
            print(" strike asleep:", (await pg.evaluate("window._log.slice(-2).join(' / ')"))[:200], "| hp", await pg.evaluate(f"{Wd}.serpent.hp"), "| sleepT", await pg.evaluate(f"{Wd}.serpent.sleepT"))
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.serpent; a.hp=1; s.hitOne(a,'sword',false,{{knock:0}}); }})()"); await pg.wait_for_timeout(200)
            print(" slain:", await pg.evaluate("G.data.fleece"), (await pg.evaluate(LOG))[:100])
            # the draught
            await lair(pg, "fleece", 9, 8, 2)
        if "hesp" in which:
            await pg.evaluate("delete G.data.hesperides; G.data.fatigue=0")
            await lair(pg, "hesperides", -12, 10, 1); await shot2(pg, "hesp", 22*16, 12*16)
            print("hesp:", (await pg.evaluate(LOG))[:120], "| serpent:", await pg.evaluate(f"{Wd}.serpent?.kind"))
            await near(pg, 13*16+8, 17*16+2); print(" talk:", await act(pg, "Speak with the Hesperides"), (await pg.evaluate(f"{U}.talkLast.text"))[:100], await opts(pg))
            await choose(pg, "Sit and listen"); print(" listen:", (await pg.evaluate(f"{U}.talkLast.text"))[-80:].replace("\n"," "))
            await pg.evaluate(f"{U}.closeTalk(); G.npcRec('hesperides').rel=4; G.addItem('Honey',2)"); await act(pg, "Speak with the Hesperides"); print(" at 4:", await opts(pg))
            await choose(pg, "Ask them for a golden"); print(" apple:", (await pg.evaluate(f"{U}.talkLast.text"))[-120:], "| apples", await pg.evaluate("G.count('GoldenApple')"))
            await choose(pg, "Back"); print(" again:", await opts(pg)); await pg.evaluate(f"{U}.closeTalk()")
            # Atlas
            await near(pg, 30*16+8, 9*16+12); print(" atlas:", await act(pg, "Speak with Atlas"), await opts(pg))
            await pg.evaluate("G.data.aretai.Kratos=40; G.data.aretai.Metis=40; G.essence={...G.essenceMax}; G.data.fatigue=0")
            await choose(pg, "Take the sky"); print(" sky:", (await pg.evaluate(f"{U}.talkLast.text"))[:80], "|", await opts(pg))
            await choose(pg, '"Of course'); print(" trick:", (await pg.evaluate(f"{U}.talkLast.text"))[-140:], "| apples", await pg.evaluate("G.count('GoldenApple')"), await pg.evaluate("G.data.hesperides"))
            await pg.evaluate(f"{U}.closeTalk()")
            await near(pg, 20*16+8, 13*16+4); await pg.wait_for_timeout(300); print(" ladon guards:", await pg.evaluate(f"{Wd}.serpent.state"))
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.serpent; a.hp=1; s.hitOne(a,'sword',false,{{knock:0}}); }})()"); await pg.wait_for_timeout(200)
            print(" ladon slain:", await pg.evaluate("G.data.hesperides"), "| rel", await pg.evaluate("G.rel('hesperides')"), (await pg.evaluate(LOG))[:90])
            await near(pg, 20*16+8, 12*16+18); print(" pick:", await act(pg, "The golden apples"), (await pg.evaluate(LOG))[:100])
        if "spring" in which:
            await pg.evaluate("G.data.anchors.spring=undefined; G.data.anchors.satyrs=undefined")
            k = await pg.evaluate("""(()=>{ const s=G.data.seed; for(let r=3;r<12;r++) for(let y=-r;y<=r;y++) for(let x=-r;x<=r;x++) if(Math.abs(x)+Math.abs(y)===r && !G.data.screens[x+','+y] && !hamletAt(s,x,y) && !fortressAt(s,x,y) && ((screenSeed(x,y)^s)>>>3)%8===0) return [x,y]; })()""")
            print("spring candidate:", k); await fresh(pg, k[0], k[1], 1)
            print(" anchored:", await pg.evaluate("[G.data.anchors.spring, G.data.wx+','+G.data.wy]"), "| near-home spring screens rolled before:", await pg.evaluate("Object.keys(G.data.screens).length"))
        if "fhint" in which:
            await pg.evaluate("G.data.anchors.chiron='-40,-40'; G.data.anchors.fleece=undefined; delete G.data.hints?.fleece")
            await fresh(pg, 18, 1, 2)
            print("fleece hint:", await pg.evaluate("[G.data.hints?.fleece, G.data.anchors.fleece]"), "|", await act(pg, "Golden wool"), (await pg.evaluate(LOG))[:120])
            await pg.evaluate("(()=>{const s=game.scene.getScene('Wild'); const t=s.targets.find(q=>q.label&&q.label.startsWith('Golden wool')); if(t){s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(t.x,t.y);} })()"); await pg.wait_for_timeout(400); await pg.screenshot(path="/home/claude/test/far_fhint.png")
        if "apple" in which:
            await pg.evaluate("G.addItem('GoldenApple',1); G.data.lifeThread=3; G.data.vitality=2; G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='GoldenApple')")
            t0 = await pg.evaluate("G.data.threadMax")
            await pg.evaluate(f"{Wd}.useGear('GoldenApple')")
            print("apple:", (await pg.evaluate(LOG))[:200], "| thread", t0, "->", await pg.evaluate("[G.data.lifeThread, G.data.threadMax, G.data.vitality, G.vitalityMax]"))
        print("errors:", [e for e in errs if "favicon" not in e][:6])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
