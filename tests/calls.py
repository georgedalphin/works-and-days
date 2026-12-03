"""Creature sounds: each kind's call rendered offline (a copy of SOUND started on an OfflineAudioContext whose state reads
"running"), peak and RMS printed (silent = broken); then creatureCall timing on a screen (calls heard in 60 s)."""
import asyncio, sys
sys.path.insert(0, "/home/claude/works-and-days/tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
KINDS = ["hare","fox","jackal","wolf","lion","bear","boar","deer","goat","sheep","ram","ibex","bull","horse","pegasus","bird","pigeon","duck","heron","gull","eagle","bustard","bat","crab","scorpion","snake","brigand","centaur","eidolon","skeleton","empousa","strix","siren","sphinx","stymphalian","lampad","melankyos","minotaur","cyclops","hydrahead","gorgon","myrmex"]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 2, 3, 3, 0)
        res = await pg.evaluate("""(async (kinds)=>{ const out=[]; for (const k of kinds) {
            const ctx = new OfflineAudioContext(1, 44100*2, 44100); Object.defineProperty(ctx, 'state', { get: () => 'running' });
            const S = new SOUND.constructor(); S.start(ctx);
            S.creature(k, 1); const buf = await ctx.startRendering(); const d = buf.getChannelData(0);
            let pk=0, ss=0; for (const x of d){ pk=Math.max(pk,Math.abs(x)); ss+=x*x; } out.push([k, pk.toFixed(3), Math.sqrt(ss/d.length).toFixed(4)]); } return out; })""", KINDS)
        for k, pk, rms in res: print(f"  {k:12s} peak {pk} rms {rms}{'   SILENT' if float(pk) < 0.001 else ''}")
        n = await pg.evaluate(f"""(async()=>{{ let n=0; const o=SOUND.creature.bind(SOUND); SOUND.creature=(k,v)=>{{n++; window._last=k+' '+v.toFixed(2); o(k,v);}}; await new Promise(r=>setTimeout(r,30000)); return [n, {Wd}.animals.length, window._last]; }})()""")
        print("calls in 30 s:", n)
        print("errors:", errs[:3])
        await b.close()
asyncio.run(main())
