"""Birds in flight (Dec 17). The paths of all fifteen drawn as traces (flights_paths.png: each bird a line, dark early,
light late; you at the red dot); three seen in the game mid-flight (flights_game_*.png); their messages; how often each
comes in a summer noon and an autumn dusk (10000 picks); the book page after seeing them (flights_book.png)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        await pg.evaluate("(()=>{ G.data.clock = 4; window._log = []; })()")
        # in the game: a few mid-flight
        for fid, t in [("scatter", 0.25), ("cranes", 0.45), ("thrice", 0.4)]:
            await pg.evaluate(f"""(()=>{{ const s={Wd}; s.flight && s.flight.birds.forEach(b=>b.s.destroy()); s.flight=undefined; const f=window.FLIGHTS.find(f=>f.id==='{fid}');
                s.startFlight(f, {{season:'Autumn', hour:4, daylight:G.daylight, coast:false, village:false}}); s.flight.t={t}; s.flightTick(0); s.paused=false; }})()""")
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"/home/claude/test/flights_game_{fid}.png")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.flight && s.flight.birds.forEach(b=>b.s.destroy()); s.flight=undefined; }})()")
        # every flight once (for the messages and the book)
        for fid in await pg.evaluate("window.FLIGHTS.map(f=>f.id)"):
            await pg.evaluate(f"""(()=>{{ const s={Wd}; s.flight && s.flight.birds.forEach(b=>b.s.destroy()); s.flight=undefined; s.startFlight(window.FLIGHTS.find(f=>f.id==='{fid}'), {{season:'Autumn', hour:4, daylight:G.daylight, coast:false, village:false}}); }})()""")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.flight && s.flight.birds.forEach(b=>b.s.destroy()); s.flight=undefined; }})()")
        for m in await pg.evaluate("window._log.slice(-15)"): print("  ·", m[:190])
        # how often (the same picker the game uses)
        rates = await pg.evaluate("""(()=>{ const pick=(c)=>{ const ok=window.FLIGHTS.filter(f=>!f.when||f.when(c)), tot=ok.reduce((n,f)=>n+f.weight,0); let x=Math.random()*tot; for(const f of ok){ if((x-=f.weight)<=0) return f.id; } return ok[0].id; };
            const out={}; for (const [nm,c] of [['summer noon',{season:'Summer',hour:5,daylight:12,coast:false,village:false}],['autumn dusk',{season:'Autumn',hour:11.5,daylight:12,coast:false,village:false}]]) { const n={}; for(let i=0;i<10000;i++){ const id=pick(c); n[id]=(n[id]||0)+1; } out[nm]=n; } return out; })()""")
        for nm, n in rates.items(): print(nm, ":", ", ".join(f"{k} {v/100:.1f}%" for k, v in sorted(n.items(), key=lambda kv: -kv[1])))
        # the paths, drawn
        await pg.evaluate("""(()=>{ const cv=document.createElement('canvas'); cv.width=960; cv.height=640; cv.id='paths'; const c=cv.getContext('2d'); c.fillStyle='#e8e2c8'; c.fillRect(0,0,960,640);
          const F=window.FLIGHTS, s=game.scene.getScene('Wild');
          F.forEach((f,k)=>{ const ox=(k%5)*192, oy=Math.floor(k/5)*213; c.strokeStyle='#a89f8c'; c.strokeRect(ox+1,oy+1,190,211); c.fillStyle='#2a2420'; c.font='11px Georgia'; c.fillText(f.name+' ('+f.weight+')', ox+5, oy+14);
            s.flight && s.flight.birds.forEach(b=>b.s.destroy()); s.flight=undefined; s.startFlight(f, {season:'Autumn',hour:11.5,daylight:12,coast:false,village:false}); const fl=s.flight; G.data.flights[f.id]--;
            const P=fl.P, sc=0.22, tx=(x)=>ox+96+(x-P[0])*sc, ty=(y)=>oy+112+(y-P[1])*sc;
            fl.birds.forEach((b,i)=>{ for(let t=0;t<=1;t+=0.01){ const [x,y]=window._fp(f.id,t,i,fl.birds.length,fl.P,fl.S,fl.E,fl.R,b.rr); const g=Math.floor(40+t*170); c.fillStyle=`rgb(${g},${g-10},${g-30})`; c.fillRect(tx(x),ty(y),1.5,1.5); } });
            c.fillStyle='#c83a2a'; c.fillRect(tx(P[0])-3, ty(P[1])-3, 6, 6); s.flight.birds.forEach(b=>b.s.destroy()); s.flight=undefined; });
          document.body.innerHTML=''; document.body.appendChild(cv); })()""")
        await pg.locator("#paths").screenshot(path="/home/claude/test/flights_paths.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
