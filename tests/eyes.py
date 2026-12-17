"""Eye styles (Dec 17): each of the six ways of drawing eyes (0 the old) on five people, front and side at 6x, and
front at 3x (the game's own zoom), one row a style: eyes_sheet.png."""
import asyncio, sys
sys.path.insert(0, "tests")
from wayfarers import setup
from playwright.async_api import async_playwright
JS = """(() => {
  const F = window.FIG, sc = game.scene.getScenes(true).find(s => s.goTo), TX = sc.textures;
  const people = [
    ["you", { tunic: "#e9e1cf", hair: "#4a3324", skin: "#c98e62" }, {}],
    ["woman", { tunic: "#6a8ab0", hair: "#2a1a10", skin: "#e0b48c" }, { long: true }],
    ["bearded man", { tunic: "#a85a3a", hair: "#5a3a22", skin: "#b07850" }, { beard: true }],
    ["child", { tunic: "#d8c890", hair: "#8a5a2a", skin: "#d8a47a" }, { stage: "child" }],
    ["elder", { tunic: "#7a6a5a", hair: "#3a2a1a", skin: "#c08a62" }, { stage: "elder", beard: true }],
  ];
  const names = (window.EYES_ONLY ? [["0: before", 0], ["2: forehead, with a nose", 2]] : [["0: as before", 0], ["1: wide-set", 1], ["2: forehead", 2], ["3: lower, under a brow", 3], ["4: with a mouth", 4], ["5: tall eyes", 5]]);
  const S = 6, cellW = 16 * S * 2 + 16 * 3 + 30, rowH = 16 * S + 30, cv = document.createElement("canvas");
  cv.width = 170 + people.length * cellW; cv.height = 34 + names.length * rowH; cv.id = "eyesheet";
  const c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
  c.fillStyle = "#e8dcc0"; c.fillRect(0, 0, cv.width, cv.height);
  c.fillStyle = "#2a1d14"; c.font = "15px Georgia";
  people.forEach(([n], i) => c.fillText(n, 170 + i * cellW + 10, 22));
  for (let st = 0; st < names.length; st++) {
    F.setEyeStyle(names[st][1]);
    const y0 = 34 + st * rowH;
    c.fillStyle = st % 2 ? "#ddd0b0" : "#e8dcc0"; c.fillRect(0, y0, cv.width, rowH);
    c.fillStyle = "#2a1d14"; c.font = "15px Georgia"; c.fillText(names[st][0], 8, y0 + rowH / 2);
    people.forEach(([n, look, ex], i) => {
      const key = `eyetest_${st}_${i}`; F.makeFigureTexture(sc, key, look, ex);
      const t = TX.get(key), img = t.getSourceImage(), POSES = Math.round(img.width / 16 / 4);
      const x0 = 170 + i * cellW;
      const frame = (idx, x, y, s) => c.drawImage(img, idx * 16, 0, 16, 16, x, y, 16 * s, 16 * s);
      frame(0, x0, y0 + 6, S); frame(2 * POSES, x0 + 16 * S + 6, y0 + 6, S); frame(0, x0 + 16 * S * 2 + 14, y0 + 6 + 16 * S - 48, 3);
    });
  }
  F.setEyeStyle(2);
  document.body.appendChild(cv); cv.style.position = "fixed"; cv.style.left = "0"; cv.style.top = "0"; cv.style.zIndex = 9999;
  return [cv.width, cv.height];
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        if "chosen" in sys.argv: await pg.evaluate("window.EYES_ONLY = true")
        wh = await pg.evaluate(JS); print("sheet", wh)
        await pg.set_viewport_size({"width": wh[0], "height": wh[1]})
        await pg.locator("#eyesheet").screenshot(path="/home/claude/test/eyes_chosen.png" if "chosen" in sys.argv else "/home/claude/test/eyes_sheet.png")
        print("errors:", errs[:3]); await b.close()
asyncio.run(main())
