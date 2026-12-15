/**
 * Nymphs who live in one place you can come back to (George, Dec 9): a dryad in her great tree, a naiad at her spring,
 * a Nereid in the shallows, an oread on her crag. Each is a person with her own tastes: she is won with the gifts she
 * loves (and told, a little at a time, what those are), not with a skill check. Pleased, she gives you something each
 * day and her nearness refreshes you; at the end of a long courtship, with her god's favor, she may marry you, and
 * then her place comes home with her: the dryad's tree grows on your farm, the naiad dwells in your well, the oread's
 * stone stands by your door, and the Nereid lives with you in mortal shape, going back to the sea two days a week.
 */
export type NymphKind = "dryad" | "naiad" | "nereid" | "oread";

/** One nymph and where she lives (saved on her screen's record). */
export interface NymphRec {
  kind: NymphKind; name: string; seed: number;
  /** Her home: tile, and for the water-dwellers the water tile she bathes in. */
  tx: number; ty: number; wx?: number; wy?: number;
  /** Her heart toward you, 0..12 (halves count). */
  rel: number;
  /** What she loves (2), likes (3) and can't bear (1), drawn from her kind's list by her seed. */
  loves: string[]; likes: string[]; hates: string[];
  /** What she's let you know: loves told (count, in order), likes found. */
  told: number; known: string[];
  /** Days: last gift, last talk, last boon. */
  giftDay: number; talkDay: number; boonDay: number;
  met?: boolean; keepsake?: boolean; married?: boolean;
  /** She has once stood still for you (you came with something she loves in your hands): no longer elusive. */
  won?: boolean;
}

export interface NymphKindDef {
  kind: NymphKind; title: string; god: "Artemis" | "Poseidon"; lore: string;
  home: string; // the thing she lives in, in words
  terrains: number[]; // lands (the water-dwellers: see `water`)
  water?: "fresh" | "sea";
  /** The Essence her nearness refills. */
  element: "Earth" | "Water" | "Air" | "Fire";
  names: string[];
  lovePool: string[]; likePool: string[]; hatePool: string[];
  /** The palette her sprite is drawn in. */
  pal: { skin: string; hair: string; hair2: string; gown: string; gown2: string; accent: string };
  /** What she says, by how she feels (0 stranger, 1 at ease, 2 pleased, 3 dear, 4 wed). */
  lines: string[][];
  /** The once-a-day time spent with her, once pleased. */
  boon: { label: string; text: string };
  /** Her keepsake at a heart of 6. */
  keepsake: [string, number, string];
  /** Arrival lines: first time, again. */
  first: string; again: string;
}

export const NYMPHS: Record<NymphKind, NymphKindDef> = {
  dryad: {
    kind: "dryad", title: "Dryad", god: "Artemis", lore: "dryad", home: "her great oak", terrains: [1, 2], element: "Earth",
    names: ["Hamadryas", "Kraneia", "Karya", "Morea", "Ptelea", "Aigeiros", "Syke", "Daphne"],
    lovePool: ["Honey", "Violets", "Hyacinth", "WildRose", "Myrtle", "Amber", "OwlFeather", "Cyclamen"],
    likePool: ["Flowers", "Milk", "Figs", "Plum", "Cornel", "Ivy", "Garland", "Thyme", "Anemone", "Iris"],
    hatePool: ["Wood", "Torch", "Meat"],
    pal: { skin: "#ecd0ae", hair: "#3e6a24", hair2: "#8ab84a", gown: "#e2e6bc", gown2: "#a8b47a", accent: "#f2a6c0" },
    lines: [
      ["She watches you from behind the trunk, half bark, half girl. When you look straight at her she is only a knot in the wood.", "Leaves stir where there is no wind. Someone in the oak is holding her breath."],
      ["\"You walk softly, for a mortal. The tree noticed.\"", "\"Sit in the shade, if you like. It's the best shade in the forest. I would know.\""],
      ["\"The tree has been dreaming of you. Something about honey. Trees dream very slowly.\"", "\"Stay a while. The light through the leaves is at its best now.\""],
      ["\"When you're away the forest is very loud and very empty.\"", "\"I counted the days you didn't come. Oaks are good at counting; it's what the rings are for.\""],
      ["\"Our tree has put out new leaves. It knows it's home.\"", "\"Come and sit under our branches. I'll tell you what the roots have heard.\""],
    ],
    boon: { label: "Rest in the shade of her tree", text: "You lie in the green shade while she sings to the leaves. When you rise, the earth seems to work with you today." },
    keepsake: ["OakLeaves", 3, "a crown's worth of leaves from her own tree"],
    first: "One great oak stands apart from the others, and the air around it hums. Someone lives in that tree.",
    again: "The dryad's oak, its leaves stirring though there is no wind.",
  },
  naiad: {
    kind: "naiad", title: "Naiad", god: "Artemis", lore: "naiad", home: "her spring", terrains: [1, 2, 3, 5, 9, 10, 4], water: "fresh", element: "Water",
    names: ["Pegaia", "Krenaia", "Limnatis", "Kallirhoe", "Arethousa", "Pirene", "Kastalia", "Hagno"],
    lovePool: ["Lily", "Iris", "Narcissus", "Pearl", "Mirror", "Garland", "RockCrystal", "Hyacinth"],
    likePool: ["Flowers", "Milk", "Thyme", "Mint", "Violets", "Anemone", "Myrtle", "Laurel", "Honey", "Figs"],
    hatePool: ["Salt", "Sulphur", "Meat"],
    pal: { skin: "#f0dcc2", hair: "#2c4c6a", hair2: "#4a7a9a", gown: "#e8eef0", gown2: "#b8c8d0", accent: "#f6f0b0" },
    lines: [
      ["Someone is sitting at the edge of the water, trailing her fingers in it. The moment she sees you, there is only a ring spreading on the pool.", "A woman made of light on water watches you, ready to slip beneath."],
      ["\"You didn't muddy my water. That's a start.\"", "\"Drink if you're thirsty. Only don't throw stones; I hate that.\""],
      ["\"The water is warmer when you're here. That's not how water works. I've checked.\"", "\"Sit with your feet in the pool. Everyone's feet are better for it.\""],
      ["\"I keep a little of your reflection when you lean over the water. Don't tell anyone.\"", "\"Every spring in the land knows your name now. I may have told them.\""],
      ["\"Our well is deep and sweet. I sing in it at night; perhaps you've heard.\"", "\"Lean over the water, my love. I want to see your face twice.\""],
    ],
    boon: { label: "Drink and bathe in her spring", text: "You bathe in the cold, clear water while she laughs and splashes you, and come out whole." },
    keepsake: ["Pearl", 1, "a pearl she says the water made from a tear of hers"],
    first: "A spring wells up here, clear and cold, and a woman is sitting at the edge of it, trailing her fingers in the water.",
    again: "The naiad's spring, cold and bright.",
  },
  nereid: {
    kind: "nereid", title: "Nereid", god: "Poseidon", lore: "nereid", home: "the shallows", terrains: [], water: "sea", element: "Water",
    names: ["Galene", "Kymo", "Glauke", "Speio", "Halie", "Thaleia", "Kymodoke", "Doto", "Pherousa"],
    lovePool: ["Pearl", "Coral", "Murex", "Lyre", "Garland", "Amber", "SaffronCloth", "PurpleCloth"],
    likePool: ["Honey", "Wine", "Bread", "Flowers", "Mirror", "Fibula", "OliveOil", "BlueCloth", "Figs", "Cheese"],
    hatePool: ["Sardine", "Mullet", "Tuna"],
    pal: { skin: "#ecccaa", hair: "#2a7a6a", hair2: "#4aa898", gown: "#9ad8c8", gown2: "#5aa898", accent: "#f8f2e6" },
    lines: [
      ["A girl is playing in the shallows, kicking up spray. When she sees you she drops into the sea like a seal and comes up far out, watching.", "Laughter out on the water, and a head among the waves, watching you."],
      ["\"Land-walker! Your feet are so serious. Take them in the water.\"", "\"My sisters say mortals smell of smoke. You smell of smoke and something nicer.\""],
      ["\"Fifty of us, and not one has ever had a friend with legs. They're jealous.\"", "\"Come and splash. Father Nereus says I'm too old to splash. He's wrong.\""],
      ["\"When you go inland I swim up the rivers as far as I can, and sulk.\"", "\"Thetis married a mortal once. Everyone says it ended badly. Everyone says that about everything.\""],
      ["\"I've been with my sisters. The sea sends its love; it hasn't much else to send.\"", "\"Your fields smell of rain and bread. I could get used to it. I have.\""],
    ],
    boon: { label: "Swim with her in the shallows", text: "She pulls you into the waves and teaches you to breathe with the swell. The sea will be gentle with you today." },
    keepsake: ["CoralAmulet", 1, "a coral amulet her sisters made, against the evil eye"],
    first: "Out in the shallows someone is playing in the surf, kicking up spray and singing: a Nereid, alone.",
    again: "The Nereid's shallows, bright with spray.",
  },
  oread: {
    kind: "oread", title: "Oread", god: "Artemis", lore: "oread", home: "her crag", terrains: [4, 9], element: "Air",
    names: ["Echo", "Oreias", "Kyllene", "Ide", "Pitys", "Nomia", "Orseis", "Kalybe"],
    lovePool: ["RockCrystal", "MountainTea", "Electrum", "Syrinx", "Lyre", "Saffron", "OwlFeather", "Thyme"],
    likePool: ["Honey", "Milk", "Cheese", "Wool", "Flowers", "Marble", "Amber", "Wine", "Figs", "Garland"],
    hatePool: ["Lead", "Sulphur", "LeadShot"],
    pal: { skin: "#f0e2c8", hair: "#e8e4d8", hair2: "#c8c4b8", gown: "#a8a49a", gown2: "#86827a", accent: "#e8b040" },
    lines: [
      ["A pale woman sits high on the rocks, her hair blowing. You call out, and only the mountain answers you, word for word.", "Someone laughs on the crag above, and the rocks laugh back. She is gone before the echo is."],
      ["\"You climbed all this way. Mortals usually just shout from the bottom.\"", "\"Say something. I like to hear how it sounds off the stone.\""],
      ["\"From up here I can see your fields. Very small. Very tidy.\"", "\"Sit. The wind's good today. It's always good, if you're a mountain.\""],
      ["\"I've been practicing your name on the rocks. They say it back very nicely.\"", "\"Every echo in these hills is mine, and I've told them all about you.\""],
      ["\"Our stone is warm in the sun. I sit on it and watch the road for you.\"", "\"Say something, love. I'll say it back. I always do.\""],
    ],
    boon: { label: "Climb the crags with her", text: "She takes you up paths no goat would try and shows you the land spread out like a cloak. Your feet are light today." },
    keepsake: ["RockCrystal", 1, "a clear crystal from the heart of her mountain"],
    first: "On a crag above the path a pale woman sits with her hair blowing, and every sound you make comes back to you off the rocks.",
    again: "The oread's crag, pale in the sun.",
  },
};

/** One plain screen in about fourteen, a stadion or more out, is some nymph's home (rolled once). */
export const NYMPH_CHANCE = 0.07;
/** Her heart: at ease (1), pleased (3: her daily gift and her nearness), dear (6: her keepsake), and 10 to wed. */
export const AT_EASE = 1, PLEASED = 3, DEAR = 6, WED_HEART = 10, WED_FAVOR = 8;
/** How a gift moves her heart. */
export const LOVE_GAIN = 1, LIKE_GAIN = 0.5, HATE_LOSS = 1;
/**
 * Until she's won (George, Dec 15): she dances about her home, hard to see (each second a d12 against Ourania + SEE
 * − 1 for each 80 px; spotted, she stays seen for SEEN s), draws away inside SHY px, and inside VANISH px she's gone
 * in a flicker and dancing again somewhere else in sight. Holding something she (or her kind) loves, she stands still.
 */
export const NYMPH_SEE = 1, NYMPH_SEEN = 20, NYMPH_SHY = 90, NYMPH_VANISH = 38;
/** Will she stand still for what you hold? Anything her kind is drawn to, or that she herself loves or likes. */
export const lures = (rec: NymphRec, id?: string) => !!id && (NYMPHS[rec.kind].lovePool.includes(id) || rec.loves.includes(id) || rec.likes.includes(id));
/** Not yet won: she won't let you near. */
export const elusive = (rec: NymphRec, wed = false) => !wed && !rec.married && !rec.won && rec.rel < AT_EASE;

/** How each thing she might love is hinted at, so you can guess what to bring. */
export const NYMPH_HINT: Record<string, string> = {
  Honey: "The bees left my tree last spring, and took the sweetness with them. I miss it more than I can say.",
  Violets: "There used to be violets at my roots, little dark ones. Someone trampled them. I could weep.",
  Hyacinth: "Do you know the flower that grew from Apollo's grief? The blue one. I think about it.",
  WildRose: "The briar rose along the forest edge: I can smell it from here, but I can't reach it.",
  Myrtle: "Aphrodite's shrub, the dark glossy one. It smells like a wedding.",
  Amber: "The trees by the river weep golden tears that harden in the water. Have you ever held one?",
  OwlFeather: "Athena's bird hunts here at night. If you ever find a feather it let fall, I'd keep it close.",
  Cyclamen: "There's a little pink flower that hides among the stones in the shade, ears laid back like a hare's.",
  Lily: "White lilies. Only white lilies. Everything else is just a flower.",
  Iris: "The rainbow messenger's flower, blue and gold. My water would look well with one floating in it.",
  Narcissus: "There was a boy once who loved his reflection. Where he died, a flower grew. Bring me one, and I'll forgive him.",
  Pearl: "The sea makes moons of its own, little white ones, in shells. I've always wanted one.",
  Mirror: "My water shows me my face, but always rippled. I'd like to see it still, just once.",
  Garland: "Nobody ever crowns a spring. Nobody ever brings it flowers woven into a ring.",
  RockCrystal: "Deep in the mountains there's stone as clear as frozen water. I'd like to hold the light.",
  Coral: "Down where the water is warm, red branches grow that aren't trees. I lost my piece of it.",
  Murex: "There's a shell the dyers crush for purple. I want a whole one, to listen to.",
  Lyre: "Apollo's instrument. Play it for me, or better, give it to me and I'll play it for you.",
  SaffronCloth: "Cloth the color of the crocus, of Artemis' girls at Brauron. I've never had anything that color.",
  PurpleCloth: "Purple, the dye that costs a kingdom. Just a length of it. To see.",
  MountainTea: "The grey tea that grows on the high slopes: it tastes of wind. Bring me some, I'll share.",
  Electrum: "Gold and silver, married in the stone. Find me a piece; I think of it as a wedding of metals.",
  Syrinx: "Pan's reed pipes. I'd play them back to the mountain and see who answers.",
  Saffron: "The crocus threads, red-gold, worth more than silver. Just a pinch. For the color.",
  Thyme: "Wild thyme, the bees' herb, that grows on the dry slopes. It smells like a summer that won't end.",
};
/** What she says when she lets slip something she merely likes. */
export const likeHint = (name: string) => `She mentions, as if it were nothing, that she has always been glad of ${name.toLowerCase()}.`;

/** Draw a nymph's tastes from her kind's lists by her seed. */
export function nymphTastes(kind: NymphKind, seed: number) {
  const def = NYMPHS[kind];
  let s = seed >>> 0;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pick = (pool: string[], n: number, not: string[] = []) => { const a = pool.filter((x) => !not.includes(x)); const out: string[] = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
  const loves = pick(def.lovePool, 2), likes = pick(def.likePool, 3, loves), hates = pick(def.hatePool, 1);
  return { loves, likes, hates, name: def.names[Math.floor(r() * def.names.length)] };
}
export function newNymph(kind: NymphKind, seed: number, tx: number, ty: number, w?: [number, number]): NymphRec {
  const t = nymphTastes(kind, seed);
  return { kind, name: t.name, seed, tx, ty, wx: w?.[0], wy: w?.[1], rel: 0, loves: t.loves, likes: t.likes, hates: t.hates, told: 0, known: [], giftDay: -1, talkDay: -1, boonDay: -1 };
}
/** Her heart in words. */
export const heartWord = (rel: number, married?: boolean) => married ? "your wife" : rel >= WED_HEART ? "devoted" : rel >= DEAR ? "dear to her" : rel >= PLEASED ? "pleased with you" : rel >= AT_EASE ? "at ease with you" : "a stranger";
/** Which line set to use. */
export const moodOf = (rel: number, married?: boolean) => married ? 4 : rel >= DEAR ? 3 : rel >= PLEASED ? 2 : rel >= AT_EASE ? 1 : 0;
