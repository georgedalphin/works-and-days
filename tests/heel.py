"""Animals at heel: a new hound's distractions (romping after birds and hares, playing off alone) sampled over 40 s
in the woods, and an older hound's (40 days, 0); the donkey's pace following (≈42, Aiolos 1), its wandering off, and
the whistle (V, then 8): everyone comes (the donkey rushing ≈53 for a second) and minds you a few seconds more."""
import asyncio, sys, math
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd, U, log
from playwright.async_api import async_playwright
H = f"[...{Wd}.herd.values()]"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        await pg.evaluate("(()=>{for(const k of ['hound','donkey']){const x=newBeast(k,G.dayNumber,[]); x.follow=true; G.data.beasts.push(x);}})()")
        await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition(s.physics.world.bounds.width/2, s.physics.world.bounds.height/2); G.data.vitality=99; s.invuln=999; for(const a of s.animals) if(!a.def.flies && a.kind!=='hare') a.appeased=true;}})()")
        await pg.wait_for_timeout(1500)
        print("herd:", await pg.evaluate(f"{H}.map(h=>h.b.kind+' '+h.b.name).join(', ')"), "| birds/hares:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.def.flies||a.kind==='hare').map(a=>a.kind).join(',')"))
        async def sample(sec):
            modes = {}
            for _ in range(sec * 2):
                m = await pg.evaluate(f"{H}.find(h=>h.b.kind==='hound').mode || 'heel'"); modes[m] = modes.get(m, 0) + 1
                await pg.wait_for_timeout(500)
            return modes
        print("new hound, 40 s:", await sample(40), "|", await log(pg, 2))
        # Whistle while he's off.
        await pg.evaluate(f"(()=>{{const h={H}.find(h=>h.b.kind==='hound'); h.mode='play'; h.rompT=20; h.tx=h.sprite.x+150; h.ty=h.sprite.y;}})()"); await pg.wait_for_timeout(1500)
        d0 = await pg.evaluate(f"(()=>{{const s={Wd}, h={H}.find(h=>h.b.kind==='hound'); return Math.round(Math.hypot(h.sprite.x-s.player.x, h.sprite.y-s.player.y));}})()")
        await pg.keyboard.down("v"); await pg.wait_for_timeout(150); await pg.keyboard.press("8"); await pg.wait_for_timeout(150); await pg.keyboard.up("v")
        await pg.wait_for_timeout(1500)
        d1 = await pg.evaluate(f"(()=>{{const s={Wd}, h={H}.find(h=>h.b.kind==='hound'); return Math.round(Math.hypot(h.sprite.x-s.player.x, h.sprite.y-s.player.y));}})()")
        print(f"whistled (V, 8): hound {d0} px off -> {d1} px after 1.5 s; mode {await pg.evaluate(f'{H}.find(h=>h.b.kind===\"hound\").mode')}, heeds {await pg.evaluate(f'{H}.find(h=>h.b.kind===\"hound\").b.heeds')} | {await log(pg, 1)}")
        print("minding you for 4 s more, sampled 5 s:", await sample(5))
        await pg.evaluate(f"{H}.find(h=>h.b.kind==='hound').b.since -= 40")
        print("a hound of 40 days, 30 s:", await sample(30))
        # The donkey's pace: walk away from it.
        dk = f"{H}.find(h=>h.b.kind==='donkey')"
        await pg.evaluate(f"(()=>{{const s={Wd}, h={dk}; h.strayUntil=0; h.strayT=999; h.sprite.setPosition(s.player.x-30, s.player.y);}})()")
        sp = []
        async def pos(): return await pg.evaluate(f"(()=>{{const h={dk}, t={Wd}.time.now, p=[h.sprite.x,h.sprite.y,t]; const o=window._dpos; window._dpos=p; return o? Math.round(Math.hypot(p[0]-o[0],p[1]-o[1])/((t-o[2])/1000)) : 0;}})()")
        await pos()
        await pg.keyboard.down("d")
        for _ in range(6):
            await pg.wait_for_timeout(500)
            sp.append(await pos())
        await pg.keyboard.up("d")
        print("donkey following, speed samples:", sp, "| your walk", await pg.evaluate("Math.round(70*aiolosPace())"))
        # Wandering off.
        for i in range(10):
            await pg.evaluate(f"{dk}.strayT=0"); await pg.wait_for_timeout(300)
            if await pg.evaluate(f"({dk}.strayUntil||0) > {Wd}.time.now"): break
        await pg.wait_for_timeout(3000)
        print("donkey wanders off:", await pg.evaluate(f"(()=>{{const s={Wd}, h={dk}; return Math.round(Math.hypot(h.sprite.x-s.player.x, h.sprite.y-s.player.y));}})()"), "px |", await log(pg, 1))
        await pg.keyboard.down("v"); await pg.wait_for_timeout(100); await pg.keyboard.press("8"); await pg.keyboard.up("v")
        rush = []; await pos()
        for _ in range(6):
            await pg.wait_for_timeout(250)
            rush.append(await pos())
        print("whistled: donkey speed every 0.25 s:", rush)
        await pg.screenshot(path="/home/claude/test/heel.png")
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
