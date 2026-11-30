"""Right click closes windows; squeezing between trees. Sections (args): close, squeeze, route, walker.
close: the journal, crafting, the inventory and the help each closed by a right click (and the click not acting in the world).
squeeze: a wall of trees across a cleared meadow; you walk (key d) through the gap between two of them: slowed, then free.
route: wayRoute across the wall: through it when it's solid, round by a gap when the gap is near, through when it's far.
walker: a traveler sent across the screen walks through the wall of trees (/home/claude/test/trees_walker.png)."""
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/works-and-days/tests')
from wayfarers import setup, Wd, U, spawn
SHOT = "/home/claude/test/"

WALL = f"""(gap)=>{{const s={Wd}; for(let y=1;y<29;y++) for(let x=2;x<38;x++) s.objects.putTileAt(-1,x,y);
  for(let y=1;y<29;y++) if (!gap.includes(y)) s.objects.putTileAt(7, 20, y);
  s.buildTrunks(); s.trunks.clear(true, true); s.trunkAt.clear();
  s.objects.forEachTile((t)=>{{ const r={{7:3,5:2.5}}[t.index]; if(!r) return; const z=s.add.zone(t.x*16+8, t.y*16+10, r*2, r*2); s.physics.add.existing(z, true); z.body.setCircle(r); s.trunks.add(z); s.trunkAt.set(t.x+','+t.y, z); }});
  for(const a of [...s.animals]) {{ a.sprite.destroy(); s.animals.splice(s.animals.indexOf(a),1); }} }}"""

async def main():
    which = sys.argv[1:] or ["close", "squeeze", "route", "walker"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 1, 3, 4, 0)
        await pg.wait_for_function(f"{Wd}.scene.isActive() && {Wd}.player", timeout=90000)
        if "close" in which:
            for name, open_js, is_open in [("journal", f"{U}.openJournal()", f"!!{U}.talkPanel"), ("crafting", f"{U}.openCraft()", f"!!{U}.craft"),
                                           ("inventory", f"{U}.toggleInventory()", f"!!{U}.inv"), ("help", f"{U}.help.setVisible(true); {U}.modal=true", f"{U}.help.visible")]:
                await pg.evaluate(open_js); await pg.wait_for_timeout(300)
                before = await pg.evaluate(is_open)
                await pg.evaluate("window._acted = 0; const s=" + Wd + "; const f0=s.interactNow.bind(s); s.interactNow=()=>{ const t=performance.now()-game.scene.getScene('UI').closedByE; if (t>=150) window._acted++; f0(); }; 0")
                await pg.mouse.click(480, 300, button="right"); await pg.wait_for_timeout(300)
                print(f"{name}: open {before} -> after a right click {await pg.evaluate(is_open)} | modal {await pg.evaluate(f'{U}.modal')} | acted in the world {await pg.evaluate('window._acted')}", flush=True)
        if "squeeze" in which:
            await pg.evaluate(f"({WALL})([])")
            # trunks of trees at y=14 and 15 sit at 234 and 250; between them your feet are at about 242
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(18*16, 237); s.invuln=99; G.data.fatigue=0; }})()"); await pg.wait_for_timeout(600)
            xs = []
            await pg.keyboard.down("d")
            for i in range(14):
                await pg.wait_for_timeout(500)
                xs.append(round(await pg.evaluate(f"{Wd}.player.x")))
            await pg.keyboard.up("d")
            print("walking east through the gap between two trees (x every 0.5 s):", xs, "| wall at", 20 * 16 + 8, flush=True)
            print(" passed:", xs[-1] > 21 * 16 + 8, "|", await pg.evaluate("window._log.filter(t=>/squeeze/.test(t)).join(' | ')"), flush=True)
            print(" factors: open ground", await pg.evaluate(f"{Wd}.treeFactor(18*16, 242)"), "| beside one trunk", await pg.evaluate(f"{Wd}.treeFactor(20*16+8-9, 234)") ,
                  "| between two", await pg.evaluate(f"{Wd}.treeFactor(20*16+8, 242)"), "| in a tree", await pg.evaluate(f"{Wd}.treeFactor(20*16+8, 234)"), flush=True)
        if "route" in which:
            for label, gap in [("a solid wall", []), ("a gap 2 rows off", [17]), ("a gap 12 rows off", [27])]:
                await pg.evaluate(f"({WALL})({gap})")
                r = await pg.evaluate(f"(()=>{{const p={Wd}.wayRoute(10*16+8, 15*16+8, 30, 15); return p ? p.map(([x,y])=>[x/16|0, y/16|0]) : null; }})()")
                cross = [pt for pt in r if pt[0] == 20] if r else None
                print(f"route across {label}: {len(r) if r else None} steps, crosses column 20 at {cross}", flush=True)
        if "walker" in which:
            await pg.evaluate(f"({WALL})([])")
            await spawn(pg, "traveler", True); await pg.wait_for_timeout(500)
            g = f"{Wd}.ways[0]"
            path = await pg.evaluate(f"(()=>{{const w={g}.people[0]; return (w.path||[]).map(([x,y])=>[x/16|0,y/16|0]).filter(p=>p[0]>=19&&p[0]<=21).slice(0,4); }})()")
            print("traveler's way across the wall:", path, flush=True)
            xs = []
            for i in range(24):
                await pg.wait_for_timeout(800)
                xs.append(await pg.evaluate(f"{g}.people[0].sprite.x|0"))
            print(" traveler x every 0.8 s:", xs, flush=True)
            await pg.evaluate(f"(()=>{{const s={Wd}, w={g}.people[0]; s.cameras.main.stopFollow(); s.cameras.main.centerOn(20*16, w.sprite.y);}})()"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=SHOT + "trees_walker.png")
        print("errors:", errs[:5], flush=True)
        await b.close()

asyncio.run(main())
