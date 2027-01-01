// The Mythologos (Dec 31, George): an encyclopedia of the game's world, opened from the title screen, for anyone who
// wants to read about the setting, the gods, the denizens, the plants and beasts, the places, the feasts and the tales.
// Short articles by category. Most are drawn from the game's own data (the lore book, the gods, the feasts, the citadels
// and isles, Tiresias' stories); the world's own articles are written here.
import { LORE, type LoreDef } from "./lore";
import { WHEEL, TERRAINS, MONTHS, ITEMS } from "./data";
import { BOONS, CURRENCY_DESC, CURRENCIES, OFFER_PATRON, CHTHONIC } from "./gods";
import { ARETAI_PLAIN, ESSENCE_PLAIN } from "./creation";
import { FESTIVALS } from "./festivals";
import { CITADELS, ISLES } from "./sites";
import { TIR_STORIES } from "./tiresias";

export interface MythArticle { title: string; sub?: string; text: string }
export interface MythCategory { name: string; blurb: string; articles: MythArticle[] }

/** The world itself: the age, the poem, the wheel, the measures of life and the customs everyone keeps. */
const WORLD: MythArticle[] = [
  { title: "The Age of Heroes", sub: "when the game is set", text:
    "Works & Days is set in the Age of Heroes, in the generation before the Trojan War: the late Bronze Age of the Greek mainland and the islands, when great citadels ringed with walls of enormous stones stood at Mycenae, Tiryns, Pylos and Thebes, and their kings kept palaces of painted halls and storerooms full of oil and grain.\n\nThis is the world of the old songs. Herakles labors for King Eurystheus of Tiryns; the Argonauts have sailed from Iolkos; the house of Atreus at Mycenae is already cursed; Minos rules Crete, and in the Labyrinth at Knossos something is fed. Monsters still lair in the far places, and the gods still walk among mortals, in disguise or openly. Troy has not yet fallen. Its war is still to come, and the threads of it are being spun: a golden apple, a judgment, a promise.\n\nYou are not a king or a hero, at least not at first. You are a farmer at the edge of this world, on a small homestead with a village down the road, and the wild beginning a few stadia off." },
  { title: "Hesiod and the Works and Days", sub: "the poem the game is named for", text:
    "Hesiod was a farmer-poet of Askra in Boeotia, under Mount Helikon, where he said the Muses found him tending sheep and gave him a laurel staff and a singer's voice. His poem the Works and Days is addressed to his brother Perses, who had cheated him of his share of their father's land and then wasted it.\n\nIt tells Perses how to live: that there are two kinds of Strife, one that sets men to quarrel and steal, and a good one that sets a man to work when he sees his neighbor's barn full; that the gods have hidden a man's livelihood in the earth, and he must dig it out. Then it goes through the farmer's year by the stars and the birds: plough when the cranes cry overhead going south, harvest when the Pleiades rise, prune before the swallow comes, and do not sail when the Pleiades set into the misty sea.\n\nThe game takes its name, its calendar of signs, and its wayward brother from the poem." },
  { title: "The Four Currencies", sub: "Ambrosia, Kleos, Pathos, Hubris", text:
    `Besides silver and goods, four things are counted in a mortal life, and the gods count them too.\n\n${CURRENCIES.map((c) => `${c}: ${CURRENCY_DESC[c]}`).join("\n\n")}` },
  { title: "The Life Thread", sub: "the Moirai's spinning", text:
    "Every mortal life is a thread. Klotho spins it, Lachesis measures it, and Atropos, who cannot be turned, cuts it. In the game your Life Thread is a count of how many times you may be struck down and come back. A child's thread is long; an old one's is short, and every Life Stage you pass through takes a little of it.\n\nYou can be knocked senseless and wake where you fell, but each time the thread frays. Almost nothing mends it: the golden apples of the Hesperides, which are Hera's, and the burning feather of the Phoenix, which scorches whoever swallows it. When it is spent, your story ends; though if you have children, one of them may take it up." },
  { title: "Xenia", sub: "the law of guest and host", text:
    "Of all the customs of the Greeks the oldest and holiest is xenia, guest-friendship. A stranger at the door is fed and given a place by the fire before anyone asks his name or business; a guest does not rob or shame the house that takes him in; and the bond made over a shared meal passes down to the children of both houses.\n\nZeus Xenios watches over it. Strangers may be gods in disguise, as the old stories warn, and a suppliant who sits at the hearth with an olive branch is under Zeus' own protection. To turn one away is a slight the gods remember. The whole sorrow of Troy, the songs say, began with a guest who stole his host's wife." },
  { title: "The Calendar", sub: "months, seasons and the moon", text:
    `The year is reckoned in the months of Athens, beginning at midsummer: ${MONTHS.map((m) => `${m.name} (${m.season.toLowerCase()})`).join(", ")}. A month runs from new moon to new moon, twenty-nine or thirty days, and the Greek day begins at dusk, so the night before a feast already belongs to it.\n\nThe farmer's year is read in the sky as much as on the calendar: the rising of the Pleiades for harvest, the Dog Star for the worst of the summer heat, the cranes going over for ploughing, the swallow for spring. The first of each month, Noumenia, is kept for the household gods; the last night of the month belongs to Hecate, and the dead walk near the crossroads.` },
  { title: "Stadia, Silver and Gold", sub: "the game's measures", text:
    "Distance in the wild is counted in stadia. A stadion was the length of the footrace at Olympia, about two hundred paces; in the game, each stretch of country from one edge of the land you can see to the next counts as one. People tell you where things lie as so many stadia east and north of their own homes, and your journal keeps them from your farm.\n\nMoney is weighed silver, counted in coins, with gold for great sums. Before coinage, which comes later, wealth was cattle, bronze, cloth and oil, and a man's worth was told in oxen: a bronze tripod might be worth twelve, a skilled woman four. Kings' treasuries were storerooms." },
  { title: "Citadels and Kings", sub: "the palaces of the Bronze Age", text:
    "The great powers of this age are the citadels: hilltop palaces behind walls so huge that later Greeks said only the Cyclopes could have raised them. Each is ruled by a king, a wanax, from a hall with a round hearth at its heart, and served by scribes, priests, craftsmen and soldiers. Their storerooms hold oil, wine and grain in great jars, and their treasuries hold gold.\n\nNot every citadel still stands as it was. Some thrive. Some have fallen to brigands, or to a beast that lairs in the hall, or to their own unquiet dead. A citadel's king may take you as a guest, hear your petition, or set you a task, and what holds a fallen one may be driven out." },
  { title: "Oracles, Omens and Signs", sub: "how the gods speak", text:
    "The gods speak, but not plainly. At Delphi, at the navel of the world, the Pythia sits on her tripod over a cleft in the rock and answers in the god's words, which are true and seldom simple. Elsewhere the will of heaven is read in the flight of birds, the entrails of the sacrifice, the shape of smoke, thunder on the right hand, a dream sent through the gate of horn.\n\nThe world is full of smaller signs too, and a farmer lives by them: the cranes, the cuckoo, the snail climbing the vine, the cicada shrilling in the heat. In the game, a sign you notice may be studied for the lore book, and an omen read rightly may warn of what tomorrow brings." },
  { title: "The Underworld", sub: "the house of Hades", text:
    "Below the earth lies the realm of Hades and Persephone, where the shades of the dead go: across the river Styx in Charon's boat, past Cerberus at the gate, into the grey fields of asphodel. The dead there are shadows, without memory or strength, who drink blood to speak.\n\nThe dead who are not given their due, unburied or unmourned or wronged, do not rest, and walk the world above as eidola. Some living heroes have gone down into the underworld and come back: Orpheus for his wife, Herakles for the hound. The way down is hard to find and harder to return by, and the price of eating anything there is that you stay." },
];

/**
 * (Dec 31, George) The Cosmic Wheel, as the core rulebook sets it out: each position's title, what it governs, its
 * expertises and the things of the world that belong to it. The god and the land are the game's own.
 */
const WHEEL_CORE: Record<string, { title: string; governs: string; expertises: string; concepts: string }> = {
  Phoenix: { title: "The Beautiful Lover", governs: "charisma, passion, love, beauty", expertises: "inspiration, seduction, agitation, acting, first impressions, distraction, beautification, networking, gossip, inception, divine appeal, legacy creation", concepts: "dawn, pink, love, desire, candles, butterflies, swans, leopards" },
  Kardia: { title: "The Strong Hunter", governs: "strength, endurance, protection, hunting", expertises: "endurance, pain tolerance, heavy weapons, athletics, swimming, climbing, armored defense, distance running, wilderness survival, immovability, shield mastery, burden bearing", concepts: "spring, orange-brown, stone, mountains, childbirth, roots, boars, bears" },
  Oikos: { title: "The Caring Host", governs: "care, community, home, healing", expertises: "hospitality, family leadership, homemaking, farming, animal husbandry, diplomacy, fishing, healing care, peacekeeping, traditions, festivity, genealogy", concepts: "morning, green, soil, growth, home, hearth, food, bees, sheep, cats" },
  Techne: { title: "The Skilled Smith", governs: "craft, skill, building, the forge", expertises: "metallurgy, woodworking, stonemasonry, textile work, pottery, shipbuilding, painting, architecture, jewelry making, tool creation, weaponsmithing, armor crafting", concepts: "summer, yellow, wood, metal, work, tools, oxen, horses, spiders, crows" },
  Metis: { title: "The Cunning Merchant", governs: "cunning, deceit, trade, theft", expertises: "deception, disguise, theft, escape, ambush, hiding, quiet movement, trade, forgery, poison craft, misdirection, confusion", concepts: "midday, teal, fens, tides, swamps, coins, crossroads, cranes, foxes, octopuses, fish" },
  Gnosis: { title: "The Learned Sage", governs: "knowledge, understanding, wisdom, civilization", expertises: "history, medicine, zoology, law, geography, mythic lore, herbalism, natural philosophy, metaphysics, languages, the human heart, the history of art", concepts: "midsummer, blue, the sea, lakes, springs, truth, wisdom, whales, owls" },
  Logos: { title: "The Convincing Judge", governs: "speech, reason, law, judgment", expertises: "writing, oratory, teaching, interrogation, mediation, research, administration, logical deduction, numeracy, rhetoric, memorization, sophistry", concepts: "dusk, indigo, rain, writing, rivers, laws, frogs, snakes, sharks" },
  Ourania: { title: "The Far-Seeing Visionary", governs: "foresight, planning, imagination, vision", expertises: "military strategy, political strategy, tactics, navigation, long-term planning, singing, poetry, musical instruments, pathfinding, logistics, exploration, weather-lore", concepts: "autumn, violet, stars, aurorae, exploration, hawks, beetles" },
  Pneuma: { title: "The Intuitive Priest", governs: "spirit, intuition, divinity, prophecy", expertises: "prayer, ritual, prophecy, the mysteries, purification, sanctification, soul sense, divination, magical resources, dream-lore, magic lore, curses", concepts: "evening, purple, clouds, smoke, prayer, doves, deer" },
  Aiolos: { title: "The Swift Messenger", governs: "swiftness, agility, reaction, buoyancy", expertises: "acrobatics, sprinting, sleight of hand, quick reaction, dance, ambidexterity, fine manipulation, archery, balance, graceful movement, jumping, dodging", concepts: "winter, magenta, wind, roads, travel, sea birds, swallows, dragonflies" },
  Thymos: { title: "The Brave Warrior", governs: "courage, daring, battle, risk", expertises: "sword combat, spear combat, bravery, battle rage, group defense, pain as fuel, boxing, war cries, seamanship, glorification, recovery, relentlessness", concepts: "midnight, crimson, war, wildfire, volcanoes, torches, contests and games, rams, dogs" },
  Kratos: { title: "The Powerful Lord", governs: "power, domination, force, death", expertises: "intimidation, heavy lifting, wrestling, horsemanship, mining, crowd control, command, charging, overpowering, terror, siege, destruction", concepts: "midwinter, red, kingship, storms, lightning, eagles, lions, bulls" },
};
const WHEEL_INTRO: MythArticle[] = [
  { title: "The Cosmic Wheel", sub: "the shape of everything", text:
    "First came the elements. Chaos, the first of the primordial gods, was something like Fire; Gaia formed the Earth; Pontus became the Water; and Ouranos made the space that is Air. These first gods divided the cosmos into its four most basic aspects, and in many ways they are those aspects.\n\nThe four elements flow into one another in a cycle of twelve: the Cosmic Wheel, which the old books call the Dodecatheon. Everything in the cosmos has its place somewhere on it: every action, person, place, creature, object, god and idea. Each position is an Aretē, an excellence (plural Aretai), which measures what a person can do; but each also gathers to itself a time of day and a season, a color, and the animals, places and things of the world that share its nature.\n\nThe wheel is the structure everything else in AEGIS grows from. It loops without end, so that twelve is followed by one again; and its differences are graded, like the colors of a rainbow, rather than black and white." },
  { title: "The Four Elements", sub: "three positions each", text: `Each element holds three positions on the wheel, one after another: Earth has Kardia, Oikos and Techne; Water has Metis, Gnosis and Logos; Air has Ourania, Pneuma and Aiolos; and Fire has Thymos, Kratos, and Phoenix, where the wheel begins again.\n\nThere is magic in three. In the tabletop game, it takes three dice landing on their targets to succeed at anything, and three of one number rolled together is a triad, which always means something special.\n\n${ESSENCE_PLAIN}` },
  { title: "The Twelve-Sided Die", sub: "the wheel in the hand", text: "In play the Cosmic Wheel is the dodecahedron, the twelve-sided die. The ancient Greeks threw knucklebones and drew lots to learn the will of the gods in almost any matter, and in AEGIS the d12 is used the same way: as a means of divination as much as of chance.\n\nSo its numbers are more than higher and lower. Positions opposite each other on the wheel are bound to each other, as rivals or complements; neighbors share something of each other's nature. A roll can be read for what it means as well as for what it scores, and a good storyteller reads it so when it feels right.\n\nIn the game, every check names the Aretē it draws on, rolled on a d12 against your score in it." },
  { title: "Opposites and Neighbors", sub: "how the positions relate", text: "Around the wheel, each position sits across from another, six pairs of opposites each pulling against the other: Phoenix and Logos, Kardia and Ourania, Oikos and Pneuma, Techne and Aiolos, Metis and Thymos, Gnosis and Kratos. The lover faces the judge; the hunter, the visionary; the host, the priest; the smith, the messenger; the merchant, the warrior; the sage, the lord.\n\nNeighbors, on the other hand, shade into one another: the lover's passion runs into the lord's power on one side and the hunter's strength on the other; cunning sits between the smith's skill and the sage's learning. A person, a place or a god is seldom only one position. Most lean toward one and draw on its neighbors, and their weakness is often what lies across the wheel." },
];

/** A god's page: their place on the wheel or below, what they give those they favor, what pleases them, and their feasts. */
const GOD_TEXT: Record<string, string> = {
  Zeus: "King of gods and men, wielder of the thunderbolt, lord of the sky and the weather, of oaths, of kings, and of the law of guest and host. He overthrew his father Kronos and drew lots with his brothers for the world: the sky fell to him, the sea to Poseidon, the dead to Hades.",
  Hera: "Queen of the gods, Zeus' wife and sister, goddess of marriage, of women's lives and of the household. Her sacred animals are the cow and the peacock. She is jealous and proud, and the sorrows of Herakles were her doing; but a house that keeps its hearth has her blessing.",
  Poseidon: "Lord of the sea, the earthshaker, the tamer of horses. His trident raises storms and calms them, and his anger brings earthquake. Sailors and fishermen pray to him; so do horsemen. He contended with Athena for Athens and lost, and gave the world the horse and the bull from the sea.",
  Demeter: "Goddess of grain and the harvest, of the ploughed field and the threshing floor. When Hades carried off her daughter Persephone, Demeter searched the earth and nothing grew; now Persephone spends part of each year below, and those are the months when the fields lie bare.",
  Athena: "Born armed from Zeus' head, goddess of wisdom and of craft, of weaving and the olive, of the citadel and of war fought with a cool head. She gave Athens the olive tree. She favors the clever and the skilled, and stood beside Odysseus, Perseus and Herakles.",
  Apollo: "God of the bow and the lyre, of prophecy, healing and plague, of light and of the Muses. He slew the serpent Python at Delphi and took its oracle for his own. His arrows bring sudden death, and his son Asclepius brought healing to mortals.",
  Artemis: "Apollo's twin, the huntress, mistress of wild things, who roams the mountains and forests with her nymphs. She protects young creatures and women in childbirth, and punishes those who break her laws of the hunt or spy on her: Actaeon, who saw her bathing, was torn apart by his own hounds.",
  Ares: "God of war in its fury and slaughter, son of Zeus and Hera, loved by few of the gods but Aphrodite. His companions are Terror and Fear, and Enyo of the battle-cry. Soldiers swear by him; brigands invoke him; the wise fear him.",
  Aphrodite: "Goddess of love, desire and beauty, born of the sea-foam off Cyprus. No god or mortal is safe from her, save Athena, Artemis and Hestia. Her birds are the dove and the sparrow, her flowers the rose and the myrtle; her son Eros carries the arrows.",
  Hephaestus: "The smith of the gods, lame from his fall when he was thrown from Olympus, who works at his forge under the volcano with the Cyclopes. He made Zeus' thunderbolts, the armor of heroes, golden servants that walk, and the bronze giant Talos who guards Crete.",
  Hermes: "Messenger of the gods, with winged sandals and the herald's staff; god of roads and travelers, of herdsmen, merchants and thieves, of luck and of trickery, who stole Apollo's cattle the day he was born. He leads the souls of the dead down to Hades. Heaps of stones and pillars by the road are his.",
  Dionysus: "God of wine and the vine, of ecstasy, theater and the wild dance; twice-born, from his mother Semele and from Zeus' thigh. His followers are the maenads and satyrs, and his rites free the mind from itself. Those who deny him, like King Pentheus, are destroyed.",
  Hades: "Lord of the dead and of the riches under the earth, Zeus' brother, who drew the underworld by lot. He is not evil, but stern and unbending, and he lets nothing go that is his. People seldom say his name, and call him Plouton, the wealthy one, instead.",
  Hecate: "Goddess of crossroads, of the threshold and the night, of witchcraft, ghosts and the moon's dark. She carried torches to help Demeter search for Persephone. Suppers are left for her at the crossroads on the last night of the month, and the dogs howl when she passes.",
};
function godArticles(): MythArticle[] {
  const gods = [...WHEEL.map((w) => w.god), ...CHTHONIC];
  return gods.map((g) => {
    const w = WHEEL.find((x) => x.god === g);
    const likes = Object.keys(OFFER_PATRON).filter((i) => OFFER_PATRON[i] === g && ITEMS[i]).map((i) => ITEMS[i].name.toLowerCase()).sort().slice(0, 10);
    const feasts = FESTIVALS.filter((f) => f.god === g).map((f) => `${f.name} (${MONTHS[f.month].name} ${f.day})`);
    const parts = [GOD_TEXT[g] ?? ""];
    if (w) parts.push(`On the wheel: ${w.aretai}, position ${w.n}. ${BOONS[g] ? `Favor brings: ${BOONS[g].replace(/\.$/, "")}.` : ""}`);
    else parts.push("One of the powers below, outside the twelve of the wheel.");
    if (likes.length) parts.push(`Offerings that please: ${likes.join(", ")}.`);
    if (feasts.length) parts.push(`Feasts in the village: ${feasts.join(", ")}.`);
    return { title: g, sub: w ? `the ${w.aretai} position` : "below the earth", text: parts.join("\n\n") };
  });
}

/** One of the lore book's entries, written as an article. */
function loreArticle(L: LoreDef): MythArticle {
  const bits = [L.habits];
  const facts = [L.found && L.found !== "—" ? `Found: ${L.found}.` : "", L.season && L.season !== "Always" && L.season !== "—" ? `Season: ${L.season}.` : "", L.patron && L.patron !== "—" ? `Sacred to ${L.patron}.` : "", `Rarity: ${L.rarity}.`].filter(Boolean);
  bits.push(facts.join(" "));
  const uses = [L.mundane && L.mundane !== "—" ? `Uses: ${L.mundane}` : "", L.magical && L.magical !== "—" ? `In the Arts: ${L.magical}` : ""].filter(Boolean);
  if (uses.length) bits.push(uses.join("\n"));
  if (L.full && L.full !== "—") bits.push(L.full);
  return { title: L.name, sub: L.category.toLowerCase(), text: bits.filter(Boolean).join("\n\n").replace(/\.\./g, ".") };
}
const byCat = (cats: string[]) => Object.values(LORE).filter((L) => cats.includes(L.category)).sort((a, b) => a.name.localeCompare(b.name)).map(loreArticle);

/** Every category, built fresh. */
export function buildMythologos(): MythCategory[] {
  const at = (n: number) => WHEEL[(n - 1 + 12) % 12];
  const aretai: MythArticle[] = WHEEL.map((w) => {
    const t = TERRAINS.find((x) => x.aretai === w.aretai), C = WHEEL_CORE[w.aretai], opp = at(w.n + 6), prev = at(w.n - 1), next = at(w.n + 1);
    const plain = (ARETAI_PLAIN[w.aretai] ?? "").replace(/ \((Earth|Water|Air|Fire)\)$/, "");
    return { title: `${w.n}. ${w.aretai}`, sub: `${t ? t.element : ""} · ${C?.title ?? ""}`, text: [
      C ? `${w.aretai} governs ${C.governs}.` : "",
      C ? `Belonging to it: ${C.concepts}.` : "",
      C ? `Its expertises: ${C.expertises}.` : "",
      `In the game: ${plain}${/[.)]$/.test(plain) ? "" : "."} Under ${w.god}${t ? `, whose land is the ${t.name}` : ""}. Favor of the position: ${w.benefit.toLowerCase()}.`,
      `Across the wheel: ${opp.aretai}. Beside it: ${prev.aretai} and ${next.aretai}.`,
    ].filter(Boolean).join("\n\n") };
  });
  const lands: MythArticle[] = TERRAINS.map((t) => {
    const L = LORE[`t${t.n}`] ?? (t.n === 6 ? LORE.deepwater : undefined);
    const god = WHEEL.find((w) => w.aretai === t.aretai)?.god;
    return { title: t.name, sub: `${t.aretai} · ${t.element}`, text: `${L ? L.habits : ""}\n\nLand of ${t.aretai}${god ? ` and of ${god}` : ""}, under ${t.element}.${L && L.full && L.full !== "—" ? `\n\n${L.full}` : ""}`.trim() };
  });
  const places: MythArticle[] = [
    ...CITADELS.map((c) => ({ title: c.name[0].toUpperCase() + c.name.slice(1), sub: `citadel · ${c.god}`, text: `${c.line}${c.king ? `\n\nIts king in the old songs: ${c.king}.` : ""}` })),
    { title: "Delphi", sub: "sanctuary · Apollo", text: "The navel of the world, where two eagles sent by Zeus from the ends of the earth met. Under the Shining Rocks of Parnassus stand Apollo's temple, the omphalos stone, the treasuries the cities have built for their gifts, and the Castalian spring where pilgrims wash. The Pythia gives the god's answers from her tripod over the cleft; before Apollo, the place was Gaia's, and the serpent Python guarded it." },
    { title: "Knossos", sub: "palace · Crete", text: "The great palace of King Minos on Crete: a maze of halls, light-wells and storerooms round a central court, painted with dolphins, lilies and leaping bulls, where youths and maidens vault over the horns. Beneath it, Daedalus built the Labyrinth to hold the Minotaur, the bull-headed son of Minos' queen, and Athens sends seven youths and seven maidens to feed it." },
    ...Object.values(ISLES).flatMap((i) => i.names.filter((n) => !/^a /.test(n)).map((n) => ({ title: n, sub: `isle · ${i.god}`, text: i.line }))),
  ].sort((a, b) => a.title.localeCompare(b.title));
  const feasts: MythArticle[] = FESTIVALS.map((f) => ({ title: f.name, sub: `${MONTHS[f.month].name} ${f.day} · ${f.god}`, text: `${f.desc}\n\n${f.rite}${f.feastWord ? `\n\nBring to the feast: ${f.feastWord}.` : ""}` }));
  return [
    { name: "The Cosmic Wheel", blurb: "The twelve positions everything in the cosmos is ordered by.", articles: [...WHEEL_INTRO, ...aretai] },
    { name: "The World", blurb: "The age, the poem, and the customs everyone keeps.", articles: WORLD },
    { name: "The Gods", blurb: "The Twelve of the wheel, and the powers below.", articles: godArticles() },
    { name: "The Lands", blurb: "The twelve kinds of country, and the sea.", articles: lands },
    { name: "Mythic Creatures", blurb: "Monsters, spirits, nymphs and the dead.", articles: byCat(["Mythic creature", "Warrior", "Liminal place"]) },
    { name: "Beasts", blurb: "The animals of field, forest and sea.", articles: byCat(["Wild animal", "Sea life", "Livestock"]) },
    { name: "Plants", blurb: "Wild herbs and flowers, trees, crops and the vine.", articles: byCat(["Wild plant", "Tree", "Herb", "Flower", "Orchard & vine", "Grain & field crop", "Vegetable"]) },
    { name: "Finds & Signs", blurb: "Stones, relics, and the signs of the seasons.", articles: byCat(["Find", "Mineral", "Sign"]) },
    { name: "Places", blurb: "Citadels, sanctuaries and isles.", articles: places },
    { name: "Feasts", blurb: "The village's festivals through the year.", articles: feasts },
    { name: "Tales", blurb: "Short myths, as old Tiresias tells them.", articles: TIR_STORIES.map((s) => ({ title: s.title, sub: "a tale", text: s.text })) },
  ];
}
