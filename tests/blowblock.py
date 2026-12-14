"""No blow through stone, nor up or down a cliff (Dec 14) — yours or a beast's. Shots blowblock_rock.png,
blowblock_cliff.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
LOG = "window._log.slice(-1)[0]"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=0; G.data.vitality=99; }})()")
        # ---- rock: a boulder between you and a deer
        r = await pg.evaluate(f"""(()=>{{ const s={Wd}, L=s.objects; for (const a of [...s.animals]) {{ a.sprite.destroy(); }} s.animals=[];
          for (let y=13;y<=17;y++) for (let x=17;x<=23;x++) {{ L.putTileAt(-1,x,y); s.removeTrunk?.(x,y); }}
          s.player.setPosition(19*16+8, 15*16+4); s.facing=2; s.player.setVelocity(0,0);
          const a=s.makeCreature('deer', 21*16+8, 15*16+6); a.state='idle'; a.timer=99; a.sprite.setVelocity(0,0); window._d=a;
          const open = s.meleeTarget(40, 1)===a;
          L.putTileAt(8, 20, 15); const why = s.blowBlock(a.sprite.x, a.sprite.y); const t = s.meleeTarget(40, 1);
          return [open, why, t===a, s.blocked?.why]; }})()""")
        print("rock: open target?", r[0], "| with a boulder:", r[1], "target", r[2], "blocked:", r[3])
        if not r[0]: bad.append("deer not a target in the open")
        if r[1] != "rock" or r[2]: bad.append(f"hit through a boulder: {r}")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.swingReady=0; G.selectItem?.('spear'); }})()")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.swingReady=0; s.tryStrike('spear'); }})()"); await pg.wait_for_timeout(200)
        print(" swing:", await pg.evaluate(LOG), "| deer hp", await pg.evaluate("window._d.hp"))
        if await pg.evaluate("window._d.hp") >= 0 and await pg.evaluate("window._d.hp") < 8: bad.append("the deer was hurt through the boulder")
        # and the deer can't hit you through it either
        v0 = await pg.evaluate("G.data.vitality")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=0; s.struck(window._d); }})()")
        v1 = await pg.evaluate("G.data.vitality"); print(" a blow through the boulder: vitality", v0, "->", v1)
        if v1 != v0: bad.append("struck through a boulder")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(20*16+8, 15*16); }})()")
        await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/blowblock_rock.png")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player); }})()")
        # ---- a cliff: find an edge between two open tiles, a step apart
        found = None
        for i, t in enumerate([4, 12, 2, 8, 11, 9, 4, 12]):
            await visit(pg, 40 + i * 3, 20 + i, f"{{terrain:{t},special:false,feature:'x',cleared:[]}}", "")
            found = await pg.evaluate(f"""(()=>{{ const s={Wd}, r=s.relief, L=s.objects; if (!r?.any) return null;
              const open=(x,y)=>(L.getTileAt(x,y)?.index??-1)===-1 && !r.face[y*40+x];
              for (let y=4;y<26;y++) for (let x=4;x<36;x++) if (open(x,y) && open(x+1,y) && s.cliffStep(x,y,x+1,y)) return [x,y, s.cliffStep(x,y,x+1,y)];
              return null; }})()""")
            if found: break
        if not found: bad.append("no cliff found to test")
        else:
            x, y, d = found
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; for (const a of [...s.animals]) a.sprite.destroy(); s.animals=[];
              s.player.setPosition({x}*16+12, {y}*16+4); s.player.setVelocity(0,0); s.facing=2; s.invuln=0;
              const a=s.makeCreature('deer', ({x}+1)*16+5, {y}*16+6); a.state='idle'; a.timer=99; a.sprite.setVelocity(0,0); window._d=a;
              return [Math.round(Math.hypot(a.sprite.x-s.player.x, a.sprite.y-s.player.y)), s.blowBlock(a.sprite.x, a.sprite.y), s.meleeTarget(40,1)===a, s.levelAt(s.player.x,s.player.y+5), s.levelAt(a.sprite.x,a.sprite.y+4)]; }})()""")
            print("cliff at", found, ": distance", r[0], "| block:", r[1], "| target:", r[2], "| levels you/deer:", r[3], r[4])
            if r[1] != "cliff" or r[2]: bad.append(f"hit across a cliff: {r}")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.swingReady=0; s.tryStrike('spear'); }})()"); await pg.wait_for_timeout(200)
            print(" swing:", await pg.evaluate(LOG))
            v0 = await pg.evaluate("G.data.vitality"); await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=0; s.struck(window._d); }})()")
            v1 = await pg.evaluate("G.data.vitality"); print(" a blow across the cliff: vitality", v0, "->", v1)
            if v1 != v0: bad.append("struck across a cliff")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(({x}+1)*16, {y}*16); }})()")
            await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/blowblock_cliff.png")
        print("ERRORS:", errs[:5], "| problems:", bad)
        await b.close()
asyncio.run(main())
