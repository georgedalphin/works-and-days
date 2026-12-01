# The small sounds: grab, grunt, bow, rendered offline (peak and RMS beside hit, loose and pickup, and a WAV of each),
# then which sound each action plays in the game (SOUND.sfx spied).
import asyncio, sys, base64
sys.path.insert(0, "tests")
from wayfarers import setup, U
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
        pg, errs = await setup(b, 3, 3)
        res = await pg.evaluate("""(async()=>{
          const SR=44100, names=['grab','grunt','bow','hit','loose','pickup'], out={};
          for (const n of names) {
            const off=new OfflineAudioContext(1, SR*0.6, SR); const S=new window.SOUND.constructor(); S.start(off);
            const fx=S.fx, t=0.05;
            if (n==='grab') S.grab(t,fx); else if (n==='grunt') S.grunt(t,fx); else if (n==='bow') S.bowShot(t,fx);
            else if (n==='hit') S.noiseHit(t,700,0.09,0.18,fx,'lowpass'); else if (n==='loose') S.noiseHit(t,2500,0.18,0.08,fx,'bandpass',2); else S.pluck(440*Math.pow(2,(76-69)/12),t,0.08,fx,0.5);
            const buf=await off.startRendering(), d=buf.getChannelData(0);
            let pk=0,sum=0; for (const v of d){ pk=Math.max(pk,Math.abs(v)); sum+=v*v; }
            // a 16-bit WAV, for listening
            const n16=new Int16Array(d.length); for(let i=0;i<d.length;i++) n16[i]=Math.max(-1,Math.min(1,d[i]*2))*32767;
            const hdr=new DataView(new ArrayBuffer(44)); const w=(o,s)=>[...s].forEach((c,i)=>hdr.setUint8(o+i,c.charCodeAt(0)));
            w(0,'RIFF'); hdr.setUint32(4,36+n16.byteLength,true); w(8,'WAVE'); w(12,'fmt '); hdr.setUint32(16,16,true); hdr.setUint16(20,1,true); hdr.setUint16(22,1,true); hdr.setUint32(24,SR,true); hdr.setUint32(28,SR*2,true); hdr.setUint16(32,2,true); hdr.setUint16(34,16,true); w(36,'data'); hdr.setUint32(40,n16.byteLength,true);
            const all=new Uint8Array(44+n16.byteLength); all.set(new Uint8Array(hdr.buffer),0); all.set(new Uint8Array(n16.buffer),44);
            let bin=''; for (let i=0;i<all.length;i+=8192) bin+=String.fromCharCode(...all.subarray(i,i+8192));
            out[n]={peak:+pk.toFixed(3), rms:+Math.sqrt(sum/d.length).toFixed(4), wav:btoa(bin)};
          }
          return out; })()""")
        for n, r in res.items():
            print(f"{n:7} peak {r['peak']:<6} rms {r['rms']}")
            open(f"/home/claude/test/sfx_{n}.wav", "wb").write(base64.b64decode(r["wav"]))
        # In the game: which sounds each action makes
        await pg.mouse.click(480, 320); await pg.wait_for_timeout(300)
        await pg.evaluate("window._sfx=[]; const s0=SOUND.sfx.bind(SOUND); SOUND.sfx=(n)=>{window._sfx.push(n); s0(n)}; 0")
        async def act(label, js):
            await pg.evaluate("window._sfx=[]; G.essence={...G.essenceMax}; G.data.fatigue=0")
            await pg.evaluate(js); await pg.wait_for_timeout(300)
            print(f" {label}:", await pg.evaluate("window._sfx.join(', ')"))
        await act("pick up from the ground", f"(()=>{{const s={Wd}; s.dropItem('Stone',1,s.player.x,s.player.y+4); s.updatePickups();}})()")
        await act("gather a plant", f"""(()=>{{const s={Wd}; const sp=s.spots[0]; if(!sp) return; G.data.lore.tier[sp.def.id]=1; G.data.month=sp.def.months[0]; s.gather(sp.tx, sp.ty, null); }})()""")
        await act("sword at a deer", f"(()=>{{const s={Wd}; G.addItem('sword',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='sword'); s.makeCreature('deer', s.player.x, s.player.y+18); const d=s.animals.slice(-1)[0]; d.appeased=true; s.facing=0; s.cursorMode=false; s.mouseIn=false; s.tryStrike('sword');}})()")
        await act("sword at the air", f"(()=>{{const s={Wd}; s.animals.forEach(a=>a.sprite.setPosition(9999,9999)); s.tryStrike('sword');}})()")
        await act("bare fist", f"(()=>{{const s={Wd}; G.data.selected=-1; s.makeCreature('hare', s.player.x, s.player.y+14); const d=s.animals.slice(-1)[0]; d.appeased=true; s.tryStrike(null);}})()")
        await act("bow", f"(()=>{{const s={Wd}; s.cooldown=0; G.addItem('Bow',1); G.addItem('Arrow',5); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='Bow'); s.loose(s.player.x+60, s.player.y);}})()")
        await act("sling", f"(()=>{{const s={Wd}; s.cooldown=0; G.addItem('Sling',1); G.addItem('Stone',5); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='Sling'); s.loose(s.player.x+60, s.player.y);}})()")
        await act("spear thrown", f"(()=>{{const s={Wd}; G.addItem('spear',1); G.data.selected=G.data.slots.findIndex(q=>q&&q.id==='spear'); s.spearHold=performance.now()-2000; s.spearAiming=true; s.aiming=true; s.throwNow();}})()")
        print("ERRORS:", errs); await pg.close()
asyncio.run(main())
