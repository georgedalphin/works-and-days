# Ruin caches (Dec 25): jars, smashed jars, rubbish heaps; how often each yields and what; a tower floor's look.
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from katabasis import go
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        r = await pg.evaluate("""(()=>{ const o={}; const s0=G.say; G.say=()=>{}; for (const k of ['jar','shards','heap']) { let hit=0; const what={}; for(let i=0;i<400;i++){ G.data.slots=G.data.slots.map(()=>null); const g=searchCache(k,0); if(g){hit++; const id=g.replace(/^\\+\\d+ /,''); what[id]=(what[id]||0)+1;} } o[k]=hit+'/400 '+Object.entries(what).sort((a,b)=>b[1]-a[1]).slice(0,9).map(([a,b])=>a+':'+b).join(', '); }
          const mix={jar:0,shards:0,heap:0}; for(let i=0;i<300;i++) mix[cacheKind(i*2654435761)]++; o.mix=JSON.stringify(mix); G.say=s0; return o; })()""")
        for k, v in r.items(): print(k, v)
        await go(pg, "Wild", "G.data.wx=2; G.data.wy=0; G.data.entry=''")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.enterTower('2,0:Look tower:1','Ruined watchtower', s.player.x, s.player.y, false); }})()")
        await pg.wait_for_function("game.scene.isActive('Tower') && game.scene.getScene('Tower').player", timeout=60000); await pg.wait_for_timeout(1200)
        print("floor targets:", await pg.evaluate("game.scene.getScene('Tower').targets.map(t=>t.label).filter(Boolean)"))
        await pg.screenshot(path="/home/claude/test/ruin_caches.png")
        print("ERRORS:", errs); await b.close()
asyncio.run(main())
