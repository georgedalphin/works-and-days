/**
 * The gods' champions (Dec 15, George): at favor 6 a god marks you as a possible champion of their domain and calls
 * you. Three trials follow, each harder and farther than the last, each waiting on a step of favor (6, 8, 10); each
 * done brings you nearer the next. At favor 12 the god comes to you and gives their gift, with a title the songs take
 * up. A gift is carried for a power once a day, or set on your household altar for a lasting boon. Championing one
 * god cools their rival toward you a little. Paths run side by side; each god has one open trial at a time.
 *
 * The steps are told as the month threads are (threadkit.ts KitStep: a talk, out in the country, the shore, the
 * shrine or well, the farm or the hearth, a king's hall), with one more: `slay`, a beast that must die out there.
 * The scenes (main.ts champ*) run them. The twelve go in the Wheel's order: Aphrodite first.
 *
 * Imports nothing at run time but data (state.ts reads it).
 */
import type { GameState } from "./state";
import type { KitStep, KitDef } from "./threadkit";
import { ITEMS } from "./data";

export interface ChampStep extends Omit<KitStep, "at"> {
  /** Where it happens: where a thread's step may be, or at Delphi (the Pythia, once you have washed in Castalia). */
  at: KitStep["at"] | "delphi";
  /** Out in the country: a beast that must die (its kind, what it's called, its strength over the usual), with someone to save beside it. */
  slay?: { kind: string; name: string; hp: number; n?: number; tint?: number; save?: string; saveName?: string };
  /** What's brought must be at least this good (2 fine, 3 excellent). */
  minQ?: number;
  /** A place drawn there, beside the step's sprite ("cleft_dead", "firevent"): it breathes frost or embers. */
  prop?: string;
  /** What the place becomes once the step is done, kept on that screen for good (the fallen herm stands again). */
  after?: string;
  /** Whose name the person there bears (a var: "bName", "kName"). */
  named?: string;
  /** This step (a shrine's) points you to Delphi: {dist}/{dir} are Delphi's. */
  toDelphi?: boolean;
  /** A song the step teaches you, when it's done (a song id). */
  teach?: string;
  /** Silver paid when the step is done (an obol for the ferryman). */
  pay?: number;
  /** The lost to be found and called, scattered over the place and the lands round it (the souls of the dead). */
  gather?: number;
  /** Out in the country, on the road just outside Delphi, on your home side. */
  nearDelphi?: boolean;
  /** Out on the plain just outside the city of the trial ({city}), on your home side (the next step's place). */
  nearCity?: boolean;
  /**
   * What the gods' own ways ask before this can be done: a crown worn ("A|B": Wreaths and Crowns), a song sung today ("A|B"),
   * a rite done well in the last few days (the Arts), purity (the herb-Art's purifying draught, or sulphur), a great
   * Art upon you. `words` says what's lacking. For a beast to kill, it won't rise until the need is met.
   */
  need?: { crown?: string; song?: string; rite?: string; pure?: boolean; spell?: string; /** a thing carried, not given ("A|B") */ has?: string; words: string };
}
export interface ChampTrial { title: string; favor: number; steps: ChampStep[]; end: string }
export interface ChampGift { id: string; name: string; greek: string; desc: string; carry: string; home: string }
export interface ChampDef {
  god: string; rival: string; title: string;
  /** The calling, at dawn when favor reaches 6. */
  calling: string;
  trials: [ChampTrial, ChampTrial, ChampTrial];
  gift: ChampGift;
  /** At favor 12, after the third trial: the god comes. */
  epiphany: string;
  /** A household drawn from the village (any; or of a trade: "weaver"). */
  house?: KitDef["house"] | "weaver";
  /** A beloved from out in the country: a name drawn of the other sex from the household's grown-up ({bName}, bHe/bHim/bHis). */
  lover?: boolean;
  names?: Record<string, string[]>;
}
export interface ChampRec {
  /** 0–2 the trial under way, 3 all done (waiting for favor 12), 4 the gift given. */
  trial: number; stage: number; vars: Record<string, string | number>;
  /** Not before this day (a step's wait, a failed try's day). */
  gate?: number; tries?: number; called: number;
  /** The gift is on your household altar (its lasting boon), not in your pack. */
  home?: boolean;
  /** The day its carried power was last used. */
  used?: number;
}

export const CALL_FAVOR = 6, GIFT_FAVOR = 12;
/** Favor moments each trial brings: about a step of favor each. */
export const TRIAL_FAVOR = [7, 9, 11];
/** How much the rival cools at each trial. */
export const RIVAL_COOL = 3;
/** The Wheel's order, which the paths follow as they're written. */
export const CHAMP_ORDER = ["Aphrodite", "Artemis", "Demeter", "Hephaestus", "Poseidon", "Hera", "Athena", "Apollo", "Dionysus", "Hermes", "Ares", "Zeus"];

const MEN = ["Lykidas", "Daphnis", "Thyrsis", "Menalkas", "Amyntas", "Akontios", "Kleitos", "Erasippos"];
const WOMEN = ["Kydippe", "Chloe", "Nais", "Amaryllis", "Myrto", "Galateia", "Phyllis", "Thestylis"];

export const CHAMPIONS: Record<string, ChampDef> = {
  Aphrodite: {
    god: "Aphrodite", rival: "Artemis", title: "Champion of Aphrodite", house: "any", lover: true,
    names: { aName: ["Kinyras", "Adonis", "Myrrhos", "Kephalos", "Aithon"] },
    calling: `You dream of the sea at dawn, and foam, and something rising out of it that you can't look at straight. A voice like honey says your name. "They come to me with their hearts in their hands, and most of them drop them. Not you. I think you might be mine." You wake to the smell of roses, in a house with no roses in it. (Aphrodite has marked you as a possible champion. Her trials begin with the lovers of the village: see your quests, O.)`,
    trials: [
      { title: "The lovers", favor: 6, end: `That night, at the well, {hName} and {bName} stand together under the first stars, and the families stand with them, scowling and then not scowling. As they take hands, every lamp in the village flares, and a scent of roses comes down the lane from nowhere. A woman you didn't see arrive smiles at you over the crowd, and is gone. "That was well done, little one," says a voice in your ear. "Hearts are harder than bronze. You bent two."`,
        steps: [
          { at: "talk", who: "house", label: "Something's on your mind, {hName}", hint: "Aphrodite's first trial: ask {hName} in the village what troubles {hHim}.",
            text: `{hName} looks round before answering, and lowers {hHis} voice. "There's someone. {bName}. Out at a herder's steading in the hills, {dist} stadia {dir}. My family says a herder's child is beneath us, and {poss_bName} family says we're village soft and no good for the hills. We meet at the boundary stone when we can." {HHe} presses a ribbon into your hand. "Take this to {bHim}. Tell {bHim} I haven't given up."`,
            give: "LoveRibbon", far: [2, 4] },
          { at: "wild", label: "Give {bName} the ribbon", hint: "Carry {poss_hName} ribbon to {bName}, {dist} stadia {dir} of home.", sprite: "folk:adult:x",
            bring: [["LoveRibbon", 1]], arrive: "Someone sits by a stone at the edge of a pasture, watching the road the way people watch for one face.",
            text: `{bName} turns the ribbon over and over, and then laughs and cries at once. "{hName}... still? Even after my father said what he said?" {BHe} ties it round {bHis} wrist. "Tell {hHim} yes. Tell {hHim} I'd come down to the village tomorrow, if anyone there would have me. But {poss_hName} people would sooner see {hHim} wed to a goat."`,
            give: "LoveToken" },
          { at: "talk", who: "house", label: "Speak to {poss_hName} family for the lovers", hint: "Win {poss_hName} family over: bring honey and wine for the betrothal feast, and speak for the lovers (Phoenix).",
            bring: [["Honey", 1], ["Wine", 1]], check: { arete: "Phoenix", ex: "flattery", bouts: true, fail: "They hear you out, but the old faces stay shut. \"A herder's brat. No.\" You'll have to try again another day." },
            text: `You set the honey and the wine on their table, and you talk: about {bName}, who keeps a whole flock alive through the winters; about {hName}, who hasn't eaten properly in a month; about Aphrodite, who doesn't ask anyone's family first. At the end the eldest pours a cup of your wine and drinks it. "Bring them to the well at dusk, then. Both of them. We'll see."`,
            wait: 1 },
          { at: "well", label: "Bring the lovers together at the well", hint: "At dusk, at the village well: bring {hName} and {bName} together.", when: "dusk", sprite: "folk:adult:x",
            text: "" },
        ] },
      { title: "The contest of grace", favor: 8, end: `They crown you with myrtle, and the king himself pours your wine. The women of {city} throw roses, and one of them lands in your hand still dewy, though it's long past dawn. When you look up there's a dove on the hall's ridgepole, white as foam, watching you. It stays until you've seen it, and then it goes.`,
        steps: [
          { at: "shrine", label: "Pray to Aphrodite for her second trial", hint: "Aphrodite's second trial: pray at the village shrine at dusk.", when: "dusk",
            text: `As you pray, a dove comes down onto the altar and walks up and down, very sure of itself. Then you understand, the way you understand things in dreams: there are games in {city}, {dist} stadia {dir}, for the Lady of Kythera, and among them a contest of beauty and grace, of dancing and bearing, before King {old}. "Go and win it," says the dove, or the air, or your own heart. "In my name. Go crowned, with my myrtle."`,
            city: true },
          { at: "hall", arrive: "The hall is hung with myrtle and roses, and crowded: it's the games of Aphrodite.", label: "Enter the contest of grace", hint: "Win the contest of grace before King {old} in {city}, {dist} stadia {dir}: go wearing myrtle (bring 3 myrtle and a garland).",
            bring: [["Myrtle", 3], ["Garland", 1]], check: { arete: "Phoenix", ex: "flattery", bouts: true, base: -1, fail: "You dance well, but a girl from the coast dances like water running, and the crowd is hers. Come back on another festival day: the king holds the games again.", lose: true },
            text: `You dance the old crane dance with the young people of {city}, and then alone, and then you speak a few words to the king and the crowd, nothing much, a greeting. But you mean it, and something in your face makes a hall full of strangers go quiet and then cheer.` },
        ] },
      { title: "The boar of Adonis", favor: 10, end: `{aName} gets up out of the bracken, white as milk, and stares at the dead boar, and then at you. Where the boar's blood ran into the earth, red flowers are already opening, anemones, the wind-flowers, as they did for Adonis long ago. A woman is standing among them, weeping and laughing at once, and she is so beautiful the woods go silent. "Not this time," Aphrodite says, and puts a hand on {poss_aName} cheek, and then on yours. "Not this one. You don't know what you've given me back."`,
        steps: [
          { at: "shrine", label: "Pray to Aphrodite for her third trial", hint: "Aphrodite's third trial: pray at the village shrine.",
            text: `The altar's flame goes red, and for a moment you see a forest, and a young hunter, {aName}, too beautiful, too sure of himself, following fresh boar tracks deep into the trees, {dist} stadia {dir}. You see Ares' jealousy in the shape of a boar. You hear Aphrodite's voice, and there is fear in it: "It happened once. Don't let it happen again."`,
            far: [4, 6] },
          { at: "wild", label: "Stand between the boar and the hunter", hint: "Find the hunter {aName}, {dist} stadia {dir} of home, and kill the great boar before it kills him.",
            slay: { kind: "boar", name: "the great boar", hp: 3, save: "folk:adult:m" }, trail: "hoofprint", trailWords: "Boar tracks, enormous, the cloven prints deep as a man's fist.",
            arrive: "A young man in a hunter's cloak is backed against a tree, his spear broken. Something huge and bristling is pawing the earth in front of him.",
            text: "" },
        ] },
    ],
    gift: { id: "AphroditeDove", name: "Aphrodite's dove", greek: "peleia Aphrodites", desc: "A white dove that comes to your hand and never flies far. The Golden One's own bird.",
      carry: "Release it once a day: for the rest of the day every heart warms to you (talk and gifts land as if you were loved).",
      home: "Set at your altar, it nests there, and every friendship you have grows faster (half again)." },
    epiphany: `You wake before dawn to wings: the room is full of doves, on the rafters, the bed, the hearth. And she is sitting at the foot of your bed in the grey light, the Golden One, Aphrodite of Kythera, and she is laughing at your face. "My champion," she says. "You've earned a name: men will say it and blush." She opens her hands, and the doves are gone, all but one, which walks across the blanket to you and settles in your palm. "Keep her, or give her my altar. She'll know what to do."`,
  },

  Artemis: {
    god: "Artemis", rival: "Aphrodite", title: "Champion of Artemis",
    names: { aName: ["Aktaion", "Hylas", "Kephisodoros", "Lykon", "Agreus"], atName: ["Atalanta"] },
    calling: `You dream of a forest by moonlight, so quiet you can hear the dew fall. Something runs beside you through the trees, keeping pace: a girl with a bow, barefoot, laughing, and a hind at her heels. "You don't trample," she says, without looking at you. "You don't waste. My father's other children could learn from you." She's gone before you can answer, and you wake with pine needles in your hair. (Artemis has marked you as a possible champion. Her trials begin at the village shrine: see your quests, O.)`,
    trials: [
      { title: "The first-fruits", favor: 6, end: `The doe watches you lower your bow. Then she bends and nuzzles her fawn, and they walk off into the trees as if you were a stump. Behind you, someone laughs: a girl, barefoot, a bow over her shoulder, leaning on an oak. "Agamemnon would have shot them both and bragged about it," says Artemis. "You'll do."`,
        steps: [
          { at: "shrine", label: "Pray to Artemis", hint: "Artemis' first trial: pray at the village shrine at dawn.", when: "dawn",
            text: `The light comes up silver on the altar, and Myrrhine, sweeping, stops and listens to something you can't hear. "She wants you to know the hunter's law," she says slowly. "Agamemnon once killed a stag in her grove and boasted no goddess could shoot better. The fleet sat becalmed at Aulis until he paid her, and the price was his daughter." She looks at you. "Bring Artemis the first-fruits of a clean hunt: a stag's antler, its hide, and two measures of its meat. Here, at dawn."` },
          { at: "shrine", label: "Lay the first-fruits on Artemis' altar", hint: "Bring the first-fruits of a clean hunt to the village shrine at dawn: a stag's antler, a hide and 2 meat.", when: "dawn",
            bring: [["Antler", 1], ["Hide", 1], ["Meat", 2]], far: [2, 4],
            text: `You lay the antler and the hide and the meat on the altar, and the first sun comes over the hill and touches them, and they're simply gone, as if they'd never been. Myrrhine lets out a breath. "Taken," she says. "Now she'll want to see something harder than killing. There's a meadow {dist} stadia {dir}. Take your bow."` },
          { at: "wild", label: "Lower your bow, and let the doe and her fawn go", hint: "Go to the meadow {dist} stadia {dir} of home, with your bow.", sprite: "beast:deer",
            arrive: "A doe steps out of the trees not a stone's throw off, a spotted fawn at her side. She sees you and doesn't run. An easy shot. The easiest you'll ever have.",
            text: "" },
        ] },
      { title: "Actaeon's hounds", favor: 8, end: `At first light a stag comes down out of the hills to the edge of the village, walking slowly, and by the time it reaches the well it's a young man, naked and shaking, with a stag's scratches still on his arms. {aName}. "I saw her," he whispers, when they've wrapped him in a cloak. "At the spring. I only wanted to see." He will never hunt again; he can't bear the sound of hounds. That evening a silver arrow is lying on your doorstep, point down in the earth, like a word.`,
        steps: [
          { at: "talk", who: "eudora", label: "Ask about the hunter who went up to the spring", hint: "Artemis' second trial: ask Eudora at the inn what's become of the hunter.",
            text: `Eudora wipes her hands slowly. "{aName}. A good family's boy, and a fine hunter, and he knows it. He sat at that table and swore he'd climb to the high spring where Artemis bathes, and see the huntress for himself. Like Actaeon, I told him, and look what happened to Actaeon." She lowers her voice. "Last night his hounds came down off the hill without him. Wild-eyed, blood on their muzzles. Hunting something, {dist} stadia {dir}. They wouldn't come to anyone's call."`,
            far: [3, 5] },
          { at: "wild", label: "Stand between the hounds and the stag", hint: "Find {poss_aName} hounds, {dist} stadia {dir} of home, before they pull down what they're hunting.",
            slay: { kind: "madhound", name: "his own hounds, gone mad", hp: 1, n: 3, tint: 0xffffff, save: "beast:deer" }, trail: "hoofprint", trailWords: "A stag's tracks, running hard, and hounds' prints over them.",
            arrive: "A great stag stands at bay against the rocks, bleeding from the flanks, and three hounds circle it, snarling, their red collars still on and blood on their muzzles. When it turns its head toward you, its eyes are a man's eyes.",
            text: `The last hound falls. The stag stands trembling among them, and then it comes to you, slowly, and lays its great head against your chest. It wants to say something. It can't. You'll have to plead for it, at her shrine.` },
          { at: "shrine", label: "Plead with Artemis for the stag with a man's eyes", hint: "Plead with Artemis for {aName} at the village shrine at dusk (Logos).", when: "dusk",
            check: { arete: "Logos", bouts: true, fail: "The altar's flame stays cold and straight. She isn't listening yet. Come back another dusk, and find better words." },
            text: "" },
        ] },
      { title: "The Calydonian boar", favor: 10, end: `The boar goes down at last, and the earth shakes with it. {atName} is first to it, her arrow still in its shoulder where she put it at the start. The king's men look at you: whoever kills the boar takes the hide. You remember what Meleager did, and what it cost him, and you give the hide to her anyway. The men mutter. {atName} looks at you a long time. Then the wind turns cold and smells of pine, and a girl is sitting on the boar's carcass, swinging her bare heels. "Meleager died for doing that," Artemis says. "You won't. Not while you're mine."`,
        steps: [
          { at: "shrine", label: "Pray to Artemis for her third trial", hint: "Artemis' third trial: pray at the village shrine.",
            text: `The altar flame goes pale as moonlight, and you see it: {city}, {dist} stadia {dir}, where King {old} gave first-fruits of his harvest to every god but one, as Oineus of Calydon once did. And in the hills above {city}, something huge is uprooting the vines and goring the plough-oxen, something with tusks like sickles. Artemis sent it. She wants it ended now, and well.`,
            city: true },
          { at: "hall", arrive: "The hall is full of hunters, spears stacked by the door, dogs under the tables, and everyone talking about the boar.", label: "Join the king's hunt for the boar", hint: "Go to {city}, {dist} stadia {dir}, and join King {poss_old} hunt for the boar.",
            far: [5, 7],
            text: `King {old} is grey with worry. "Hunters have come from everywhere," he says, "and half of them are boasting and the other half are drunk." Among them, by the door, is a young woman with a bow, ignoring the men who stare at her: {atName}, who was raised by a she-bear in the mountains. "The boar's in the oak woods, {dist} stadia {dir} of your home," says the king. "Bring me its tusks."` },
          { at: "wild", label: "Hunt the Calydonian boar", hint: "Hunt the boar in the oak woods {dist} stadia {dir} of home, with {atName}.",
            slay: { kind: "boar", name: "the Calydonian boar", hp: 4, tint: 0x8a7060, save: "folk:adult:f", saveName: "atName" }, trail: "hoofprint", trailWords: "Cloven tracks as wide as your two hands, and oaks with the bark torn off at shoulder height.",
            arrive: "Uprooted vines, a dead ox, and the reek of the thing. {atName} is already here, an arrow on her string. Then the bushes explode.",
            text: "" },
        ] },
    ],
    gift: { id: "SilverQuiver", name: "Artemis' silver quiver", greek: "pharetra argyrea", desc: "A quiver of silvered leather, full of arrows that are never fewer when you look again.",
      carry: "Carried, your bow never runs out of arrows; once a day, draw a silver arrow and your shots fly true for the rest of the day.",
      home: "Set at your altar, it keeps every raiding beast away from your farm." },
    epiphany: `You wake in the dark before dawn, and the moon is in your room: a thin silver light standing at the foot of your bed, with a bow. "Up," says Artemis. "Come and see." You follow her out barefoot into the frost, past the fields and up the hill, and every creature of the night watches you pass and doesn't run. At the top she hands you a quiver, silver as the moon. "Champion," she says. "Don't make me sorry." Then the sun comes up and you're alone on the hill, holding it.`,
  },

  Demeter: {
    god: "Demeter", rival: "Hades", title: "Champion of Demeter",
    names: { eName: ["Erysichthon", "Triopas", "Phlegyas"], pName: ["Persephone"] },
    calling: `You dream of a field of barley under a hot sky, ripe and heavy and stirring though there's no wind. A tall woman walks through it with her hands open at her sides, letting the ears brush her palms, and her hair is the color of the barley. She stops and looks at your hands, and nods, as if they'd told her something. You wake with your palms smelling of grain. (Demeter has marked you as a possible champion. Her trials begin at the village well: see your quests, O.)`,
    trials: [
      { title: "The old woman at the well", favor: 6, end: `The old woman takes the grain in both hands and smells it, and she grows. She grows until she has to bend under the well's frame, and the grey goes out of her hair and leaves it gold as the barley, and her black veil is a robe the blue of the sky over harvest. Light comes off her. Every dog in the village is barking. "At Eleusis," Demeter says, "the daughters of Keleos took me in when I was a sad old woman by a well, and I made their brother half a god for it. You'll do better than half." And she's gone, and the bucket is full of barley to the brim.`,
        steps: [
          { at: "well", label: "Speak with the old woman by the well", hint: "Demeter's first trial: someone is waiting at the village well at dusk.", when: "dusk", sprite: "folk:elder:f:#8a8090",
            arrive: "An old woman in a black veil sits on the well's rim, alone, very still, as if she'd walked a long way and had nowhere to go.",
            text: `"Doso," she says, when you ask her name. "From Crete. Pirates took me, and I ran." She won't take your bread, or wine. "I'm mourning. I'm in black for my daughter." But when you go on sitting with her, she looks at you sidelong. "There's a drink," she says. "Barley-groats, and pennyroyal, and milk, stirred together. I might drink that. If someone made it for me."` },
          { at: "well", label: "Give the old woman the kykeon", hint: "Make kykeon (any grain, mint and milk, in the pot) and bring it to the old woman at the well at dusk.", when: "dusk", sprite: "folk:elder:f:#8a8090",
            bring: [["dish_kykeon", 1]],
            text: `She drinks the kykeon slowly, all of it, and then you tell her something stupid about your goats, and she laughs, surprised at herself, the way Demeter laughed at Iambe's jokes. "Well," she says. "Well." She looks at you differently now. "Grow me something. Barley or wheat, the best you can grow. Five measures, fine or better. Then come back."` },
          { at: "well", label: "Bring the old woman your finest grain", hint: "Bring the old woman at the well 5 measures of barley or wheat, fine quality or better, at dusk.", when: "dusk", sprite: "folk:elder:f:#8a8090",
            bring: [["Barley|Wheat", 5]], minQ: 2, text: "" },
        ] },
      { title: "Erysichthon's hunger", favor: 8, end: `{eName} eats the bread you bring him, and for the first time in a month he stops when it's gone. He sits a long time with his hands open in his lap. In the grey field outside, something green is pushing up where the grove stood: a poplar sapling, already knee-high. "She let me off," he whispers. "Why would she let me off?" Because you asked, you don't tell him.`,
        steps: [
          { at: "talk", who: "theron", label: "Ask about the farmer who cut the sacred grove", hint: "Demeter's second trial: ask Theron at the mill about the blighted farm.",
            text: `Theron lowers his voice. "{eName}, out at a steading {dist} stadia {dir}. Rich, and a fool. There was a grove of Demeter's on his land, poplars, older than anyone. He cut it down for timber, for a feasting hall. His men wouldn't swing the axe, so he did it himself, and the tree bled. Since then his fields have gone grey, and he eats." Theron shakes his head. "He eats and eats. They say he's sold everything he owns for food. They say he's starving at a full table. Like the old story."`,
            far: [3, 5] },
          { at: "wild", label: "Speak with the starving farmer", hint: "Find {eName}, {dist} stadia {dir} of home, at his grey farm.", sprite: "folk:elder:m:#a8a090",
            arrive: "The fields here are grey, the barley standing dead in the furrows. A gaunt man sits among stumps where a grove once was, gnawing at a bare bone.",
            text: `{eName} grabs at your sleeve. "Food. Anything. I'll give you anything." There's nothing left to give: you can see it. "I cut her trees," he says. "I didn't believe. Ask her for me. I can't, she won't hear me." Someone must plead for him at her altar, at dawn, with an offering of the first-fruits: honey, and good bread, and a sapling of the tree he cut.` },
          { at: "shrine", label: "Plead with Demeter for Erysichthon", hint: "Plead for {eName} at the village shrine at dawn, with honey, 2 bread and a poplar bough (Pneuma).", when: "dawn",
            bring: [["Honey", 1], ["Bread", 2], ["Poplar", 1]], check: { arete: "Pneuma", ex: "ritual", bouts: true, fail: "The altar stays cold, and the honey only honey. She isn't ready to forgive. Try again another dawn.", lose: true },
            text: "" },
        ] },
      { title: "Persephone's word", favor: 10, end: `You lay the pomegranate seed on the altar at dawn. A wind comes up out of the ground, warm, smelling of turned earth, and every field you can see goes green at once, as if it were spring. Demeter stands at the altar with her hands over her face, and when she takes them away she's smiling, and weeping, and smiling. "She'll come up again," she says. "In the spring, she'll come up. She always comes up." She touches your face with a hand that smells of bread. "You went down to the door of the dead for me. No one has done that since Hecate, with her torches."`,
        steps: [
          { at: "shrine", label: "Pray to Demeter for her third trial", hint: "Demeter's third trial: pray at the village shrine by night.", when: "night",
            text: `The altar flame burns blue. You see torches coming toward you down a long dark road, two of them, and the woman who carries them has three faces: Hecate, who heard the girl scream. "There is a cleft," says Hecate's voice, "{dist} stadia {dir} of here, where the earth breathes cold, and the dead go down. Go there by night. Call to the Queen below. Her mother has a word for her." The torches go out.`,
            far: [5, 7] },
          { at: "wild", label: "Call down to Persephone", hint: "Go by night to the cleft of the dead, {dist} stadia {dir} of home, with an armful of wheat for the Queen below (3 wheat), and call to her (Pneuma).", when: "night", sprite: "folk:adult:f:#b8b8e0", prop: "cleft_dead",
            bring: [["Wheat", 3]], check: { arete: "Pneuma", bouts: true, hurt: 2, fail: "Only the cold answers, out of the cleft: a cold that gets into your bones. (Vitality −2) Come back another night." },
            arrive: "The ground opens in a dark cleft between two rocks, and cold breathes out of it, and the grass around it is white with frost in summer.",
            text: `A woman rises out of the dark, pale as a root that has never seen the sun, crowned, with asphodel in her hair: {pName}, Queen of the dead. She takes the wheat from you and holds it against her face. "It smells of her," she says. "Tell my mother I'm well. Tell her I'll come up when the swallows come. Tell her..." She presses something into your hand: a single pomegranate seed, red as a drop of blood. "Tell her I'm sorry. I ate them because I was hungry. Take her this, at dawn."`,
            give: "PersephoneSeed" },
          { at: "shrine", label: "Bring Demeter her daughter's word", hint: "Bring Persephone's pomegranate seed to the village shrine at dawn.", when: "dawn",
            bring: [["PersephoneSeed", 1]], text: "" },
        ] },
    ],
    gift: { id: "GoldenEar", name: "Demeter's golden ear", greek: "stachys chrysee", desc: "An ear of wheat made of gold, every grain of it, that still somehow smells of bread.",
      carry: "Carried, once a day it ripens the growing crop nearest you, there and then.",
      home: "Set at your altar, your fields never sicken: a crop of yours can still dry out, but never wither from neglect of tending." },
    epiphany: `You wake at dawn to the smell of bread baking, though no one is baking it, and go out. Every crop on your farm is standing taller than it did last night, and in the middle of your field, among the furrows, a tall woman with barley-colored hair is kneeling with her hands in the soil. "Champion," Demeter says, without looking up. "Here." She holds out an ear of wheat, and as you take it, it's gold. "My daughter sends her love. So do I. Feed them, all of them, as long as you live."`,
  },

  Hephaestus: {
    god: "Hephaestus", rival: "Ares", title: "Champion of Hephaestus",
    calling: `You dream of a forge so deep under a mountain that the fire in it is older than the gods. A broad-shouldered man works at the anvil, sweating, his twisted legs braced in iron, and every blow of his hammer is a heartbeat. He doesn't stop to look at you. "Good hands," he says, to the iron. "Slow. Careful. I could use those." You wake to the smell of hot metal, with your palms tingling. (Hephaestus has marked you as a possible champion. His trials begin with Lykos at the smithy: see your quests, O.)`,
    trials: [
      { title: "A gift for Thetis", favor: 6, end: `You set the brooch on a sea-rock and step back. A wave comes in, higher than the others, and when it goes out a hand comes with it, silver to the wrist, and takes the brooch, and is gone. Out beyond the breakers something flashes in the sun like a turned fish. That night you dream of the lame god again, and this time he looks up from his anvil. "She wore it," he says, and his face does something unaccustomed. "She'll wear it. Good."`,
        steps: [
          { at: "talk", who: "lykos", label: "Ask Lykos about the lame god", hint: "Hephaestus' first trial: ask Lykos at the smithy about the god of the forge.",
            text: `Lykos sets his hammer down. "When he was born, his mother Hera saw his crooked legs and threw him off Olympus. He fell for a day into the sea. Thetis and Eurynome caught him, and hid him nine years in a cave under the waves, and he made them brooches and chains and cups, the first things he ever made." He looks at you sidelong. "A smith who wants his notice makes something fine and gives it back to the sea, for Thetis. A bronze fibula, the best you can make: excellent work, no less. Leave it on a sea-rock, on any shore three stadia or more from here."` },
          { at: "coast", label: "Leave the brooch on the sea-rock for Thetis", hint: "Forge an excellent bronze fibula (at a forge, with a fine Techne roll) and leave it on a sea-rock on any shore three stadia or more from home.",
            bring: [["Fibula", 1]], minQ: 3, text: "" },
        ] },
      { title: "Fire from the mountain", favor: 8, end: `The fire-ore goes into Lykos' furnace and the coals go white, then blue, then a color you have no word for, and the whole smithy rings like a struck bell. Lykos drops his tongs. A broad, sooty man with crooked legs is standing at the anvil, where Lykos was, smiling at the work in a way that makes his ugly face handsome. "There," says Hephaestus. "That's my fire. You fetched it well." He wipes his hands, and goes out through the wall.`,
        steps: [
          { at: "shrine", label: "Pray to Hephaestus for his second trial", hint: "Hephaestus' second trial: pray at the village shrine by night.", when: "night",
            text: `The altar's flame gutters, and in it you see the forge under the mountain, cold, and the one-eyed smiths sitting idle at the bellows. The god's fire has gone out. But there is a place, {dist} stadia {dir}, where the mountain's fire still breathes up out of the rock: fetch him some, the ore that grows in it. Bring clay to carry it in.`,
            far: [4, 6] },
          { at: "wild", label: "Draw fire-ore from the vent (Kratos)", hint: "Go to the burning vent {dist} stadia {dir} of home with 2 clay for a crucible, and draw out fire-ore (Kratos).", prop: "firevent",
            bring: [["Clay", 2]], check: { arete: "Kratos", alt: { arete: "Metis", label: "Rake the ore out between the vent's breaths (Metis)", ex: "sleight" }, bouts: true, hurt: 3, fail: "The heat drives you back with your eyebrows smoking. (Vitality −3) Try again another day.", lose: false },
            arrive: "The ground is hot underfoot. Between two black rocks the earth is split, and the split glows, and the air above it shakes.",
            text: `You shape a crucible from the clay right there, and reach in with it, into heat like the inside of the sun, and pull out a lump of ore that glows on its own, red and gold, like a coal that will never go out.`,
            give: "FireOre" },
          { at: "talk", who: "lykos", label: "Bring the fire-ore to Lykos' forge", hint: "Bring the fire-ore and 2 copper to Lykos at the smithy, and work it there with him (Techne).",
            bring: [["FireOre", 1], ["Copper", 2]], check: { arete: "Techne", ex: "armorsmith", bouts: true, fail: "The ore cracks the mold, and the bronze runs everywhere but where you want it. Lykos swears. Try again another day: the fire-ore isn't spent." },
            text: "" },
        ] },
      { title: "The bronze man", favor: 10, end: `Talos stands a long moment with the golden ichor running out of his heel. Then he kneels, slowly, the way an old man kneels, and the light goes out of his eyes, and he is only bronze. The ground shakes, once. When you look up, Hephaestus is there, his hand on the bronze head. "I made him to guard Crete," he says. "I made him well. I didn't make him to stop." He looks at you. "Medea did this once. She used a spell. You used your hands. I like yours better."`,
        steps: [
          { at: "shrine", label: "Pray to Hephaestus for his third trial", hint: "Hephaestus' third trial: pray at the village shrine.",
            text: `In the altar's smoke you see a man of bronze, three times as tall as any man, striding over the hills {dist} stadia {dir}, tearing up boulders and throwing them at anything that moves. Talos, whom Hephaestus made to walk the shores of Crete three times a day. His maker's voice is heavy. "He's walked off his island, and he won't stop. One vein runs through him, neck to heel, stopped at the ankle with a bronze nail. Draw the nail, and let him rest."`,
            far: [5, 7] },
          { at: "wild", label: "Stop the bronze man", hint: "Find Talos, {dist} stadia {dir} of home, and draw the bronze nail from his ankle (come at him from behind, or while he's off balance).",
            slay: { kind: "talos", name: "Talos", hp: 1, tint: 0xffffff }, trail: "hoofprint", trailWords: "Footprints in the rock itself, a man's shape but deep as a plough-furrow, and boulders torn out of the ground.",
            arrive: "The earth shakes with each step. A man of bronze, eyes like coals, turns toward you, and lifts a boulder. At his heel something glints: the nail.",
            text: "" },
        ] },
    ],
    gift: { id: "GoldenMaid", name: "The golden handmaid", greek: "chryseie therapaina", desc: "A maiden of gold, made by Hephaestus like the ones who help him walk: she thinks, and speaks a little, and works without tiring.",
      carry: "With you, once a day, she'll go and water every tilled bed on your farm, wherever you are.",
      home: "Set at your altar, she lives on your farm and waters every bed each morning before you wake." },
    epiphany: `You wake to the sound of someone working: a light, quick sound, metal on stone. At your hearth a young woman is sweeping the ashes, and when she turns, her face is gold, and her eyes are gold, and she smiles. Behind her, leaning in your doorway with the sun behind him, is the lame god. "She's yours," says Hephaestus. "I made two to help me walk. I made her for you. Champion." He limps away down your path, and every bit of bronze in your house rings softly as he goes.`,
  },

  Poseidon: {
    god: "Poseidon", rival: "Athena", title: "Champion of Poseidon",
    names: { hesName: ["Hesione"], castName: ["Arion", "Glaukos", "Nauplios", "Euphemos"] },
    calling: `You dream you are standing in the sea up to your chest, and it isn't cold. Something vast moves under you, slow as a mountain turning over in its sleep, and the waves lift you and set you down, lift you and set you down. A voice like surf on shingle says, "You don't fear me. Most do." Out on the water white horses are running, and they're real horses, their manes foam. You wake with salt on your lips. (Poseidon has marked you as a possible champion. His trials begin with Eudora at the inn: see your quests, O.)`,
    trials: [
      { title: "The bull from the sea", favor: 6, end: `The white bull wades out until the waves break over its back, and then it isn't a bull: it's a crest of foam running out to sea, and the sea takes it. The water goes flat as oil from one headland to the other. Out on it, a long way off, a man is standing on the waves with a three-pronged spear, and he lifts it to you, once. Minos kept what was owed, and his house paid for it for generations. You gave it back.`,
        steps: [
          { at: "talk", who: "eudora", label: "Ask about the white bull the sailors talk of", hint: "Poseidon's first trial: ask Eudora at the inn what the sailors are saying.",
            text: `"Oh, that." Eudora sets down her jug. "Sailors. They say a white bull walks up out of the surf at dawn on the shore, any shore three stadia or more from here, and stands there steaming, and goes back. Like Minos' bull." She shrugs. "Poseidon sent King Minos a white bull out of the sea, to be offered back to him. Minos thought it too fine to kill, and kept it, and you know the rest: the queen, the Minotaur, the Labyrinth. A bull from the sea is the god's own, and it goes back to the god." She eyes you. "If you go, they say it won't let anyone near with a bare head. The god's games crown their winners in pine."` },
          { at: "coast", label: "Lead the white bull back into the sea", hint: "On a shore three stadia or more from home, at dawn, wearing a crown of pine: calm the white bull and lead it into the sea (Kardia).", when: "dawn", sprite: "beast:bull:white",
            need: { crown: "pine", words: "The white bull lowers its horns at you and paws the sand: it won't let a bare-headed mortal near. Poseidon's Isthmian games crown their victors in pine. Weave a pine crown (R: Wreaths and Crowns) and wear it here." },
            check: { arete: "Kardia", alt: { arete: "Metis", label: "Trick the bull down into the surf (Metis)", ex: "sleight" }, ex: "husbandry", bouts: true, hurt: 3, fail: "It tosses its head and sends you flying across the sand. (Vitality −3) Another dawn." },
            arrive: "Out of the surf, at the edge of the light: a bull, white as foam, steaming, sea-water running off its flanks.", text: "" },
        ] },
      { title: "Arion's dolphins", favor: 8, end: `They come when you sing, as they came for Arion when the sailors threw him overboard: three dolphins, then six, grey backs curving through the breakers. You take hold of a fin and they carry you out to the reef, and they carry you back with {poss_castName} daughter clinging to your neck, blue with cold and alive. {castName} weeps on the sand. Behind you the dolphins leap, once, all together, and are gone.`,
        steps: [
          { at: "shrine", label: "Pray to Poseidon for his second trial", hint: "Poseidon's second trial: pray at the village shrine.",
            text: `The altar smoke leans seaward though there's no wind. You smell wreckage: tar, and wet rope, and fear. A ship has broken on a reef off some shore three stadia or more from here, and someone is still out there in the water. "Go," says the surf in your ears. "Swimmers drown in my sea. Singers don't."` },
          { at: "coast", label: "Help the shipwrecked man", hint: "Find the shipwreck on a shore three stadia or more from home.", sprite: "folk:adult:m:#c8d0d8",
            arrive: "Broken planks on the shingle, a tangle of rope, and a man sitting in the wreckage with his head in his hands.",
            text: `"{castName}," he says, when he can talk. "My ship. The reef. My daughter, she's out there, on the rocks, I can see her, and I can't..." The breakers between here and the reef are white and wild. No one could swim that. But the old story goes that when the sailors threw the singer Arion overboard, he sang, and dolphins came.` },
          { at: "coast", label: "Sing to the sea, and swim for the reef", hint: "Sing to the sea first (hold V: the Rowers' chant or the Naiad's song, today), then swim out to the reef (Kardia).", sprite: "folk:adult:m:#c8d0d8",
            need: { song: "rowers|naiad", words: "The sea is too wild to swim: you'd drown before the reef. Arion was saved by the dolphins who came to his song. Sing first (hold V): the Rowers' chant or the Naiad's song, today." },
            check: { arete: "Kardia", bouts: true, hurt: 2, fail: "A wave rolls you under and spits you back onto the shingle, coughing. (Vitality −2) The dolphins circle, waiting. Try again tomorrow, and sing again." },
            text: "" },
        ] },
      { title: "The beast from the deep", favor: 10, end: `The ketos goes back into the deep it came from, trailing dark water, and doesn't come up again. You cut {hesName} loose from the rock with shaking hands. Then the sea stands up: a wall of green water, and on its crest a bearded man in a chariot drawn by horses with fishes' tails, and he laughs, and it sounds like a storm going out to sea. "Laomedon's own daughter," says Poseidon. "I'd have let it eat her, to make him pay. You made him pay instead, and saved her besides. That's better. That's a champion."`,
        steps: [
          { at: "shrine", label: "Pray to Poseidon for his third trial", hint: "Poseidon's third trial: pray at the village shrine.",
            text: `You see {city}, {dist} stadia {dir}, and its king, {old}. Poseidon and Apollo built his walls for him, the way they built Troy's for Laomedon, and when the work was done he refused to pay. So Poseidon sent a beast out of the deep, a ketos, to take his ships and his fishermen, and now the oracle says it will go only if the king's daughter is chained to the rocks for it. "He owes me," says the god's voice, cold as deep water. "Make him pay."`,
            city: true },
          { at: "hall", arrive: "The hall is half empty, and quiet; the king sits hunched on his throne as if the walls were watching him.", label: "Make the king pay Poseidon what he owes", hint: "Go to {city}, {dist} stadia {dir}, and make King {old} pay Poseidon his due (Logos).",
            check: { arete: "Logos", alt: { arete: "Metis", label: "Catch the king in his own oath (Metis)", ex: "sleight" }, bouts: true, fail: "He blusters, and his guards look at their feet, and he won't pay. \"Get out.\" Try again another day." },
            text: `In the end the king pays: a chest of silver for Poseidon's altar, carried down to the sea by his own sons. But a messenger comes running: they've already chained {hesName} to the rocks on the shore, and the beast has smelled her. It won't go back without its meal now. Any shore three stadia or more from your home; you'll find it. Go pure: it is the god's own beast, and you'd be shedding its blood.` },
          { at: "coast", label: "Fight the beast from the deep", hint: "Go pure (a purifying draught, or burned sulphur) to the shore, and kill the sea-beast before it takes {hesName}.",
            need: { pure: true, words: "The water heaves and the beast's back shows, and then it sinks again: it won't rise for someone who'd shed the god's beast's blood unclean. Make yourself pure first (a purifying draught from the herb-Art, or burned sulphur), then come back." },
            slay: { kind: "ketos", name: "the ketos", hp: 2, tint: 0xffffff, save: "folk:adult:f", saveName: "hesName" },
            arrive: "A young woman is chained to a rock at the water's edge, very still. The sea in front of her is heaving. Something huge and sea-green is coming up out of it. (A strong sleeping draught blown in its face would put even a monster to sleep.)",
            text: "" },
        ] },
    ],
    gift: { id: "Trident", name: "Poseidon's trident", greek: "triaina", desc: "A three-pronged spear of sea-green bronze that always smells of salt.",
      carry: "Struck on the ground once a day: a spring answers, filling your jar and your Water, and the sea is gentle to your boat for the day.",
      home: "Set at your altar, your well never runs dry and your water jar never empties on your farm." },
    epiphany: `You wake to the sound of the sea, though the sea is stadia away. Water is running across your floor, clear and cold, from nowhere, and in the doorway stands a big bearded man with sea-weed in his hair and a three-pronged spear in his fist. "Champion," says Poseidon, and laughs his storm-laugh, and leans the trident against your wall. "Mind it. It has a temper." When you look again the floor is dry, and the trident is still there.`,
  },
  Hera: {
    god: "Hera", rival: "Dionysus", title: "Champion of Hera",
    names: { bName: WOMEN.filter((n) => n !== "Kydippe"), grName: MEN, kName: ["Kydippe"], gName: ["Porphyrion"] },
    calling: `You dream of a great hall with a hundred doors, all shut, and at the end of it a woman on a high throne, a pomegranate in one hand and a sceptre in the other with a cuckoo on its tip. She is the most beautiful thing you have ever seen, and the coldest. She looks at you a long time. "You keep your word," she says. "You keep your house. Do you know how rare that is, among the mortals my husband favors?" A peacock walks the length of the hall and spreads its tail, and all its hundred eyes are open. You wake feeling watched. (Hera has marked you as a possible champion. Her trials begin with Myrrhine at the shrine: see your quests, O.)`,
    trials: [
      { title: "The wedding torches", favor: 6, end: `You lead {bName} up the lane at dusk with the torches high and the flute playing, and the whole village comes behind you singing the wedding song, Hymen, Hymenaios. At {poss_grName} door you give her the fire you carried from your own hearth, and she carries it in and lights the new hearth with it, and the house is a home. As the door shuts, a cuckoo calls once from the roof-ridge, out of season. On your way home you pass a tall woman, veiled like a bride, at the edge of the torchlight, who isn't there when you look again. "Teleia," says the dark, in a voice like a queen's. "Fulfilled. That's what they call me at a wedding. Well done."`,
        steps: [
          { at: "talk", who: "myrrhine", label: "Ask Myrrhine what troubles her", hint: "Hera's first trial: ask Myrrhine at the shrine what's troubling her.",
            text: `Myrrhine sighs. "{bName} is to marry {grName}, and her mother died in the winter. There's no one to do what a bride's mother does." She counts it off on her fingers. "To carry fire from her own hearth to light the new one, so the new house begins with a blessed flame. To lead the bride through the village by torchlight, to her husband's door. To wear Hera's flowers for her: white lilies, or the brides' myrtle." She looks at you. "Hera Teleia keeps the weddings, and she watches who keeps them for her. Bless your own hearth first, so the fire you carry is holy. Then come to the well at dusk with two torches."` },
          { at: "well", label: "Lead the bride's torch procession", hint: "At dusk at the village well, lead {bName} to her new home: bring 2 torches, wear a crown of white lilies or myrtle, and carry fire from your own hearth, freshly blessed (the Hearth Blessing, done well in the last two days).", when: "dusk", sprite: "folk:adult:f:#f0ece4", named: "bName",
            bring: [["Torch", 2]],
            need: { crown: "lily|myrtle", rite: "hearth", words: "{bName} waits by the well in her veil, but you aren't ready to lead her. A bride's mother wears Hera's flowers: a crown of white lilies or myrtle (R: Wreaths and Crowns). And she carries fire from a hearth freshly blessed: the Hearth Blessing at your own hearth, done well in the last two days (Eudora teaches it)." },
            text: "" },
        ] },
      { title: "Kleobis and Biton", favor: 8, end: `They see you come over the last hill yoked to the cart like an ox, and the whole city runs out to cheer. The men praise your strength, and the women tell {kName} how lucky she is in her children, and nobody believes you're not one of them. At the temple, {kName} stands before Hera's image and asks the goddess to give you the best thing a mortal can have. In the old story Hera gave Kleobis and Biton just that: they lay down to sleep in her temple after the feast, and never woke. You lie down in the temple that night, and sleep, and wake with the sun on your face and a peacock feather on your chest. "Not yet," says a voice like a queen's, amused. "I haven't finished with you."`,
        steps: [
          { at: "shrine", label: "Pray to Hera for her second trial", hint: "Hera's second trial: pray at the village shrine at dawn.", when: "dawn", city: true,
            text: `In the altar smoke you see a festival: {city}, {dist} stadia {dir}, the whole city going up to Hera's temple in white, the cattle garlanded. And you see who isn't there. An old woman, {kName}, Hera's priestess, who must lead the procession, is sitting in an ox-cart by your own village well with no oxen: they're out in the far fields and won't come in time. Once in Argos the same thing happened, and the priestess' two sons, Kleobis and Biton, put themselves to the yoke and pulled her forty-five stadia to the temple. "Well?" says a voice like a queen's, a little impatient. "She's waiting."` },
          { at: "well", label: "Put yourself to the yoke of the priestess' cart", hint: "At the village well, put yourself to the yoke of {poss_kName} cart and pull her toward Hera's festival in {city}, {dist} stadia {dir} (Kratos).", sprite: "folk:elder:f:#f0ece4", named: "kName", prop: "oxcart", fatigue: 20,
            check: { arete: "Kratos", alt: { arete: "Metis", label: "Lever the cart out of the rut, and lighten its load (Metis)", ex: "sleight" }, bouts: true, hurt: 3, fail: "You get the cart moving, and it's heavier than it looks, and the road goes uphill. By the edge of the village your legs are shaking. (Vitality −3) {kName} pats your arm. \"Tomorrow, child. The festival lasts.\"" },
            text: `You put your shoulders to the yoke-pole where the oxen should be, and lean, and the wheels turn. {kName} laughs out loud. You pull her out of the village and down the long road, the dust white on your legs, and she sings Hera's hymns behind you the whole way, so you can't stop. Go on to {city}, {dist} stadia {dir}: she rides behind you all the way.` },
          { at: "hall", arrive: "The whole city is at Hera's festival. The hall is hung with garlands, and everyone is asking where the priestess is.", label: "Bring the priestess to Hera's festival", hint: "Pull {poss_kName} cart on to Hera's festival in {city}, {dist} stadia {dir}.",
            give: "PeacockFeather", text: "" },
        ] },
      { title: "The giant Porphyrion", favor: 10, end: `{gName} goes down like a falling hill, and the ground takes him back, closing over him with a sound like a door. For a moment everything is still. Then the sky splits white from end to end, and a thunderbolt comes down where he went under, too late, and the air stinks of it. Out of the smoke walks a woman in a high diadem, a sceptre in her hand, and peacocks walk behind her out of nowhere. "My husband likes to arrive at the end," says Hera. "When {gName} came for me at Phlegra, it was Heracles' arrow that killed him, and Heracles was never mine. This time it was my own champion." She looks at you a long while. "Mine," she says again, as if trying the word.`,
        steps: [
          { at: "shrine", label: "Pray to Hera for her third trial", hint: "Hera's third trial: pray at the village shrine by night.", when: "night", far: [5, 7],
            text: `The altar flame shrinks to a blue bead, and the ground under the shrine shivers. In the dark you see the Earth's sons, the Giants, born where the sky's blood fell, and one of them pushing up out of the ground {dist} stadia {dir} of here: {gName}, the giants' king, who once laid hands on the Queen of heaven and was struck down for it. He means to try again. "The oracle has always said it," Hera says, close and cold. "We gods can't kill a giant alone: it takes a mortal at our side." Her voice drops. "And his mother is searching for a herb that would make him proof even against mortals. Last time, my husband forbade Dawn and the Moon and the Sun to shine, and picked it first, in the dark. Go by night. Find the Earth's herb before she does."` },
          { at: "wild", label: "Search for the Earth's herb in the dark (Gnosis)", hint: "By night, go {dist} stadia {dir} of home and find the Earth's herb before the giant's mother does (Gnosis).", when: "night", sprite: "gaiaherb",
            check: { arete: "Gnosis", ex: "herbalism", bouts: true, fail: "In the dark every leaf feels like every other leaf. Somewhere underground, something laughs. Come back another night." },
            arrive: "The ground here is warm, and it moves, very slightly, like something breathing in its sleep. Somewhere in the dark a plant smells of honey and iron.",
            text: `Your fingers find it by touch: a low plant with leaves furred like an ear, warm as skin. When you pull it, the root comes up screaming, very thinly, like something far underground. At once the ground heaves. The turf splits, and a hand as big as a cart comes up out of it, and then a head, black-bearded, with eyes like banked fires: {gName}, too late for his herb, and furious.`,
            give: "GaiaHerb" },
          { at: "wild", label: "Fight the giant", hint: "Kill the giant {gName}, {dist} stadia {dir} of home. Sing the war-hymn first, as the Greeks did before a battle: the Paean (hold V).",
            need: { song: "paean", words: "The ground heaves under you, and goes still. Down there, something huge is waiting for you to lose your nerve. Sing the war-hymn first, as the Greeks did before a battle: the Paean (hold V). Then face him." },
            slay: { kind: "porphyrion", name: "the giant", hp: 1, tint: 0xffffff },
            arrive: "{gName} heaves himself up out of the broken ground with an oak torn up by the roots in his fist, and the serpents that are his legs lift their heads and hiss.",
            text: "" },
        ] },
    ],
    gift: { id: "HeraPeacock", name: "Hera's peacock", greek: "taōs Heras", desc: "A peacock that follows you like a dog and screams at strangers. Its tail carries the hundred eyes of Argos, who watched for Hera and never slept.",
      carry: "Let it spread its tail once a day: for the rest of the day its hundred eyes watch for you, and nothing hiding in cover escapes your sight.",
      home: "Set at your altar, it keeps your house: your home is more comfortable (+3), and everyone who lives under your roof grows fonder of you every morning." },
    epiphany: `You wake to a scream outside your door, high and harsh, and then another. A peacock is walking up and down your yard in the first light, dragging its tail through the dew, and at your gate, as if she'd stood there all night, is a tall woman in a bride's veil with a queen's diadem over it. "You've kept every word you gave me," says Hera. "My husband has never kept one." She lifts her veil, and for a moment you see her face, and then you're on your knees. "Champion," she says. "The bird is yours. It will watch for you as Argos watched for me."`,
  },
  Athena: {
    god: "Athena", rival: "Poseidon", title: "Champion of Athena", house: "weaver",
    names: { oName: ["Amphilochos", "Theoklymenos", "Eurypylos", "Polyidos"] },
    calling: `You dream of a loom as tall as a temple, and a woman working at it, helmeted, the shuttle in her hand going so fast it hums. The cloth that comes off it is the world: fields, roads, ships, a city on a rock. She doesn't look round. "Most mortals only want," she says. "You want, and then you think. I notice that." An owl drops down onto the loom's beam and looks at you with grey eyes, her eyes. You wake with a thread wound round your finger that wasn't there when you went to sleep. (Athena has marked you as a possible champion. Her trials begin with a weaver of the village: see your quests, O.)`,
    trials: [
      { title: "Arachne's pride", favor: 6, end: `The village crowds round the two cloths laid side by side on the well's rim. {poss_hName} is beautiful: gods in their worst moments, woven so true you can hear them. Yours is Athena and Poseidon on the rock of Athens, the salt spring and the olive, and you won, but only just. {hName} stares at the two cloths, and goes white. An old woman at the back of the crowd straightens, and keeps straightening, until she's taller than anyone, helmeted, grey-eyed. She puts a hand on {poss_hName} shuttle. "Arachne I made into a spider," says Athena, "because she wouldn't learn. You will." {hName} goes down on {hHis} knees. The goddess looks at you over {hHis} head, and nods, once.`,
        steps: [
          { at: "talk", who: "house", label: "Ask {hName} about the tapestry everyone's talking of", hint: "Athena's first trial: ask {hName}, the weaver, about the tapestry the village is talking of.",
            text: `{hName} doesn't even look up from the loom. "Everyone's talking about it because it's the best work this side of the sea. Better than the goddess herself could do, I said, and I'll say it again." {HHe} laughs. "An old woman came by yesterday, grey-eyed, and told me to ask Athena's pardon while I could. I told her to fetch Athena and we'd see." You know that story: Arachne said the same, and ended her days hanging from a thread. Someone had better beat {hHim} first, in Athena's name, before the goddess does it herself. "You?" says {hName}. "Bring me a peplos of your own weaving, fine or better, Athena's own garment. At the well, at dusk, before the whole village. We'll see."` },
          { at: "well", label: "Weave against {hName} before the village (Oikos)", hint: "Weave a peplos, fine or better (at the loom), and meet {hName} at the village well at dusk, to weave against {hHim} in Athena's name (Oikos).", when: "dusk", sprite: "folk:adult:x", named: "hName",
            bring: [["Peplos", 1]], minQ: 2,
            check: { arete: "Oikos", ex: "weaving", bouts: true, base: -1, fail: "{poss_hName} shuttle flies, and {hHis} cloth is a wonder, and the village is {hHis}. {HHe} doesn't even gloat; {hHe} doesn't need to. Weave again, and come back another dusk." },
            text: "" },
        ] },
      { title: "The burned olive", favor: 8, end: `In the morning the whole of {city} is up on the citadel, and nobody is speaking. Out of the black stump, where you set the cuttings, a green shoot has grown overnight, a cubit long, as Athena's olive did on the rock of Athens the day after the Persians burned it. King {old} touches it as if it might be hot. Then someone laughs, and someone starts singing, and men who haven't touched their spears in a month go to fetch them. On the new shoot an owl is sitting, small and fierce, staring at you. When you blink, it's gone. "Poseidon gave them a salt spring," says a calm voice beside you. "I gave them this. They chose well, and so did you."`,
        steps: [
          { at: "shrine", label: "Pray to Athena for her second trial", hint: "Athena's second trial: pray at the village shrine at dawn.", when: "dawn", city: true,
            text: `In the altar smoke you see a citadel, {city}, {dist} stadia {dir}, and on its rock a sacred olive, Athena's, burned to a black stump. Raiders came in the night and fired it, and now the people say the goddess has left them, and they've stopped mending their walls. "Bring them a cutting," says a calm voice, "and plant it where the old tree stood. But bless it first, in your own field, with the farmer's rite. An olive grows for those who tend it, not for those who wish."` },
          { at: "hall", arrive: "The hall is quiet and half dark. Up on the rock outside, the stump of Athena's olive is black against the sky.", label: "Plant the blessed olive cuttings where the old tree stood (Oikos)", hint: "Cut 3 olive sprigs (a sickle, on an olive tree), bless them in your own field (the Crop Blessing, done well in the last two days), and plant them at the burned stump in {city}, {dist} stadia {dir} (Oikos).",
            bring: [["OliveSprig", 3]],
            need: { rite: "crop", words: "You kneel at the black stump with the cuttings, and stop. They're only twigs. Athena's words come back to you: bless them first, in your own field, with the farmer's rite (the Crop Blessing, done well in the last two days; Theron teaches it)." },
            check: { arete: "Oikos", ex: "farming", bouts: true, fail: "The cuttings wilt in your hands before you've got them in the ground. Bring fresh ones another day.", lose: true },
            text: "" },
        ] },
      { title: "The Kindly Ones", favor: 10, end: `The voices stop. In the dark three women are standing where the hounds were, old and terrible and tired, their snakes asleep in their hair. "A home," says the eldest, as if she'd never heard the word. "Honor. Offerings without wine." She drinks the honey and the milk. "Athena offered us that once, at Athens, and we took it, and became the Kindly Ones. We'd forgotten." They go down into the earth with torches, singing, and the gorge is only a gorge. On the rock above it, a helmeted woman is leaning on her spear. "Anyone can fight them," says Athena. "Ares would have. You made them kind. That's mine."`,
        steps: [
          { at: "shrine", label: "Pray to Athena for her third trial", hint: "Athena's third trial: pray at the village shrine.", city: true,
            text: `You see {city}, {dist} stadia {dir}, and a young man, {oName}, clinging to Athena's altar on its citadel with both arms, half mad. He killed his mother, to avenge his father she had murdered, as Orestes did. And around the altar, just out of sight, circle the Erinyes, the old Furies, who hunt kin-killers until they die. The elders want to hand him over to them. "Speak for him before the elders," says Athena. "I set up the first court for Orestes, so men would stop answering blood with blood. Then we'll see about the Furies."` },
          { at: "hall", arrive: "The elders sit on their stone benches on the hill. Outside the door, very faintly, something is panting like hounds.", label: "Speak for {oName} before the elders (Logos)", hint: "Go to {city}, {dist} stadia {dir}, and speak for {oName} before the elders (Logos).", far: [4, 6],
            check: { arete: "Logos", ex: "oratory", bouts: true, fail: "The elders hear you out, stony, and put off the vote. \"Come back when you have better words.\" Behind you, {oName} weeps." },
            text: `The pebbles go into the urns, and are counted: as many to condemn as to acquit. Then an old man nobody knows stands up at the back, grey-eyed, and drops one more pebble in, for {oName}, and is gone. Acquitted, as Orestes was by Athena's vote. But the Furies won't have it. The panting outside turns to screaming, and then goes away into the hills: they'll blight this land, they shriek, and yours. They've gone to ground in a gorge {dist} stadia {dir} of your home. Go to them by night with a wineless offering, honey and milk, which is what they take. And go crowned in Athena's olive, with a calm, clear head.` },
          { at: "wild", label: "Speak to the Erinyes (Logos)", hint: "Go by night to the gorge {dist} stadia {dir} of home, crowned in olive, with honey and milk for a wineless offering, and speak to the Erinyes (Logos).", when: "night", sprite: "beast:erinys",
            bring: [["Honey", 1], ["Milk", 1]],
            need: { crown: "olive", words: "The Erinys turns her terrible face toward you and you can't think, only feel: every wrong you ever did, all at once. You'll need a calm, clear head for this: go crowned in Athena's olive (R: Wreaths and Crowns), then come back." },
            check: { arete: "Logos", ex: "oratory", bouts: true, hurt: 4, fail: "They scream, and the scream gets inside your head. You come to on the ground, bleeding from the ears. (Vitality −4) Come back another night." },
            arrive: "The gorge stinks of old blood. Something with a woman's face and a hound's crouch is waiting on the rocks, snakes moving in its hair, and two more like it behind.",
            text: "" },
        ] },
    ],
    gift: { id: "AthenaOwl", name: "Athena's owl", greek: "glaux Athenas", desc: "A little owl with grey eyes, Athena's eyes, who rides on your shoulder and sees everything you do with your hands.",
      carry: "Ask her counsel once a day: for the rest of the day, all you make comes out a step finer.",
      home: "Set at your altar, she watches your hands: nothing you make ever comes out poor." },
    epiphany: `You wake in the grey before dawn to find an owl on the foot of your bed, looking at you, and a woman sitting by your cold hearth with her helmet in her lap, turning a spindle. She's been there some time. "Champion," says Athena, without looking up. "You thought, every time, before you struck. That's rarer than courage." She holds out her wrist, and the owl goes to it, and then she holds it out to you, and the owl comes to yours. "She'll tell you when your work is good," she says. "She won't flatter you. Neither do I."`,
  },
  Apollo: {
    god: "Apollo", rival: "Hermes", title: "Champion of Apollo",
    names: { aName: ["Asclepius"] },
    calling: `You dream of a mountain meadow at dawn, and music: a lyre, and nine women's voices over it, so clear that the birds have stopped to listen. A young man with the sun behind him is playing, and he looks up, and his face is too bright to see. "You hear it," he says, surprised and pleased. "Most of them only listen. You hear." He plays a last chord, and it goes on ringing after you wake, a long time, in the empty room. (Apollo has marked you as a possible champion. His trials begin at the village shrine: see your quests, O.)`,
    trials: [
      { title: "The Muses' festival", favor: 6, end: `When the last chord dies away nobody in the hall moves. Then {city} roars. They crown you again over your laurel, and the old king weeps openly. Afterwards, slipping out into the night for air, you find nine women sitting on the steps, and a young man with a lyre among them, and they're arguing, amiably, about your third verse. "Too many notes," says one. "Not enough," says another. Apollo laughs. "It was true," he says. "That's the only rule." When you look again the steps are empty, and the night smells of laurel.`,
        steps: [
          { at: "shrine", label: "Pray to Apollo", hint: "Apollo's first trial: pray at the village shrine at dawn.", when: "dawn", city: true,
            text: `As the sun clears the hill the altar flame goes gold, and you hear the music from your dream. You see {city}, {dist} stadia {dir}, where King {old} is holding games for the Muses, the nine daughters of Memory, with a contest of choruses, and no village has ever won it. Apollo leads the Muses' own choir on Helicon. He wants a mortal to lead one in his name. "Go crowned in my laurel," the music seems to say, "with my hymn already in your throat. Sing it that morning, before you go in."` },
          { at: "hall", arrive: "The hall is full of singers and their friends, and garlands, and nerves. A choir from the coast is warming up in a corner, very good, and they know it.", label: "Lead the chorus at the games of the Muses (Pneuma)", hint: "Go to {city}, {dist} stadia {dir}, crowned in laurel, having sung Apollo's Paean or the cicadas' song that day, and lead the chorus at the games of the Muses (Pneuma).",
            need: { crown: "laurel", song: "paean|cicadas", words: "You stand before the chorus, and your mouth is dry. Apollo's chorus-leader goes crowned in his laurel (R: Wreaths and Crowns), with his hymn already sung that day: the Paean (Myrrhine teaches it) or the cicadas' song (hold V). Then lead them." },
            check: { arete: "Pneuma", ex: "music", bouts: true, base: -1, fail: "The coast choir sings like the sea itself, and the crown goes to them. Your singers shrug: there'll be another festival. Come back another day, and sing better." },
            text: "" },
        ] },
      { title: "Asclepius", favor: 8, end: `{aName} stands over the little bier a long time with the vial in his hand. Then he puts it away, and kneels, and helps the mother close her daughter's eyes. Far off over the mountains thunder rolls, and comes no nearer, and goes away. That night at the shrine a young man with the sun behind him is waiting for you, and he doesn't look like a god: he looks like a father. "My father burned him for that once," says Apollo. "In another telling of the world, he did it, and the bolt came down, and I killed the Cyclopes for it, and served a mortal a year for that. Not this time." He takes your hand in both of his. "Not this time. Thank you."`,
        steps: [
          { at: "talk", who: "eudora", label: "Ask about the fever in the village", hint: "Apollo's second trial: ask Eudora at the inn about the fever going round.",
            text: `Eudora looks tired. "Half the households have it: fever, and a cough that rattles. Apollo's arrows, the old women say." She brightens a little. "But there's a stranger come, a young man with a staff, a snake wound round it, going house to house. He won't take payment. He's asking for someone who knows the herbs, to help him. He sits at the well at dusk. Asclepius, he says his name is."` },
          { at: "well", label: "Help Asclepius tend the sick (Oikos)", hint: "Brew 2 healing salves (the herb-Art: the mortar), and bring them to Asclepius at the village well at dusk, to tend the sick with him (Oikos).", when: "dusk", sprite: "folk:adult:m:#e8e4d8", named: "aName",
            bring: [["pharm_healing", 2]], check: { arete: "Oikos", ex: "healing", bouts: true, fail: "You do what you can, but the fever burns on in the house you sat up with. {aName} touches your shoulder. \"Tomorrow. We'll go again tomorrow.\"" },
            text: `All night you go from house to house with him, and by dawn the fevers are breaking. He's easy company: Apollo's son, it turns out, cut from his dead mother's body on her funeral pyre, and raised by the centaur Chiron on his mountain, who taught him every plant. "And Athena gave me two drops of the Gorgon's blood," he says, turning a little vial in his fingers. "From her left side it kills. From her right it..." He stops. A boy is running up the lane. A child has died in the night, at a steading {dist} stadia {dir}, before anyone could reach her. {aName} is on his feet, the vial in his fist. "I can bring her back," he says, and goes. And you remember, cold, what happened to Asclepius when he brought back the dead.`,
            far: [2, 4] },
          { at: "wild", label: "Stop Asclepius raising the dead (Pneuma)", hint: "Hurry {dist} stadia {dir} of home, to the steading where the child died, and stop {aName} using the Gorgon's blood (Pneuma).", sprite: "folk:adult:m:#e8e4d8", named: "aName",
            check: { arete: "Pneuma", alt: { arete: "Metis", label: "Hide the Gorgon's blood he raises them with (Metis)", ex: "sleight" }, bouts: true, fail: "He shakes you off. \"You'd let her lie there?\" He isn't ready to listen. Try again, gently, tomorrow: he's waiting for the night, when the gods sleep." },
            arrive: "A farmhouse with the door open, and women wailing inside. {aName} is kneeling by a small bier, the vial already unstoppered.",
            text: "" },
        ] },
      { title: "Python's revenant", favor: 10, end: `It comes apart under the hymn like smoke in wind: coil by coil, the rotted hide falling away, the great bones going to dust, until there's only a smell of old earth and then not even that. Pilgrims come down the road toward Delphi again that same day, singing. On the rocks above the road a young man is leaning, bow in hand, the sun behind him, laughing. "My first kill," says Apollo. "I was four days old. I left him to rot, and that's why they called the place Pytho: the rotting. It seems he took his time about it." He tosses you a laurel leaf, and it's gold.`,
        steps: [
          { at: "shrine", label: "Pray to Apollo for his third trial", hint: "Apollo's third trial: pray at the village shrine.", toDelphi: true,
            text: `The altar flame goes out, all at once, and for a moment there's only cold and dark and a smell of rot. Then you see the road to Delphi, Apollo's sanctuary where the mountain shoulders the sky, far off {dir}, and pilgrims turning back on it, white-faced. Something huge lies coiled across that road: Python, the great serpent Apollo shot with his first arrows, which rotted where it fell. It has come back, not alive. "Go to Delphi," says the god's voice, strained. "Ask my Pythia. She sits over its old lair; she'll know how it can be laid."` },
          { at: "delphi", label: "Ask the Pythia how Python can be laid", hint: "Find Delphi, far off {dir}, where the mountain shoulders the sky. Wash in the Castalian spring, and ask the Pythia how Python's revenant can be laid.",
            text: `The Pythia goes still on her tripod, and when she speaks it's in a voice like a cracked bell. "Bronze will not bite what has already rotted. When the god killed it he went away to the vale of Tempe to be cleansed of its blood, and came back crowned in laurel, singing. Go as he came back. Wear his laurel. Sing his hymn. And meet it on the road where it waits, {dist} stadia {dir} of your home, outside these walls." Her head drops, and she's an old woman again, shivering.` },
          { at: "wild", label: "Face Python's revenant", hint: "On the road outside Delphi, {dist} stadia {dir} of home: crowned in laurel, with the Paean sung that day, face Python's revenant.", nearDelphi: true,
            need: { crown: "laurel", song: "paean", words: "The road is empty, and too quiet, and the ground under it shifts. Something is down there, and it won't rise for you yet. Go as Apollo came back from Tempe: crowned in his laurel (R: Wreaths and Crowns), with his hymn, the Paean, sung that day (hold V)." },
            slay: { kind: "python", name: "Python's revenant", hp: 1, tint: 0xffffff },
            arrive: "The ground splits and it comes up out of the road, coil after coil, rotten and enormous, ribs showing through the hide, and its eyes burn pale green, like marsh-light.",
            text: "" },
        ] },
    ],
    gift: { id: "ApolloLyre", name: "Apollo's lyre", greek: "lyra Apollonos", desc: "A tortoise-shell lyre with strings of gold. Hermes made the first one, as a baby, and gave it to Apollo to make peace over some stolen cattle.",
      carry: "Played once a day: for the rest of the day every song you play rings true.",
      home: "Set at your altar, it plays itself softly at dawn, and you wake whole: every wound healed (Vitality full) and rested (Energy +20)." },
    epiphany: `You wake to music. Someone is playing in your house, softly, so as not to wake you, and it's the most beautiful thing you've ever heard. He's sitting on your doorstep with his back to you, in the first sun, a lyre on his knee: Apollo, and beside him, grinning at you, a young man with a staff and a snake round it. "My son wanted to see you again," says Apollo. "And I wanted to give you this." He plays one last chord, and holds out the lyre. "Champion. Play it badly at first. Everyone does."`,
  },
  Dionysus: {
    god: "Dionysus", rival: "Hera", title: "Champion of Dionysus",
    names: { sName: ["Lykon", "Thyrsis", "Daphnis", "Komatas", "Menalkas"] },
    calling: `You dream that a vine grows up through your bed, all at once, leaves unrolling, grapes swelling and darkening, and ivy behind it, and a smell of crushed fruit and pine-resin and something wild. Somewhere drums. A young man with long hair crowned in ivy is sitting on the end of your bed, a two-handled cup in his hand, laughing at you, not unkindly. A panther yawns at his feet. "Everyone keeps so careful," he says. "You too. But you might let go, if it was for something. I wonder." You wake with your mouth tasting of wine, and a leaf of ivy on the pillow. (Dionysus has marked you as a possible champion. His trials begin with Theron: see your quests, O.)`,
    trials: [
      { title: "Ikarios' gift", favor: 6, end: `By moonrise the shepherds are dancing, clumsily, laughing at themselves, arms round each other's shoulders, and the oldest of them is weeping happily into his beard about his mother. Nobody is dead. Nobody thinks they've been poisoned. Among them, dancing better than any of them, is a long-haired stranger you didn't see arrive. He catches your eye over the fire and lifts his cup to you. "Ikarios died for this," says Dionysus. "They thought he'd poisoned them, and they killed him, and his dog led his daughter to the body, and she hanged herself for grief. I drove half of Attica mad over it." He drinks. "You made them laugh instead. That's the whole of it, you know. That's all I ever wanted."`,
        steps: [
          { at: "talk", who: "theron", label: "Ask Theron about the god of the vine", hint: "Dionysus' first trial: ask Theron about the god of the vine.", far: [2, 4], teach: "dithyramb",
            text: `Theron scratches his beard. "The shepherds up in the hills, {dist} stadia {dir}: they've never tasted wine, and they laugh at the vine-god. Thin milk and sour cheese, and they think that's living." He grows serious. "You know about Ikarios? Dionysus gave him the first vine. He took the wine to the shepherds, and they drank it neat, like barbarians, and got drunk, and thought he'd poisoned them, and beat him to death." He shakes his head. "Take them wine the proper way: mixed, three of water to one of wine. Wear ivy, which keeps the head clear. And sing them the god's own hymn first. Here, my father sang this at every vintage." He sings it, badly and gladly: the dithyramb, the goat-song, wild and rising. (You learn the Dithyramb.)` },
          { at: "wild", label: "Share your wine with the shepherds (Phoenix)", hint: "At dusk, take 2 measures of wine to the shepherds in the hills, {dist} stadia {dir} of home, crowned in ivy, and share it with them the god's way (Phoenix).", when: "dusk", sprite: "folk:adult:m:#8a7a5a", named: "sName",
            bring: [["Wine", 2]],
            need: { crown: "ivy", words: "The shepherds watch you come up to their fire, wary. You remember Theron: wear the god's ivy, which keeps the head clear (R: Wreaths and Crowns), before you pour for men who've never tasted wine." },
            check: { arete: "Phoenix", bouts: true, hurt: 2, lose: true, fail: "One of them drinks his neat behind your back and falls down in the fire. The others think you've poisoned him, and you leave under a shower of stones. (Vitality −2) Bring more wine another dusk." },
            arrive: "A shepherds' fire on a hillside, and goats bedded down around it. The men look up at you without smiling.",
            text: "" },
        ] },
      { title: "The Tyrrhenian pirates", favor: 8, end: `As you kneel, the ropes fall off him. Then a vine comes up out of the deck, and runs up the mast, and another, heavy with grapes, and ivy over the oars, and wine, sweet and dark, starts running out of the timbers and over the shingle. The pirates shout and grab their swords, and the youth is not there: a lion is, roaring, and a bear behind it, and the pirates go over the side into the sea, every one, and as they hit the water they curl, and flatten, and are dolphins, and swim away. Only you are left, kneeling, and the youth, laughing, picking ivy out of his hair. "The helmsman Acoetes knelt to me, when they took me," says Dionysus. "He was the only one who saw. Now you." He pulls you up. "The dolphins will be kind to drowning men forever, for shame. That's something."`,
        steps: [
          { at: "shrine", label: "Pray to Dionysus for his second trial", hint: "Dionysus' second trial: pray at the village shrine at dusk.", when: "dusk",
            text: `The smoke smells of wine. In it you see a black ship drawn up on a beach, and men with knives, Tyrrhenian pirates, and tied to their mast a youth in a purple cloak, long-haired, beautiful, sulky. They took him off a headland for the ransom he'll fetch. The ropes keep falling off him. They keep tying them again. "Go and see," says a voice that's half laughing. "Go and see who they've tied up."` },
          { at: "coast", label: "Kneel to the youth the pirates have bound (Pneuma)", hint: "Find the pirates' ship on a shore 3 or more stadia out, pour a libation of wine, and kneel to the youth they've bound (Pneuma).", sprite: "folk:adult:m:#6a2a6a", prop: "pirateship",
            bring: [["Wine", 1]],
            check: { arete: "Pneuma", bouts: true, fail: "You look, and see a pretty, sulky boy in a good cloak, and nothing more. The pirates laugh at you and wave their knives. Come back when your eyes are clearer." },
            arrive: "A black ship is drawn up on the shingle, and pirates drinking round a fire. Tied to the mast, a youth in purple watches you come, smiling a little.",
            text: "" },
        ] },
      { title: "The madness on the mountain", favor: 10, end: `You dance with them all night on the mountain, and you never knew you could dance like that. Toward dawn the drums slow, and the women begin to blink at each other, and at their torn clothes and bloody hands, and at the dead fawn, and they come down the mountain with you in the grey light, quiet, hand in hand, ivy in their hair, to the city where the king waits at the gate, alive. His mother is among them, and runs to him. "In Thebes," says Dionysus, beside you, eating a grape, "Pentheus' mother tore off his head, and carried it home on her thyrsus, singing, thinking it a lion's." He offers you a grape. "This time they brought home only flowers. You did that. I wouldn't have."`,
        steps: [
          { at: "shrine", label: "Pray to Dionysus for his third trial", hint: "Dionysus' third trial: pray at the village shrine.", city: true,
            text: `You see {city}, {dist} stadia {dir}, and its King {old}, who has forbidden the god's rites, and jailed his followers. Now the god has sent the city's women raving onto the mountain, drunk without wine, tearing fawns apart with their bare hands, and the king means to climb up and spy on them, as Pentheus did in Thebes, and his own mother will tear him to pieces. "I'm a god," says Dionysus, close, and not laughing now. "I don't stop. You might."` },
          { at: "hall", arrive: "The hall is shut up and armed. The king sits in it alone, very pale, and somewhere a door bangs open on its own, and nobody goes to shut it.", label: "Persuade King {old} to honor the god (Logos)", hint: "Go to {city}, {dist} stadia {dir}, and persuade King {old} to honor Dionysus (Logos).", far: [4, 6],
            check: { arete: "Logos", alt: { arete: "Metis", label: "Contrive a sign King {old} can't explain away (Metis)", ex: "sleight" }, ex: "oratory", bouts: true, fail: "\"A wine-god? A woman's god, for drunks and slaves?\" He won't hear it. Come back when he's more frightened, or you're more persuasive." },
            text: `The king hears you out. Then, very slowly, he takes off his crown, and puts it down, and tells his men to let the god's followers go, though the prison doors, they say, opened on their own last night. But the women are still on the mountain, {dist} stadia {dir} of your home, and they'll tear anything that comes near them. Only someone who belongs to the god could walk among them: go by night, crowned in his ivy, with his song in your throat, the dithyramb or the satyrs' revel.` },
          { at: "wild", label: "Dance with the maenads and lead them home (Kardia)", hint: "By night, go {dist} stadia {dir} of home, crowned in ivy, having sung the Dithyramb or the satyrs' revel that day, and dance with the maenads till they'll follow you home (Kardia).", when: "night", sprite: "folk:adult:f:#5a2a4a",
            need: { crown: "ivy", song: "dithyramb|revel", words: "Drums, and screaming laughter, and torches going round in circles in the trees. If you go in among them like this, a stranger, they'll tear you apart. Go as one of the god's: crowned in his ivy (R: Wreaths and Crowns), with his song sung that day, the Dithyramb or the satyrs' revel (hold V)." },
            check: { arete: "Kardia", bouts: true, hurt: 4, fail: "Your heart fails you in the middle of the dance, and they feel it, and turn on you, laughing, all hands and nails. You get away, bleeding. (Vitality −4) Come back another night." },
            arrive: "Torches whirl in the dark between the trees. Women with ivy in their hair and fawnskins on their shoulders are dancing, barefoot, faster than anyone can dance, and singing something with no words.",
            text: "" },
        ] },
    ],
    gift: { id: "DionysusThyrsus", name: "Dionysus' thyrsus", greek: "thyrsos", desc: "A fennel staff wound with ivy, a pine cone on its tip. The maenads struck the ground with them, and wine welled up.",
      carry: "Strike the earth with it once a day, and springs of wine, milk and honey well up for you (a measure of each).",
      home: "Set at your altar, it hurries the god's work: wine in your vat finishes working in a single night." },
    epiphany: `You wake to drums. Your yard is full of ivy, overnight, and a vine has grown up your doorpost and hangs heavy with grapes out of season, and a panther is asleep across your threshold, and on your bench, drinking your wine, is Dionysus, ivy in his hair. "I've drunk most of it," he says. "I'll make more." He strikes the ground with the staff in his hand, and wine wells up out of your doorstep. He laughs, and tosses you the staff. "Champion. You let go, every time, and every time you brought them home. That's rarer than you know."`,
  },
  Hermes: {
    god: "Hermes", rival: "Apollo", title: "Champion of Hermes", house: "any",
    names: { tName: MEN, cName: ["Hyperenor", "Astyochos", "Melanthios", "Peisandros"] },
    calling: `You dream you're walking a road at night, and someone falls into step beside you: a young man in a broad traveller's hat, a herald's staff on his shoulder with two snakes twined round it, and wings, small and quick, at his heels. He matches your pace a while without a word. "You go out of your way for strangers," he says at last. "And you can keep your mouth shut. And you're not above lifting a thing or two, are you? Don't look like that. I like it." He grins, and turns off down a road that isn't there, and you wake with your feet aching as if you'd walked all night. (Hermes has marked you as a possible champion. His trials begin with Eudora at the inn: see your quests, O.)`,
    trials: [
      { title: "The fallen herm", favor: 6, end: `When the herm stands again, anointed and garlanded, its stone face grinning at the road, a traveller comes along it in a broad hat, whistling, and stops to admire it. "Better than new," he says. He picks a stone off the roadside and sets it on the little cairn at the herm's foot, and you see his sandals have wings at the heels. "That's my name, you know: herma, a heap of stones, the kind every traveller adds to as they pass. Every stone a little prayer: get me home." He winks. "In Athens once some rich drunk boys smashed every herm in the city in one night, and they lost a war over it. Remember that." And he isn't there.`,
        steps: [
          { at: "talk", who: "eudora", label: "Ask Eudora what the travellers are saying", hint: "Hermes' first trial: ask Eudora at the inn what the travellers are saying.", far: [2, 4],
            text: `"Nothing good." Eudora lowers her voice. "Someone's smashed the herm out on the road, {dist} stadia {dir}: knocked it down, broke the face off it. Young men from the city, drunk on a dare, they say." She makes the sign against bad luck. "The carters won't use the road now. Hermes keeps the roads, and he keeps travellers safe on them, and he doesn't forget. Somebody had better set it up again. Stones to wedge it, and oil to anoint it, the way it's done."` },
          { at: "wild", label: "Raise the fallen herm (Kratos)", hint: "Go {dist} stadia {dir} of home with 2 stones and a measure of olive oil, and raise the fallen herm again (Kratos).", prop: "hermfallen", after: "herm",
            bring: [["Stone", 2], ["OliveOil", 1]],
            check: { arete: "Kratos", alt: { arete: "Metis", label: "Raise the herm with rope and a lever (Metis)", ex: "sleight" }, bouts: true, hurt: 2, fail: "You get it halfway up, and it slips, and comes down on your foot. (Vitality −2) Come back when your back's rested." },
            arrive: "A herm lies on its side in the dust where the road bends: a square stone pillar, its bearded head broken off and lying beside it, still smiling.",
            text: "" },
        ] },
      { title: "The cattle walked backwards", favor: 8, end: `{hName} wants the boy flogged, and says so, at length, all the way home. You let {hHim} run down, and then you put the lyre into {hHis} hands. "The day Hermes was born," you tell {hHim}, "he stole fifty of Apollo's cattle, and walked them backwards, and when Apollo caught him he gave him the first lyre for them, and they were friends ever after." {hName} turns the lyre over, and plucks it, and despite {hHim}self smiles. In the end the boy goes home with {hHim} as {hHis} herd-boy, with a full belly for the first time in a month. That night at the edge of the firelight you hear someone laughing fit to burst. "That's how I did it," says Hermes. "Apollo got the lyre, I got the cows, and we've been friends ever since. Mostly."`,
        steps: [
          { at: "talk", who: "house", label: "Ask {hName} about the missing oxen", hint: "Hermes' second trial: ask {hName} in the village about the oxen that went missing in the night.", far: [2, 4],
            text: `{hName} is beside {hHim}self. "Two oxen, gone in the night! And look at the tracks: they come into the yard, not out of it! And these smears beside them, like someone swept the road with a broom." You know that trick. The day Hermes was born, he climbed out of his cradle and stole fifty of Apollo's cattle, and drove them backwards so the tracks pointed the wrong way, and tied brushwood to his own feet so his footprints made no sense. Somewhere, faintly, you could swear someone is laughing. The backward tracks lead off {dist} stadia {dir} of your home.` },
          { at: "wild", label: "Read the backward trail (Gnosis)", hint: "Follow the oxen's backward tracks, {dist} stadia {dir} of home, and work out where they really go (Gnosis).", trail: "hoofprint", trailWords: "Hoofprints, pointing back the way you came; beside them, brushy smears.", far: [4, 6],
            check: { arete: "Gnosis", ex: "hunting", bouts: true, fail: "The tracks go every way at once, and the brush-smears wipe out half of them. You lose the trail. Try again tomorrow, with fresh eyes." },
            arrive: "The hoofprints here all point back toward the village. Beside them run brushy smears where no foot fits.",
            text: `You crouch and look, and look again, and suddenly you see it, the way you see a face in a cloud: the prints point home because the oxen were walking backwards, and the smears are a thief's feet wrapped in brush. Read the other way, the trail runs on, {dist} stadia {dir} of home, toward the caves in the hills. Whoever did this learned from the best. It might be kind to bring {hName} something, too, to sweeten the end of it. Hermes paid Apollo with a lyre.` },
          { at: "wild", label: "Make peace between the thief and {hName} (Logos)", hint: "Follow the trail {dist} stadia {dir} of home to the thief's cave, and bring a lyre (at the workbench) to make peace with, as Hermes did with Apollo (Logos).", trail: "hoofprint", trailWords: "The oxen's tracks, the right way round now.", sprite: "folk:adult:m:#8a7a5a",
            bring: [["Lyre", 1]],
            check: { arete: "Logos", alt: { arete: "Metis", label: "Catch the thief out in his own trick (Metis)", ex: "sleight" }, ex: "oratory", bouts: true, fail: "The boy bolts before you've said three words, and you spend the afternoon chasing two oxen round a hillside. Come back tomorrow, and come quieter." },
            arrive: "A cave in the hillside, and two oxen tethered in it, chewing, and a thin, ragged boy at the cave mouth with brushwood still tied round his feet. He sees you and goes very still.",
            text: "" },
        ] },
      { title: "Guide of souls", favor: 10, end: `The dead go down past you into the dark, one by one, shades and the walking bones together, and each as it passes looks at you, and some nod, and one, a boy who must have carried a shield too big for him, touches your hand. A long way down, water moves, and a boat bumps against stone. When the last is gone, a young man with a golden staff comes up out of the cave, alone, and sits down on a rock beside you as if he were tired. "A whole army, missed my boat," says Hermes. "Forty years they've been wandering. Everyone forgot them. You didn't." He's quiet for a while, which you've never known him to be. "I lead every one of them down, you know. Every death, every day, forever. It's good to have company."`,
        steps: [
          { at: "shrine", label: "Pray to Hermes for his third trial", hint: "Hermes' third trial: pray at the village shrine by night.", when: "night", far: [5, 7],
            text: `The altar flame goes blue, and you see an old battlefield {dist} stadia {dir} of here, forty years forgotten: rusted bronze in the grass, bones, and over it all, by night, the dead, shades and walking bones, an army nobody ever buried. They can't follow Hermes down unburied and unmourned. They've been wandering ever since, and some have strayed far from the field into the lands around it. "Too many for me alone," says Hermes, close by, not smiling. "Sing them their lament. Then find them, all of them, and call them, and lead them to the gate."` },
          { at: "wild", label: "Sing the Lament over the unburied field (Pneuma)", hint: "By night, go to the old battlefield {dist} stadia {dir} of home, with the Lament sung that day, and mourn its dead (Pneuma).", when: "night", prop: "lmbones",
            need: { song: "lament", words: "The dead mill about you, cold, uncomprehending: nobody has ever mourned them. Sing them the Lament first, that day (hold V; the keepers of graves and the hermits teach it)." },
            check: { arete: "Pneuma", bouts: true, hurt: 3, fail: "The dead crowd in on you, cold as a well, and you can't breathe for the cold of them. (Vitality −3) Come back another night." },
            arrive: "An old battlefield. Rusted bronze in the long grass, and bones, and in the dark a sound like many people whispering at once.",
            text: `The whispering stops. All over the field the dead turn to you, and listen, and when the song ends they're standing quiet, as mourned men stand. But not all of them are here: you count the ones that should be, and some have strayed into the lands around the field, lost. Find them, by night, and call them, every one, and they'll follow you.` },
          { at: "wild", label: "", hint: "By night, find and call the lost dead, on the battlefield {dist} stadia {dir} of home and in the lands all round it ({got} of {n} called).", when: "night", gather: 6,
            text: `The last of the lost dead comes to your call, and they're all behind you now, a long pale column, waiting. Far off, {dist} stadia {dir} of home, you feel it like a draught under a door: the gate where the dead go down. Lead them there, by night, and bring the ferryman his fare, an obol for each of them.` },
          { at: "wild", label: "Lead the dead down through the gate", hint: "By night, lead the dead you've gathered to the gate of the dead, {dist} stadia {dir} of home, with an obol each for the ferryman (6 silver).", when: "night", prop: "deadgate", pay: 6,
            arrive: "A cave mouth in a black cliff, cypresses at its lip, and pale asphodel growing in the dark. Cold air breathes out of it, and a long way down, water moves.",
            text: "" },
        ] },
    ],
    gift: { id: "HermesSandals", name: "Hermes' winged sandals", greek: "pedila", desc: "Golden sandals with little wings at the heels, which flutter when you're thinking of going somewhere. Hermes lent them to Perseus once.",
      carry: "Bind them on once a day: for the rest of the day you walk half again as fast, and running costs you nothing.",
      home: "Set at your altar, they bring luck to trade: whatever you sell fetches a fifth more." },
    epiphany: `You wake because someone is going through your things. A young man in a broad hat is sitting on your floor among your goods, weighing your coins, holding your best cup up to the light. He doesn't look in the least embarrassed. "Not bad," says Hermes. "Not bad at all. You've a good eye." He puts everything back exactly where it was, which is somehow worse. Then he unbinds the sandals from his own feet, and holds them out, wings fluttering. "Champion. Roads, thieves, the dead. You did it all and asked nobody to watch. That's the highest praise I have."`,
  },
  Ares: {
    god: "Ares", rival: "Hephaestus", title: "Champion of Ares",
    names: { eName: ["Eurytos", "Orsilochos", "Thersandros", "Molion", "Kebriones"] },
    calling: `You dream of a battle line in the dust, shield on shield, and you're in it, and across the field the enemy is coming, and the man beside you starts to shake. Then someone huge walks along the front of the line, unhurried, in bronze that's been through a fire, with blood to the elbows and a helmet pushed back, and he's grinning. He stops in front of you. "Everyone's afraid," says Ares. "The ones I like stay anyway." He claps you on the shoulder hard enough to bruise, and you wake with the bruise still there. (Ares has marked you as a possible champion. His trials begin with Lykos the smith: see your quests, O.)`,
    trials: [
      { title: "Fear and Rout", favor: 6, end: `The chariot comes on, and on, and the black horses scream, and you don't move. At the last breath it splits round you like water round a rock, and is gone, and the two youths in it look back over their shoulders at you as they go, astonished. The night is quiet again. Out of it, laughing, walks Ares, and drops onto the war-shrine's step beside you as if he'd been watching from the next field, which he had. "My sons," he says. "Phobos and Deimos: Fear and Rout. They ride ahead of me into every battle, and men run from them before I've even arrived." He looks at you sidelong. "Not you. Good."`,
        steps: [
          { at: "talk", who: "lykos", label: "Ask Lykos about the war-shrine", hint: "Ares' first trial: ask Lykos the smith about the war-shrine.", far: [2, 4],
            text: `Lykos sets down his hammer. "I made spears for the last war. I saw who came home." He's quiet a moment. "There's an old war-shrine out {dist} stadia {dir}. They say at night two of Ares' sons ride past it in a chariot: Fear and Rout. Whoever runs from them runs from everything, the rest of their life. Whoever stands," he shrugs, "Ares remembers them." He goes back to his anvil, then adds, without looking up: "Soldiers wore a crown of his white poplar for the night watch. To keep them steady."` },
          { at: "wild", label: "Stand your ground before Phobos and Deimos (Thymos)", hint: "By night, go to the war-shrine {dist} stadia {dir} of home, crowned in white poplar, and stand your ground before Ares' sons (Thymos).", when: "night", prop: "spears",
            need: { crown: "poplar", words: "Far off, hooves, and a scream that isn't a horse's. Your knees go to water. You'd never stand like this: go crowned in Ares' white poplar, as the watchmen did (R: Wreaths and Crowns), and come back." },
            check: { arete: "Thymos", ex: "bravery", bouts: true, hurt: 3, fail: "The chariot comes out of the dark at you, and you run, and you don't stop running until the shrine is out of sight. (Vitality −3) Shame burns worse than the bruises. Come back another night." },
            arrive: "An old war-shrine of piled spears, rusted, and a rough altar black with old sacrifice. The night is very still. Then, far off, hoofbeats.",
            text: "" },
        ] },
      { title: "The dragon's teeth", favor: 8, end: `The men who come up out of the furrow are full-grown and armed, bronze-helmed, spear in hand, and the first thing every one of them does is look for someone to kill. You throw the stone, as Cadmus did. It strikes one helmet, and that man turns on his neighbour, roaring, and in a breath they're all at each other's throats, and you stand back and watch them cut each other down. When it's over, five are left standing, panting, bloody, looking at you. Then, one by one, they kneel. "The Spartoi," says Ares, beside you, very pleased. "The sown men. Five of them founded Thebes' noblest houses. Cadmus served me eight years for killing my dragon, you know, and I gave him my daughter at the end of it." He grins. "These five are yours. Send them to guard someone worth guarding."`,
        steps: [
          { at: "shrine", label: "Pray to Ares for his second trial", hint: "Ares' second trial: pray at the village shrine at dawn.", when: "dawn", far: [4, 6],
            text: `In the smoke you see a spring among rocks, {dist} stadia {dir}, and lying across it a great dead serpent, crested, bronze-scaled: Ares' dragon, that guarded his spring, killed at last by greed and arrows. And three men with sacks and pry-bars are wrenching out its teeth. Every tooth, sown in a furrow, grows an armed man. "Cadmus sowed my dragon's teeth once," says a voice like a war-horn. "He knew what to do with what came up. These thieves don't. Take the teeth off them. Then sow them yourself, and master what grows."` },
          { at: "wild", label: "", hint: "Go to Ares' spring {dist} stadia {dir} of home, and stop the three men robbing his dragon of its teeth.",
            slay: { kind: "brigand", name: "the tooth-robbers", hp: 1.5, n: 3, tint: 0xffffff },
            arrive: "A spring among rocks, and lying across it a dead serpent as long as a ship, bronze-scaled and crested. Three men with sacks and pry-bars look up from its open jaws, and reach for their clubs.",
            text: `The last robber goes down. Their sacks are heavy with teeth, long and curved and sharp as bronze. Ares' dragon lies with its jaws open over the spring. The teeth are yours now, to sow, here, where the dragon fell.` },
          { at: "wild", label: "Sow the dragon's teeth, and master the sown men (Metis)", hint: "At Ares' spring {dist} stadia {dir} of home, sow the dragon's teeth in a furrow, and master the armed men who spring up (Metis).", prop: "deaddrakon",
            check: { arete: "Metis", bouts: true, hurt: 5, fail: "The men come up out of the furrow armed and furious, and every one of them comes for you. You run. (Vitality −5) When you creep back, the earth is closed and smooth, and the teeth are back in the sacks as if nothing had happened. Try again tomorrow, and think first." },
            text: "" },
        ] },
      { title: "The duel of champions", favor: 10, end: `{eName} goes down in the dust between the two armies, and doesn't get up, and for a heartbeat there's no sound at all on the whole plain. Then {poss_city} walls roar. The besiegers break camp that same day, honour satisfied, as the old agreement says, and nobody else has to die. You lean on your spear, shaking, and someone huge stands beside you, and the shaking stops. "Every bard sings Achilles," says Ares. "Nobody sings the ones who stood up so that two armies didn't have to. I do." He looks at {eName}, lying there, with something like respect. "He was good. You were better. Come here." He takes your face in his scarred hands, and kisses your forehead, like a father, hard.`,
        steps: [
          { at: "shrine", label: "Pray to Ares for his third trial", hint: "Ares' third trial: pray at the village shrine.", city: true,
            text: `The flame roars up red. You see {city}, {dist} stadia {dir}, with an army camped round its walls, and the two sides agreeing, as the old custom allows, to settle the war by single combat of champions. The enemy's is {eName}, a huge man in bronze who has killed nine champions in nine wars. {city} has no one who'll face him. "Offer yourself," says Ares. "That's all courage is: going out when nobody else will."` },
          { at: "hall", arrive: "The hall is full of grim men in armour, and nobody is meeting anybody's eyes.", label: "Offer yourself as {poss_city} champion (Logos)", hint: "Go to {city}, {dist} stadia {dir}, and persuade King {old} to let you fight for the city (Logos).", nearCity: true,
            check: { arete: "Logos", bouts: true, fail: "King {old} looks at you, a stranger, and laughs, not unkindly. \"I'll not send a farmer out to die in front of my walls.\" Come back when you can convince him." },
            text: `King {old} looks at you a long while. Then he takes off his own sword and gives it to you. The duel is to be on the plain outside the walls, {dist} stadia {dir} of your home. Go out to it singing the war-paean, as the lines do when they advance, so that the enemy hears you coming and isn't sure.` },
          { at: "wild", label: "", hint: "On the plain outside {city}, {dist} stadia {dir} of home, with the Paean sung that day, face {eName} in single combat.",
            need: { song: "paean", words: "Both armies are watching from the walls and the camp, and {eName} is waiting in the middle of the plain, leaning on his spear. You can't walk out there in silence: sing the war-paean as you go, as the lines do (hold V), and then face him." },
            slay: { kind: "hoplite", name: "{eName}", hp: 1, tint: 0xffffff },
            arrive: "The plain between the city and the camp. Two armies are watching from either side, silent. In the middle of it, {eName} straightens up, and lifts his great round shield, and walks toward you.",
            text: "" },
        ] },
    ],
    gift: { id: "AresHelm", name: "Ares' helmet", greek: "kranos Areos", desc: "A bronze helmet with a high crest of red horsehair, battered and scorched. It still smells of smoke.",
      carry: "Put it on once a day: for the rest of the day your blows land half again as hard.",
      home: "Set at your altar, it hardens you: your Vitality is greater by 6." },
    epiphany: `You wake to the smell of smoke and horses. Ares is sitting on your doorstep with his back to the morning, a great helmet in his lap, polishing it with his thumb. He's smaller than in the dreams, almost a man's size, and he looks tired. "They all hate me, up there," he says, not turning round. "Athena gets the clever wars and the thanks. I get the blood and the blame." Then he turns, and grins, and the tiredness is gone. "But you know what it is now. Standing there. Not running." He puts the helmet on your head himself, and taps it, clang. "Champion. It suits you."`,
  },
  Zeus: {
    god: "Zeus", rival: "Hera", title: "Champion of Zeus",
    names: {},
    calling: `You dream of a mountaintop above the clouds, and the whole world spread out below it, every road and field and city, small and clear, and a great dark-bearded man sitting on the bare rock looking down at it, chin on his fist, as a farmer looks over his land at evening. An eagle sits on his wrist. "I see everything," he says, without looking round. "Every door that opens to a stranger, and every door that shuts. Every oath kept, and every one broken." Now he looks at you, and the sky darkens, and something rumbles far off. "I've seen yours." You wake to thunder out of a clear sky. (Zeus has marked you as a possible champion. His trials begin with Eudora at the inn: see your quests, O.)`,
    trials: [
      { title: "The two strangers", favor: 6, end: `You give them your best, and pour them wine, and keep pouring, and it's a while before you notice that the jug never runs dry, however much you pour: it fills itself, dark and sweet, to the brim, every time. Your hand starts to shake. The old man laughs, a laugh like thunder a long way off, and the young one in the hat grins and raises his cup to you. "Baucis and Philemon did just what you did," says Zeus, "and they were poorer than you. I drowned every house in that valley but theirs." He stands, and he's too tall for your roof, and he isn't. "I won't drown this one. It has you in it." When you look again the bench is empty, and the jug is still full.`,
        steps: [
          { at: "talk", who: "eudora", label: "Ask Eudora about the two strangers", hint: "Zeus' first trial: ask Eudora at the inn about the two strangers.",
            text: `Eudora won't meet your eyes. "Two travellers came through at dusk yesterday. An old one with a beard like a thundercloud, and a young one in a broad hat. Every door in the village shut in their faces, and mine too, the inn full of carters and no bed to spare." She twists her apron. "They went off up the road toward your place. If they knock, for the gods' sake, let them in. You know the old story: two strangers turned away from every door in a valley, and only an old couple took them in, and fed them, and the strangers were Zeus and Hermes. Have a meal ready. And wine."` },
          { at: "hearth", label: "Welcome the two strangers to your hearth (Phoenix)", hint: "At dusk, at your own hearth, welcome the two strangers: a cooked meal, and wine (Phoenix).", when: "dusk", sprite: "folk:elder:m:#d8d0c0",
            bring: [["meal", 1], ["Wine", 1]],
            check: { arete: "Phoenix", bouts: true, fail: "You let them in, but you're awkward, and the talk dies, and they leave before the meal's done, thanking you politely. Something feels missed. Try again another dusk: they're still on the road." },
            arrive: "Someone knocks at your door at dusk: two travellers, an old man with a beard like a thundercloud, and a young one in a broad hat, very dusty.",
            text: "" },
        ] },
      { title: "Lykaon's table", favor: 8, end: `{old} ran into the hills on four legs, and now the wolf that was a king goes down at last in the dark, and doesn't get up. When you turn, a great dark-bearded man is standing in the trees, an eagle on his wrist, looking at the dead wolf with no pity at all. "In Arcadia once," says Zeus, "King Lykaon served me the flesh of a child, to see if I was a god or not. I blasted his house, and made him what he'd been all along, a wolf. And then I was so sick of all of them I drowned the world." He looks at you a long while. "This time I didn't have to. You knew what was on that plate."`,
        steps: [
          { at: "shrine", label: "Pray to Zeus for his second trial", hint: "Zeus' second trial: pray at the village shrine at dusk.", when: "dusk", city: true,
            text: `The altar smoke goes black and greasy and stinks. You see {city}, {dist} stadia {dir}, and its king, {old}, at his table, smiling. He murders guests under his roof for what they carry, and now he means to test the gods as Lykaon did: a great stranger is coming to his feast tonight, and the king has had something put on the stranger's plate that no one should ever eat. "Go," says a voice like a storm coming. "Sit at his table. Eat nothing. Name it out loud."` },
          { at: "hall", arrive: "The hall is bright with torches and loud with feasting, and the king himself serves the guests from a great covered dish. A tall stranger at the end of the table watches him with eyes like the sky before a storm.", label: "Refuse the king's dish, and name what's in it (Gnosis)", hint: "Go to {city}, {dist} stadia {dir}, sit at King {poss_old} table, and refuse the dish he serves (Gnosis).", far: [3, 5],
            check: { arete: "Gnosis", bouts: true, fail: "You can't tell what the meat is, only that something's wrong. You make an excuse and leave, and the king smiles after you. Come back with sharper eyes." },
            text: `You lift the cover and look, and look again, and stand up so fast your stool goes over, and say what it is, out loud, to the whole hall. There's a silence. Then the stranger at the end of the table stands, and stands, and the torches go out, and the roof splits open on a sky full of fire, and the thunderbolt comes down on the king's table. When you can see again the king is gone: he's fled howling out of the broken hall on four legs, a great grey wolf with a gold ring still round one foreleg, into the hills {dist} stadia {dir} of your home. Zeus doesn't chase wolves. Go after him, crowned in Zeus' oak, and finish it.` },
          { at: "wild", label: "", hint: "Hunt the wolf that was King {old}, {dist} stadia {dir} of home, crowned in Zeus' oak.",
            need: { crown: "oak", words: "Howling in the hills, and the howl has words in it. You'll not face what the king became bare-headed: go crowned in Zeus' oak (R: Wreaths and Crowns), and come back." },
            slay: { kind: "lykaon", name: "the wolf-king", hp: 1, tint: 0xffffff },
            arrive: "A great grey wolf stands up out of the bracken, bigger than any wolf, with a gold ring round one foreleg and a man's eyes, and something like a word comes out of its throat.",
            text: "" },
        ] },
      { title: "The sinews of Zeus", favor: 10, end: `You lay the sinews in his hands, and he takes them, and puts them back, the way a man shrugs on a cloak. Then he stands up, and goes on standing up, and you see him at last as he is, and you have to look away. Far off in the black sky Typhon is coming, a hundred snake-heads hissing and roaring, his shoulders in the stars, and Zeus picks up a thunderbolt from the rock beside him like a stone. What follows you'll never be able to tell anyone: only that it lasted all night, and the mountains burned, and in the morning there was a new mountain far off in the west, smoking, with Typhon under it, where he lies still. Zeus sits down beside you on the scorched rock, tired, and the eagle comes back to his wrist. "Cadmus did that for me, in the old song," he says. "Piped the dragoness to sleep, and stole my strength back. I made him a king for it." He looks at you sidelong. "I'll have to think what to make you."`,
        steps: [
          { at: "shrine", label: "Pray to Zeus for his third trial", hint: "Zeus' third trial: pray at the village shrine by night.", when: "night", far: [6, 8],
            text: `There's no answer from the altar at all: the flame lies flat, and the sky over the shrine is black, and the stars are wrong. Then, faint as a voice down a well: "Typhon." The last child of Earth, a hundred snake-heads, taller than the mountains, has risen, and fought Zeus, and won: he tore out the god's sinews with his own sickle, and Zeus lies helpless on a mountain, and the sinews are hidden in the Korykian cave, {dist} stadia {dir} of here, guarded by the dragoness Delphyne. "Cadmus got them back for me, once," whispers the voice. "Dressed as a shepherd. Piping. She sleeps for music."` },
          { at: "wild", label: "Pipe the dragoness to sleep, and steal back Zeus' sinews (Metis)", hint: "By night, at the Korykian cave {dist} stadia {dir} of home, with pipes or a lyre in hand and the shepherd's call or the lullaby sung that day, lull the dragoness Delphyne and steal back the sinews of Zeus (Metis).", when: "night", prop: "delphyne", far: [3, 5],
            need: { has: "Syrinx|Aulos|Lyre", song: "shepherd|lullaby", words: "The dragoness lies coiled across the cave mouth, half woman and half serpent, and her eyes are open, watching the dark. She sleeps for music, Cadmus knew: bring pipes or a lyre, and have the shepherd's call or the lullaby already sung that day (hold V), and come back." },
            check: { arete: "Metis", bouts: true, hurt: 6, fail: "Halfway past her, a coil shifts under your foot, and her eyes open, and you run for your life with her screaming after you. (Vitality −6) Come back another night, and step softer." },
            arrive: "A great cave mouth in the mountainside, and across it, coiled, a dragoness: a woman to the waist, with wild hair, and below that a serpent's coils, green-black, filling the cave mouth. Behind her in the dark something glimmers like plaited bronze.",
            text: `You play, and sing, low, and on and on, until her eyes close, and her coils go slack, and her breath comes slow. Then you climb over her, one coil at a time, and take down from the cave wall the bundle that glimmers: the sinews of Zeus, heavy and warm and humming like a plucked string. Zeus lies on a mountain {dist} stadia {dir} of home. Take them to him.`,
            give: "ZeusSinews" },
          { at: "wild", label: "Give Zeus back his sinews", hint: "Take the sinews to the mountain {dist} stadia {dir} of home, where Zeus lies helpless.", prop: "altar",
            bring: [["ZeusSinews", 1]],
            arrive: "A bare summit, scorched black, the rock split. On it, flat on his back like a felled oak, a huge dark-bearded man lies with his eyes open, unable to lift his hand.",
            text: "" },
        ] },
    ],
    gift: { id: "ZeusBolt", name: "Zeus' thunderbolt", greek: "keraunos", desc: "A bolt of the Cyclopes' making, a short white-hot shaft forked at both ends, that never cools. It hums in your hand like a hive.",
      carry: "Hurl it once a day: it strikes down every dangerous beast in sight.",
      home: "Set at your altar, the king of the gods' sign: no god's favor toward you ever fades with time." },
    epiphany: `You wake because the whole house is full of light. There's an eagle on your rafters, and on your bench, much too big for it, sits Zeus, turning something white-hot over in his fingers, and the roof isn't on fire, somehow. "Twelve of us," he says. "Twelve, and every one of us has called you champion." He shakes his head, and laughs, and the house shakes with him. "Even my wife. Do you know how long it's been since my wife agreed with me about anything?" He holds out the bolt. "Here. Don't drop it." When you take it, it doesn't burn you.`,
  },
};

/** A champion's record, if the god has called you. */
export const champRec = (G: GameState, god: string): ChampRec | undefined => (G.data.champ ?? {})[god];
/** The open trial and step for a god, if any (and whether favor lets it go on). */
export function champStep(G: GameState, god: string) {
  const r = champRec(G, god), def = CHAMPIONS[god]; if (!r || !def || r.trial > 2) return null;
  const trial = def.trials[r.trial], st = trial?.steps[r.stage]; if (!st) return null;
  return { r, def, trial, st, open: G.favor(god) >= trial.favor };
}
/** Titles you hold. */
export const champTitles = (G: GameState) => Object.entries(G.data.champ ?? {}).filter(([, r]) => r.trial >= 4).map(([g]) => CHAMPIONS[g]?.title ?? `Champion of ${g}`);

/**
 * At dawn: the gods' callings, at favor 6; and the gift, once the third trial is done and favor stands at 12.
 * Returns the notes for the dawn screen.
 */
export function champDawn(G: GameState): string[] {
  const out: string[] = [], all = (G.data.champ ??= {});
  for (const god of CHAMP_ORDER) {
    const def = CHAMPIONS[god]; if (!def) continue;
    const r = all[god];
    if (!r) { if (G.favor(god) >= CALL_FAVOR && G.data.lifeStage >= 2) { all[god] = { trial: 0, stage: 0, vars: {}, called: G.dayNumber }; out.push(def.calling); return out; } continue; } // (one calling a night)
    if (r.trial === 3 && G.favor(god) >= GIFT_FAVOR) {
      r.trial = 4; G.addOrDrop(def.gift.id, 1); G.earn("Kleos", 3, `${def.title}`); G.moved(1, `${god}'s own gift`, true);
      out.push(`${def.epiphany}\n\n(${def.gift.name}: ${def.gift.carry} ${def.gift.home} You are now called ${def.title}. +3 Kleos.)`);
      return out;
    }
  }
  return out;
}

// The gifts and the things the trials hand you.
ITEMS.LoveRibbon = { id: "LoveRibbon", name: "Lover's ribbon", kind: "find", desc: "A red ribbon, a little frayed, given to carry to a beloved." };
ITEMS.LoveToken = { id: "LoveToken", name: "Love token", kind: "find", desc: "A sprig of thyme bound with a red ribbon: a beloved's answer." };
for (const def of Object.values(CHAMPIONS)) ITEMS[def.gift.id] = { id: def.gift.id, name: def.gift.name, greek: def.gift.greek, kind: "find", value: 0, desc: `${def.gift.desc} ${def.gift.carry} ${def.gift.home}` };
ITEMS.FireOre = { id: "FireOre", name: "Fire-ore", kind: "find", desc: "A lump of ore that glows red and gold on its own, from the mountain's fire, like a coal that will never go out." };
ITEMS.GaiaHerb = { id: "GaiaHerb", name: "The Earth's herb", kind: "find", desc: "A low plant with leaves furred like an ear, warm as skin. The Earth meant it for her giant sons." };
ITEMS.ZeusSinews = { id: "ZeusSinews", name: "The sinews of Zeus", kind: "find", desc: "Heavy and warm and humming like a plucked string: the god's strength, cut out of him by Typhon." };
ITEMS.PersephoneSeed = { id: "PersephoneSeed", name: "Pomegranate seed", kind: "find", desc: "A single seed, red as a drop of blood, from the Queen of the dead, for her mother." };
export const CHAMP_ICON_IDS = ["LoveRibbon", "LoveToken", "PersephoneSeed", "FireOre", "GaiaHerb", "ZeusSinews", ...Object.values(CHAMPIONS).map((d) => d.gift.id)];
