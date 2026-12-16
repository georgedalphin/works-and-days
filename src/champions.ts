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

export interface ChampStep extends KitStep {
  /** Out in the country: a beast that must die (its kind, what it's called, its strength over the usual), with someone to save beside it. */
  slay?: { kind: string; name: string; hp: number; n?: number; tint?: number; save?: string; saveName?: string };
  /** What's brought must be at least this good (2 fine, 3 excellent). */
  minQ?: number;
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
  house?: KitDef["house"];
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
          { at: "wild", label: "Call down to Persephone", hint: "Go by night to the cleft of the dead, {dist} stadia {dir} of home, with an armful of wheat for the Queen below (3 wheat), and call to her (Pneuma).", when: "night", sprite: "folk:adult:f:#b8b8e0",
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
ITEMS.PersephoneSeed = { id: "PersephoneSeed", name: "Pomegranate seed", kind: "find", desc: "A single seed, red as a drop of blood, from the Queen of the dead, for her mother." };
export const CHAMP_ICON_IDS = ["LoveRibbon", "LoveToken", "PersephoneSeed", ...Object.values(CHAMPIONS).map((d) => d.gift.id)];
