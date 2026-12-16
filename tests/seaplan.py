"""The sea plan (Dec 16): generate the 21x21 screens round home in walking order (breadth-first from home), with the
game's own shoreFor deciding coast and ocean, for several seeds; print each world as a map (~ ocean, c coast, . land,
H home) and the share of coast and ocean. Before the sea plan, coast spread wherever you walked; after, each world has
one shoreline, the sea to one side (its seed's), and land the other."""
import asyncio, sys, json
sys.path.insert(0, "tests")
from wayfarers import setup, Wd
from playwright.async_api import async_playwright
R = 10
SIM = """((args) => { const [seed, R] = args; const ws = %s; G.data.seed = seed; G.data.screens = {}; G.data.seaReserved = {}; delete G.data.seaPlan; G.data.lastTerrain = 3;
  let s = seed >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const q = [[0, 0]], seen = new Set(["0,0"]), order = [];
  while (q.length) { const [x, y] = q.shift(); order.push([x, y]); for (const [dx, dy, e] of [[0,-1,'S'],[0,1,'N'],[1,0,'W'],[-1,0,'E']]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (Math.abs(nx) > R || Math.abs(ny) > R || seen.has(k)) continue; seen.add(k); q.push([nx, ny, e]); } }
  for (const [x, y] of order) { const k = x + ',' + y; if (G.data.screens[k]) continue;
    if ((x === 0 && (y === 0 || y === 1))) { G.data.screens[k] = { terrain: 3, cleared: [] }; continue; }
    const d = ws.shoreFor(x, y, rnd);
    if (d.kind === 'ocean') G.data.screens[k] = { terrain: 6, cleared: [] };
    else if (d.kind === 'coast') G.data.screens[k] = { terrain: 7, shore: d.shore, cleared: [] };
    else if (d.kind === 'land') G.data.screens[k] = { terrain: 3, cleared: [] };
    else { const p7 = G.data.lastTerrain === 7 ? 0.42 : 0.1; if (d.free && rnd() < p7) { const f = ws.shoreFor(x, y, rnd, true); G.data.screens[k] = f.shore ? { terrain: 7, shore: f.shore, cleared: [] } : { terrain: 3, cleared: [] }; } else G.data.screens[k] = { terrain: 3, cleared: [] }; }
    G.data.lastTerrain = G.data.screens[k].terrain; if (ws.reserveSea && G.data.screens[k].terrain === 7) ws.reserveSea(x, y, G.data.screens[k].shore);
  }
  let rows = [], n = { c: 0, o: 0, l: 0 };
  for (let y = -R; y <= R; y++) { let row = ''; for (let x = -R; x <= R; x++) { const t = G.data.screens[x + ',' + y]?.terrain; const ch = x === 0 && y === 0 ? 'H' : t === 6 ? '~' : t === 7 ? 'c' : '.'; if (ch === 'c') n.c++; else if (ch === '~') n.o++; else n.l++; row += ch; } rows.push(row); }
  return { rows, n, plan: G.data.seaPlan ? [Math.round(G.data.seaPlan.ang * 180 / Math.PI), G.data.seaPlan.dist] : null };
})""" % Wd
async def main():
    label = sys.argv[1] if len(sys.argv) > 1 else "run"
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        pg, errs = await setup(b, 3, 3)
        tot = {"c": 0, "o": 0, "l": 0}
        for seed in [11, 2024, 777, 31337, 90210]:
            r = await pg.evaluate(SIM + f"([{seed}, {R}])")
            for k in tot: tot[k] += r["n"][k]
            print(f"seed {seed} plan {r['plan']}: coast {r['n']['c']}, ocean {r['n']['o']}, land {r['n']['l']}")
            for row in r["rows"]: print("   " + row)
        n = sum(tot.values())
        print(f"{label}: coast {tot['c']/n:.0%}, ocean {tot['o']/n:.0%}, land {tot['l']/n:.0%} of {n} screens; errors {errs[:2]}")
        await b.close()
asyncio.run(main())
