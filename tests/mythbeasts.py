"""The beasts of the myths (Dec 14): swans, the owl, crows' omen, the tortoise and its shell, frogs and grass snakes,
the peacock's display, dolphins at the boat, and the anger of killing a god's creature.
Sections: sheet swan owl crow tortoise small peacock dolphin kill. Shots beasts_<name>.png."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, U, opts, choose
from nymphs import visit
from playwright.async_api import async_playwright
Wd = "game.scene.getScene('Wild')"
LOG = "window._log.slice(-3).join(' || ')"
ERR = []
async def go(pg, x, y, t, feature="x", clock=None):
    await visit(pg, x, y, f"{{terrain:{t},special:false,feature:'{feature}',cleared:[]}}", (f"G.data.clock={clock};" if clock is not None else ""))
    await pg.evaluate(f"(()=>{{const s={Wd}; s.invuln=99; G.data.vitality=99; }})()"); await wait_game(pg, 1200)
async def shot(pg, name, x, y, z=4):
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom({z}); s.cameras.main.centerOn({x},{y}); }})()")
    await pg.wait_for_timeout(350); await pg.screenshot(path=f"/home/claude/test/beasts_{name}.png")
    await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.setZoom(3); s.cameras.main.startFollow(s.player);}})()")
KINDS = f"{Wd}.animals.filter(a=>a.state!=='dead').map(a=>a.kind+':'+a.state)"
async def find(pg, kind, tries, t, feature="x", clock=None, need=None):
    """Visit screens until one has the beast (MYTHBEASTS forces the odds; the land must suit it)."""
    for i in range(tries):
        await go(pg, 31 + i * 3, -17 - i, t, feature, clock)
        n = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='{kind}').length")
        if n and (not need or await pg.evaluate(need)): return True
    ERR.append(f"no {kind} found"); return False
async def wait_game(pg, ms):
    t0 = await pg.evaluate(f"{Wd}.time.now")
    await pg.wait_for_function(f"{Wd}.time.now - {t0} > {ms}", timeout=120000, polling=200)
async def place(pg, x, y):
    """Put the player at (x, y), and keep them there (an entry walk can still be under way)."""
    for _ in range(12):
        await pg.evaluate(f"{Wd}.player.setPosition({x},{y})"); await wait_game(pg, 150)
        if await pg.evaluate(f"Math.hypot({Wd}.player.x-({x}),{Wd}.player.y-({y}))") < 6: return
    print("  (couldn't place the player:", await pg.evaluate(f"[{Wd}.player.x|0,{Wd}.player.y|0, {Wd}.seat?1:0, {Wd}.boat?1:0, {Wd}.swimming]"), f"wanted {x},{y})")
def first(kind): return f"{Wd}.animals.find(a=>a.kind==='{kind}' && a.state!=='dead')"
async def main():
    which = sys.argv[1:] or ["sheet", "swan", "owl", "crow", "tortoise", "small", "peacock", "dolphin", "kill"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3); print("setup ok", flush=True)
        await pg.evaluate("window.MYTHBEASTS={swan:1,owl:1,crow:1,tortoise:1,frog:1,grasssnake:1,peacock:1}; 0")
        if "sheet" in which:
            await pg.evaluate("""(()=>{ const ks=['swan','owl','dolphin','crow','tortoise','frog','grasssnake','peacock']; const cv=document.createElement('canvas'); cv.id='sheet'; cv.width=32*8*2+40; cv.height=16*8+60; const c=cv.getContext('2d'); c.imageSmoothingEnabled=false; c.fillStyle='#7a9a5a'; c.fillRect(0,0,cv.width,cv.height);
              ks.forEach((k,i)=>{ const im=game.textures.get(k).getSourceImage(); const x=(i%4)*(32*4+10), y=Math.floor(i/4)*(16*4+10); c.drawImage(im,0,0,32,16,x,y,128,64); });
              const fan=game.textures.get('peacockfan').getSourceImage(); c.drawImage(fan,0,0,24,14,4*138,0,96,56);
              const ic=['TortoiseShell','PeacockFeather']; ic.forEach((k,i)=>{ const f=game.textures.get('items').get(k); c.drawImage(f.source.image,f.cutX,f.cutY,16,16,4*138+i*70,70,64,64); });
              cv.style.position='fixed'; cv.style.left='0'; cv.style.top='0'; cv.style.zIndex=99; document.body.appendChild(cv); })()""")
            await pg.wait_for_timeout(300); await pg.screenshot(path="/home/claude/test/beasts_sheet.png", clip={"x": 0, "y": 0, "width": 32*8*2+40, "height": 16*8+60})
            await pg.evaluate("document.getElementById('sheet').remove()")
        if "swan" in which:
            await pg.evaluate("window.MYTHBEASTS={swan:1}; 0")
            if await find(pg, "swan", 8, 5, clock=3):
                r = await pg.evaluate(f"(()=>{{const s={Wd}; return s.animals.filter(a=>a.kind==='swan').map(a=>[Math.round(a.sprite.x),Math.round(a.sprite.y),s.depthAt(a.sprite.x,a.sprite.y)])}})()")
                print("swans:", r)
                if any(d < 1 for _, _, d in r): ERR.append("swan not on water")
                await shot(pg, "swan", r[0][0], r[0][1])
                await pg.evaluate(f"(()=>{{const a={first('swan')}; {Wd}.player.setPosition(a.sprite.x-30,a.sprite.y); }})()"); await wait_game(pg, 2500)
                print(" after approach:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='swan').map(a=>a.state)"))
                # the dusk song
                await pg.evaluate(f"(()=>{{const s={Wd}; for (const a of s.animals) if (a.kind==='swan') {{ a.settle(); a.state='idle'; }} s.player.setPosition(s.animals.find(a=>a.kind==='swan').sprite.x-150, s.animals.find(a=>a.kind==='swan').sprite.y); G.data.clock=G.daylight-0.6; G.data.divine.day.swanSong=-1; }})()")
                await wait_game(pg, 9000); print(" song:", await pg.evaluate(f"G.data.divine.day.swanSong===G.dayNumber"), (await pg.evaluate(LOG))[-160:])
        if "owl" in which:
            await pg.evaluate("window.MYTHBEASTS={owl:1}; 0")
            if await find(pg, "owl", 6, 2, clock="G.daylight-0.5"):
                a = await pg.evaluate(f"(()=>{{const a={first('owl')}, s={Wd}; return [Math.round(a.sprite.x),Math.round(a.sprite.y), s.objLayer().getTileAtWorldXY(a.sprite.x,a.sprite.y)?.index, a.state]}})()")
                print("owl at", a)
                # creep up below its tree
                await pg.evaluate(f"(()=>{{const a={first('owl')}, s={Wd}; s.player.setPosition(a.sprite.x, a.sprite.y+28); s.facing=3; }})()")
                await wait_game(pg, 600)
                print(" owl state", await pg.evaluate(f"{first('owl')}.state"))
                await shot(pg, "owl", a[0], a[1] + 8)
                lab = await pg.evaluate(f"{Wd}.findTarget()?.label ?? ''"); print(" target:", lab)
                if lab != "Watch the owl": ERR.append(f"owl target: {lab!r}")
                fav0 = await pg.evaluate("JSON.stringify([G.data.favor.Athena, G.data.favorPts?.Athena])")
                await pg.evaluate(f"{Wd}.findTarget()?.act()"); print(" watch:", (await pg.evaluate(LOG))[-230:], "| Athena", fav0, "->", await pg.evaluate("JSON.stringify([G.data.favor.Athena, G.data.favorPts?.Athena])"))
                await pg.evaluate("G.data.clock = 3; 0"); await wait_game(pg, 3000)
                st = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='owl').map(a=>a.state+':'+a.stayGone)"); print(" at sunup:", st)
                if not all(x.startswith("gone") or x.startswith("flee") for x in st): ERR.append("owl stayed after sunrise")
        if "crow" in which:
            await pg.evaluate("window.MYTHBEASTS={crow:1}; window.CROW_OMEN=1; 0")
            if await find(pg, "crow", 6, 3, clock=4):
                await pg.evaluate("G.data.omen = undefined; 0")
                c = await pg.evaluate(f"(()=>{{const a={first('crow')}; return [a.sprite.x,a.sprite.y,a.flock.length]}})()"); print("crows:", c)
                await shot(pg, "crows", c[0], c[1])
                print(" before:", await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='crow').map(a=>a.state)"))
                await pg.evaluate(f"(()=>{{ {Wd}.crowOmenAt.clear(); G.data.omen=undefined; }})()")
                c = await pg.evaluate(f"(()=>{{const a={first('crow')}; return [a.sprite.x,a.sprite.y,a.flock.length]}})()")
                await place(pg, f"{c[0]}+({20 if c[0] < 320 else -20})", f"{c[1]}+({12 if c[1] < 240 else -12})")
                await wait_game(pg, 600)
                om = await pg.evaluate("JSON.stringify(G.data.omen)"); rec = await pg.evaluate(f"JSON.stringify([...{Wd}.crowOmenAt.values()])")
                print(" omen:", om, "| flight:", rec, "|", (await pg.evaluate(LOG))[-200:])
                o = json.loads(om) if om and om != "null" else None; r = json.loads(rec)
                if not o or o["god"] != "Apollo": ERR.append("crows gave no omen")
                else:
                    said = await pg.evaluate("window._log.filter(t=>/The crows go up/.test(t)).slice(-1)[0] ?? ''")
                    right = "to your right" in said; print(" said:", said[:90])
                    if o.get("read") and right != o["good"]: ERR.append("the crows' omen was told wrong")
                    if r and r[0]["side"] and r[0]["side"] != (1 if o["good"] else -1): ERR.append("crows flew the wrong way for the omen")
        if "tortoise" in which:
            await pg.evaluate("window.MYTHBEASTS={tortoise:1}; 0")
            if await find(pg, "tortoise", 6, 3, clock=4):
                t = await pg.evaluate(f"(()=>{{const a={first('tortoise')}; return [a.sprite.x,a.sprite.y]}})()")
                await pg.evaluate(f"(()=>{{const s={Wd}; s.player.setPosition({t[0]}-12,{t[1]}); s.facing=2; }})()"); await wait_game(pg, 300)
                await shot(pg, "tortoise", t[0], t[1])
                lab = await pg.evaluate(f"{Wd}.findTarget()?.label ?? ''"); print("tortoise target:", lab)
                await pg.evaluate(f"{Wd}.findTarget()?.act()"); print(" talk:", (await pg.evaluate(f"{U}.talkLast.text"))[:100], "|", await opts(pg))
                await choose(pg, "Take its shell"); print(" shell:", await pg.evaluate("G.count('TortoiseShell')"), (await pg.evaluate(LOG))[-160:])
                if await pg.evaluate("G.count('TortoiseShell')") != 1: ERR.append("no tortoise shell")
        if "small" in which:
            await pg.evaluate("window.MYTHBEASTS={frog:1,grasssnake:1}; 0")
            if await find(pg, "frog", 8, 5, clock=4):
                fr = await pg.evaluate(f"(()=>{{const s={Wd}; return s.animals.filter(a=>a.kind==='frog'||a.kind==='grasssnake').map(a=>[a.kind,Math.round(a.sprite.x),Math.round(a.sprite.y),s.depthAt(a.sprite.x,a.sprite.y)])}})()")
                print("small:", fr)
                f0 = [q for q in fr if q[0] == "frog"][0]
                await shot(pg, "frog", f0[1], f0[2])
                async def startle(kind):
                    """Step up beside one of them, at its live position, and see what it does."""
                    await pg.evaluate(f"(()=>{{const s={Wd}; const a=s.animals.find(a=>a.kind==='{kind}'&&a.state!=='gone'); window._st=a; s.player.setPosition(a.sprite.x+(a.sprite.x>60?-8:8), a.sprite.y); }})()")
                    await wait_game(pg, 1400)
                    return await pg.evaluate("[window._st.state, window._st.sprite.visible]")
                st = await startle("frog"); print(" frog after a step:", st)
                if st[0] != "gone": ERR.append(f"frog didn't vanish: {st}")
                if [q for q in fr if q[0] == "grasssnake"]:
                    st2 = await startle("grasssnake"); print(" grass snake:", st2)
                    if st2[0] != "gone": ERR.append(f"grass snake didn't slip away: {st2}")
                await pg.evaluate(f"(()=>{{ for (const a of {Wd}.animals) if (a.kind==='frog' && a.state==='gone') a.timer=0.1; }})()"); await wait_game(pg, 800)
                back = await pg.evaluate(f"(()=>{{const s={Wd}; return s.animals.filter(a=>a.kind==='frog').map(a=>a.state+':'+s.freeFor('frog')(a.sprite.x,a.sprite.y))}})()"); print(" frogs back:", back)
                if any(x.startswith("gone") for x in back): ERR.append("frogs didn't come back")
        if "peacock" in which:
            await pg.evaluate("window.MYTHBEASTS={peacock:1}; 0")
            if await find(pg, "peacock", 6, 1, clock=4):
                pk = await pg.evaluate(f"(()=>{{const a={first('peacock')}; return [a.sprite.x,a.sprite.y]}})()")
                await place(pg, f"{pk[0]}+({55 if pk[0] < 320 else -55})", pk[1])
                shown = await pg.evaluate(f"{Wd}.peacockShown.size"); print(" peacock displayed on approach:", shown, "|", (await pg.evaluate(LOG))[-160:])
                if not shown: ERR.append("peacock didn't display")
                await pg.evaluate(f"(()=>{{const s={Wd}, a={first('peacock')}; s.peacockShown.clear(); s.peacockDisplay(a); window._pk=[a.sprite.x,a.sprite.y]; }})()"); await wait_game(pg, 700)
                pk = await pg.evaluate("window._pk")
                await shot(pg, "peacock", pk[0], pk[1] - 4, 5)
        if "dolphin" in which:
            await pg.evaluate("window.DOLPHIN_PCT=1; 0")
            await visit(pg, 0, 12, "{terrain:6,special:false,feature:'Open sea',cleared:[]}", "G.data.clock=4;")
            r = await pg.evaluate(f"""(()=>{{ const s={Wd}; s.invuln=99; let best=null, bn=-1; for(let y=8;y<22;y++) for(let x=8;x<32;x++) {{ let n=0; for(let dy=-5;dy<=5;dy++) for(let dx=-6;dx<=6;dx++) if(s.depthAt((x+dx)*16+8,(y+dy)*16+8)===2) n++; if(n>bn){{ bn=n; best=[x*16+8,y*16+4]; }} }}
              s.player.setPosition(best[0], best[1]); s.boat={{ p: {{ id:'Boat', x:20, y:15 }}, img: s.add.image(best[0],best[1]+12,'items','Boat') }}; s.dolphinT=0; return [s.depthAt(best[0],best[1]+4), s.isSea, bn, best]; }})()""")
            print("at sea:", r)
            await wait_game(pg, 1500)
            n = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='dolphin'&&a.state!=='gone').length"); print(" dolphins:", n, "|", (await pg.evaluate(LOG))[-200:])
            if not n: ERR.append("no dolphins came")
            # row east a while: they keep up, and the oars pull easier
            await pg.keyboard.down("d"); await wait_game(pg, 3000)
            info = await pg.evaluate(f"(()=>{{const s={Wd}; return [s.dolphinsWith, Math.round(s.player.body.velocity.x), s.animals.filter(a=>a.kind==='dolphin'&&a.state!=='gone').map(a=>Math.round(Math.hypot(a.sprite.x-s.player.x,a.sprite.y-s.player.y)))]}})()")
            await pg.keyboard.up("d")
            print(" running with:", info)
            if not info[0]: ERR.append("dolphins not running with the boat")
            await pg.evaluate(f"(()=>{{const s={Wd}; s.cameras.main.stopFollow(); s.cameras.main.setZoom(4); s.cameras.main.centerOn(s.player.x, s.player.y); for (const a of s.animals) if (a.kind==='dolphin' && s.dolphins.get(a)) s.dolphins.get(a).up=0.5; }})()")
            await pg.wait_for_timeout(150); await pg.screenshot(path="/home/claude/test/beasts_dolphins.png")
            await pg.evaluate(f"(()=>{{const s={Wd}; for (const r of s.dolphins.values()) r.life=0; }})()"); await wait_game(pg, 6000)
            left = await pg.evaluate(f"{Wd}.animals.filter(a=>a.kind==='dolphin'&&a.state!=='gone').length"); print(" after their time:", left)
            if left: ERR.append("dolphins never left")
        if "kill" in which:
            await pg.evaluate("window.MYTHBEASTS={peacock:1}; 0")
            if await find(pg, "peacock", 4, 1, clock=4):
                h0 = await pg.evaluate("[G.data.favor.Hera, G.data.favorPts.Hera]")
                await pg.evaluate(f"(()=>{{const s={Wd}; s.slay({first('peacock')}); }})()"); await wait_game(pg, 1200)
                h1 = await pg.evaluate("[G.data.favor.Hera, G.data.favorPts.Hera]"); print("killed the peacock: Hera", h0, "->", h1, "|", (await pg.evaluate(LOG))[-200:])
                if h1 == h0: ERR.append("Hera not angered")
        print("ERRORS:", [e for e in errs][:6], "| problems:", ERR)
        await b.close()
asyncio.run(main())
