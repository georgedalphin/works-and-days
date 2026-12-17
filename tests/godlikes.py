"""What pleases the gods (Dec 17). At the village altar, millet held: whose it is unknown, so "to one of the gods…";
Zeus (no sign, the millet gone, no day used, noted), Demeter (favor, learned); then the altar names Demeter.
Talk: godLikeTalk for a hunter of Artemis, and Myrrhine's chats (Logos 40) until she mentions one. The book's god
pages (godlikes_book.png)."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); bad = []
        await pg.evaluate("(()=>{ G.addItem('Millet', 3); const i=G.data.slots.findIndex(s=>s&&s.id==='Millet'); G.data.selected=i; G.data.favor.Demeter=0; G.data.favor.Zeus=0; })()")
        await pg.evaluate(f"{U}.openAltar('shrine')")
        o = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label)"); print("altar:", [l for l in o if "millet" in l.lower()])
        if not any("one of the gods" in l for l in o): bad.append("altar names the god before you know")
        await pg.evaluate(f"{U}.talkOpts.find(o=>/one of the gods/.test(o.label)).fn()")
        await pg.screenshot(path="/home/claude/test/godlikes_whom.png")
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Zeus')).fn()")
        print(" Zeus:", (await pg.evaluate(f"{U}.talkLast.text"))[:130], "| millet", await pg.evaluate("G.count('Millet')"), "| Zeus favor", await pg.evaluate("G.favor('Zeus')"), "| not:", await pg.evaluate("JSON.stringify(G.data.godNot)"))
        await pg.evaluate(f"{U}.talkOpts.find(o=>/one of the gods/.test(o.label)).fn()")
        print(" list now:", await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).filter(l=>/Zeus|Demeter/.test(l))"))
        await pg.evaluate(f"{U}.talkOpts.find(o=>o.label.startsWith('Demeter')).fn()")
        print(" Demeter:", (await pg.evaluate(f"{U}.talkLast.text"))[:100], "| favor", await pg.evaluate("G.favor('Demeter')"), "| said:", await pg.evaluate("window._log.slice(-1)[0]"))
        await pg.evaluate(f"{U}.closeTalk(); {U}.openAltar('shrine')")
        o2 = await pg.evaluate(f"{U}.talkOpts.map(o=>o.label).filter(l=>/millet/i.test(l))"); print(" altar after:", o2)
        if not any("to Demeter" in l for l in o2): bad.append("altar doesn't name Demeter once known")
        await pg.evaluate(f"{U}.closeTalk()")
        # talk
        print("hunter of Artemis:", (await pg.evaluate("window.godLikeTalk('the hunter', 'Artemis')")).strip()[:200])
        await pg.evaluate("(()=>{ G.data.aretai.Logos = 40; })()")
        got = ""
        for i in range(12):
            r = await pg.evaluate(f"(()=>{{ G.npcRec('myrrhine').talked = -1; const before=Object.values(G.data.godLikes||{{}}).flat().length; {U}.talkTo(window.VILLAGERS.myrrhine); const o={U}.talkOpts.find(o=>o.label==='Chat a while'); if(!o) return 'no chat'; o.fn(); const after=Object.values(G.data.godLikes||{{}}).flat().length; return after>before ? {U}.talkLast.text : ''; }})()")
            if r and r != "no chat": got = r; print(f" Myrrhine, chat {i+1}:", r[r.find('(Now'):][:120] if '(Now' in r else r[-160:]); break
        if not got: bad.append("Myrrhine never mentioned a god's likes in 12 chats")
        await pg.evaluate(f"{U}.closeTalk()")
        # the book
        await pg.evaluate(f"(()=>{{ const u={U}; u.openLore(); u.loreSel='god:Demeter'; u.buildLore(); }})()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="/home/claude/test/godlikes_book.png")
        await pg.evaluate(f"(()=>{{ const u={U}; u.loreSel='god:Zeus'; u.buildLore(); }})()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path="/home/claude/test/godlikes_book_zeus.png")
        print("errors:", errs[:3]); print("BAD:", bad or "none"); await b.close()
asyncio.run(main())
