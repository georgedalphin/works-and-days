"""Packs and scavengers, and the swing. Sections (args): pack, carrion, lion, charge, swing.
pack: three wolves and a deer on a cleared forest screen: the lead stalks, the others fan out to the flanks (/home/claude/test/packs_flank.png),
the run (one roll, better with more), the kill shared; then six trials, pack vs a lone wolf.
carrion: after the kill, the birds come and circle (the sign, with its direction), land when the wolves leave (packs_carrion.png), lift when you come near.
lion: plains, a lion with two jackals trailing it; the lion's kill, the jackals waiting their turn, then feeding, and snatching meat (packs_lion.png).
charge: one wolf of a pack charges you: the others follow.
swing: the axe, sword and spear swung (or thrust) facing each way (packs_swing_<item>_<facing>.png, zoomed)."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, log, U, Wd
SHOT = "/home/claude/test/"

async def go_screen(pg, terrain, key):
    await pg.evaluate(f"G.data.screens['{key}']={{terrain:{terrain},special:false,cleared:[]}}; G.data.wx={key.split(',')[0]}; G.data.wy={key.split(',')[1]}; G.data.entry='W'; G.data.scene='Wild'; {U}.closeTalk(); game.scene.getScenes(true).find(s=>s.goTo).goTo('Wild')")
    await pg.wait_for_function(f"game.scene.isActive('Wild') && {Wd}.player && !{Wd}.leaving", timeout=90000); await pg.wait_for_timeout(2000)
    await pg.evaluate(f"{U}.closeTalk()")

CLEAR = f"""(()=>{{const s={Wd}; for(let y=2;y<28;y++) for(let x=2;x<38;x++) s.objects.putTileAt(-1,x,y);
  for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }}
  for (const c of s.carrion) {{ for (const b of c.birds) b.s.destroy(); c.prey.sprite.destroy(); }}
  s.carrion=[]; s.hunts=new Map(); s.ruts=[]; s.ways.forEach(g=>{{g.gone=true; g.people.forEach(w=>w.sprite.setVisible(false));}});
  s.player.setPosition(20*16, 25*16); s.invuln=0; G.data.vitality=G.vitalityMax; G.data.fatigue=0; s.arrivals=[]; s.fauna=[]; }})()"""
HUNT = f"[...{Wd}.hunts].map(([a,h])=>a.kind+(h.lead?'(flank '+h.side+')':'(lead)')+':'+h.phase+(h.sure===undefined?'':h.sure?' sure':' unsure')+(h.helper?' helper':'')+'@'+(a.sprite.x|0)+','+(a.sprite.y|0)).join(' ')"

async def pack_hunt(pg, n_wolves, shot=None, verbose=False):
    await pg.evaluate(CLEAR)
    await pg.evaluate(f"""(()=>{{const s={Wd}; const ws=[]; for(let i=0;i<{n_wolves};i++) {{ const a=s.makeCreature('wolf', 10*16+i*14, 12*16+(i%2)*10); a.appeased=false; a.rolled=true; a.rerollT=999; ws.push(a); }}
      if (ws.length>1) ws.forEach(a=>a.pack=ws); const d=s.makeCreature('deer', 17*16+8, 12*16); d.rolled=true; d.rerollT=999; window._deer=d; window._ws=ws;
      ws[0].hungerT=0; ws.slice(1).forEach(a=>a.hungerT=99); }})()""")
    seen_flank = False
    for i in range(40):
        await pg.wait_for_timeout(400)
        h = await pg.evaluate(HUNT)
        if verbose and i % 2 == 0: print(f"   {i*0.4:.1f}s", h, "| deer", await pg.evaluate("window._deer.state"), flush=True)
        if shot and not seen_flank and "flank" in h and "stalk" in h:
            await pg.wait_for_timeout(700)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.centerOn(15*16, 12*16);}})()")
            await pg.screenshot(path=SHOT + shot); seen_flank = True
            await pg.evaluate(f"{Wd}.cameras.main.startFollow({Wd}.player)")
        if await pg.evaluate("window._deer.state==='dead'") or (await pg.evaluate(f"{Wd}.hunts.size") == 0 and i > 2): break
    return await pg.evaluate("window._deer.state==='dead'"), await pg.evaluate(HUNT)

async def main():
    which = sys.argv[1:] or ["swing", "pack", "carrion", "charge", "lion"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 4, 3, 2, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        await pg.evaluate("G.data.favor.Poseidon = 12; G.data.clock = 3")
        if "swing" in which:
            await go_screen(pg, 1, "6,7"); await pg.evaluate(CLEAR)
            await pg.evaluate("['axe','sword','spear'].forEach(id=>{ if(!G.count(id)) G.addItem(id,1); })")
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(7)"); await pg.wait_for_timeout(1500)
            for item in ["axe", "sword", "spear"]:
                for f in [2, 1, 0, 3]:
                    await pg.evaluate(f"(()=>{{ const s={Wd}; G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='{item}'); s.facing={f}; s.cameras.main.setZoom(7); G.essence={{...G.essenceMax}}; G.data.fatigue=0; if ('{item}'==='axe') {{ const [x,y]=s.facingTile(); s.objects.putTileAt(5, x, y); s.useItem(); }} else s.tryStrike('{item}'); }})()")
                    await pg.wait_for_timeout(70)
                    await pg.screenshot(path=SHOT + f"packs_swing_{item}_{f}.png", clip={"x": 380, "y": 220, "width": 200, "height": 200})
                    await pg.wait_for_timeout(400)
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(3)")
            print("swing shots taken |", await log(pg, 1), flush=True)
        if "pack" in which or "carrion" in which:
            await go_screen(pg, 2, "6,8")
            ok, h = await pack_hunt(pg, 3, shot="packs_flank.png", verbose=True)
            print("pack of 3: kill", ok, "|", h, "|", await pg.evaluate("window._log.filter(t=>/run down|together/.test(t)).slice(-1)[0]"), flush=True)
        if "carrion" in which:
            await pg.evaluate(f"{Wd}.carrion.forEach(c=>c.t=Math.max(c.t,5))"); await pg.wait_for_timeout(5000)
            print("carrion:", await pg.evaluate(f"{Wd}.carrion.map(c=>c.kind+' birds '+c.birds.map(b=>b.mode).join(',')+' t'+c.t.toFixed(0)).join(' ; ')"), flush=True)
            await pg.evaluate(f"{Wd}.player.setPosition(36*16, 26*16)"); await pg.wait_for_timeout(1500)
            print(" sign:", await pg.evaluate("window._log.filter(t=>/circling/.test(t)).join(' | ')"), flush=True)
            # the wolves finish
            await pg.evaluate(f"[...{Wd}.hunts.values()].forEach(h=>{{ if(h.phase==='feed') h.t=h.dur+1; }})"); await pg.wait_for_timeout(1500)
            await pg.evaluate(f"(()=>{{ const s={Wd}; window._ws.forEach(a=>{{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }}); s.carrion.forEach(c=>c.t=Math.max(c.t,14)); }})()")
            for i in range(20):
                await pg.wait_for_timeout(600)
                if await pg.evaluate(f"{Wd}.carrion[0]?.birds.filter(b=>b.mode==='peck').length >= 2"): break
            print(" landed:", await pg.evaluate(f"{Wd}.carrion.map(c=>c.birds.map(b=>b.mode).join(',')).join(';')"), "| drops", await pg.evaluate(f"{Wd}.pickups.map(p=>p.id+' '+p.qty).join(', ')"), flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}, c=s.carrion[0]; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4).centerOn(c.x, c.y-10);}})()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=SHOT + "packs_carrion.png")
            await pg.evaluate(f"(()=>{{const s={Wd}, c=s.carrion[0]; s.cameras.main.setZoom(3).startFollow(s.player); s.player.setPosition(c.x+40, c.y);}})()"); await pg.wait_for_timeout(1500)
            print(" you come near:", await pg.evaluate(f"{Wd}.carrion.map(c=>c.birds.map(b=>b.mode).join(',')).join(';')"), "|", await pg.evaluate("window._log.filter(t=>/heave up/.test(t)).join(' | ')"), flush=True)
        if "pack" in which:
            res = {"pack": 0, "lone": 0}
            for k, n in [("pack", 3), ("lone", 1)]:
                for t in range(6):
                    ok, _ = await pack_hunt(pg, n)
                    res[k] += ok
            print("kills in 6 hunts:", res, flush=True)
        if "charge" in which:
            await go_screen(pg, 2, "6,9") if not await pg.evaluate("game.scene.isActive('Wild')") else None
            await pg.evaluate(CLEAR)
            await pg.evaluate(f"""(()=>{{const s={Wd}; const ws=[]; for(let i=0;i<3;i++) ws.push(s.makeCreature('wolf', s.player.x+90+i*14, s.player.y-30+i*12)); ws.forEach(a=>{{a.pack=ws; a.rolled=true; a.rerollT=999; a.hungerT=999;}}); window._ws=ws; s.aggressionRoll(ws[0], 30); }})()""")
            await pg.wait_for_timeout(2500)
            print("charge:", await pg.evaluate("window._ws.map(a=>a.state).join(',')"), "|", await pg.evaluate("window._log.filter(t=>/pack/.test(t)).slice(-1)[0]"), flush=True)
        if "lion" in which:
            await go_screen(pg, 10, "6,10"); await pg.evaluate(CLEAR)
            await pg.evaluate(f"""(()=>{{const s={Wd}; const l=s.makeCreature('lion', 12*16, 10*16); l.rolled=true; l.rerollT=999; l.appeased=false; l.hungerT=999; window._lion=l;
              const js=[s.makeCreature('jackal', 30*16, 20*16), s.makeCreature('jackal', 31*16, 21*16)]; js.forEach(j=>{{j.pack=js; j.rolled=true; j.rerollT=999; j.hungerT=999;}}); window._js=js; s.jackalT=0; }})()""")
            await pg.wait_for_timeout(6000)
            print("jackals trailing the lion:", await pg.evaluate("window._js.map(j=>Math.round(Math.hypot(j.sprite.x-window._lion.sprite.x, j.sprite.y-window._lion.sprite.y))).join(',')"), "px", flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}; const d=s.makeCreature('deer', window._lion.sprite.x+70, window._lion.sprite.y); d.rolled=true; d.rerollT=999; window._deer=d; window._lion.hungerT=0; }})()")
            for i in range(30):
                await pg.wait_for_timeout(500)
                if await pg.evaluate("window._deer.state==='dead'") or (i > 6 and await pg.evaluate(f"{Wd}.hunts.size") == 0): break
            print(" lion:", await pg.evaluate(HUNT), "| deer", await pg.evaluate("window._deer.state"), flush=True)
            if await pg.evaluate("window._deer.state!=='dead'"):
                await pg.evaluate(f"(()=>{{const s={Wd}, d=window._deer, l=window._lion; d.state='dead'; d.sprite.setVelocity(0,0).setFlipY(true).setTint(0xb0a090); l.sprite.setPosition(d.sprite.x-9, d.sprite.y); l.state='stalk'; s.hunts.set(l, {{prey:d, phase:'feed', t:0, dur:40}}); s.addCarrion(d, l); }})()")
            await pg.wait_for_timeout(5000)
            print(" waiting:", await pg.evaluate(f"(()=>{{const c={Wd}.carrion[0]; return [...c.jackals.keys()].map(j=>Math.round(Math.hypot(j.sprite.x-c.x,j.sprite.y-c.y))+'px').join(',')}})()"), flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}, c=s.carrion[0]; s.cameras.main.stopFollow(); s.cameras.main.setZoom(3).centerOn(c.x, c.y);}})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=SHOT + "packs_lion.png")
            # the lion is driven off: the whole carcass, meat and all, and you far away
            await pg.evaluate(f"(()=>{{const s={Wd}, l=window._lion, h=s.hunts.get(l); s.hunts.delete(l); s.leaveKill(l, h.prey, true); l.state='walk'; l.tx=l.sprite.x-300; l.ty=l.sprite.y; l.timer=8; s.player.setPosition(36*16, 26*16); s.cameras.main.startFollow(s.player); }})()")
            for i in range(30):
                await pg.wait_for_timeout(600)
                if await pg.evaluate("window._log.some(t=>/snatches/.test(t))"): break
            print(" feeding:", await pg.evaluate(f"{Wd}.carrion.map(c=>[...c.jackals.values()].map(v=>v.toFixed(0)).join(',')+' fed '+c.fed).join(';')"), "|", await pg.evaluate("window._log.filter(t=>/snatches|leaves its kill/.test(t)).join(' | ')"), "| meat left", await pg.evaluate(f"{Wd}.pickups.filter(p=>p.id==='Meat').length"), flush=True)
        print("errors:", errs[:5], flush=True)
        await b.close()

if __name__ == "__main__": asyncio.run(main())
