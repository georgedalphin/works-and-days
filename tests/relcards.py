"""Dec 27: talk cards take the color of where you stand with the person."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
U = "game.scene.getScene('UI')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        bad = []
        for r in [-8, -2, 2, 5, 9, 12]:
            got = await pg.evaluate(f"""(()=>{{ const u={U}; u.closeTalk(); (G.data.npc.theron ??= {{rel:0,talked:0,gifted:0}}).rel={r}; G.data.npc.theron.talked=G.dayNumber;
              const v=(Array.isArray(window.VILLAGERS) ? window.VILLAGERS.find(v=>v.id==='theron') : window.VILLAGERS.theron); u.talkTo(v);
              const ts=u.talkPanel.list.filter(o=>typeof o.text==='string').map(o=>o.text); const rect=u.talkPanel.list.find(o=>o.type==='Rectangle');
              return [ts.find(t=>/[+-]?\\d+$/.test(t) && /Hostile|Cool|Acquaintance|Friend|Beloved/i.test(t)), rect.fillColor.toString(16), rect.strokeColor.toString(16)]; }})()""")
            print(r, got)
            await pg.screenshot(path=f"/home/claude/test/relcard_{r}.png")
            pass
        # someone with no relationship (Tiresias): plain card, no label
        plain = await pg.evaluate(f"""(()=>{{ const u={U}; u.closeTalk(); G.data.tir.met=true; u.talkTiresias(); const rect=u.talkPanel.list.find(o=>o.type==='Rectangle'); return [rect.fillColor.toString(16), u.talkPanel.list.some(o=>typeof o.text==='string' && /Acquaintance|Friend|Cool|Hostile|Beloved/.test(o.text))]; }})()""")
        print("tiresias", plain)
        if plain[1] or plain[0] != "1f1712": bad.append(f"tiresias styled {plain}")
        print("ERRS", errs); print("BAD", bad); await b.close()
asyncio.run(main())
