"""Anthemoessa's three sirens (Moly no help; wax stops your ears and frees your hands; all three slain clears it), Goat
Isle's harbour (wild goats, the spring, a night on the sand), and Lemnos (Hypsipyle, the women, the truth, Aphrodite's
altar, her gift). Shots isles2_*.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, Wd, U
from playwright.async_api import async_playwright
src = open("tests/goddesses.py").read()
exec(src[src.index("opts = lambda"):src.index("\nasync def main")])
src = open("tests/rivers.py").read()
exec(src[src.index("async def go"):src.index("async def main")])
FIND = """(()=>{ for (let seed = 1; seed < 400; seed++) { G.data.seed = seed; delete G.data.seaPlan; const n = window.WORLD.namedIsles(seed).map(i => i.name); if (n.includes('Lemnos') && n.includes('Anthemoessa') && n.includes('Goat Isle')) return seed; } return null; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        seed = await pg.evaluate(FIND); print("seed with all three:", seed)
        await pg.evaluate(f"(()=>{{ G.data.seed = {seed}; G.data.screens = {{}}; G.data.anchors = {{}}; G.data.sites = {{}}; delete G.data.seaPlan; delete G.data.rivers; G.data.silver = 100; G.data.favor.Poseidon = 12; }})()")
        await go(pg, 1, 0, "W")
        isl = await pg.evaluate("Object.fromEntries(window.WORLD.namedIsles(G.data.seed).map(i => [i.name, [i.x0, i.y0, i.w, i.h]]))"); print(isl)
        # ---- Anthemoessa
        x, y = isl["Anthemoessa"][:2]
        await pg.evaluate("(()=>{ G.addItem('Moly', 1); G.data.clock = 3; })()")
        await go(pg, x, y); await pg.wait_for_timeout(1500)
        n = await pg.evaluate(f"{Wd}.sirenTrio.length"); print(" sirens:", n, (await pg.evaluate("window._log.slice(-3).join(' | ')"))[:220])
        if n != 3: bad.append(f"{n} sirens")
        await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.sirenTrio[1]; s.player.setPosition(a.sprite.x, a.sprite.y + 120); s.player.setVelocity(0,0); }})()")
        d0 = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.sirenTrio[1]; return Math.round(Math.hypot(a.sprite.x - s.player.x, a.sprite.y - s.player.y)); }})()")
        await pg.wait_for_timeout(1500)
        d1 = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.sirenTrio[1]; return Math.round(Math.hypot(a.sprite.x - s.player.x, a.sprite.y - s.player.y)); }})()")
        print(" pulled in, moly or no:", d0, "->", d1)
        if d1 >= d0 - 10: bad.append("the trio's song didn't pull through moly")
        await pg.screenshot(path="/home/claude/test/isles2_sirens.png")
        await pg.evaluate("(()=>{ G.addItem('Wax', 2); G.data.selected = G.data.slots.findIndex(t => t && t.id === 'Wax'); })()")
        await pg.wait_for_timeout(600)
        st = await pg.evaluate(f"[{Wd}.earsStopped, G.count('Wax')]"); print(" wax:", st)
        if not st[0]: bad.append("ears not stopped")
        await pg.evaluate(f"(()=>{{ const s={Wd}; s.player.setPosition(s.sirenTrio[1].sprite.x, s.sirenTrio[1].sprite.y + 120); G.data.selected = 0; }})()")
        await pg.wait_for_timeout(1500)
        d2 = await pg.evaluate(f"(()=>{{ const s={Wd}, a=s.sirenTrio[1]; return Math.round(Math.hypot(a.sprite.x - s.player.x, a.sprite.y - s.player.y)); }})()")
        print(" ears stopped, hands free: distance", d2)
        if d2 < 100: bad.append("still pulled with ears stopped")
        await pg.evaluate(f"(()=>{{ const s={Wd}; for (const a of s.sirenTrio) s.kill ? s.kill(a) : 0; }})()"); await pg.wait_for_timeout(1800)
        cl = await pg.evaluate(f"[{Wd}.site.cleared, window._log.slice(-2).join(' | ')]"); print(" all three slain:", cl[0], cl[1][:160])
        if not cl[0]: bad.append("Anthemoessa not cleared")
        # ---- Goat Isle
        x, y = isl["Goat Isle"][:2]
        for dx in range(isl["Goat Isle"][2]):
            await go(pg, x + dx, y)
            t = await pg.evaluate(f"{Wd}.targets.filter(t => t.label && /harbour|poplars/.test(t.label)).map(t => t.label)")
            goats = await pg.evaluate(f"{Wd}.animals.filter(a => a.kind === 'ibex').length")
            print(" goat isle", x + dx, y, "targets", t, "goats", goats)
            if t:
                await pg.evaluate("G.data.jarWater = 0"); await act(pg, "Drink at the spring"); print("  spring: jar", await pg.evaluate("G.data.jarWater"))
                await pg.screenshot(path="/home/claude/test/isles2_goats.png"); break
        else: bad.append("no harbour on Goat Isle")
        # ---- Lemnos
        x, y, w, h = isl["Lemnos"]; found = False
        for dy in range(h):
            for dx in range(w):
                await go(pg, x + dx, y + dy)
                if await pg.evaluate(f"!!{Wd}.targets.find(t => t.label === 'Speak with Hypsipyle')"): found = True; break
            if found: break
        if not found: bad.append("no Hypsipyle"); 
        else:
            await pg.evaluate(f"(()=>{{ const s={Wd}; const t=s.targets.find(t=>t.label==='Speak with Hypsipyle'); s.cameras.main.stopFollow(); s.cameras.main.centerOn(t.x, t.y - 30); }})()")
            await pg.wait_for_timeout(500); await pg.screenshot(path="/home/claude/test/isles2_lemnos.png")
            await act(pg, "Speak with Hypsipyle"); print(" hypsipyle:", (await talk_text(pg))[:200]); print(" opts:", await opts(pg))
            await pg.evaluate("G.data.aretai.Logos = 40"); await choose(pg, "Ask where the men"); print("  truth:", (await talk_text(pg))[:160])
            await choose(pg, "Ask for the island's hospitality"); print("  feast:", (await talk_text(pg))[:100])
            await pg.evaluate(f"{U}.closeTalk()")
            alt = await pg.evaluate(f"{Wd}.targets.filter(t => t.label && /altar/.test(t.label)).map(t => t.label)"); print(" altar targets:", alt)
            if alt:
                await act(pg, "Look at the overgrown altar"); print("  no gifts:", (await pg.evaluate("window._log.slice(-1)[0]"))[:120])
                await pg.evaluate("(()=>{ G.addItem('Honey', 1); G.addItem('Myrtle', 2); })()"); await act(pg, "Look at the overgrown altar"); print("  woken:", (await pg.evaluate("window._log.slice(-1)[0]"))[:160])
            await act(pg, "Speak with Hypsipyle"); await choose(pg, "Tell her you woke"); print("  gift:", (await talk_text(pg))[:200])
            L = await pg.evaluate("G.data.lemnos"); print("  lemnos:", L)
            if not (L.get("truth") and L.get("altar") and L.get("gift")): bad.append("lemnos: " + str(L))
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none"); await b.close()
asyncio.run(main())
