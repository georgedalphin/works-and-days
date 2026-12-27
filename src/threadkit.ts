/**
 * The month's threads, second and third years (Dec 15). Each month's story turns with the years: the first year's
 * (godthreads.ts, scenes in main.ts) and then these two, and round again, with new faces each time. They're told in
 * data: a hook, a few steps, an ending. Each step says where it happens (a talk, out in the country, on the shore, at
 * the shrine or the well, on the farm or by the hearth, in a king's hall), what it wants (things brought, a time, a
 * roll) and what it says. The scenes (main.ts, kit*) run them.
 *
 * Text takes {vars}: {hName} the household's grown-up (hHe/hHim/hHis, HHe), {cName} its child (cHe/cHim/cHis, CHe),
 * {eName} its elder; {dir} and {dist} for a place out in the country; {city} for a citadel; and any names drawn.
 *
 * It imports nothing at run time (state.ts and data.ts read it).
 */
import type { GameState } from "./state";
import { ITEMS } from "./data";

export type KitWhen = "day" | "night" | "dawn" | "dusk" | "noon";
export interface KitCheck {
  arete: string; ex?: string; base?: number;
  /** (Dec 27, George: trials should sometimes have Metis options) Another way through, by another Arete: its own option, label and roll. */
  alt?: { arete: string; label: string; ex?: string; fail?: string };
  /** Three bouts: two of three must come up. */
  bouts?: boolean;
  fail: string; fatigue?: number;
  /** Vitality lost on a failed try. */
  hurt?: number;
  /** What was brought is lost on a failed try, too. */
  lose?: boolean;
}
export interface KitStep {
  at: "talk" | "wild" | "coast" | "shrine" | "well" | "farm" | "hearth" | "hall";
  /** For a talk: a villager's id, or "house" (the thread's household grown-up). */
  who?: string;
  label: string;
  /** The journal, while this step is the next. */
  hint: string;
  /** Given up, all of them ("A|B": either). */
  bring?: [string, number][];
  check?: KitCheck;
  when?: KitWhen;
  /** Days of the month (in its own month; any day in the grace after). */
  days?: [number, number];
  fatigue?: number;
  /** Out in the country: where it is (stadia from home), chosen as the step before ends. */
  far?: [number, number];
  /** What stands there: a texture, or "folk:<age>:<f|m>[:<tint hex>]" for a person, or "beast:<species>". */
  sprite?: string;
  /** What the step's picture becomes once the step is done (shown at once, kept on that screen for good); `keep`, if
   *  different, is what later visits see (a beacon burns tonight; ashes after). Without it the picture goes. */
  after?: string; keep?: string;
  trail?: string; trailWords?: string;
  arrive?: string;
  text: string;
  short?: string;
  notYet?: string;
  give?: string;
  wait?: number;
  /** As this step ends: a citadel for the next ({city}, {dir}, {dist}). */
  city?: boolean;
}
export interface KitDef {
  id: string; month: number; cycle: 2 | 3; god: string;
  /** Whose favor (if not the god's own: the lesser powers answer to one of the Twelve). */
  favor?: string;
  title: string;
  keepsake: { id: string; name: string; greek: string; desc: string };
  /** The Expertise the keepsake lends a level of, while carried. */
  ex: string;
  house?: "any" | "child" | "girl" | "elder";
  names?: Record<string, string[]>;
  steps: KitStep[];
  end: { who: string; sub: string; text: string };
  offstage: string;
}

const FAR: [number, number] = [2, 4], FARTHER: [number, number] = [3, 5];

export const KIT: KitDef[] = [
  // ---------------------------------------------------------------- Hekatombaion
  { id: "eros_arrow", month: 0, cycle: 2, god: "Eros", favor: "Aphrodite", title: "The stray arrow", house: "any", ex: "flattery",
    keepsake: { id: "ErosFletching", name: "Golden fletching", greek: "pteron chryseon", desc: "A gold feather from the boy's arrow, given back at the well at dusk." },
    steps: [
      { at: "talk", who: "house", label: "You look moonstruck, {hName}", hint: "",
        text: `{hName} sighs, and looks past you, toward the crossroads. "Have you seen it? The herm? The way the light falls on it in the evening?" It's a square stone post with a bearded head on top. {HHe} has been taking it flowers. "Since the morning I was gathering wood out past the fields. Something stung me, here." {HHe} touches {hHis} chest. "Is it so strange, to love something that stays where it's put?"\n\n(Eros' month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FAR },
      { at: "wild", label: "Pull the golden arrow out of the oak", hint: "Find what stung {hName}, out past the fields: {dist} stadia {dir}. Look for gold feathers.",
        sprite: "k_arrow", trail: "k_goldfeather", trailWords: "A little gold feather in the grass, like no bird's.",
        arrive: "Stuck in an oak trunk, quivering still: an arrow with gold feathers, and no bow anywhere.",
        text: "It comes out of the wood like a thorn out of a finger, and for a moment you love the oak, terribly. Then it passes. Whoever shot this will want it back: and {hName} needs a cure, not another arrow. Lykos would know what lead is good for.", give: "", wait: 0 },
      { at: "talk", who: "lykos", label: "Ask Lykos for a lead-tipped arrow", hint: "Lykos could tip an arrow with lead, if you bring him some: the dull metal Eros uses to unmake love.", bring: [["Lead", 1]],
        short: `"Lead? For an arrow?" Lykos laughs. "Bring me a lump of it, then: the grey stuff from the old mines. I'll not ask why."`,
        text: `Lykos turns the lead over, then the golden arrow, and stops laughing. "That's not mortal work." He makes you a second arrow, blunt and grey, and won't take anything for it. "Give them both back to whoever lost them. At dusk, at the well, I'd say. Lovers' hour."`, wait: 1 },
      { at: "well", label: "Wait at the well with the two arrows", hint: "At dusk, at the village well, wait with the golden arrow and the leaden one.", when: "dusk", sprite: "folk:child:m:#f0d890",
        notYet: "Not now: at dusk.", check: { arete: "Phoenix", ex: "flattery", base: 1, fail: `A winged boy sits on the rim of the well, swinging his heels. "Mine," he says, and holds out his hand. You hold the arrows back: first {hName}. He pouts, and shoots past your ear, and is gone over the roofs. He'll be back tomorrow: he wants them.` },
        text: "" },
    ],
    end: { who: "Eros", sub: "the boy at the well", text: `A winged boy sits on the rim of the well, swinging his heels. "Mine," he says. You make him a bargain: the golden arrow for the leaden one, shot true, into {hName}. He laughs till he nearly falls in the well, and agrees. Next morning {hName} walks past the herm without a glance, and blushes when you meet. The boy left one gold feather on the well's rim.` },
    offstage: "{hName} got over the herm in the end, the way people do, with time, and a little shame. The flowers are still there, dry." },
  { id: "aphrodite_adonia", month: 0, cycle: 3, god: "Aphrodite", title: "The Adonia", ex: "music",
    keepsake: { id: "AdonisAnemone", name: "Anemone of Adonis", greek: "anemone", desc: "A red anemone from the gardens of Adonis, that has not wilted since the night of the lament." },
    steps: [
      { at: "talk", who: "myrrhine", label: "What are the broken pots for, Myrrhine?", hint: "",
        text: `"For the gardens of Adonis." Myrrhine sorts the potsherds into a pile. "At high summer the women sow seed in broken pots, and set them up on the roofs, and the seed comes up quick and green and dies in the heat, like the boy Aphrodite loved. Then we mourn him, all night, on the rooftops." She sighs. "Nobody kept seed this year. Nobody has the heart."\n\n(Aphrodite's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "myrrhine", label: "Give Myrrhine seed and clay for the gardens", hint: "Bring Myrrhine 3 seed of any kind, and 2 clay for the pots.", bring: [["seed", 3], ["Clay", 2]],
        short: `"Three handfuls of seed, any kind: it only has to come up green. And clay for the pots."`,
        text: `Myrrhine shapes the pots herself, rough, and sows them thick, and the women carry them up the ladders. "Three days," she says. "Then it'll be up, and then it'll wither, and then we sing for him. You've a voice. You'll lead."`, wait: 3 },
      { at: "shrine", label: "Lead the lament for Adonis", hint: "When the gardens wither, lead the women's lament for Adonis at the shrine, at night (Pneuma).", when: "night",
        notYet: "The gardens are still green. Night, when they wither.", check: { arete: "Pneuma", ex: "music", base: 1, fail: `You start the lament, "Ai, ai, Adonis", and it comes out like a work-song, and the women look at one another, and nobody joins. Tomorrow night, again.` },
        text: "" },
    ],
    end: { who: "Aphrodite", sub: "on the rooftops, at night", text: `"Ai, ai, Adonis": you start it low, and the women take it up from roof to roof, till the whole village is weeping for a boy none of them ever saw. Toward dawn there's a woman on the shrine roof you don't know, more beautiful than anyone has a right to be, weeping hardest of all. When the light comes she's gone, and in the withered pot where she sat one red anemone is open.` },
    offstage: "The gardens of Adonis came up on the roofs after all, a few of them, and withered, and the women mourned him without a leader. Thinly, Myrrhine says." },

  // ---------------------------------------------------------------- Metageitnion
  { id: "artemis_bear", month: 1, cycle: 2, god: "Artemis", title: "The little bear", house: "girl", ex: "survival",
    keepsake: { id: "BearRibbon", name: "The little bear's ribbon", greek: "tainia", desc: "A saffron ribbon a girl tied round your wrist, the day she came home from the woods." },
    steps: [
      { at: "talk", who: "house", label: "Is something wrong, {hName}?", hint: "",
        text: `"It's {cName}." {hName} has been crying. "{CHe} was chosen this year: to go and serve Artemis as one of her little bears, in the saffron robe, the way girls do. {CHe} didn't want to go. Last night {cHe} ran off into the woods." {HHe} holds out a little shoe. "We followed the tracks till dark."\n\n(Artemis' month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FAR },
      { at: "wild", label: "Coax {cName} out of the bracken", hint: "Follow {cName}'s little footprints into the woods: {dist} stadia {dir}, and coax {cHim} home (Kardia; honey would help).", sprite: "folk:child:f", trail: "k_foot",
        trailWords: "Small bare footprints, a child's, wandering but heading one way.", arrive: "A rustle in the bracken, and a small dirty face watching you. Further off, much bigger, a she-bear is turning over a log, and doesn't seem to mind the child at all.",
        check: { arete: "Kardia", ex: "survival", base: 1, fail: `{cName} bolts deeper into the bracken. The bear lifts her head and looks at you. You back away. Tomorrow, gentler.` },
        text: `You sit down, a long way off, and talk about nothing, and after a while {cName} comes and sits too. "The bear's my friend," {cHe} says. "Artemis' bears are real bears. Why do I have to be a pretend one?" You tell {cHim} what you can. In the end {cHe} takes your hand. "If I go, I want a saffron robe that's really saffron. Not dyed with weld." You walk {cHim} home.`, wait: 1 },
      { at: "talk", who: "myrrhine", label: "Give Myrrhine saffron for {cName}'s robe", hint: "Bring Myrrhine saffron for {cName}'s little bear's robe: the flowers, or saffron cloth.", bring: [["Saffron|SaffronCloth", 1]],
        short: `"Real saffron, the child says?" Myrrhine smiles. "She's right. The crocus that blooms in the autumn, or cloth dyed with it."`, text: "" },
    ],
    end: { who: "Artemis", sub: "at the edge of the woods", text: `{cName} goes to the goddess in a robe the colour of fire. On the way {cHe} stops at the edge of the woods, and waves, and from the trees a tall girl with a bow waves back, and a she-bear behind her. Later {cName} ties a saffron ribbon round your wrist. "She said to," {cHe} says. "The huntress."` },
    offstage: "They found {cName} in the end, asleep against a bear's den, and not a scratch on {cHim}. {CHe} went to serve the goddess in a dyed robe, sulking." },
  { id: "pan_noon", month: 1, cycle: 3, god: "Pan", favor: "Hermes", title: "Noon panic", ex: "husbandry",
    keepsake: { id: "PanReed", name: "Pan's reed", greek: "kalamos", desc: "A reed cut from the god's own pipes, left where he slept." },
    steps: [
      { at: "talk", who: "theron", label: "Your goats look spooked, Theron", hint: "",
        text: `"Spooked? They ran." Theron counts his goats again on his fingers. "Yesterday, at noon, the whole flock, all at once, over the wall and up the hill, and me after them. And something laughing, up in the rocks." He lowers his voice. "Pan. You don't wake him at noon. But somebody did, and now he won't settle."\n\n(Pan's month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FARTHER },
      { at: "wild", label: "Creep close and leave milk and honey by the sleeper", hint: "Find where Pan sleeps, up in the rocks, {dist} stadia {dir}. Creep close at noon and leave him milk and honey (Metis).", when: "noon",
        sprite: "folk:adult:m:#b89a70", trail: "hoofprint", trailWords: "Goat tracks, but only two feet: something walking upright on hooves.", arrive: "In the shade of a rock, a man with goat's legs, asleep, snoring. Pipes in his hand.",
        bring: [["Milk", 1], ["Honey", 1]], short: "Milk and honey, for the sleeper: you have not got both.", notYet: "He's not here now. At noon, he sleeps.",
        check: { arete: "Metis", ex: "silent", base: 1, fail: "A stone turns under your foot. One eye opens, yellow, with a goat's bar in it, and terror goes through you like cold water: you run, and you don't stop till you're out of breath and a stadion off. Tomorrow, at noon, quieter. (Energy −15)", fatigue: 15 },
        text: "" },
    ],
    end: { who: "Pan", sub: "in the shade of the rocks", text: `You set the milk and the honey down by his hooves without a sound, and step back. He wakes anyway, and looks at the offering, and at you, and laughs, a goat's laugh, and drinks it all. "Quiet one," he says. "Tell the miller his goats can come home." He breaks a reed out of his pipes and tosses it to you, and is asleep again before it lands. Theron's goats come down that evening, calm as milk.` },
    offstage: "Theron's goats settled at the month's end, the way goats do. He has stopped grazing them up by the rocks at noon." },

  // ---------------------------------------------------------------- Boedromion
  { id: "persephone_narcissus", month: 2, cycle: 2, god: "Persephone", favor: "Demeter", title: "The narcissus field", house: "girl", ex: "herbalism",
    keepsake: { id: "KoreNarcissus", name: "The Maiden's narcissus", greek: "narkissos", desc: "A narcissus with a hundred heads, given at the shrine for the Maiden." },
    steps: [
      { at: "talk", who: "house", label: "Have you lost something, {hName}?", hint: "",
        text: `"{cName}." {hName} grips your arm. "{CHe} went out to pick flowers, two days ago, the white ones, narcissus. {CHe} didn't come back. The shepherds say there's a crack opened in the ground out that way, that wasn't there before." {HHe} can hardly say it. "Like the Maiden. Like Persephone."\n\n(Persephone's month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FARTHER },
      { at: "wild", label: "Wake {cName}", hint: "Look for {cName} among the narcissus, {dist} stadia {dir}, near the crack in the earth (Kardia).", sprite: "folk:child:f:#c8c8d8", trail: "k_flower", trailWords: "Narcissus heads, picked and dropped, one by one, like a trail.",
        arrive: "A crack in the ground, narrow and black and breathing cold, and beside it, curled up among the narcissus, {cName}, asleep. There's a pomegranate in {cHis} lap, split, with six seeds gone.",
        check: { arete: "Kardia", ex: "healing", base: 0, fail: `{cName} won't wake. {CHe} murmurs about a dark hall, and a kind man with a cold hand, and turns away. Keep at it.` },
        text: `You call {cHim}, and rub {cHis} hands, and at last {cName} opens {cHis} eyes. "I was somewhere," {cHe} says. "Somewhere under." The crack in the earth closes like a mouth while you watch. You carry {cHim} home.` },
      { at: "talk", who: "myrrhine", label: "Give the Maiden her narcissus", hint: "Myrrhine says the Maiden must have her flowers back: bring 3 narcissus to the shrine.", bring: [["Narcissus", 3]],
        short: `"Three narcissus, for Persephone," Myrrhine says. "She lets the child go; we give her the flowers. That's fair."`, text: "" },
    ],
    end: { who: "Persephone", sub: "Kore, the Maiden", text: `Myrrhine lays the narcissus on the altar, and for a moment the shrine is cold as a cellar, and a young woman is standing by the altar in a dark veil, with a crown of white flowers. "She ate six seeds," Persephone says. "I ate six. She'll dream of my hall, sometimes, all her life. That's not a bad thing." She gives you one of the flowers. It has a hundred heads.` },
    offstage: "{cName} came home by {cHim}self at the month's end, thin, saying nothing. {CHe} sleeps a great deal, {hName} says, and smiles in it." },
  { id: "triptolemos_seed", month: 2, cycle: 3, god: "Triptolemos", favor: "Demeter", title: "The seed-bringer", ex: "farming", names: { who: ["Triptolemos"] },
    keepsake: { id: "FirstSeed", name: "Seed of the first sowing", greek: "sperma", desc: "A pouch of seed corn from the winged cart, never smaller however much you take." },
    steps: [
      { at: "farm", label: "Speak to the stranger with the broken cart", hint: "", sprite: "folk:adult:m:#d8c080",
        text: `A young man in a wheat-coloured cloak is sitting on your boundary wall beside a light cart with one wheel off, and harnessed to it, coiled, two serpents with wings. "I'm sorry for your wall," he says. "The axle-pin went. I'm carrying seed to the far peoples, for the goddess; they don't plow yet, out there." He looks at the wheel. "I'm no carpenter."\n\n(Demeter's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "farm", label: "Give the stranger wood and copper for the wheel", hint: "Bring the stranger 4 wood and 1 copper, for a new axle-pin and spokes.", bring: [["Wood", 4], ["Copper", 1]], sprite: "folk:adult:m:#d8c080",
        short: `"Wood for the spokes, four good pieces," he says. "And copper for the pin, one lump."`, text: `"Good," he says, and sets out the pieces in the grass. "Tomorrow? The serpents need the rest."`, wait: 1 },
      { at: "farm", label: "Mend the wheel", hint: "Mend the winged cart's wheel with the stranger (Techne).", sprite: "folk:adult:m:#d8c080", fatigue: 20,
        check: { arete: "Techne", ex: "woodworking", base: 1, fail: "The new spoke splits along the grain. He shrugs. \"Tomorrow, again.\" The serpents watch you, hissing gently. (Energy −20)" }, text: "" },
    ],
    end: { who: "Triptolemos", sub: "the seed-bringer", text: `The wheel goes on and turns true. He climbs into the cart, and the serpents uncoil and open their wings, and he leans down and puts a pouch in your hand. "The first seed. Demeter gave it me at Eleusis. Sow it with the rest." Then the cart lifts, slow, over your field and over the hills, and seed comes down out of it like light rain.` },
    offstage: "The stranger and his cart were gone from the wall one morning. Theron swears he saw it in the sky, going west." },

  // ---------------------------------------------------------------- Pyanepsion
  { id: "hephaestus_star", month: 3, cycle: 2, god: "Hephaestus", title: "The fallen star", ex: "armorsmith",
    keepsake: { id: "SkyIronRing", name: "Ring of sky-iron", greek: "daktylios", desc: "A plain dark ring forged from the stone that fell, with Lykos." },
    steps: [
      { at: "talk", who: "lykos", label: "Did you see the light in the sky, Lykos?", hint: "",
        text: `"See it? It woke me." Lykos points with his hammer. "A star came down, two nights ago, out in the hills, and the ground shook. Sky-iron, they call it: the god's own metal, black and heavy, falls when he throws it down from Olympus." He looks at you. "Find where it fell, and bring it here, and we'll see what it'll make."\n\n(Hephaestus' month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FARTHER },
      { at: "wild", label: "Dig the sky-stone out of the hollow", hint: "Find where the star fell, {dist} stadia {dir}, and bring the stone to Lykos.", sprite: "k_star", trail: "k_scorch", trailWords: "Scorched grass, burnt in a line, as if something very hot went over low.",
        arrive: "A raw hollow in the ground, ringed with burnt grass, and in the bottom a black stone the size of a loaf, pitted like a sponge.", fatigue: 20,
        text: "It's heavy past all reason for its size, and still warm. You wrap it in your cloak and carry it, staggering. (Energy −20)" },
      { at: "talk", who: "lykos", label: "Forge the sky-iron with Lykos", hint: "Forge the sky-iron with Lykos (Techne). It takes a hot fire and a long day.", fatigue: 25,
        check: { arete: "Techne", ex: "armorsmith", base: 0, fail: `The sky-iron won't melt like bronze; it goes soft, and crumbles, and Lykos swears. "It wants more heat. Tomorrow. Bring yourself rested." (Energy −25)` }, text: "" },
    ],
    end: { who: "Hephaestus", sub: "the lame god, at the forge", text: `All day at the forge, and the metal won't run, only goes red and soft, and you beat it and beat it. Late, there's a third man at the anvil, broad and sooty, who limps; he takes the tongs from Lykos without asking and shows you how. In the morning there's a ring on the anvil, plain and dark. Lykos won't talk about the third man.` },
    offstage: "Shepherds found the fallen star at the month's end and sold it to a citadel smith, who made a sword of it. It broke the first time it was used, they say." },
  { id: "prometheus_torch", month: 3, cycle: 3, god: "Prometheus", favor: "Hephaestus", title: "The torch race", ex: "sprint",
    keepsake: { id: "FennelStalk", name: "Fennel stalk", greek: "narthex", desc: "A hollow fennel stalk with a coal in it that never goes out, as Prometheus carried fire down from heaven." },
    steps: [
      { at: "talk", who: "lykos", label: "Where's your apprentice, Lykos?", hint: "",
        text: `"Lying down with his foot up, the fool." Lykos spits. "Turned his ankle on the eve of the Promethia. The torch race: fire carried from the altar out and back again, for the one who stole it for us. Every year a runner from my forge. Every year." He looks you up and down. "You've legs. Bring me a fennel stalk, the way Prometheus carried it, and pitch for the torch."\n\n(Prometheus' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "lykos", label: "Give Lykos the fennel and a torch", hint: "Bring Lykos a fennel stalk and a torch.", bring: [["Fennel", 1], ["Torch", 1]],
        short: `"A stalk of fennel, from the wild, hollow, for the coal. And a torch. Off you go."`, text: `Lykos binds the torch to the fennel stalk. "From the shrine altar, at the month's end, round the stone at the edge of the fields and back. Don't let it go out, and don't let anybody pass you."` },
      { at: "shrine", label: "Run the torch race for Prometheus", hint: "On the last days of Pyanepsion, from the 26th, run the torch race from the shrine (three stretches; Aiolos).", days: [26, 30], when: "day", fatigue: 25,
        notYet: "The Promethia is at the month's end, from the 26th, by day.",
        check: { arete: "Aiolos", ex: "sprint", base: 2, bouts: true, fail: `You run, and the wind takes the flame, and it gutters and goes out halfway round, and somebody's cousin from over the hill goes past you laughing. Tomorrow, again: the race runs till the month is out. (Energy −25)` }, text: "" },
    ],
    end: { who: "Prometheus", sub: "who stole the fire", text: `Out to the stone and back, with the flame streaming behind you and the whole village shouting, and the fire still burning when you set it on the altar. That night there's a man at the edge of the firelight with a bandage on his side, under his ribs, who doesn't eat. "It's a good thing to carry," he says. He gives you the fennel stalk back, with a coal glowing deep inside it.` },
    offstage: "The Promethia race was run without Lykos' forge this year. The torch went out on the first stretch, and nobody won." },

  // ---------------------------------------------------------------- Maimakterion
  { id: "poseidon_bull", month: 4, cycle: 2, god: "Poseidon", title: "The bull from the sea", ex: "horse",
    keepsake: { id: "BridleRing", name: "Bronze bridle-ring", greek: "krikos", desc: "A ring of green bronze off a bridle, found on the sand where the white bull went into the sea." },
    steps: [
      { at: "talk", who: "eudora", label: "What's the news from the coast, Eudora?", hint: "",
        text: `"A bull," Eudora says. "White as foam, out of the sea, two days ago, at the fishing villages. The size of a hut. It's trampled their gardens flat and nobody dares go near it, and half of them want to keep it, a bull like that." She shakes her head. "It came out of the sea. It's Poseidon's. You don't keep what's his."\n\n(Poseidon's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "coast", label: "Calm the white bull", hint: "Find the white bull on the shore, 3 stadia out or more, and calm it (Kardia).", sprite: "beast:bull:white",
        arrive: "On the sand, white as a breaking wave: the bull from the sea. It paws the shingle, and looks at you.",
        check: { arete: "Kardia", ex: "horse", base: 1, fail: "It lowers its head and comes at you, and you get out of the way with nothing to spare. Tomorrow, slower." },
        text: "You talk to it, low, and walk slow, and at last you lay your hand on its neck, and it's cold and wet as the sea. It walks with you, down to the water's edge, and stands there, waiting for something." },
      { at: "coast", label: "Pour wine into the sea for Poseidon", hint: "Pour wine into the sea for Poseidon, where the bull waits.", sprite: "beast:bull:white", bring: [["Wine", 1]],
        short: "Wine, for the god: you have none.", text: "" },
    ],
    end: { who: "Poseidon", sub: "the Earth-Shaker, Hippios", text: `You pour the wine out on the water, and the bull lifts its head and bellows, and walks into the sea, and the sea takes it: one moment a white bull, the next a white wave, running away along the shore. On the sand where it stood there's a ring off a bridle, green bronze. Horses, bulls, the sea: they're all one to him.` },
    offstage: "The white bull went back into the sea one night of its own accord, and the fishing villages are still arguing about whose it would have been." },
  { id: "proteus_seals", month: 4, cycle: 3, god: "Proteus", favor: "Poseidon", title: "The old man of the sea", ex: "fishing",
    keepsake: { id: "SealWhisker", name: "Seal's whisker", greek: "thrix phokes", desc: "A whisker from the old man of the sea, caught in your fist when he turned back into himself." },
    steps: [
      { at: "talk", who: "eudora", label: "No fish on the menu, Eudora?", hint: "",
        text: `"There are no fish." Eudora sets down bread and olives. "Not on our coast, not since the new moon. The nets come up empty. The fisherfolk say ask the old man of the sea: Proteus, who knows everything, and sleeps at noon among his seals. But you have to catch him, and hold him, whatever he turns into, till he gives up and answers." She snorts. "Who'd do that?"\n\n(Proteus' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "coast", label: "Seize the old man of the sea, and hold on", hint: "Find the old man of the sea asleep among the seals at noon, on the shore 3 stadia out or more, and hold him through his changes (Thymos).", when: "noon", sprite: "folk:elder:m:#90a8b0",
        arrive: "Seals, a dozen of them, hauled out on the rocks, and among them, asleep, an old man with weed in his beard who smells of the deep sea.", notYet: "Only seals here now. At noon he comes up to sleep among them.", fatigue: 20,
        check: { arete: "Thymos", ex: "bravery", base: 2, bouts: true, fail: "You grab him and he's a lion, then a snake, then running water through your fingers, and you're holding nothing, and a seal is laughing at you from the sea. Tomorrow, at noon. (Energy −20)" }, text: "" },
    ],
    end: { who: "Proteus", sub: "the old man of the sea", text: `You grab him, and he's a lion in your arms, and a snake, and a leopard, and a tree, and running water, and a great boar, and you hold on, and hold on, until he's an old man again, panting. "All right," he says. "The fish? A dolphin died in the bay, Poseidon's darling, and nobody gave it to the sea properly. Bury it at the tide-line, and they'll come back." You do. By evening the nets are heavy. You find you're still holding one of his whiskers.` },
    offstage: "The fish came back to the coast at the month's end. Nobody knows why. Somebody found a dolphin's bones on the beach, washed clean." },

  // ---------------------------------------------------------------- Poseideon
  { id: "hestia_hearth", month: 5, cycle: 2, god: "Hestia", favor: "Hera", title: "The cold hearth", house: "any", ex: "cooking",
    keepsake: { id: "HearthEmber", name: "Hestia's ember", greek: "anthrax", desc: "A coal from the shrine's hearth, carried through the wind, that stays warm in your pack." },
    steps: [
      { at: "talk", who: "house", label: "You look frozen, {hName}", hint: "",
        text: `"Our hearth's out." {hName} says it the way you'd say someone had died. "On the longest night. The first time in my grandmother's memory. You can't strike a new fire for a hearth; it has to come from another, from the shrine's, the village's own, carried. And the wind's been like knives every night." {HHe} looks at the sky. "And we need dry wood to take it."\n\n(Hestia's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "house", label: "Give {hName} dry wood for the hearth", hint: "Bring {hName} 3 wood, dry, to lay the new fire.", bring: [["Wood", 3]],
        short: `"Three good pieces of wood, dry," {hName} says. "Then the fire, from the shrine."`, text: `{hName} lays the wood on the cold hearthstone, just so. "Now the fire. Tonight, from the shrine. I'd go myself, but my hands shake."` },
      { at: "shrine", label: "Carry fire from the shrine's hearth to {hName}", hint: "At night, carry fire from the shrine's hearth to {hName}, through the wind (Kardia).", when: "night",
        notYet: "Fire's carried at night, by custom, when Hestia's flame shows brightest.",
        check: { arete: "Kardia", ex: "cooking", base: 2, fail: "You shelter the coals in a pot, under your cloak, and the wind finds them anyway, and halfway down the street they go grey. Back to the shrine; or tomorrow night." }, text: "" },
    ],
    end: { who: "Hestia", sub: "the hearth", text: `You bend over the pot of coals all the way down the street, with the wind tearing at your cloak, and they're still red when you tip them onto {hName}'s wood. The fire catches. The whole household comes and stands round it and nobody says anything for a while. Next morning you find one coal from the shrine's hearth in your pack, still warm. Hestia has no stories: she keeps the fire, that's all.` },
    offstage: "{hName}'s household borrowed fire from a neighbour's hearth in the end. It's not the same, {hHe} says. It smokes." },
  { id: "eileithyia_cord", month: 5, cycle: 3, god: "Eileithyia", favor: "Hera", title: "The knotted cord", house: "any", ex: "healing",
    keepsake: { id: "LooseCord", name: "The loosened cord", greek: "zone", desc: "A belt-cord, every knot in it untied, that the midwife gave you after the birth." },
    steps: [
      { at: "talk", who: "house", label: "What's the matter, {hName}?", hint: "",
        text: `"The baby won't come." {hName} is grey with sleeplessness. "Two days. The midwife says it's knotted: someone's tied a knot against us somewhere, Hera's anger or a neighbour's, and Eileithyia can't come in to loose the child while there's a knot in the house." {HHe} rubs {hHis} face. "And she wants honey cakes on the altar, for the birth-goddess."\n\n(Eileithyia's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "myrrhine", label: "Give Myrrhine honey for Eileithyia's cakes", hint: "Bring Myrrhine 2 honey, for Eileithyia's cakes.", bring: [["Honey", 2]],
        short: `"Honey cakes for Eileithyia: two honey, and I'll bake them."`, text: `Myrrhine bakes the cakes and sets them on the altar. "Now the knots," she says. "Every one in that house: belts, nets, a braid, a shoelace. Look everywhere."` },
      { at: "talk", who: "house", label: "Find and loose every knot in the house", hint: "Find and untie every knot in {hName}'s house (Ourania).", check: { arete: "Ourania", ex: "perception", base: 1, fail: `Belts, nets, sandal-laces, the bag on the wall, a braid of garlic: you untie them all. The labour goes on. There's one more somewhere. Look again, later.` }, wait: 0, text: "" },
    ],
    end: { who: "Eileithyia", sub: "who loosens", text: `The last one is under the bed: a red thread, tied nine times round a nail. You loose it, and from the next room there's a cry, and then a thinner one. The midwife comes out wiping her hands, a small woman you don't know with a torch in her hand, though it's day. "That was well done," she says, and gives you her own belt-cord, every knot untied, and goes out, and isn't in the street.` },
    offstage: "{hName}'s child was born at the month's end, after five days. Both lived. Nobody found the knot." },

  // ---------------------------------------------------------------- Gamelion
  { id: "hera_wedding", month: 6, cycle: 2, god: "Hera", title: "The wedding month", house: "any", ex: "weaving",
    keepsake: { id: "VeilPin", name: "Bridal veil-pin", greek: "perone", desc: "A long bronze pin with a peacock's eye enamelled on it, from the wedding night." },
    steps: [
      { at: "talk", who: "myrrhine", label: "Is there a wedding coming, Myrrhine?", hint: "",
        text: `"{hName}'s, at the month's end: Gamelion, the month of weddings, when Zeus took Hera." Myrrhine frowns. "And no water for the bride's bath. It has to come from a spring that's never been drunk from by a beast, they say, and ours has. There's one out in the hills, {dist} stadia {dir}. And sesame cake for the guests: nobody's made one."\n\n(Hera's month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FAR },
      { at: "wild", label: "Fill an amphora at the spring", hint: "Fill an amphora at the untouched spring, {dist} stadia {dir}, for {poss_hName} bridal bath.", sprite: "k_spring", after: "k_spring", bring: [["Amphora", 1]], short: "You need an empty amphora to carry the water in.",
        arrive: "A spring in a cleft of the rock, clear and cold, with no tracks round it at all.", text: "You fill the amphora to the neck. It's very heavy." },
      { at: "talk", who: "myrrhine", label: "Give Myrrhine the bath-water and the cake", hint: "Bring Myrrhine the spring water and a sesame wedding cake (cook one).", bring: [["dish_weddingcake", 1]],
        short: `"The water, good. And the wedding cake: sesame and honey, a cook can make it."`, text: `"There," says Myrrhine. "Now all she needs is the procession. Tonight, from the well, with torches. Be there."`, wait: 1 },
      { at: "well", label: "Walk with the wedding torches", hint: "At night, walk with the wedding procession from the well.", when: "night", notYet: "The procession goes at night.", text: "" },
    ],
    end: { who: "Hera", sub: "Teleia, of marriage", text: `Torches, and flutes, and the cart with {hName} and the bride in it, and the whole village singing the wedding-song behind. At the house door the mother of the house meets them with a torch, and beside her, for a moment, a tall veiled woman nobody seems to see, who puts her hand on the bride's head. In the morning you find a pin in the dust of the street, with a peacock's eye on it.` },
    offstage: "{poss_hName} wedding went ahead with well-water and barley cake. Myrrhine says it'll be a quarrelsome marriage. She says that about most of them." },
  { id: "athena_olive", month: 6, cycle: 3, god: "Athena", title: "The sacred olive", ex: "woodworking",
    keepsake: { id: "OliveCutting", name: "Athena's olive leaf", greek: "phyllon elaias", desc: "A silver-backed olive leaf from the grafted tree that never falls." },
    steps: [
      { at: "talk", who: "myrrhine", label: "What's wrong with the olive, Myrrhine?", hint: "",
        text: `The old olive by the shrine, the one the village says Athena planted, has gone black at the tips of every branch. "Blight," Myrrhine says. "It's dying from the crown. There's only one cure the old people know: a cutting from a tree older still, grafted on. There's a wild olive out in the hills, {dist} stadia {dir}, they say was old when the village was a sheepfold."\n\n(Athena's month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FARTHER },
      { at: "wild", label: "Take a cutting from the ancient olive", hint: "Take a cutting from the ancient wild olive, {dist} stadia {dir} (Gnosis).", sprite: "k_olive", after: "k_olive",
        arrive: "On a bare hillside, a wild olive, split and hollow and twisted into knots, still green.",
        check: { arete: "Gnosis", ex: "herbalism", base: 1, fail: "You cut, and the wood's dead inside, and you've wasted it. Look for a better shoot tomorrow." }, text: "You find a green shoot low down, and cut it clean, and wrap it in wet cloth." },
      { at: "shrine", label: "Graft the cutting onto the sacred olive", hint: "Graft the cutting onto the sacred olive by the shrine (Techne).", when: "day",
        check: { arete: "Techne", ex: "woodworking", base: 1, fail: "The cut won't sit true. You bind it anyway, and by evening it's wilted. You kept a second shoot: tomorrow." }, text: "" },
    ],
    end: { who: "Athena", sub: "who gave the olive", text: `You split the old branch and set the shoot into it, and bind it with bast and seal it with wax, and it takes: by evening there's a new leaf on it. An owl comes and sits in the tree at dusk, by daylight, which owls don't, and looks at you with grey eyes. Next morning there's a single leaf on the shrine step, silver on its back.` },
    offstage: "The sacred olive lost its crown to the blight, but it put out new shoots from the root at the month's end. Myrrhine says that's how olives are. They don't die." },

  // ---------------------------------------------------------------- Anthesterion
  { id: "asclepius_snake", month: 7, cycle: 2, god: "Asclepius", favor: "Apollo", title: "The healer's snake", house: "elder", ex: "divination",
    keepsake: { id: "SerpentRing", name: "Serpent ring", greek: "drakon", desc: "A little bronze ring shaped like a snake eating its tail, left by your head when you woke at the healing spring." },
    steps: [
      { at: "talk", who: "house", label: "How is {eName}'s leg, {hName}?", hint: "",
        text: `"Worse." {hName} pulls back the curtain: {eName} on the bed, a leg wrapped in bandages that smell bad. "A cut from a sickle, at harvest. It won't close. The herb-women have tried everything." {HHe} lowers {hHis} voice. "Myrrhine says go to Asclepius: sleep at a healing spring, and the god sends a dream, and the dream's the cure. But {eName} can't walk, and I can't leave {eHim}."\n\n(Asclepius' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "myrrhine", label: "Ask Myrrhine where to sleep for a dream", hint: "Bring Myrrhine honey and laurel for the god, and ask where to sleep for his dream.", bring: [["Honey", 1], ["Laurel", 2]],
        short: `"An offering first: honey, and two sprigs of laurel, his father's tree."`, text: `Myrrhine burns the laurel and pours the honey. "There's a spring out {dist} stadia {dir}, where the snakes come to drink. Sleep by it, at night. Don't be afraid of the snakes."`, far: FAR },
      { at: "wild", label: "Lie down by the spring, and sleep", hint: "Sleep by the healing spring, {dist} stadia {dir}, at night, and dream (Pneuma).", when: "night", sprite: "k_spring", after: "k_spring",
        arrive: "A spring among rocks, and in the moonlight, something long and dark sliding away into the grass.", notYet: "You must sleep here at night.",
        check: { arete: "Pneuma", ex: "divination", base: 1, fail: "You sleep, and dream only of your own field, and wake stiff and cold. Another night." }, text: "" },
    ],
    end: { who: "Asclepius", sub: "the healer, in a dream", text: `You dream of a bearded man leaning on a staff with a snake wound round it, who sits by your head and talks to you like a doctor: willow bark, and honey on the wound, and let the air at it, and cut away what's dead. When you wake, a snake is lying warm along your arm, and slides off into the grass, and where its head was there's a bronze ring. You tell {hName}. A month later {eName} walks to the shrine.` },
    offstage: "{eName}'s leg healed in the end, or nearly. {EHe} walks with a stick, and says the gods are slow." },
  { id: "dionysus_anthesteria", month: 7, cycle: 3, god: "Dionysus", title: "Ghosts at the Anthesteria", ex: "soulsense", names: { shade: ["Kleon", "Ariston", "Philaios", "Eumelos", "Dorkis", "Melitta"] },
    keepsake: { id: "ChousJug", name: "The little wine-jug", greek: "chous", desc: "A child's wine-jug from the Day of Jugs, that the shade left on its own grave." },
    steps: [
      { at: "talk", who: "eudora", label: "Why is there pitch on your door, Eudora?", hint: "",
        text: `"It's Anthesterion." Eudora is painting pitch on the doorposts. "The days of the jugs and the pots, when the new wine's opened and the dead come up to drink it. The pitch keeps them out. Mostly." She stops. "One's not been kept out. At night, by the well, a shade that won't go down when the feast's over. Nobody knows who."\n\n(Dionysus' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "well", label: "Speak with the shade by the well", hint: "At night, by the well, ask the shade who it is and what it wants (Pneuma).", when: "night", sprite: "folk:adult:m:#8090a8",
        notYet: "Shades walk at night.", check: { arete: "Pneuma", ex: "soulsense", base: 1, fail: "It looks through you, and murmurs, and you can't make it out. Try again another night." },
        text: `"{shade}," it whispers, at last. "I lived here. Nobody pours for me. My grave's out {dist} stadia {dir}, all grown over. Every year at the feast I come to drink, and there's nothing in the cup."`, far: FAR },
      { at: "wild", label: "Pour milk and honey on {poss_shade} grave", hint: "Find {poss_shade} grave, {dist} stadia {dir}, clear it, and pour milk and honey for the dead.", sprite: "k_stele_over", after: "k_stele_tended", bring: [["Milk", 1], ["Honey", 1]],
        short: "Milk and honey, for the dead: you have not got both.", arrive: "A stele, fallen and grown over with thistles. You can just make out the name: {shade}.", text: "" },
    ],
    end: { who: "Dionysus", sub: "lord of the jugs, and of the dead who drink", text: `You set the stele up, and clear the thistles, and pour the milk and the honey into the earth. "Out of doors, spirits," you say, the old words: "it's no longer Anthesteria." In the village that night there's no shade by the well, and in the morning there's a little painted wine-jug on the grave, the kind children are given on the Day of Jugs, with a vine and a laughing god on it.` },
    offstage: "The shade by the well went down at the month's end, with nobody to help it. Eudora still paints the pitch on her door." },

  // ---------------------------------------------------------------- Elaphebolion
  { id: "hades_stranger", month: 8, cycle: 2, god: "Hades", title: "The unburied stranger", ex: "mining", names: { stranger: ["Ktesias", "Melanthios", "Arkas", "Thoon", "Peirithos", "Iasos"] },
    keepsake: { id: "CharonObol", name: "Charon's obol", greek: "obolos", desc: "A coin you put in a dead man's mouth, that came back to you the next morning. Plouton, the rich one: the wealth under the earth is his." },
    steps: [
      { at: "talk", who: "eudora", label: "You look like you haven't slept, Eudora", hint: "",
        text: `"I haven't." Eudora sits down. "A man lodged here last month, {stranger}, a traveller, quiet. He went up into the hills to look at the old workings and never came back. Owed me for six nights." She pulls her shawl round. "Now every night, after the lamps are out, someone knocks on the door. Three times. And there's nobody there. He wants burying. They do."\n\n(Hades' month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FARTHER },
      { at: "wild", label: "Bury {stranger}, with the ferryman's coin", hint: "Find {poss_stranger} body, {dist} stadia {dir}, and give him burial: an old coin for Charon, and wine poured.", sprite: "k_bones", after: "k_grave", bring: [["OldCoin", 1], ["Wine", 1]],
        short: "For burial: an old coin, for the ferryman, and wine to pour. You haven't both.", trail: "k_scorch", trailWords: "Crows going up from the scrub ahead, and coming down, in one place.",
        arrive: "In a gully below the old workings: what the crows left of a man, and his travelling cloak.", text: `You scrape a grave with your hands and a stick, and lay him in it, and put the coin in his mouth for the ferryman, and pour the wine, and cover him. It takes the afternoon. When you stand up the gully is very quiet. (Then tell Myrrhine, to say the words.)`, fatigue: 20 },
      { at: "talk", who: "myrrhine", label: "Tell Myrrhine of {stranger}", hint: "Tell Myrrhine, so she says the words for {stranger}.", text: "" },
    ],
    end: { who: "Hades", sub: "Plouton, who keeps the dead", text: `Myrrhine says the words, and cuts a lock of her own hair for him, a stranger, and that night nobody knocks on Eudora's door. You dream of a dark hall, and a man on a black throne, stern, not cruel, who nods to you once, the way a king nods to a man who's paid his debt. In the morning the obol you put in {poss_stranger} mouth is in your hand. Hades is fair: he gives back what isn't his.` },
    offstage: "Shepherds found {poss_stranger} bones at the month's end and buried them where they lay. The knocking on Eudora's door stopped. She never got her six nights." },
  { id: "hecate_supper", month: 8, cycle: 3, god: "Hecate", title: "The crossroads supper", house: "any", ex: "ritual",
    keepsake: { id: "HecateKey", name: "Hecate's key", greek: "kleis", desc: "A long bronze key, the kind temple-keepers carry, left on the crossroads stone where you set her supper." },
    steps: [
      { at: "talk", who: "house", label: "Bad dreams, {hName}?", hint: "",
        text: `"Not dreams." {hName} looks behind {hHim}. "Every night something comes to our door. I hear it walk: one foot soft, one clanging, like bronze. It talks through the door in my mother's voice." {HHe} shivers. "Myrrhine says it's an Empousa, one of Hecate's. Only Hecate sends them away. You leave her supper at a crossroads, at the dark of the moon, and you don't look back."\n\n(Hecate's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "myrrhine", label: "Ask Myrrhine about Hecate's supper", hint: "Cook Hecate's supper and show it to Myrrhine.", bring: [["dish_hecate", 1]],
        short: `"Hecate's supper," Myrrhine says. "A cook knows it: cakes, eggs, a little cheese. Bring it me first; I'll bless it."`,
        text: `Myrrhine sprinkles the supper with water and a pinch of barley. "There's a crossroads out {dist} stadia {dir}, with a herm. At night: three roads meet there, and she's the goddess of three ways. Set it down, and walk home, and whatever you hear behind you, don't turn round."`, far: FAR, give: "dish_hecate" },
      { at: "wild", label: "Set down Hecate's supper, and walk away", hint: "At night, at the crossroads {dist} stadia {dir}, set down Hecate's supper and walk away without looking back (Thymos).", when: "night", sprite: "herm", after: "herm", bring: [["dish_hecate", 1]],
        short: "You've no supper for the goddess.", arrive: "Three tracks meet here, and a herm stands where they cross. The air is very still.", notYet: "Hecate eats at night.",
        check: { arete: "Thymos", ex: "bravery", base: 1, lose: true, fail: "You set the supper down and walk, and behind you dogs begin to howl, and something calls your name in your mother's voice, and you turn. There's nothing there. The supper's gone. You'll need another, and another night. (Hecate's supper lost)" }, text: "" },
    ],
    end: { who: "Hecate", sub: "of the three ways", text: `You set the supper down and walk. Behind you dogs begin to howl, and torches flare, three of them, and a woman's voice says something in a language older than Greek, and something answers with a clang like a bronze foot, and runs, and the howling goes after it. You don't turn round. In the morning the crossroads is bare, except for a bronze key lying on the herm's base. {hName} slept all night.` },
    offstage: "The thing at {poss_hName} door went away at the dark of the moon, by itself. {HHe} still sleeps with a lamp lit." },

  // ---------------------------------------------------------------- Mounichion
  { id: "hermes_herald", month: 9, cycle: 2, god: "Hermes", title: "The herald's staff", ex: "networking", names: { herald: ["Talthybios", "Eurybates", "Medon", "Peisenor", "Kopreus"] },
    keepsake: { id: "HeraldRibbon", name: "Herald's ribbon", greek: "tainia keryka", desc: "A white ribbon from the dead herald's staff, that the king gave you to carry." },
    steps: [
      { at: "talk", who: "eudora", label: "Who's sick upstairs, Eudora?", hint: "",
        text: `"A herald, {herald}. Was." Eudora wipes her eyes. "Fever. Gone this morning. He had a message for the king of {city}, sealed, he kept saying, it can't wait, it can't wait." She puts a wax-sealed tablet on the table, and a staff with two snakes on it. "Nobody hurts a herald, with that staff. Somebody has to take it. {dist} stadia {dir}."\n\n(Hermes' month: a thread to follow, if you like. Your quests (O) keep track.)`, city: true },
      { at: "hall", label: "Give the king {poss_herald} message", hint: "Carry {poss_herald} sealed message to the king of {city}, {dist} stadia {dir}.", text: "" },
    ],
    end: { who: "The king", sub: "the herald's message delivered", text: `The king breaks the seal, and reads, and his face changes. Whatever it was, it mattered: he sends men running. Then he asks how {herald} died, and when you tell him he's quiet a long while. He ties the white ribbon from the staff round your wrist. "You carried it as well as he would. Hermes saw." That night, on the road home, a young man with a broad hat walks beside you a little way, and says it was well done, and is gone at the next turning.` },
    offstage: "Somebody else carried the herald's message to {city} at the month's end. Too late, they say, for whatever it was." },
  { id: "dioskouroi_beacon", month: 9, cycle: 3, god: "The Dioskouroi", favor: "Zeus", title: "The twins' fire", ex: "meteorology", names: { sailor: ["Nausikles", "Euphemos", "Pontonoos", "Halie", "Thoas"] },
    keepsake: { id: "TwinStars", name: "The twins' stars", greek: "asteres", desc: "Two little bronze stars on a thong, given by a sailor you brought in through the storm." },
    steps: [
      { at: "talk", who: "eudora", label: "Who are you watching the sky for, Eudora?", hint: "",
        text: `"My sister's boy, {sailor}. He went out in a trading boat, first voyage of the season, and the weather's turning." Eudora looks west. "When it's black, the boats can't find the harbour mouth. The old people used to light a beacon on the headland, for the twins, Kastor and Polydeukes, who look after sailors. Nobody does now."\n\n(The Twins' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "eudora", label: "Tell Eudora you'll light the beacon", hint: "Bring 5 wood and a torch, for a beacon on the headland.", bring: [["Wood", 5], ["Torch", 1]],
        short: `"Five good wood for the beacon, and a torch to light it," says Eudora. "Any headland on the coast that looks west, three stadia out or more."`, text: `Eudora grips your hands. "Tonight. The storm's coming tonight."` },
      { at: "coast", label: "Light the beacon on the headland", hint: "At night, on the shore 3 stadia out or more, light the beacon for the boats (Kardia).", when: "night", sprite: "v_woodpile", after: "k_beacon0", keep: "k_ashes",
        arrive: "A spit of rock into the sea, and the wind already rising.", notYet: "The beacon is lit at night.", fatigue: 15,
        check: { arete: "Kardia", ex: "meteorology", base: 1, fail: "The rain comes sideways and the fire won't take. You crouch over it till your hands are raw. Another night. (Energy −15)" }, text: "" },
    ],
    end: { who: "The Dioskouroi", sub: "Kastor and Polydeukes, the twins", text: `The beacon catches and roars, and the rain hisses on it. Out on the black water, very small, a light answers: no, two lights, blue, burning at the masthead where no lamp is, the twins' fire. The boat comes in under them and grounds on the shingle. {sailor} jumps down, soaked, laughing, and hugs you, and later sends you two little bronze stars on a thong.` },
    offstage: "{poss_sailor} boat came in at the month's end, battered, with half its cargo over the side. He was lucky, Eudora says. Lucky." },

  // ---------------------------------------------------------------- Thargelion
  { id: "ares_champion", month: 10, cycle: 2, god: "Ares", title: "The champion's challenge", ex: "spear", names: { champ: ["Orsilochos", "Lykomedes", "Agapenor", "Mnasyllos", "Thersandros"] },
    keepsake: { id: "HorsehairCrest", name: "Horsehair crest", greek: "lophos", desc: "The crest off a champion's helmet, given you when he lowered his spear." },
    steps: [
      { at: "talk", who: "lykos", label: "What's all the shouting about, Lykos?", hint: "",
        text: `"{champ}." Lykos spits. "From the hamlet over the hill: big, and proud, and Ares' man. He's claimed our upland grazing, and says he'll fight any one of us for it, at the boundary stone, {dist} stadia {dir}. Three bouts, shield to shield. Our young men are all looking at their feet."\n\n(Ares' month: a thread to follow, if you like. Your quests (O) keep track.)`, far: FAR },
      { at: "wild", label: "Fight {champ} at the boundary stone", hint: "Meet {champ} at the boundary stone, {dist} stadia {dir}, by day, and fight him: three bouts (Thymos).", when: "day", sprite: "folk:adult:m:#a04030",
        arrive: "A man as big as a door, waiting at the boundary stone with a spear and shield, and half his hamlet behind him.", notYet: "He fights by daylight, with people to see.",
        check: { arete: "Thymos", ex: "spear", base: 2, bouts: true, hurt: 3, fail: `{champ} puts you down twice, and his hamlet cheers. "Come back when you've grown," he says. You will: tomorrow. (Vitality −3)` }, text: "" },
    ],
    end: { who: "Ares", sub: "who loves a fight", text: `Three bouts, shield to shield, by the boundary stone, with both villages shouting. He's stronger; you're quicker. When he goes down the second time he lies there laughing, and gets up, and lowers his spear. "The grazing's yours." He cuts the horsehair crest off his helmet and gives it you. On the boundary stone, after, someone has left a spearhead, still warm, as if from a forge. Nobody saw who.` },
    offstage: "The young men of the village went out together at the month's end, a dozen of them, and {champ} laughed and let them have the grazing. They're very proud." },
  { id: "apollo_scapegoat", month: 10, cycle: 3, god: "Apollo", title: "The scapegoat", ex: "archery",
    keepsake: { id: "LaurelLeaf", name: "Golden laurel leaf", greek: "daphne", desc: "A laurel leaf of beaten gold, left in your hand by the beggar at the boundary." },
    steps: [
      { at: "talk", who: "myrrhine", label: "Who's the beggar in the stocks, Myrrhine?", hint: "",
        text: `"The pharmakos." Myrrhine doesn't look at him. "At the Thargelia the village drives out its bad luck in a man: someone poor, someone ugly. They beat him with squill and fig-branches and run him out past the boundary. It's always done." She looks at him then. "They mean to do it hard this year. The harvest was poor. He's very frightened." A pause. "It can be done the gentle way. Figs to eat, and squill only waved, not struck. If someone brought them, and led him."\n\n(Apollo's month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "myrrhine", label: "Give Myrrhine figs and squill for the pharmakos", hint: "Bring Myrrhine 2 figs and 1 squill, for the gentle way.", bring: [["Figs", 2], ["Squill", 1]],
        short: `"Two figs for him to eat, and squill to wave. Squill grows on the dry hills by the sea."`, text: `Myrrhine nods. "Then you'll lead him out, by day, past the boundary: the way to the south. Out a few stadia, where nobody follows, and let him go."`, far: [2, 2] },
      { at: "wild", label: "Let the pharmakos go", hint: "By day, lead the pharmakos out {dist} stadia {dir}, past the boundary, and let him go.", sprite: "folk:elder:m:#a09078", when: "day",
        arrive: "The beggar has walked behind you all the way, eating his figs, silent.", text: "" },
    ],
    end: { who: "Apollo", sub: "Phoibos, the bright one, who purifies", text: `At the edge of the cleared land you turn to tell him he's free, and he's standing straight, and he's not old, and the rags are bright as noon. "Every year they drive me out," Apollo says. "Every year I let them. Some years someone gives me figs." He puts a leaf of gold in your hand and goes off south, toward Delos, and the bad luck goes with him.` },
    offstage: "The pharmakos was beaten out of the village at the Thargelia, the old way. Nobody saw where he went. The luck was no better after." },

  // ---------------------------------------------------------------- Skirophorion (and the year's reckoning)
  { id: "zeus_bouphonia", month: 11, cycle: 2, god: "Zeus", title: "The ox-murder", ex: "heavy",
    keepsake: { id: "AxeBlade", name: "The axe's edge", greek: "pelekys", desc: "A sliver off the bronze axe that was tried for murder and thrown in the sea." },
    steps: [
      { at: "talk", who: "myrrhine", label: "Is the Dipolieia this month, Myrrhine?", hint: "",
        text: `"It is, and it's a strange one." Myrrhine counts on her fingers. "Barley and wheat on Zeus' altar. The oxen are driven round it, and the one that eats the god's grain is struck down, and the man who struck runs away. Then there's a trial: who killed the ox? And the axe is found guilty, and thrown into the sea." She sighs. "But there's no grain for the altar. And nobody to speak at the trial."\n\n(Zeus' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "talk", who: "myrrhine", label: "Give Myrrhine barley and wheat for Zeus' altar", hint: "Bring Myrrhine 3 barley and 3 wheat for Zeus' altar.", bring: [["Barley", 3], ["Wheat", 3]],
        short: `"Three barley and three wheat, for the altar: the god's share before anyone's."`, text: `"Good. Tomorrow, the ox. Then the trial, at the shrine. You'll speak."`, wait: 1 },
      { at: "shrine", label: "Speak at the trial of the axe", hint: "Speak at the trial at the shrine, by day: find the axe guilty (Logos).", when: "day",
        check: { arete: "Logos", ex: "oratory", base: 1, fail: "You blame the water-carriers, who blame the knife-sharpeners, who blame the man who swung, who blames the axe, and somehow it ends with everyone blaming you. Tomorrow they'll try again." }, text: `The water-carriers blame the whetters, the whetters blame the striker, the striker blames the knife, the knife blames the axe, and the axe says nothing, so you find it guilty. The village cheers. Now: throw it in the sea.`, give: "" },
      { at: "coast", label: "Throw the guilty axe into the sea", hint: "Carry the guilty axe to the shore, 3 stadia out or more, and throw it into the sea.", text: "" },
    ],
    end: { who: "Zeus", sub: "Polieus, of the city", text: `You swing the axe round your head and let it go, and it turns over and over and goes into the sea with hardly a splash. The sky is very clear. Far up, an eagle. When you look down a sliver of bronze is lying at your feet, as if the axe had left something to say it was sorry.` },
    offstage: "The Dipolieia went ahead with no trial: they just killed the ox and ate it. The old people were horrified. The young people liked the meat." },
  { id: "zeus_ktesios", month: 11, cycle: 3, god: "Zeus Ktesios", favor: "Zeus", title: "The house-snake", ex: "mercantile",
    keepsake: { id: "KtesiosJar", name: "Little jar of Zeus Ktesios", greek: "kadiskos", desc: "A little two-handled jar, sealed with wool, that the house-snake slept curled round." },
    steps: [
      { at: "hearth", label: "Look at the snake coiled by your stores", hint: "", sprite: "k_snake",
        text: `A brown snake, thick as your wrist, coiled among your jars, watching you with its gold eyes. It doesn't move when you come close. Old people say a snake in the storeroom is Zeus Ktesios himself, the god of what you have, come to keep it: honour him and the house is rich; kill him and the stores rot.\n\n(Zeus' month: a thread to follow, if you like. Your quests (O) keep track.)` },
      { at: "hearth", label: "Set out the god's jar for the house-snake", hint: "Set out Zeus Ktesios' jar for the house-snake: an amphora, with olive oil and a little of everything (honey, figs) in it.", sprite: "k_snake", bring: [["Amphora", 1], ["OliveOil", 1], ["Honey", 1], ["Figs", 1]],
        short: "The god's jar: an amphora, with olive oil, honey and figs in it. You're short of something.", text: "You fill the jar and wreathe its handles with wool, and set it in the corner by the stores. The snake watches. Give it a few nights.", wait: 2 },
      { at: "hearth", label: "Look at the god's jar", hint: "Wait a few nights, then look at the god's jar.", sprite: "k_snake", text: "" },
    ],
    end: { who: "Zeus Ktesios", sub: "of the storeroom", text: `The snake is curled round the jar, asleep, and the jar is heavier than when you set it down, though nothing's been added. When you reach for it the snake opens one gold eye and lets you. In your sleep the next night a voice like weather says: what's kept well, keeps. And the snake's gone, and the little jar is in your pack, sealed with wool.` },
    offstage: "The snake left your storeroom at the month's end, and you never set out the god's jar. Nothing rotted. Nothing much grew, either." },
];

export const kitDef = (id: string) => KIT.find((k) => k.id === id);
/** Expertise → keepsake that lends it a level, while carried. */
export const KEEP_EX: Record<string, string> = Object.fromEntries(KIT.map((k) => [k.ex, k.keepsake.id]));

/** The Expertises the keepsakes lend, by name (for their descriptions). */
export const KIT_EX_NAMES: Record<string, string> = {
  flattery: "Flattery", music: "Music", survival: "Wilderness Survival", husbandry: "Animal Husbandry", herbalism: "Herbalism", farming: "Farming",
  armorsmith: "Armor Crafting", sprint: "Sprint", horse: "Horsemanship", fishing: "Fishing", cooking: "Cooking", healing: "Healing Care",
  weaving: "Weaving", woodworking: "Woodworking", divination: "Divination", soulsense: "Soul Sense", mining: "Mining", ritual: "Ritual",
  networking: "Networking", meteorology: "Meteorology", spear: "Spear Combat", archery: "Archery", heavy: "Heavy Weapons", mercantile: "Mercantile",
};
const possN = (n: string) => (n.endsWith("s") ? `${n}'` : `${n}'s`);
/** A thread's words with its {vars} put in ({poss_x}: x's). */
export function kitFill(s: string, V: Record<string, string | number>): string {
  return s.replace(/\{(poss_)?([A-Za-z]+)\}/g, (m, p: string | undefined, k: string) => (V[k] === undefined ? m : p ? possN(String(V[k])) : String(V[k])));
}
/** How many of a thing ("seed": any seed) the pack holds. */
export function kitCount(G: GameState, id: string): number {
  if (id === "seed") return G.data.slots.reduce((n, s) => n + (s && s.id.startsWith("seed_") ? s.qty : 0), 0);
  if (id === "meal") return G.data.slots.reduce((n, s) => n + (s && ITEMS[s.id]?.kind === "meal" ? s.qty : 0), 0); // any cooked dish
  return G.count(id);
}
/** Of "A|B", the one there's enough of (or the first). */
export function kitPick(G: GameState, ids: string, n: number): string {
  const all = ids.split("|").flatMap((id) => id === "meal" ? [...new Set(G.data.slots.filter((s) => s && ITEMS[s.id]?.kind === "meal").map((s) => s!.id)), "meal"] : [id]); // "meal": the dishes you're carrying
  return all.find((id) => id !== "meal" && kitCount(G, id) >= n) ?? all[0];
}
export const kitHas = (G: GameState, st: KitStep) => (st.bring ?? []).every(([ids, n]) => kitCount(G, kitPick(G, ids, n)) >= n);
/** The journal's words for a step: its hint, and what you have of what it wants. */
export function kitHint(k: KitDef, stage: number, V: Record<string, string | number>, G: GameState): string {
  const st = k.steps[stage]; if (!st) return "";
  const nice: Record<string, string> = { meal: "a cooked meal", dish_hecate: "Hecate's supper", dish_weddingcake: "wedding cake", OldCoin: "old coin", OliveOil: "olive oil", SaffronCloth: "saffron" };
  const have = (st.bring ?? []).map(([ids, n]) => { const id = ids.split("|")[0]; return `${nice[id] ?? id.toLowerCase()} ${Math.min(n, kitCount(G, kitPick(G, ids, n)))} of ${n}`; });
  return kitFill(st.hint, V) + (have.length && !kitHas(G, st) ? ` (you have ${have.join(", ")})` : "");
}
