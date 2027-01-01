/**
 * Tiresias of Thebes: an old blind seer who has come to sit out his long life on your farm.
 * He asks small things of you, and each one happens to lead you a little further into the world:
 * the well and the field, the goats, the gods' hours, the village, the wild, the dark, the water and the dead.
 */
import { ITEMS, seedId } from "./data";
import type { GameState } from "./state";

/** What a step needs to know: how often a thing has happened since he asked. */
export interface TirCtx { got: (ev: string) => number; G: GameState }
export interface TirStep {
  title: string;
  /** What he says when he asks. {where} is filled with directions, for the steps that send you somewhere. */
  ask: string;
  /** Plainly, how it's done: shown in parentheses and in the journal. */
  how: string;
  /** Done yet? And how far along, in a few words. */
  check: (c: TirCtx) => [boolean, string];
  /** What handing it over takes from you, if anything. */
  take?: (G: GameState) => void;
  /** The words for handing it over. */
  give?: string;
  thanks: string;
  /** Give the reward; say what it was. */
  reward: (G: GameState) => string;
  /** Something he tells you as he asks (what you'll need to know to do it): its words, after the asking. */
  teach?: (G: GameState) => string;
  /** A place he sends you to, fixed when he asks. */
  anchor?: "tirShrine" | "tirGrave" | "cave";
}

const have = (G: GameState, id: string, n = 1): [boolean, string] => [G.count(id) >= n, `you carry ${Math.min(G.count(id), n)} of ${n} ${ITEMS[id].name.toLowerCase()}`];
const times = (c: TirCtx, ev: string, n: number, what: string): [boolean, string] => [c.got(ev) >= n, `${what}: ${Math.min(c.got(ev), n)} of ${n}`];
const items = (G: GameState, list: [string, number][]) => list.map(([id, n]) => { G.addOrDrop(id, n); return `${n} ${ITEMS[id].name.toLowerCase()}`; }).join(", ");
const silver = (G: GameState, n: number) => { G.data.silver += n; return `${n} silver`; };
const favor = (G: GameState, god: string, n: number) => { G.addFavor(god, n); return `${god} +${n}`; };

export const TIRESIAS: TirStep[] = [
  {
    title: "A cup of water",
    ask: `"My throat is dust from the road, and I cannot see your well. Would you draw me a cup?"`,
    how: "Hold the water jar (1–0) and press Space at the well to fill it, then come back and speak to him (E).",
    check: ({ G }) => [G.count("jar") > 0 && G.data.jarWater > 0, G.data.jarWater > 0 ? "your jar has water in it" : "your jar is empty"],
    take: (G) => { G.data.jarWater--; },
    give: "Pour him a cup from your jar",
    thanks: `He drinks it slowly, the whole cup. "Cold. Deep-drawn. A good well is the first blessing of a house, and you have one. Hesiod would approve."`,
    reward: (G) => items(G, [["Plum", 3]]),
  },
  {
    title: "The smell of the season",
    ask: `"I know the year by its smells now. Bring me something growing, so I know where we are in it. Flowers, if any are out."`,
    how: "Wildflowers grow around the farm: pick them by hand (E or Space with nothing useful in hand), or cut them with the sickle.",
    teach: (G) => {
      if (G.lore("wildflowers") >= 1) return "";
      G.learnTo("wildflowers", 1);
      return `He smiles at your silence. "You don't know what to look for? Low, in the grass, where the ground is open to the sun: chamomile, mallow, clover, little heads of white and pink and yellow, thickest in spring and still about in summer. Pick by the stem, close to the ground. You'll find them about the farm." (Lore: Wildflowers, Basics. Press K for what you know.)`;
    },
    check: ({ G }) => have(G, "Flowers"),
    take: (G) => { G.removeItem("Flowers", 1); },
    give: "Put the flowers in his hands",
    thanks: `He holds them to his face. "Ah. So that is the month. I'd lost count somewhere on the road." He tucks one behind his ear, and looks very pleased with himself.`,
    reward: (G) => silver(G, 5),
  },
  {
    title: "Seed in the furrow",
    ask: `"A farm that is not sown is only a house with a view. Break three squares of ground, and if the season allows it, put a seed in one."`,
    how: "Hold the hoe and press Space on bare ground to till it. Hold seeds and press Space on tilled soil to sow, then water it with the jar. (In winter, nothing will grow: tilling is enough.)",
    check: ({ got, G }) => {
      const winter = G.month.season === "Winter";
      const done = got("till") >= 3 && (winter || got("sow") >= 1);
      return [done, `tilled ${Math.min(got("till"), 3)} of 3${winter ? "" : `, sown ${Math.min(got("sow"), 1)} of 1`}`];
    },
    thanks: `He listens to the hoe's work in the distance as if it were music. "Good. Water them each day, and sow in the god's own hour if you can: Demeter's, for grain. Things sown in their hour grow finer."`,
    reward: (G) => items(G, [[seedId("Mint"), 3]]),
  },
  {
    title: "The goats' complaint",
    ask: `"Your goats talk all day. They say they are underfed, but goats always say that. Bring me a little milk, and we'll know if they're lying."`,
    how: "Pet each goat (E), keep the manger full of fiber or wild oats and the trough full of water. A goat that ate and drank last night can be milked (E) today.",
    check: ({ G }) => have(G, "Milk"),
    take: (G) => { G.removeItem("Milk", 1); },
    give: "Give him the milk",
    thanks: `"Warm. They were lying, then: they're fed well enough." He drinks. "Keep them content and they'll give twice as much. A goat is a moody thing, like a god."`,
    reward: (G) => items(G, [["Honey", 1], ["Oats", 6]]),
  },
  {
    title: "The names of things",
    ask: `"Athena took my eyes, and in return she let me understand what I could no longer see. You still have your eyes. Use them: study two things closely, and tell me what you learn."`,
    how: "Look at a plant, a creature or a stone and press Q to study it (a Gnosis roll, once per kind per day). What you learn goes in your lore book (K), and the more you know, the more you get from it.",
    check: (c) => times(c, "study", 2, "things studied"),
    thanks: `"And? No, don't tell me. I can hear it in your voice: you know it better now. Knowing a thing is half of using it well."`,
    reward: (G) => `${favor(G, "Athena", 1)}, ${silver(G, 6)}`,
  },
  {
    title: "Hands that make",
    ask: `"A carpenter lived on this farm once. I can smell the old shavings in the hut. Build yourself a workbench, and let it be a working house again."`,
    how: "Press C to craft. A workbench takes wood and stone (the axe fells trees, the mattock breaks stone). Hold it and click to set it down on your land, then press E at it to make chests, fences, a kiln, a loom, a press, a forge, a boat.",
    check: (c) => times(c, "place:Workbench", 1, "workbench set down"),
    thanks: `He runs his hands along the new wood. "Square. Well joined. Hephaestus limps, they say, but his hands are true. Yours too."`,
    reward: (G) => items(G, [["Wood", 10], ["Fiber", 6]]),
  },
  {
    title: "The hours of the gods",
    ask: `"Each hour of the day belongs to one of the Twelve. You should know whose hour you are working in. Pray at your household altar, and make an offering to some god, any god, of something that is theirs."`,
    how: "The altar is inside your hut (E). Pray to one god a day; every few days of prayer they notice you. To offer, hold something that belongs to a god (grain to Demeter, grapes or wine to Dionysus, wood or meat to Zeus) and use the altar. F shows the gods, and how you stand with each.",
    check: ({ got }) => [got("pray") >= 1 && got("offer") >= 1, `prayed ${Math.min(got("pray"), 1)} of 1, offered ${Math.min(got("offer"), 1)} of 1`],
    thanks: `"I smelled the smoke. The gods are not so different from the rest of us: they like to be remembered, and they like to be fed."`,
    reward: (G) => `${favor(G, "Zeus", 1)} (for taking in a stranger), ${items(G, [["Torch", 2]])}`,
  },
  {
    title: "A greeting to the village",
    ask: `"There's a priestess in the village below, I'm told. Myrrhine. Take her my greeting. Tell her the old man from Thebes is sitting under your olive tree, and is in no hurry to leave it."`,
    how: "The road south leads to the village. Find Myrrhine, the priestess, and talk to her (E).",
    check: (c) => times(c, "greet:myrrhine", 1, "greeting given"),
    thanks: `"She laughed? Good. Priests who can laugh are the only ones worth listening to. Talk with your neighbors every day, and bring them small gifts: they'll warm to you."`,
    reward: (G) => silver(G, 10),
  },
  {
    title: "A neighbor's need",
    ask: `"Neighbors are a farmer's wealth, Hesiod says, more than his barns. Ask one of them what they need, and see that they get it."`,
    how: "In the village, ask a villager if they need anything. They may want goods brought or a parcel carried. Your journal (J) keeps your promises.",
    check: (c) => times(c, "request", 1, "requests fulfilled"),
    thanks: `"Word travels even to a blind man under a tree. They speak well of you down there. Keep it so."`,
    reward: (G) => `${silver(G, 12)}, ${items(G, [["Cornel", 3]])}`,
  },
  {
    title: "A land not your own",
    ask: `"East of your fence the land changes as you walk: forest, hills, marsh, plains. I walked them all once, in my seven lifetimes. Go out until you stand in a land that is not like this one, and come and tell me of it."`,
    how: "Walk off the east edge of the farm into the wild. Each new stretch of country may be a different land. Mind the hour: night is dangerous out there. A campfire (12 fiber, 4 stone) lets you sleep out.",
    check: (c) => times(c, "foreign", 1, "other lands seen"),
    thanks: `"I can smell it on you: resin, or salt, or marsh mud. The world is wide, and every part of it is some god's. Learn whose, and walk carefully."`,
    reward: (G) => `${items(G, [["Torch", 2], ["Meat", 2]])}`,
  },
  /* (Dec 27, George: "What the birds say", the omen task, is gone: you can't go and find an omen yourself. TIR_OMEN_STEP is where it stood, for old saves.) */
  {
    title: "Meat for an old man",
    ask: `"I have eaten your plums and drunk your milk, and I am grateful. But a man of my age remembers meat. Hunt something for me."`,
    how: "Click with the spear to thrust (it reaches far). Hold the button to aim and release to throw it, then go and fetch it. Each blow burns Fire Essence: strike, then let it rekindle. The bow works too. Deer are Artemis': give her a share at an altar.",
    check: ({ G }) => have(G, "Meat"),
    take: (G) => { G.removeItem("Meat", 1); },
    give: "Give him the meat",
    thanks: `He eats it with enormous satisfaction. "Seven lifetimes, and nothing has ever beaten roast meat. Not even prophecy."`,
    reward: (G) => silver(G, 15),
  },
  {
    title: "A rumor run to ground",
    ask: `"Village people talk of far places they have never seen. Half of what they say is true. Find out which half: ask one of them for a rumor, and go and see."`,
    how: "Ask a villager for rumors of lands they've heard of. Your journal (J) keeps the directions. The land will be what they said when you get there.",
    check: (c) => times(c, "rumor", 1, "rumors found true"),
    thanks: `"True, was it? Then remember who told you, and tell them so: people like to be believed."`,
    reward: (G) => `${silver(G, 10)}, ${items(G, [["Thyme", 3]])}`,
  },
  {
    title: "The god in the country",
    ask: `"Out in the wild there are shrines with nobody to visit them but their keepers. I smelled one on the wind years ago, {where}. Go there and talk with whoever keeps it."`,
    how: "Find the shrine and speak to its priest or priestess: they will tell you what their god loves and hates, how you stand, and what the god would have of you.",
    check: (c) => times(c, "shrineKeeper", 1, "shrine keepers spoken with"),
    thanks: `"Keepers of shrines are lonely people. They'll have told you more than you asked. Remember it: a god's favor drifts back to nothing if it isn't tended."`,
    reward: (G) => `${silver(G, 12)}, ${items(G, [["Flowers", 4]])}`,
    anchor: "tirShrine",
  },
  {
    title: "Into the dark",
    ask: `"There is a cave out there, {where}. Caves are the mouths of the earth. Go in, and bring me back the feel of the dark."`,
    how: "Carry a torch (crafted with C) or a lamp, or every action in the dark is at -3. Press E at the cave mouth to go in.",
    check: (c) => times(c, "cave", 1, "caves entered"),
    thanks: `"Cold, wasn't it, and the sound wrong? I live in that dark always, and it's not so bad. But you should come home from it."`,
    reward: (G) => items(G, [["Torch", 3], ["Copper", 1]]),
    anchor: "cave",
  },
  {
    title: "The old places",
    ask: `"Every land out there keeps one old place: a fallen tower, a lightning-struck oak, a wreck on the shore, a den. People leave things in such places, and things wait in them. Go and take something from one."`,
    how: "Each stretch of the wild has a landmark (its name shows where you are). Things to find there come back each season; some have a cache to search, a lookout to climb or a dry bed to dig. Some have dangers of their own.",
    check: (c) => times(c, "landmark", 1, "landmarks searched"),
    thanks: `"And it didn't bite you. Good. Old places remember who has been there before."`,
    reward: (G) => `${silver(G, 15)}, ${items(G, [["Fiber", 6], ["Stone", 4]])}`,
  },
  {
    title: "Across the water",
    ask: `"I crossed many rivers in my years and never once learned to swim. Row a boat from one land into the next, and tell me if it is easier than walking."`,
    how: "Boats are rare where the shallows meet the shore; or build one at your workbench and set it in the water. Get in (E), row in strokes with the move keys, and row off the edge along a river or coast to carry it with you. (A sailing ship, built at the workbench too, carries everyone and runs fast on the open sea.)",
    check: (c) => times(c, "boatmap", 1, "lands crossed by boat"),
    thanks: `"Easier, until it isn't. Poseidon gives and he takes. But a river is a road that carries you, and that is something."`,
    reward: (G) => `${favor(G, "Poseidon", 1)}, ${silver(G, 15)}`,
  },
  {
    title: "A stranger at the gate",
    ask: `"You took me in without asking who I was. That is xenia, and Zeus watches it. Now there will be other strangers: when one comes to the village inn, feed them."`,
    how: "Strangers come to the village inn every so often. Talk to one and offer them food. Some strangers are more than they seem.",
    check: (c) => times(c, "host", 1, "strangers fed"),
    thanks: `"Was it a god? It might have been. That is the point: you can never be sure, so you must be kind to all of them."`,
    reward: (G) => `${favor(G, "Zeus", 1)}, ${silver(G, 15)}`,
  },
  {
    title: "Where three roads meet",
    ask: `"I met a man once at a place where three roads meet. He went on to his father's death and his mother's bed, and I told him so, and he did not thank me. Crossroads are Hecate's at night. Leave her a supper at one, and do not look back."`,
    how: "Wild tracks sometimes cross, and a herm stands at every crossroads: a stone for Hermes by day. At night, hold some food (honey, meat, milk, mint) and leave it at the herm. The dead walk at crossroads at night.",
    check: (c) => times(c, "hecate", 1, "suppers left for Hecate"),
    thanks: `"You didn't look back? Good. Hecate keeps the keys of the doors between things. It's well to have her on your side."`,
    reward: (G) => `${favor(G, "Hecate", 1)}, ${items(G, [["Torch", 2], ["Honey", 1]])}`,
  },
  {
    title: "The asphodel",
    ask: `"I have outlived seven generations of Thebes. All of them are below now. There is a graveyard {where}: I smell the asphodel from here. Go at night and pour something out for them, for the ones I outlived."`,
    how: "The dead take their offerings only in the dark. At the graveyard, by night, hold honey, milk, wine or meat and pour it for the dead (E).",
    check: (c) => times(c, "graveOffer", 1, "offerings poured for the dead"),
    thanks: `He is quiet a long time. "They drank it. I heard them." He turns his blind face toward you. "You have walked the whole round of the world for me now: well and field, gods and neighbors, the wild, the dark, the water and the dead. Here is what I see for you. Your days will be many, and hard, and good. Sow in your season. Keep your guests. And when you go below at last, they will know your name there."`,
    reward: (G) => {
      const before = G.data.aretai.Pneuma ?? 3;
      G.data.aretai.Pneuma = Math.min(8, before + 1);
      return `${G.data.aretai.Pneuma > before ? "Pneuma +1 (you see a little of what he sees)" : "his blessing"}, ${favor(G, "Hades", 1)}, ${items(G, [["OwlFeather", 1]])}`;
    },
    anchor: "tirGrave",
  },
];

/** What he says when you come near, by how things stand. */
export const TIR_CALLS = {
  first: ["Who's there? Light feet. Young.", "Is this your farm? Then I'm your guest.", "Come here, come here. I don't bite. Not anymore."],
  ask: ["You there! A moment for an old man?", "I hear you. Come, I have something to ask.", "Ah, you. Sit a moment."],
  ready: ["I can smell what you've brought. Come!", "Is that you? You've done it, haven't you?", "Come, tell me."],
  waiting: ["Enough for today. Come tomorrow.", "Tomorrow. Old men tire.", "Let an old man doze."],
  idle: [
    "Work is no disgrace. Idleness is.", "Sow naked, plough naked, reap naked, Hesiod says. Ha!", "The cranes will cry when it's time to plough.",
    "The goats are arguing again.", "Rain tomorrow, I think. Or not.", "A bad neighbor is a curse.", "I was a woman once, for seven years. Don't ask.",
    "The bees are busy. Good.", "Zeus sees everything. So do I, in my way.", "Mind the hour. Every hour has its god.", "Mm.", "...",
  ],
  night: ["The dark is the same to me.", "Go to bed. The dead walk.", "Owls. Athena's birds."],
  rain: ["Wet as a frog.", "Zeus is weeping again.", "Athena's olive keeps an old man dry. Mostly.", "Good for your fields, this."],
  done: ["Seven lifetimes, and this is the best seat I've had.", "You see more than you did.", "Listen to the bees.", "Sow in your season."],
};

/** His counsel after the course is done: a glimpse of tomorrow's sky. */
export const TIR_WEATHER: Record<string, string> = {
  clear: "Tomorrow the sky will be clean as a washed bowl.",
  cloudy: "Tomorrow clouds, heavy but holding.",
  rain: "Tomorrow, rain. Don't water your fields.",
  mist: "Tomorrow, mist at dawn, thick as wool.",
  wind: "Tomorrow, wind. Mind your fires.",
};

/**
 * (Dec 27, George) The stories Tiresias knew (Jan 1: he no longer tells them; Aesop tells fables instead. They remain in the Mythologos and as the tales a parent tells a child): the old myths, all from before the war at Troy, told as
 * by a man who has lived through seven lifetimes of them. The war hasn't happened; a few of them feel it coming.
 */
/** Where the omen task stood in the list before it was taken out (state.ts migrate moves old saves past it). */
export const TIR_OMEN_STEP = 10;

export const TIR_STORIES: { title: string; text: string }[] = [
  { title: "Fire in a fennel stalk", text: "Zeus hid fire from men, so we would eat our meat raw and shiver. Prometheus climbed to the sun, lit the pith of a fennel stalk, and carried it down smouldering. That's why a fennel stalk still holds a coal so well. He's chained on a mountain for it now, and an eagle eats his liver every day. Remember him when you light your hearth." },
  { title: "The ox at Mekone", text: "When gods and men first sat down to share a meal, Prometheus cut up the ox. He wrapped the meat in the ugly stomach and the bones in shining fat, and let Zeus choose. Zeus chose the fat. So now we eat the meat, and the gods get the smoke of the bones. Zeus knew, mind you. He chose it so he'd have a reason to be angry." },
  { title: "Pandora's jar", text: "To pay us back for the fire, the gods made a woman, and every one of them gave her a gift. They called her Pandora, All-Gifts, and gave her a sealed jar. She lifted the lid. Out flew sickness and toil and the old age I know so well. Only Hope stayed inside, under the rim. Some say that's a kindness. Some say it's the cruellest part." },
  { title: "Stones over the shoulder", text: "Zeus drowned the world once. Deucalion and Pyrrha floated nine days in a chest and came to rest on Parnassus, the only people left alive. The goddess there told them to throw their mother's bones behind them. They worked out she meant the stones of the earth. Every stone he threw stood up a man, and every stone she threw stood up a woman. So be gentle with the stones in your field. They're cousins." },
  { title: "Phaethon", text: "Phaethon begged his father the Sun to let him drive the sun's chariot for one day. The horses felt a boy's hands on the reins and bolted. They scorched Libya into sand and burned the Aethiopians black. Zeus struck him down with a thunderbolt into the river Eridanos. His sisters wept on the bank until they turned into poplars, and their tears hardened into amber." },
  { title: "Six pomegranate seeds", text: "Hades took Persephone down into the earth while she was picking flowers. Her mother Demeter searched the world with torches, and while she grieved nothing grew. Zeus had to give the girl back. But she had eaten six pomegranate seeds below, so every year she goes down again for a season. That's winter, and it's why your field rests. Demeter is still mourning." },
  { title: "The boy with the plough", text: "When Demeter wandered in her grief, the king of Eleusis took her in, though he didn't know who she was. To thank his house she taught his son Triptolemus to yoke oxen, sow grain and reap it. Then she sent him over the whole world in a chariot drawn by winged serpents, teaching it to everyone. You plough your field the way he taught." },
  { title: "Hermes and the cattle", text: "Hermes was born at dawn. By noon he had climbed out of his cradle, and by evening he had stolen fifty of Apollo's cattle. He drove them backwards so the tracks pointed the wrong way, and wore sandals of twigs. Then he went home and lay in his swaddling like a baby. Apollo was furious, until Hermes played him the lyre he'd made from a tortoise shell. Apollo traded him the cattle for it, and they've been friends ever since." },
  { title: "The olive for Athens", text: "Poseidon and Athena both wanted the city that would be called Athens. Poseidon struck the rock of the citadel with his trident, and salt water sprang up. Athena planted an olive tree. The people chose the olive, because you can't drink the sea. Poseidon flooded their plain for it. Gods are bad losers. You'll have noticed." },
  { title: "Arachne", text: "There was a girl in Lydia named Arachne who wove better than anyone living. She said she wove better than Athena too. Athena came disguised as an old woman and warned her, and Arachne said it again. So they wove against each other. Arachne's cloth was perfect, and it showed the gods' shameful loves. Athena tore it to pieces and turned her into a spider. She's still weaving. Look in the corner of your barn." },
  { title: "Niobe's tears", text: "Niobe of Thebes had seven sons and seven daughters, and she boasted that this made her greater than Leto, who had only two. Leto's two were Apollo and Artemis. They came with their bows. Niobe wept so long she turned into a rock on Mount Sipylos, and the water still runs down it. I knew her. Thebes was a very quiet city afterward." },
  { title: "Daphne", text: "Apollo mocked Eros' little bow. So Eros shot him with a golden arrow, so he would love the nymph Daphne, and shot her with a lead one, so she would hate him. He chased her, and as his hand touched her she cried out to her father the river. She became a laurel tree under Apollo's fingers. He wears its leaves still. Being loved by a god is rarely good for anyone." },
  { title: "Marsyas and the pipes", text: "Athena made the double pipes, then threw them away because playing them puffed out her cheeks. The satyr Marsyas picked them up and became so good that he challenged Apollo to a contest. Apollo played the lyre upside down and sang at the same time, which you can't do with pipes. Marsyas lost. What Apollo did to him I won't tell you before supper." },
  { title: "Midas", text: "King Midas of Phrygia found the satyr Silenus drunk in his rose garden and was kind to him. Dionysus offered him any wish, and Midas wished that everything he touched would turn to gold. Then his bread turned to gold, and his wine. He washed the gift off in the river Pactolus, and there's gold in its sand to this day. He learned nothing, though. Later he told Apollo his music was dull, and Apollo gave him donkey's ears." },
  { title: "Tantalus", text: "Tantalus was a son of Zeus, and he ate at the gods' own table. He stole their nectar to share with his friends, and then he served them a dish no man should ever cook, to test whether they could tell. Now he stands in a pool below the earth. When he bends to drink, the water drains away, and when he reaches for the fruit above him, the wind lifts the branch. Mind what you serve your guests." },
  { title: "Sisyphus", text: "Sisyphus of Corinth was the cleverest man who ever lived. When Death came for him, he chained Death up, and for a while nobody anywhere could die. Ares had to come and free him. Then Sisyphus told his wife not to bury him properly, and talked Hades into letting him go back up to complain about it. He died of old age in the end. Now he rolls a stone up a hill, and it rolls back down, forever. Cleverness only gets you so far." },
  { title: "Io and the hundred eyes", text: "Zeus loved Io, a priestess of Hera, and turned her into a white heifer to hide her from his wife. Hera knew at once. She asked for the heifer as a gift and set hundred-eyed Argos to watch her. Hermes played Argos to sleep and killed him, and Hera put his eyes in her peacock's tail. Then she sent a gadfly to chase Io over the whole earth. The sea she swam across is still called the Ionian." },
  { title: "Europa and the bull", text: "Europa was playing by the sea at Tyre when a white bull came and knelt for her, gentle as a lamb. She climbed on its back. It walked into the sea and swam all the way to Crete, and on the shore it was Zeus. Her father sent her brothers to find her and told them not to come home without her. They never came home. One of them was Cadmus, who founded my city." },
  { title: "The dragon's teeth", text: "Cadmus followed a cow to where she lay down, and that's where he built Thebes. First he killed the serpent of Ares that guarded the spring. Athena told him to sow its teeth, and armed men sprang up out of the furrows. He threw a stone among them, and they killed each other until only five were left. Those five were the first Thebans. One of them was my ancestor, so you're sharing your farm with a serpent's tooth." },
  { title: "Actaeon", text: "Actaeon was a hunter, a grandson of Cadmus. One hot day he came on Artemis bathing in a spring with her nymphs. She didn't say a word. She splashed water in his face, and he became a stag. His own fifty hounds ran him down, and he couldn't call them off. Afterwards they searched the woods for their master, howling. Don't go looking at what's sacred." },
  { title: "Semele", text: "Semele, Cadmus' daughter, was carrying Zeus' child. Hera, disguised as her old nurse, told her to make him prove he was really a god. So she made Zeus swear to grant her a wish, and asked to see him as he truly is. He came as lightning, and she burned. Zeus took the unborn child from the ashes and sewed it into his thigh until it was ready. That child was Dionysus, born twice, the son of a Theban woman." },
  { title: "Pentheus", text: "When Dionysus came home to Thebes, his cousin Pentheus was king, and he wouldn't have the new god. Old Cadmus and I put on fawnskins and ivy and went to dance. Pentheus laughed at us. He went up the mountain to spy on the women's rites, and his own mother tore him apart, thinking he was a lion. I warned him. You can't go against a god, and you can't go against what you are." },
  { title: "Narcissus", text: "A nymph brought me her baby son and asked whether he would live to be old. I said, 'If he never knows himself.' Everyone thought it was nonsense. He grew into the most beautiful boy in Boeotia, and he scorned everyone who loved him, even Echo, until there was nothing left of her but her voice. One day he looked into a still pool and fell in love with the face he saw there. He wasted away beside it, and a white flower grew where he lay." },
  { title: "The two snakes", text: "When I was young, I found two snakes mating on Mount Kyllene and struck them with my stick. I became a woman. I lived seven years as one, and married, and had children. Then I found the same two snakes and struck them again, and I was a man. That's why Zeus and Hera asked me which of us gets more pleasure from love. I answered honestly. It's always a mistake." },
  { title: "The Sphinx", text: "When I was already old, the Sphinx sat on a rock outside Thebes and asked everyone who passed the same riddle: what goes on four feet in the morning, two at noon, and three in the evening? Those who couldn't answer, she ate. A young man from Corinth answered it: a man, who crawls, then walks, then leans on a stick. She threw herself off the rock. He was clever, Oedipus. He could see everything except himself. I told him the rest later, and he didn't thank me." },
  { title: "Perseus and the Gorgon", text: "Perseus was sent to bring back the head of Medusa, whose look turns men to stone. First he found the three Gray Sisters, who share one eye and one tooth between them. He snatched the eye as they passed it and wouldn't give it back until they told him the way. With Hermes' sandals and Athena's polished shield he cut off her head without looking at her. Pegasus sprang from her neck." },
  { title: "Bellerophon", text: "Bellerophon tamed Pegasus with a golden bridle Athena gave him in a dream. On the horse he killed the Chimera, which had a lion's head, a goat's body and a serpent for a tail. Then he beat the Amazons and the Solymoi. After all that, he thought he might as well fly up to Olympus. Zeus sent a gadfly to sting the horse, and Bellerophon fell. He wandered lame and alone for the rest of his life. Pegasus went on up without him." },
  { title: "Wings of wax", text: "Daedalus built King Minos his labyrinth, and Minos would never let him leave Crete. So he made wings of feathers and wax for himself and his son Icarus. He told the boy not to fly too low, where the sea spray would soak the feathers, and not too high, where the sun would melt the wax. Icarus flew high anyway, because that's what boys are for. The sea where he fell is named after him." },
  { title: "Ariadne's thread", text: "Every nine years Athens sent seven youths and seven maidens to Crete, to the Minotaur in the labyrinth. Theseus went as one of them. Minos' daughter Ariadne gave him a ball of thread, and he unwound it behind him, killed the beast in the dark, and followed the thread back out. On the way home he forgot to change his black sail for a white one. His father saw the black sail from the cliff and threw himself into the sea." },
  { title: "Snakes in the cradle", text: "This one I saw. Alcmene of Thebes had twin baby boys, one by her husband and one by Zeus. Hera sent two snakes into their room at night. One boy screamed. The other took a snake in each fist and strangled them, laughing. Amphitryon sent for me, and I told him what that baby would do: the labors, the monsters, the giants. They called him Heracles, the glory of Hera. She never forgave the name." },
  { title: "The stables of Augeas", text: "King Augeas of Elis had three thousand cattle, and nobody had cleaned their stables in thirty years. Heracles was told to do it in one day. He didn't pick up a shovel. He knocked holes in the walls and turned two rivers through the yard, and the water did the work by sundown. Then Augeas refused to pay him. Think of that the next time you muck out your goats." },
  { title: "The Clashing Rocks", text: "When the Argo sailed for the Golden Fleece, it had to pass the Clashing Rocks, which slam together on anything that goes between them. The blind king Phineus told Jason to send a dove through first. The rocks clipped its tail feathers. As they drew apart again, the heroes rowed with everything they had, and the rocks only nipped the stern ornament. After that the rocks stood still forever. Listen to blind men. We know things." },
  { title: "Atalanta's race", text: "Atalanta could outrun any man, and she said she would only marry the one who beat her. Those who lost were put to death. Hippomenes prayed to Aphrodite and got three golden apples. Each time Atalanta drew ahead, he rolled one across her path, and each time she stopped to pick it up. He won by a step. Then they forgot to thank Aphrodite, and she had them turned into lions." },
  { title: "Meleager's log", text: "When Meleager was born, the Fates told his mother he would live only until a certain log in the fire burned away. She snatched it out and hid it in a chest. He grew up to lead the hunt for the Calydonian boar, and he gave the boar's hide to Atalanta. His uncles were angry, there was a quarrel, and he killed them. His mother was their sister. She took the log out of the chest and put it back on the fire." },
  { title: "Orpheus looks back", text: "Orpheus sang so beautifully that trees pulled up their roots to follow him. When his wife Eurydice died of a snakebite, he went down to the dead and sang for Hades and Persephone until they wept. They let her follow him back up, on one condition: that he not look behind him until they reached the light. He was almost there. He couldn't hear her footsteps. He looked." },
  { title: "Pelops' race", text: "King Oenomaus of Pisa challenged every man who wanted his daughter to a chariot race, and killed every one he caught. Pelops bribed the king's charioteer, Myrtilus, to swap the linchpins of the king's wheels for wax. The wheels came off, and the king died in the wreck. Then, instead of paying Myrtilus, Pelops threw him into the sea, and Myrtilus cursed his house as he fell. Atreus' sons in Mycenae are Pelops' grandsons. Agamemnon and Menelaus are grown men now. I wonder what the curse is waiting for." },
  { title: "The jug that wouldn't empty", text: "Zeus and Hermes went walking in Phrygia dressed as beggars, and a thousand houses shut their doors on them. Only an old couple, Baucis and Philemon, let them in and gave them everything they had. Then the wine jug kept filling itself, and the old pair understood who their guests were. The gods flooded the valley and turned the cottage into a temple. When the two of them died, on the same day as they'd asked, they became an oak and a linden standing side by side. Keep that in mind when a stranger comes to your door. I did." },
  { title: "Halcyon days", text: "King Ceyx drowned at sea, and his wife Alcyone saw his body washed up on the shore. She threw herself into the waves after him. The gods took pity and turned them both into kingfishers. Every winter, for seven days, while the kingfisher sits on her nest on the water, her father Aeolus keeps the winds still. Sailors call them the halcyon days. They're the only safe week at sea all winter." },
  { title: "The swan's eggs", text: "Zeus came to Leda of Sparta as a swan, and she laid two eggs. From them came the twins Castor and Polydeuces, and two girls, Clytemnestra and Helen. Helen is a grown woman now, in Sparta, and they say she's the most beautiful mortal there has ever been. Every king in Hellas came courting her, and her father made them all swear to defend whoever won her. I don't like what I see when I think of her. I try not to think of her." },
  { title: "The apple at the wedding", text: "The sea-goddess Thetis was married to a mortal, Peleus, and every god came to the wedding but one. Strife wasn't invited, so she rolled a golden apple among the guests with 'To the fairest' written on it. Hera, Athena and Aphrodite all reached for it at once. Zeus very wisely refused to judge between them. Somebody will have to, one day. Pray to all the gods it isn't you." },
  { title: "The ivory girl", text: "Pygmalion of Cyprus wanted nothing to do with women, so he carved one out of ivory instead, more beautiful than any living woman. Then he fell in love with her. He dressed her, brought her shells and flowers, and at Aphrodite's festival he prayed for a wife like his statue. When he got home and kissed her, the ivory was warm. Aphrodite has a sense of humor, as gods go." },
  { title: "Lycaon", text: "King Lycaon of Arcadia doubted that the stranger at his table was really Zeus. To test him, he served him a dish of human flesh. Zeus overturned the table, burned down the hall with lightning, and turned Lycaon into a wolf. He still has the same grey hair and the same savage eyes. Some say this is why Zeus sent the flood. On the mountain there, they say a man who tastes that meal becomes a wolf for nine years." },
  { title: "Endymion's sleep", text: "The Moon fell in love with Endymion, a shepherd boy on Mount Latmos, and came down to him every night while he slept. She couldn't bear to watch him grow old. So Zeus granted him sleep without end and youth without end. He's still lying on the mountain, as beautiful as ever, and she still visits him. He's never once been awake to see her. I'm not sure who got the better of it." },
  { title: "The cicada", text: "The Dawn fell in love with Tithonus, a prince of Troy, and asked Zeus to make him immortal. She forgot to ask that he stay young. So he lived on and on, and shrank, and withered, until he couldn't lift his limbs and could only chirp. She shut him in a room, and in the end he became a cicada. When you hear them in the summer heat, that's Tithonus. I have some sympathy for him." },
];
