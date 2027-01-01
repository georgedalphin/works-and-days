/**
 * (Jan 1, George) Wandering heroes: Heracles, Atalanta and Orpheus go about the world on their own business, a
 * stadion or two a day. People may have seen one of them somewhere, some days ago, and they may be near there still.
 * Met, they hunt, rest by a fire, run, play: you can talk with them, learn from them, take up their errands, match
 * yourself against them, court them, pick a fight with them (and lose, mostly). The people here; the doing in main.ts.
 */
import { rng } from "./state";

export type HeroId = "heracles" | "atalanta" | "orpheus";
export type HeroDo = "hunt" | "fire" | "run" | "music" | "wander" | "fish";
export interface HeroDef {
  id: HeroId; name: string; title: string; female: boolean;
  look: { tunic: string; hair: string; skin: string }; extras: Record<string, unknown>;
  /** What they're seen doing by day (weighted by repeats), and what they hunt. */
  does: HeroDo[]; prey: string[];
  /** The first sight of them, before you know who they are. */
  first: string; stranger: string;
  /** Gifts they love; things they talk about; what they say when you ask them along, and when they can't yet. */
  loves: string[]; talk: string[]; goes: string; cant: string;
  /** What they teach (expertise ids) and how they put it. */
  teach: string[]; teachText: string;
  /** Their errand: what they need (item, count) and the words. */
  quest: { item: string; n: number; ask: string; done: string };
  /** The contest you can challenge them to. */
  contest: string;
  /** In a fight: how many times a brigand's strength, how hard they hit, and what's special about them. */
  fight: { hp: number; blow: number; special: string };
  /** Their activity lines, as people report them. */
  seen: Record<HeroDo, string>;
}

export const HEROES: HeroDef[] = [
  {
    id: "heracles", name: "Heracles", title: "son of Zeus and Alkmene", female: false,
    look: { tunic: "#c8a050", hair: "#2a1a10", skin: "#b07040" }, extras: { beard: true, pole: "club", build: "a" },
    does: ["hunt", "hunt", "fire", "fire", "wander"], prey: ["lion", "boar", "bull"],
    stranger: "the man in the lion's skin",
    first: "A huge man in a lion's skin, the beast's head over his own like a hood and its forepaws knotted on his chest, is going about his business here with a club of wild olive over his shoulder that two men couldn't lift. You know who it is before anyone tells you. Everyone does.",
    loves: ["Wine", "Meat", "Honey", "Cheese"],
    talk: ["He tells you about the Hydra: nine heads, and two for every one you cut, until his nephew Iolaos thought to burn the stumps. He laughs about it now.", "He eats an entire loaf and half a cheese while he talks, and offers you the rest of the cheese.", "He talks about his labors for his cousin Eurystheus, who hides in a bronze jar whenever Heracles comes home with a new monster.", "He goes quiet, and looks at his hands, and says Hera sent him mad once, and he did something he won't speak of. Then he asks about your farm."],
    goes: "Heracles hefts his club, shakes out the lion's skin, and falls in beside you with a grin. \"Eurystheus can wait. He's waited before.\"",
    cant: "\"Travel with you?\" He claps you on the shoulder and nearly knocks you down. \"When I know you better. I've had bad luck with companions: Hylas, Iphitos... Let me see what you're made of first.\"",
    teach: ["fist", "heavy", "bravery"],
    teachText: "He shows you how to wrestle a lion: get under the forelegs, lock your arms round the neck, and squeeze until it stops, never letting go however it rakes you. \"Or a man. Same thing, mostly.\" You practice on him until you can't stand. He hasn't noticed.",
    quest: { item: "StymphalianFeather", n: 3, ask: "\"Eurystheus wants proof I drove off the birds of Stymphalos. I did, with a bronze rattle Athena gave me, and they went, and I never picked up a feather, and now he says it didn't happen.\" He rolls his eyes. \"Bring me three of their bronze feathers, and I'll owe you.\"", done: "He turns the bronze feathers over in his great hands and roars with laughter. \"He'll hide in his jar for a week! I owe you.\" He gives you his hand, and you feel the bones of your own creak in it." },
    contest: "wrestle",
    fight: { hp: 12, blow: 16, special: "The lion's skin turns every blade and arrow: only the force of a blow gets through it." },
    seen: { hunt: "hunting a lion with his bare hands", fire: "roasting a whole ox by the road and eating most of it", run: "running", music: "singing, badly", wander: "walking the road with his club on his shoulder", fish: "fishing" },
  },
  {
    id: "atalanta", name: "Atalanta", title: "the huntress of Arcadia", female: true,
    look: { tunic: "#6a7a3a", hair: "#c89040", skin: "#c8905a" }, extras: { pole: "bow", build: "a" },
    does: ["hunt", "hunt", "run", "run", "fire"], prey: ["deer", "boar", "hare"],
    stranger: "the huntress",
    first: "A young woman in a short hunting tunic, a bow on her back and her hair tied up out of the way, is going through here faster than anyone you've seen, and making no noise at all. She was suckled by a bear, they say, when her father left her on a mountain because she wasn't a son.",
    loves: ["Venison", "Meat", "Arrow", "Honey", "GoldenApple"],
    talk: ["She tells you about the boar of Kalydon, and how she drew first blood, and how Meleager gave her its hide, and how his uncles didn't like that, and what it cost him.", "She asks what you hunt, and where, and whether the deer there are clever or stupid. Stupid, mostly, she says, anywhere.", "She talks about Artemis as if she knew her. Perhaps she does.", "She says her father wants her married, and she has told him any man who wants her must outrun her, and lose his head if he can't. \"Nobody's tried in a while.\""],
    goes: "Atalanta slings her bow and looks at you sidelong. \"All right. But if you slow me down, I'll leave you.\" She doesn't mean it. Probably.",
    cant: "\"Come with you?\" She laughs. \"You'd never keep up. Race me first. Beat me, and we'll see.\"",
    teach: ["archery", "sprint", "hunting"],
    teachText: "She takes you out after a hare and shows you how to run without thinking, breathing through it, and how to loose an arrow at the top of a stride, when you're still for a moment between steps. \"Again,\" she says. \"Again. No, again.\"",
    quest: { item: "GiantTusk", n: 1, ask: "\"There are boars out in the far country as big as the one at Kalydon. Bigger, some say. Bring me the tusk of one, and I'll know you're a hunter, not someone who carries a bow.\"", done: "She weighs the great tusk in her hand and whistles. \"You did. You actually did.\" She looks at you differently. \"Come hunting with me some day.\"" },
    contest: "race",
    fight: { hp: 7, blow: 9, special: "She is faster than anything living: half your blows find only the place she was." },
    seen: { hunt: "hunting deer with her bow", fire: "cooking a hare over a fire", run: "running, for the joy of it, faster than a horse", music: "singing to Artemis", wander: "walking through", fish: "spearing fish in a stream" },
  },
  {
    id: "orpheus", name: "Orpheus", title: "the singer of Thrace, son of the Muse Kalliope", female: false,
    look: { tunic: "#e8e0d0", hair: "#3a2a1e", skin: "#c89a72" }, extras: { long: true },
    does: ["music", "music", "music", "fish", "wander"], prey: [],
    stranger: "the singer",
    first: "Someone is singing here, to a lyre, and the wild creatures have come out of the brush to listen: a deer, a wolf beside it, birds along the branches, all still. The singer is a young man in a white tunic, sitting on a rock with his eyes half closed. Even the wind seems to have stopped.",
    loves: ["Lyre", "Wine", "Honey", "TortoiseShell", "Flowers"],
    talk: ["He tells you about the Argo, and how he kept time for the rowers, and how he sang louder than the Sirens so the crew wouldn't hear them.", "He plays you something his mother taught him, and for a while you forget your own name.", "He talks about a nymph he loves, a dryad of Thrace, and then about death, as if they were the same subject. You don't quite follow.", "He asks you to sing something from your own country, and listens as if it were the best song in the world."],
    goes: "Orpheus slings the lyre on his back. \"Why not? Songs grow on the road.\"",
    cant: "\"Travel with you?\" He smiles, a little sadly. \"Maybe. My heart is somewhere else just now. Sing with me a while first.\"",
    teach: ["music", "soulsense"],
    teachText: "He puts your fingers on the strings and moves them, and hums, and you hear for the first time how a song is built, like a house, and where the doors are. \"Music isn't in the hands,\" he says. \"It's in the listening. Listen to everything.\"",
    quest: { item: "TortoiseShell", n: 1, ask: "\"My lyre cracked on the rocks in the last storm: the shell, the sounding-bowl. Hermes made the first from a tortoise, on the day he was born. Bring me a good shell, and I'll make a new one, and play for you.\"", done: "He turns the shell over and over, tapping it, listening. \"Good. Good.\" By evening there's a new lyre, and he plays for you until the stars are out, and teaches you a song." },
    contest: "song",
    fight: { hp: 3, blow: 3, special: "He will not fight. He sings, and you cannot lift your hand." },
    seen: { hunt: "walking with a wolf at his heel", fire: "playing by a fire at night", run: "running", music: "singing, with the wild beasts round him listening", wander: "walking with his lyre on his back", fish: "sitting by the water, singing to the fish" },
  },
];
export const HERO_IDS = HEROES.map((h) => h.id);
export const heroDef = (id: string) => HEROES.find((h) => h.id === id);

export interface HeroRec { x: number; y: number; day: number; hist: [number, number, number][]; head: number; met?: boolean; taught?: boolean; trained?: number; quest?: "asked" | "done"; contest?: number; beatAt?: number; lostTo?: number; won?: boolean; joined?: boolean; angry?: number }

/**
 * Where a hero is today: from the day last known, a step a day. Most days a stadion in the way they were going, now and
 * then two, or a turn; a day's rest sometimes. Only on land, not on the homestead, inside the far limits.
 */
export function heroStep(h: HeroRec, id: string, seed: number, today: number, land: (x: number, y: number) => boolean, far = 26) {
  let guard = 0;
  while (h.day < today && guard++ < 400) {
    h.day++;
    const r = rng((seed ^ (h.day * 2654435761) ^ [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) >>> 0);
    if (r() < 0.22) { pushHist(h); continue; } // a day's rest
    if (r() < 0.3) h.head = (h.head + (r() < 0.5 ? 1 : 3)) % 4;
    const steps = r() < 0.25 ? 2 : 1;
    for (let s = 0; s < steps; s++) {
      const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][h.head], nx = h.x + dx, ny = h.y + dy, d = Math.abs(nx) + Math.abs(ny);
      if (!land(nx, ny) || d < 3 || Math.max(Math.abs(nx), Math.abs(ny)) > far) { h.head = (h.head + 1 + Math.floor(r() * 3)) % 4; continue; }
      h.x = nx; h.y = ny;
    }
    pushHist(h);
  }
}
function pushHist(h: HeroRec) { h.hist.unshift([h.x, h.y, h.day]); if (h.hist.length > 10) h.hist.length = 10; }
