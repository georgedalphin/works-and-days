"""Dec 31: the sirens' song. Renders three phrases (one voice, then three) offline to a WAV for the ear, and checks a siren
in hearing starts singing in the game, and that wax silences her."""
import asyncio, sys, base64
sys.path.insert(0, "tests")
from wayfarers import setup, U, Wd
from nymphs import visit
from playwright.async_api import async_playwright
REND = """(async () => {
  const S = SOUND, rate = 44100, off = new OfflineAudioContext(1, rate * 20, rate);
  Object.defineProperty(off, 'state', { value: 'running' }); const oc = S.ctx, of = S.fx; S.ctx = off; S.fx = off.destination;
  const realNow = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime');
  let base = 0; Object.defineProperty(off, 'currentTime', { get: () => base });
  const l1 = S.sirenSong(1, 1); base = l1 + 1.2; const l2 = S.sirenSong(1, 3);
  S.ctx = oc; S.fx = of;
  const buf = await off.startRendering(), d = buf.getChannelData(0); let peak = 0; for (const x of d) peak = Math.max(peak, Math.abs(x));
  const n = Math.floor((base + l2 + 2.5) * rate), pcm = new Int16Array(n), k = peak > 0 ? 0.9 / peak : 1; for (let i = 0; i < n; i++) pcm[i] = Math.max(-1, Math.min(1, d[i] * k)) * 32767;
  const hdr = new ArrayBuffer(44), v = new DataView(hdr), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  const all = new Uint8Array(44 + n * 2); all.set(new Uint8Array(hdr), 0); all.set(new Uint8Array(pcm.buffer), 44);
  let s = ''; for (let i = 0; i < all.length; i += 8192) s += String.fromCharCode(...all.subarray(i, i + 8192));
  return [l1, l2, peak, btoa(s)];
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
        pg, errs = await setup(b, 3, 3); bad = []
        l1, l2, peak, data = await pg.evaluate(REND)
        open("/home/claude/test/siren_song.wav", "wb").write(base64.b64decode(data)); print(f"rendered: phrase {l1:.1f}s (one voice), {l2:.1f}s (three); peak {peak:.3f}")
        if peak < 0.005: bad.append("silent render")
        # In the game: a siren in hearing sings; wax stops it.
        await pg.evaluate("window.WILD_HOME=true; window.LAIR_PCT=0; G.data.clock=3; 0")
        await visit(pg, 3, 1, "{terrain:7,special:false,feature:'Coast',cleared:[]}", ""); await pg.wait_for_timeout(2000)
        await pg.evaluate(f"""(()=>{{ window.__sung = 0; const o = SOUND.sirenSong.bind(SOUND); SOUND.sirenSong = (v, n) => {{ window.__sung++; return o(v, n); }};
          const s = {Wd}; const a = s.makeCreatureAt('siren', s.player.x + 120, s.player.y); a.state = 'idle'; s.sirenSongT = 0; }})()""")
        await pg.wait_for_timeout(1500); n1 = await pg.evaluate("window.__sung")
        await pg.evaluate(f"G.addItem('Wax',1); G.data.selected=G.data.slots.findIndex(x=>x&&x.id==='Wax'); {Wd}.sirenSongT=0; window.__sung=0; 0"); await pg.wait_for_timeout(1500); n2 = await pg.evaluate("window.__sung")
        print(" songs begun near a siren:", n1, "| with wax held:", n2)
        if n1 < 1 or n2: bad.append("song not heard / wax didn't stop it")
        print("errors:", errs[:3]); print("BAD:", bad if bad else "none")
        await b.close()
asyncio.run(main())
