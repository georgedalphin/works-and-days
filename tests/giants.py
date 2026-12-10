"""Giants of the lesser kinds (Dec 10). Sections: crab, scorpion, snake, rate. Shots giant_<kind>.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
CASES = {"crab": ("gcrab", 9, 3, 7), "scorpion": ("gscorpion", -8, 4, 8), "snake": ("gsnake", 6, -7, 11)}
async def main():
    which = sys.argv[1:] or ["crab", "scorpion", "snake", "rate"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3); print("setup ok", flush=True)
        await pg.evaluate("G.data.month=1")  # summer: vipers about
        for sec in [k for k in CASES if k in which]:
            kind, x, y, t = CASES[sec]
            await pg.evaluate("window.GIANT_PCT=100; G.data.fatigue=0; G.data.vitality=G.vitalityMax; G.essence={...G.essenceMax}")
            await visit(pg, x, y, f"{{terrain:{t},special:false,feature:'x',cleared:[]}}", "")
            await pg.wait_for_timeout(1500)
            info = await pg.evaluate(f"(()=>{{const s={Wd}, g=s.animals.filter(a=>a.kind==='{kind}'); return {{n:g.length, kinds:[...new Set(s.animals.map(a=>a.kind))], sign: window._log.filter(t=>/Something big/.test(t)).slice(-1)[0]?.slice(0,90)}}; }})()")
            print(sec, info)
            await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(20*16, 15*16); s.player.body.reset(20*16,15*16); let a=s.animals.find(a=>a.kind==='{kind}'); if(!a) a=s.makeCreature('{kind}', s.player.x+40, s.player.y); a.state='idle'; a.timer=99; a.rolled=true; a.appeased=true; a.sprite.setPosition(s.player.x+40, s.player.y); s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(s.player.x+20, s.player.y); }})()")
            await pg.wait_for_timeout(500); await pg.screenshot(path=f"/home/claude/test/giant_{kind}.png")
            await pg.evaluate(f"{Wd}.cameras.main.setZoom(3); {Wd}.cameras.main.startFollow({Wd}.player)")
            # its blow and venom
            e0 = await pg.evaluate("G.data.fatigue")
            await pg.evaluate(f"(()=>{{const s={Wd}, a=s.animals.find(a=>a.kind==='{kind}'); s.invuln=0; s.struck(a); }})()"); await pg.wait_for_timeout(900)
            print(" struck:", (await pg.evaluate("window._log.slice(-2).join(' / ')"))[:200], "| energy", e0, "->", await pg.evaluate("G.data.fatigue"))
            # how many sword blows it takes
            n = await pg.evaluate(f"""(()=>{{const s={Wd}, a=s.animals.find(a=>a.kind==='{kind}'); a.appeased=false; G.addItem('sword',1); let n=0; while(a.state!=='dead' && n<40){{ s.hitOne(a,'sword',false,{{knock:0}}); a.knockT=0; n++; }} return n; }})()""")
            print(" sword blows to kill:", n, "|", (await pg.evaluate("window._log.filter(t=>/dead|Kleos/.test(t)).slice(-1)[0]"))[:110], "| lore", await pg.evaluate(f"G.lore('{kind}')"))
        if "rate" in which:
            await pg.evaluate("delete window.GIANT_PCT")
            r = await pg.evaluate(f"""(()=>{{const s={Wd}; let g=0, n=0; for(let i=0;i<4000;i++){{ s.animals=[]; const k=s.maybeGiant('scorpion'); n++; if(k!=='scorpion') g++; }} s.animals=[]; return [g,n,s.depth]; }})()""")
            print("rate (depth", r[2], "):", r[0], "giants in", r[1])
        print("errors:", [e for e in errs][:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
