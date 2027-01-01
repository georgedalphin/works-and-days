/**
 * (Jan 1, George) Wandering heroes: Heracles, Atalanta and Orpheus go about the world on their own business, a
 * stadion or two a day. People may have seen one of them somewhere, some days ago, and they may be near there still.
 * Met, they hunt, rest by a fire, run, play: you can talk with them, learn from them, take up their errands, match
 * yourself against them, court them, pick a fight with them (and lose, mostly). The people here; the doing in main.ts.
 */
import { rng } from "./state";

export type HeroId = "heracles" | "atalanta" | "orpheus" | "theseus" | "perseus" | "hippolyta";
export type HeroDo = "hunt" | "fire" | "run" | "music" | "wander" | "fish";
export interface HeroDef {
  id: HeroId; name: string; title: string; female: boolean;
  look: { tunic: string; hair: string; skin: string }; extras: Record<string, unknown>;
  /** What they're seen doing by day (weighted by repeats), and what they hunt. */
  does: HeroDo[]; prey: string[];
  /** The first sight of them, before you know who they are, and what they say. */
  first: string; stranger: string; hello: string;
  /** Gifts they love; things they talk about; what they say when you ask them along, and when they can't yet. */
  loves: string[]; talk: string[]; goes: string; cant: string;
  /** What they teach (expertise ids) and how they put it. */
  teach: string[]; teachText: string;
  /** Their errand: what they need (item, count) and the words. */
  quest: { item: string; n: number; ask: string; done: string };
  /** The contest you can challenge them to: its label, the Aretai and expertise you roll, and how you lose (you almost always do). */
  contest: { label: string; aret: string; ex: string; word: string; lose: string; win: string };
  /** In a fight: how many times a brigand's strength, how hard they hit, what's special about them (soak: the share of
   *  each blow that gets through; dodge: the chance a blow misses entirely; rage: stronger as they're hurt; noFight), and
   *  how they start, and yield. */
  fight: { hp: number; blow: number; special: string; soak?: number; dodge?: number; dodgeLines?: string[]; soakLine?: string; rage?: boolean; noFight?: string; start: string; yields: string };
  /** Their activity lines, as people report them. */
  seen: Record<HeroDo, string>;
}

export const HEROES: HeroDef[] = [
  {
    id: "heracles", name: "Heracles", title: "son of Zeus and Alkmene", female: false,
    look: { tunic: "#c8a050", hair: "#2a1a10", skin: "#b07040" }, extras: { beard: true, pole: "club", build: "a", gear: { back: "NemeanPelt" } },
    does: ["hunt", "hunt", "fire", "fire", "wander"], prey: ["lion", "boar", "bull"],
    stranger: "the man in the lion's skin",
    hello: `"Hail, stranger! I'm Heracles. You'll have heard. Sit, sit, there's plenty."`,
    first: "A huge man in a lion's skin, the beast's head over his own like a hood and its forepaws knotted on his chest, is going about his business here with a club of wild olive over his shoulder that two men couldn't lift. You know who it is before anyone tells you. Everyone does.",
    loves: ["Wine", "Meat", "Honey", "Cheese"],
    talk: ["He tells you about the Hydra: nine heads, and two for every one you cut, until his nephew Iolaos thought to burn the stumps. He laughs about it now.", "He eats an entire loaf and half a cheese while he talks, and offers you the rest of the cheese.", "He talks about his labors for his cousin Eurystheus, who hides in a bronze jar whenever Heracles comes home with a new monster.", "He goes quiet, and looks at his hands, and says Hera sent him mad once, and he did something he won't speak of. Then he asks about your farm."],
    goes: "Heracles hefts his club, shakes out the lion's skin, and falls in beside you with a grin. \"Eurystheus can wait. He's waited before.\"",
    cant: "\"Travel with you?\" He claps you on the shoulder and nearly knocks you down. \"When I know you better. I've had bad luck with companions: Hylas, Iphitos... Let me see what you're made of first.\"",
    teach: ["fist", "heavy", "bravery"],
    teachText: "He shows you how to wrestle a lion: get under the forelegs, lock your arms round the neck, and squeeze until it stops, never letting go however it rakes you. \"Or a man. Same thing, mostly.\" You practice on him until you can't stand. He hasn't noticed.",
    quest: { item: "StymphalianFeather", n: 3, ask: "\"Eurystheus wants proof I drove off the birds of Stymphalos. I did, with a bronze rattle Athena gave me, and they went, and I never picked up a feather, and now he says it didn't happen.\" He rolls his eyes. \"Bring me three of their bronze feathers, and I'll owe you.\"", done: "He turns the bronze feathers over in his great hands and roars with laughter. \"He'll hide in his jar for a week! I owe you.\" He gives you his hand, and you feel the bones of your own creak in it." },
    contest: { label: "Challenge him to a wrestling bout (Kratos)", aret: "Kratos", ex: "fist", word: "wrestling", lose: "You close with him, and it's like wrestling an oak tree that wants to be somewhere else. He lifts you off the ground, turns you over, and sets you down in the dust as gently as a sack of eggs. \"Good!\" he says. \"You didn't give up. Again tomorrow?\"", win: "Somehow you get under him and heave, and Heracles goes over like a felled ox. He lies in the dust and laughs till the tears run into his beard. \"Nobody! Nobody since Antaeus!\"" },
    fight: { hp: 12, blow: 16, special: "The lion's skin turns every blade and arrow: only the force of a blow gets through it.", soak: 0.3, soakLine: "Your blow lands on the lion's skin, and the skin turns it. Nothing cuts that hide: only the weight of a blow gets through.", start: "Heracles' eyebrows go up. Then he grins, and sets his club down, and comes for you with his bare hands. \"All right, then!\"", yields: "Heracles goes down on one knee, and puts up a hand. \"Enough! Enough.\" He is laughing, with blood in his beard. \"By my father, nobody's done that since Antaeus. What are you?\" He hauls himself up and offers you his hand." },
    seen: { hunt: "hunting a lion with his bare hands", fire: "roasting a whole ox by the road and eating most of it", run: "running", music: "singing, badly", wander: "walking the road with his club on his shoulder", fish: "fishing" },
  },
  {
    id: "atalanta", name: "Atalanta", title: "the huntress of Arcadia", female: true,
    look: { tunic: "#6a7a3a", hair: "#c89040", skin: "#c8905a" }, extras: { pole: "bow", build: "a" },
    does: ["hunt", "hunt", "run", "run", "fire"], prey: ["deer", "boar", "hare"],
    stranger: "the huntress",
    hello: `She stops, all at once, the way a deer does. "You're not following me, are you? Good. I'm Atalanta."`,
    first: "A young woman in a short hunting tunic, a bow on her back and her hair tied up out of the way, is going through here faster than anyone you've seen, and making no noise at all. She was suckled by a bear, they say, when her father left her on a mountain because she wasn't a son.",
    loves: ["Venison", "Meat", "Arrow", "Honey", "GoldenApple"],
    talk: ["She tells you about the boar of Kalydon, and how she drew first blood, and how Meleager gave her its hide, and how his uncles didn't like that, and what it cost him.", "She asks what you hunt, and where, and whether the deer there are clever or stupid. Stupid, mostly, she says, anywhere.", "She talks about Artemis as if she knew her. Perhaps she does.", "She says her father wants her married, and she has told him any man who wants her must outrun her, and lose his head if he can't. \"Nobody's tried in a while.\""],
    goes: "Atalanta slings her bow and looks at you sidelong. \"All right. But if you slow me down, I'll leave you.\" She doesn't mean it. Probably.",
    cant: "\"Come with you?\" She laughs. \"You'd never keep up. Race me first. Beat me, and we'll see.\"",
    teach: ["archery", "sprint", "hunting"],
    teachText: "She takes you out after a hare and shows you how to run without thinking, breathing through it, and how to loose an arrow at the top of a stride, when you're still for a moment between steps. \"Again,\" she says. \"Again. No, again.\"",
    quest: { item: "GiantTusk", n: 1, ask: "\"There are boars out in the far country as big as the one at Kalydon. Bigger, some say. Bring me the tusk of one, and I'll know you're a hunter, not someone who carries a bow.\"", done: "She weighs the great tusk in her hand and whistles. \"You did. You actually did.\" She looks at you differently. \"Come hunting with me some day.\"" },
    contest: { label: "Challenge her to a race (Aiolos)", aret: "Aiolos", ex: "sprint", word: "running", lose: "She lets you get a good start, then goes past you as if you were a post in the road, and is sitting on a rock at the finish eating an apple when you get there. \"Not bad,\" she says. \"For a farmer.\" (Golden apples, though: she can't resist those, they say.)", win: "Somehow, somehow, you hold her off to the line. Atalanta stares at you, white, and then laughs and laughs. \"I swore it. I swore it! Oh, Artemis.\"" },
    fight: { hp: 7, blow: 9, special: "She is faster than anything living: half your blows find only the place she was.", dodge: 0.45, dodgeLines: ["She isn't there.", "She slips it like water.", "Your blow finds only air: she's already behind you."], start: "Atalanta is out of reach before your blow lands, and an arrow is on her string. \"Fool,\" she says.", yields: "Atalanta lowers her bow, breathing hard, and laughs despite herself. \"All right. All right! You're better than I thought.\"" },
    seen: { hunt: "hunting deer with her bow", fire: "cooking a hare over a fire", run: "running, for the joy of it, faster than a horse", music: "singing to Artemis", wander: "walking through", fish: "spearing fish in a stream" },
  },
  {
    id: "orpheus", name: "Orpheus", title: "the singer of Thrace, son of the Muse Kalliope", female: false,
    look: { tunic: "#e8e0d0", hair: "#3a2a1e", skin: "#c89a72" }, extras: { long: true },
    does: ["music", "music", "music", "fish", "wander"], prey: [],
    stranger: "the singer",
    hello: `The song ends, and the beasts blink as if waking. The singer smiles at you. "I'm Orpheus. Was it good? It's new."`,
    first: "Someone is singing here, to a lyre, and the wild creatures have come out of the brush to listen: a deer, a wolf beside it, birds along the branches, all still. The singer is a young man in a white tunic, sitting on a rock with his eyes half closed. Even the wind seems to have stopped.",
    loves: ["Lyre", "Wine", "Honey", "TortoiseShell", "Flowers"],
    talk: ["He tells you about the Argo, and how he kept time for the rowers, and how he sang louder than the Sirens so the crew wouldn't hear them.", "He plays you something his mother taught him, and for a while you forget your own name.", "He talks about a nymph he loves, a dryad of Thrace, and then about death, as if they were the same subject. You don't quite follow.", "He asks you to sing something from your own country, and listens as if it were the best song in the world."],
    goes: "Orpheus slings the lyre on his back. \"Why not? Songs grow on the road.\"",
    cant: "\"Travel with you?\" He smiles, a little sadly. \"Maybe. My heart is somewhere else just now. Sing with me a while first.\"",
    teach: ["music", "soulsense"],
    teachText: "He puts your fingers on the strings and moves them, and hums, and you hear for the first time how a song is built, like a house, and where the doors are. \"Music isn't in the hands,\" he says. \"It's in the listening. Listen to everything.\"",
    quest: { item: "TortoiseShell", n: 1, ask: "\"My lyre cracked on the rocks in the last storm: the shell, the sounding-bowl. Hermes made the first from a tortoise, on the day he was born. Bring me a good shell, and I'll make a new one, and play for you.\"", done: "He turns the shell over and over, tapping it, listening. \"Good. Good.\" By evening there's a new lyre, and he plays for you until the stars are out, and teaches you a song." },
    contest: { label: "Challenge him to a contest of song (Pneuma)", aret: "Pneuma", ex: "music", word: "singing", lose: "You sing, your best, and he listens with his head on one side, and then he takes the lyre and sings the same song back to you, and it's a different song: the one you meant. You both know who won. He clasps your hand. \"Thank you. I'd never heard that one.\"", win: "You sing, and for once in your life it is exactly right, and when you finish Orpheus sits a long time with his hand flat on the strings. \"Again,\" he says. \"Please.\"" },
    fight: { hp: 3, blow: 3, special: "He will not fight. He sings, and you cannot lift your hand.", noFight: "You go at him, and he simply begins to sing, and your arm comes down by itself, and you sit down in the grass, and listen, and weep, and when you come to yourself the sun has moved and he is gone down the road. He did not even stop playing.", start: "", yields: "" },
    seen: { hunt: "walking with a wolf at his heel", fire: "playing by a fire at night", run: "running", music: "singing, with the wild beasts round him listening", wander: "walking with his lyre on his back", fish: "sitting by the water, singing to the fish" },
  },
  {
    id: "theseus", name: "Theseus", title: "son of Aegeus, prince of Athens", female: false,
    look: { tunic: "#3a5a8a", hair: "#4a3020", skin: "#c0885a" }, extras: { pole: "sword", hat: "#8a6a3a", build: "a" },
    does: ["hunt", "hunt", "wander", "wander", "fire"], prey: ["boar", "bull", "wolf"],
    stranger: "the young swordsman",
    hello: `"Well met. Theseus, of Athens. Are you honest? Good. The road is full of men who aren't."`,
    first: "A young man with a traveler's hat on his back and an ivory-hilted sword at his hip is coming down the road as if he owned it, and checking the brush on either side for trouble. He has the look of someone who has been finding it. On the Isthmus road, they say, a young prince killed every robber from Epidauros to Athens, each the way the robber killed others.",
    loves: ["Wine", "Clew", "OliveOil", "Honey", "Figs"],
    talk: ["He tells you about Sinis, who tore travellers apart between two bent pines, and how he did the same to Sinis. He seems a little ashamed of enjoying it.", "He talks about Athens, his father's city, and the tribute of youths it sends to Crete every nine years, and his jaw sets.", "He shows you how he beat Kerkyon the wrestler: not by strength, but by using the man's weight against him. \"Skill, not size. I'm not Heracles.\"", "He asks about the roads round here: who robs them, who keeps them safe. He means to keep them safe himself, you think."],
    goes: "Theseus settles his hat on his head and grins. \"Good. The road's better with two. Who needs clearing off it?\"",
    cant: "\"Travel with you?\" He considers you. \"When I know your sword's on the right side. Walk a road with me first, in a manner of speaking.\"",
    teach: ["fist", "sword", "perception"],
    teachText: "He teaches you to wrestle the way he beat Kerkyon: get inside, take the man's own push, turn, and let him fall over his own feet. \"Let them be strong,\" he says. \"Strong is easy to throw.\" Then he shows you how to keep your eyes on a man's belly, not his blade.",
    quest: { item: "Horn", n: 2, ask: "\"There's a bull loose on the plain of Marathon, breathing smoke, killing farmers. Heracles brought it from Crete and let it go, the fool. Before I take it, I'd know its kind: bring me two horns of the wild bulls of this country, and tell me how they fight.\"", done: "He weighs the horns and asks you a hundred questions about the beasts they came from: how they turn, where they hook. \"Good. Good. I'll have it.\" He clasps your arm like a brother." },
    contest: { label: "Challenge him to a wrestling bout (Metis)", aret: "Metis", ex: "fist", word: "wrestling", lose: "You grapple, and for a moment you think you have him, and then somehow you are on your back, looking up at the sky, and he is offering you his hand. \"You pushed,\" he says. \"Never push. Let me push.\"", win: "You do it his way, taking his push and turning, and Theseus goes over your hip and lands flat. He lies there blinking, and then laughs. \"I taught you that! I should never have taught you that.\"" },
    fight: { hp: 8, blow: 12, special: "He fights with skill, not size: a third of your blows he turns aside, and he pays you back for each.", dodge: 0.33, dodgeLines: ["He turns your blow aside with the flat of his sword.", "He steps inside it, and it goes past him.", "He takes your weight and you stumble past him."], start: "Theseus draws the ivory-hilted sword, calm as a man reaching for bread. \"If you like,\" he says.", yields: "Theseus steps back and grounds his sword, breathing hard. \"Enough. You're no robber, and I'm no fool. Peace?\" He holds out his hand, and there's respect in it." },
    seen: { hunt: "clearing robbers off the road", fire: "resting by a fire with his sword across his knees", run: "running", music: "singing", wander: "walking the road, looking for trouble", fish: "fishing" },
  },
  {
    id: "perseus", name: "Perseus", title: "son of Zeus and Danae", female: false,
    look: { tunic: "#8a3a5a", hair: "#c89040", skin: "#c8905a" }, extras: { pole: "sword", hat: "#c8a040", pack: "#5a4a3a" },
    does: ["fish", "fish", "wander", "hunt", "fire"], prey: ["hare", "deer"],
    stranger: "the young man with the bag",
    hello: `He starts, and his hand goes to the bag. Then he sees you properly, and lets his breath out. "Sorry. I'm Perseus. I thought you were someone else. Something else."`,
    first: "A fair-haired young man in a winged hat, with a curved sickle-sword at his belt and a leather bag slung over his shoulder that he keeps one hand on all the time, as if something in it might get out. His sandals have little wings at the heels. He looks like someone who has been very frightened, very far away, and come back.",
    loves: ["Fish", "Wine", "Pearl", "Honey", "PegasusFeather"],
    talk: ["He tells you how he grew up on Seriphos with a fisherman, Dictys, who found him and his mother in a chest washed up in his nets. He still fishes, he says, when he needs to think.", "He talks about the Graiai and their one eye, and laughs, and then talks about the Gorgons, and doesn't.", "He says he must never open the bag. He says it several times.", "He tells you about Andromeda, chained to a rock for the sea-monster, and how he came down on her out of the sky. He gets a faraway look."],
    goes: "Perseus shifts the bag on his shoulder and nods. \"All right. But you walk on my left. And you don't touch the bag.\"",
    cant: "\"Come with you?\" He shakes his head, one hand on the bag. \"Not yet. I don't know you. And I can't afford to trust the wrong person. Not with this.\"",
    teach: ["throw", "sword", "perception"],
    teachText: "He teaches you to throw the discus on a flat beach, turning your whole body into it, and then, more quietly, to watch things in a polished shield instead of looking at them straight: the trick Athena taught him. \"Some things you only look at sideways,\" he says.",
    quest: { item: "PegasusFeather", n: 1, ask: "\"When I cut off her head, a winged horse sprang out of her neck, white, and was gone into the sky before I could see it properly. I'd like a feather of his. I don't know why. To know it was real.\"", done: "He holds the white feather a long time without speaking. \"Real,\" he says at last. \"It was real.\" He gives you his hand, and then, surprising you, embraces you." },
    contest: { label: "Challenge him to throw the discus (Kratos)", aret: "Kratos", ex: "throw", word: "throwing the discus", lose: "You throw well, you think, until he throws, and the discus goes on and on and on, and lands beyond the trees. He winces. \"I'm always afraid it'll hit someone,\" he says. \"An oracle said it would.\"", win: "Your throw goes farther than his, and Perseus looks relieved more than anything. \"Good,\" he says. \"Good. I'm glad it's you and not me.\"" },
    fight: { hp: 7, blow: 10, special: "He wears Hades' cap of darkness: half the time he simply isn't there to hit. And he will not open the bag, unless you drive him to it.", dodge: 0.5, dodgeLines: ["He's gone: the cap of darkness. Your blow falls on nothing.", "You strike where he was. Something laughs behind you.", "He flickers out of sight, and your blow goes through the air."], start: "Perseus pulls a cap from his belt and puts it on, and is gone. His voice comes from somewhere to your left. \"Don't make me open the bag.\"", yields: "Perseus comes back into sight, pulling off the cap, with his hand white on the bag's strap. \"Stop. Stop! I won't do it. Not to you. Not to anyone who isn't a monster.\" He means the bag. He looks shaken to the bone." },
    seen: { hunt: "hunting hares", fire: "sitting by a fire with his hand on a leather bag", run: "running", music: "singing", wander: "walking with a winged hat on and a bag over his shoulder", fish: "fishing from the rocks, like a fisherman's boy" },
  },
  {
    id: "hippolyta", name: "Hippolyta", title: "queen of the Amazons, daughter of Ares", female: true,
    look: { tunic: "#8a2a2a", hair: "#2a1a10", skin: "#b07850" }, extras: { pole: "spear", build: "a", gear: { armor: "Linothorax" } },
    does: ["hunt", "hunt", "run", "fire", "wander"], prey: ["deer", "boar", "wolf"],
    stranger: "the warrior woman",
    hello: `"I am Hippolyta, queen of the Amazons," she says, as if you ought to have known. "And you are small, but you look at me straight. Good."`,
    first: "A tall woman in a Scythian cap and a war-belt of gold is riding no horse, for once, but walking, a spear over her shoulder and a crescent shield on her back, watching the country the way a general watches a battlefield. The belt shines like a sunset. It was a gift from Ares, her father, they say, and Heracles has been sent to get it.",
    loves: ["Meat", "Wine", "Spear", "Horn", "LionPelt"],
    talk: ["She tells you about Themiskyra on the river Thermodon, where the Amazons live, and where men come only one season of the year.", "She asks whether the men of your country fight on horseback. She seems disappointed by the answer.", "She talks about her father, Ares, and says you have to know which war is worth fighting, and the god never does.", "She says a big man in a lion's skin is looking for her, and that she rather hopes he finds her. It's not clear what she means by that."],
    goes: "Hippolyta plants her spear and laughs. \"Good. I'll go. You'll learn to fight properly at last.\"",
    cant: "\"Come with you?\" She looks you up and down like a horse she might buy. \"Prove yourself. Then ask.\"",
    teach: ["spear", "bravery", "horse"],
    teachText: "She drills you with the spear until your shoulders burn: the thrust from the hip, the cast, how to pick it up again without looking. Then the thing the Amazons teach their girls: how to go into a fight without thinking about coming out. \"Fear is for after,\" she says.",
    quest: { item: "LionPelt", n: 1, ask: "\"A queen should wear a lion, like your Heracles. Kill me one. Bring me its skin. Then we'll talk as equals.\"", done: "She throws the lion's pelt round her shoulders and stands taller in it, if that's possible. \"Now,\" she says, \"we're equals.\" She grips your arm, warrior to warrior." },
    contest: { label: "Challenge her to cast the spear (Thymos)", aret: "Thymos", ex: "throw", word: "casting the spear", lose: "You cast, and your spear stands in the turf a good way off, and you're pleased, until hers goes whistling past it and splits the target you hadn't even seen she was aiming at. She doesn't even look pleased. It's just what spears do for her.", win: "Your spear goes straighter and farther than hers, and the Amazon queen looks at it a long time. Then she pulls off one of her gold armlets and gives it to you without a word." },
    fight: { hp: 9, blow: 11, special: "She wears the war-belt of Ares: the more you hurt her, the harder she strikes.", rage: true, start: "Hippolyta's face lights up like a girl's at a festival. \"At last!\" She comes at you with the spear, screaming the Amazon war cry.", yields: "Hippolyta drops her spear and stands there, bleeding, grinning. \"You've earned it. Whatever you want. Not the belt.\" She clasps your arm so hard it bruises." },
    seen: { hunt: "hunting with a spear", fire: "sitting by a fire, sharpening a spear", run: "running, like a horse would", music: "singing a war song", wander: "walking with a spear over her shoulder", fish: "fishing" },
  }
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
