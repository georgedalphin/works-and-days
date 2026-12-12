/**
 * The twelve ready-made lives, after the Core Rules' Starter Character Archetypes (one for each sign of the Wheel), so a
 * new player can begin by choosing a person rather than building one. Each keeps the rules' sign, birthright,
 * training, flaws and doom, gods and gift; but its Aretai are worked out afresh for Works & Days, as a Young Adult (36
 * points, plus the birthright's 1 and the training's 3, 2 and 1):
 *   - one great Arete (8 or 9), the thing this life is for in this game, and two or three good ones beside it that
 *     the game actually leans on for that way of life (the Hunter's Aiolos to range and Thymos to fight; the Bard's
 *     Pneuma, which is music here; the Archer's Ourania, which is the bow's aim here; the Smith's Kratos for the mine);
 *   - nothing below 2, and the everyday Aretai every life uses kept at 3 or more where the game punishes less
 *     (Aiolos is walking pace, Techne is what crafting costs, Oikos is the farm, Thymos is landing a blow);
 *   - each of the four Essences (the sums of three Aretai: Earth, Water, Air, Fire) at 8 or more, so no kind of work
 *     runs dry at once.
 * Their gifts are the rules' where the game has them, else the nearest of ours; Expertises the nearest of ours; a
 * few things to carry worth some 30-40 silver (the skill matters, not the gear). Every one can be changed in the guide.
 */
export interface Hero {
  id: string;
  title: string;
  /** One line for the card. */
  tag: string;
  /** The rules' description, shortened. */
  about: string;
  /** What it's like to play in this game. */
  play: string;
  sign: number; birthright: number; training: number;
  hamartia: string; astheneia: string; moros: string;
  /** Final Aretai for this game, as a Young Adult (Kardia, Oikos, Techne / Metis, Gnosis, Logos / Ourania, Pneuma, Aiolos / Thymos, Kratos, Phoenix). */
  aretai: [number, number, number, number, number, number, number, number, number, number, number, number];
  /** Favor with the gods, the sign's +1 included. */
  favor: Record<string, number>;
  gift: string;
  ex: Record<string, number>;
  /** Wealth / Health / Stealth as the rules give them (birthright included). */
  res: [number, number, number];
  look: { tunic: number; hair: number; skin: number };
  kit: [string, number][];
}

export const HEROES: Hero[] = [
  { id: "actor", title: "The Actor", tag: "A born performer who can wear any face.",
    about: "In the cities theatre is worship as much as entertainment. Revered at the Dionysia, looked down on between festivals, the Actor lends their voice to other minds, and may have lost a little of their own in the bargain.",
    play: "Charm people, win friends fast, and fill the village square with a song or a tale.",
    sign: 0, birthright: 6, training: 0, hamartia: "Glory Hunger", astheneia: "Speech and arrows", moros: "Broken Heart",
    aretai: [3, 3, 3, 4, 2, 4, 2, 5, 3, 3, 2, 9], favor: { Aphrodite: 4, Apollo: 1, Artemis: -2 }, gift: "performance",
    ex: { flattery: 2, music: 1, networking: 1 }, res: [7, 3, 2], look: { tunic: 4, hair: 2, skin: 1 }, kit: [["Mirror", 1], ["Wine", 1]] },
  { id: "hunter", title: "The Hunter", tag: "At home in the wild, uneasy in town.",
    about: "Beyond the walls, where olives give way to scrub and scrub to forest, the Hunter knows the world as it is: indifferent, beautiful and hungry. The city makes them uneasy; the wilderness makes them whole.",
    play: "Track, stalk and shoot; live off the land; walk far without tiring.",
    sign: 1, birthright: 1, training: 1, hamartia: "Wanderlust", astheneia: "Rain and arrows", moros: "Exile",
    aretai: [9, 3, 3, 3, 3, 2, 3, 2, 6, 4, 3, 2], favor: { Artemis: 4, Demeter: 1, Aphrodite: -2 }, gift: "endurance",
    ex: { hunting: 2, survival: 1, archery: 1 }, res: [5, 5, 2], look: { tunic: 3, hair: 0, skin: 2 }, kit: [["bow", 1], ["Arrow", 12], ["Javelin", 1]] },
  { id: "caretaker", title: "The Caretaker", tag: "The warm heart of any household.",
    about: "Healer, housekeeper, innkeeper, midwife: the one who feeds, soothes, mediates and remembers. Their power is quiet but deep. When heroes come home broken, the Caretaker puts them back together.",
    play: "Farm, cook and heal; your meals feed more and strengthen whoever eats them.",
    sign: 2, birthright: 2, training: 2, hamartia: "Ancestral Burden", astheneia: "Meals and blades", moros: "Forbidden Knowledge",
    aretai: [3, 9, 6, 2, 5, 2, 2, 2, 4, 3, 3, 2], favor: { Demeter: 4, Hera: 1, Ares: -2 }, gift: "nourish",
    ex: { healing: 2, farming: 2, cooking: 1 }, res: [6, 4, 2], look: { tunic: 0, hair: 1, skin: 0 }, kit: [["HealerKit", 1], ["Honey", 1]] },
  { id: "smith", title: "The Smith", tag: "Strong hands, a craftsman's eye.",
    about: "Born to a craftsman's workshop and trained at the forge, the Smith thinks with their hands. What others dream of, they make, and what they make may one day outlive them, or undo them.",
    play: "Craft, forge and build; make in hours what takes others a day.",
    sign: 3, birthright: 3, training: 3, hamartia: "Fatal Curiosity", astheneia: "Fire in armor", moros: "Slain by Your Creation",
    aretai: [4, 3, 9, 2, 3, 3, 3, 2, 3, 3, 6, 2], favor: { Hephaestus: 4, Athena: 1, Ares: -2 }, gift: "rapid",
    ex: { weaponsmith: 2, armorsmith: 1, mining: 1 }, res: [5, 5, 2], look: { tunic: 6, hair: 1, skin: 3 }, kit: [["Knife", 1], ["Copper", 5]] },
  { id: "sailor", title: "The Sailor", tag: "A trader of the sea roads, with a nose for profit.",
    about: "Raised among sailing merchants, the Sailor has seen a dozen harbors and trusts none of them. They know what everything is worth, and how to keep what's theirs.",
    play: "Buy low, sell high, and slip away when you must; you start with more silver.",
    sign: 4, birthright: 4, training: 4, hamartia: "Vengeful Persistence", astheneia: "Coin and blades", moros: "Lost Way",
    aretai: [3, 5, 3, 9, 2, 3, 2, 2, 5, 3, 2, 4], favor: { Poseidon: 4, Hermes: 1, Zeus: -2 }, gift: "mercantile",
    ex: { mercantile: 2, fishing: 1, hiding: 1 }, res: [8, 2, 2], look: { tunic: 2, hair: 2, skin: 2 }, kit: [["Waterskin", 1], ["Wine", 2], ["Sandals", 1]] },
  { id: "sage", title: "The Sage", tag: "A scholar who sees how things connect.",
    about: "Brought up among scrolls, the Sage reads the world as a library: every fact a thread, every puzzle a pattern waiting to be seen. They are rarely wrong, and never let anyone forget it.",
    play: "Study everything: plants, beasts and monsters give up their secrets quickly to you.",
    sign: 5, birthright: 5, training: 5, hamartia: "Intellectual Pride", astheneia: "The open sky", moros: "Forbidden Knowledge",
    aretai: [3, 3, 4, 2, 9, 5, 4, 2, 3, 3, 3, 2], favor: { Hera: 4, Athena: 1, Ares: -2 }, gift: "scholar",
    ex: { research: 2, herbalism: 1, legends: 1, zoology: 1 }, res: [7, 3, 2], look: { tunic: 5, hair: 4, skin: 1 }, kit: [["Lamp", 1], ["Mirror", 1]] },
  { id: "diplomat", title: "The Diplomat", tag: "A persuader whose word is binding.",
    about: "City-bred and trained in politics, the Diplomat lives by speech: argument, oath and bargain. Their agreements feel heavier than other people's, and they cannot bear to see the rules broken.",
    play: "Talk your way through: speeches, bargains, and people who keep their word to you.",
    sign: 6, birthright: 6, training: 6, hamartia: "Legal Rigidity", astheneia: "Silence and spears", moros: "Unfair Prosecution",
    aretai: [3, 4, 3, 3, 2, 9, 2, 2, 4, 3, 2, 6], favor: { Athena: 4, Hera: 1, Ares: -2 }, gift: "contract",
    ex: { oratory: 2, research: 1, flattery: 1 }, res: [7, 3, 2], look: { tunic: 0, hair: 0, skin: 1 }, kit: [["Himation", 1], ["Wine", 1], ["Sandals", 1]] },
  { id: "bard", title: "The Bard", tag: "A poet who hears the music of the spheres.",
    about: "Raised among poets and taught by the open sky, the Bard looks always to the far horizon and the stars. Their songs can move a crowd to tears, or to anything else they choose.",
    play: "Sing, read the sky and the weather, and see far: a wanderer's music.",
    sign: 7, birthright: 7, training: 7, hamartia: "Far-Sightedness", astheneia: "Wine and blades", moros: "Divine Jealousy",
    aretai: [3, 3, 3, 2, 4, 2, 8, 6, 4, 3, 3, 2], favor: { Apollo: 4, Aphrodite: 1, Ares: -2 }, gift: "farsight",
    ex: { music: 2, perception: 1, meteorology: 1 }, res: [6, 3, 3], look: { tunic: 5, hair: 3, skin: 0 }, kit: [["Aulos", 1], ["Sandals", 1]] },
  { id: "priest", title: "The Priest", tag: "A servant of the gods, and of the dark ones too.",
    about: "Raised in a temple sanctuary, the Priest perceives what others can't: the colors of strong feeling, the holy and the cursed, gods in disguise. They lean on the gods' guidance, and feel lost without it.",
    play: "Pray, perform rites, and walk with the dead: the gods (and Hecate) hear you.",
    sign: 8, birthright: 8, training: 8, hamartia: "Oracular Dependence", astheneia: "Priest", moros: "Divine Jealousy",
    aretai: [3, 3, 3, 2, 4, 4, 4, 9, 3, 3, 3, 2], favor: { Hecate: 4, Hades: 1, Apollo: 2, Zeus: -2 }, gift: "receptivity",
    ex: { ritual: 2, divination: 1, soulsense: 1 }, res: [4, 4, 4], look: { tunic: 0, hair: 4, skin: 2 }, kit: [["Robes", 1], ["Wine", 1]] },
  { id: "archer", title: "The Archer", tag: "Quick of foot and eye, a stranger everywhere.",
    about: "A traveler's child and an athlete, the Archer goes where they please and is gone before anyone thinks to stop them. They always move first, and never stay long.",
    play: "Run, dodge and shoot: fast, light, and hard to catch.",
    sign: 9, birthright: 9, training: 9, hamartia: "Wanderlust", astheneia: "Foreigner", moros: "High Fall",
    aretai: [4, 3, 3, 2, 3, 3, 6, 2, 8, 5, 2, 2], favor: { Artemis: 3, Hermes: 2, Aphrodite: -2 }, gift: "reflex",
    ex: { archery: 2, sprint: 1, throw: 1 }, res: [5, 4, 3], look: { tunic: 3, hair: 2, skin: 1 }, kit: [["bow", 1], ["Arrow", 12], ["Sandals", 1]] },
  { id: "warrior", title: "The Warrior", tag: "Fearless in battle, and hungry for it.",
    about: "Raised in the barracks and trained for war, the Warrior is never more alive than with a spear in hand. Fear has no hold on them, and peace makes them restless.",
    play: "Fight: monsters, brigands, anything; you start armed and armored.",
    sign: 10, birthright: 10, training: 10, hamartia: "Battle Ecstasy", astheneia: "Hero", moros: "Heroic Stand",
    aretai: [4, 3, 3, 3, 3, 2, 2, 2, 4, 9, 6, 2], favor: { Ares: 4, Athena: 1, Aphrodite: -2 }, gift: "fearless",
    ex: { sword: 2, spear: 1, bravery: 1 }, res: [5, 5, 2], look: { tunic: 1, hair: 1, skin: 3 }, kit: [["Club", 1], ["Javelin", 2], ["Greaves", 1]] },
  { id: "lord", title: "The Lord", tag: "Born to command, and burdened by it.",
    about: "Heir of a noble house, raised to rule, the Lord gives orders and expects them obeyed. They hunger for glory, and power sits heavy on them.",
    play: "Command, intimidate and spend: you start rich, strong, and noticed.",
    sign: 11, birthright: 11, training: 11, hamartia: "Glory Hunger", astheneia: "Royalty", moros: "Heavy Crown",
    aretai: [3, 3, 3, 2, 3, 3, 2, 4, 3, 4, 9, 4], favor: { Zeus: 4, Hera: 1, Hades: -2 }, gift: "command",
    ex: { heavy: 1, horse: 1, oratory: 1, bravery: 1 }, res: [8, 2, 2], look: { tunic: 4, hair: 0, skin: 1 }, kit: [["Himation", 1], ["Wine", 1], ["Sandals", 1]] },
];
export const HERO_ARETAI = ["Kardia", "Oikos", "Techne", "Metis", "Gnosis", "Logos", "Ourania", "Pneuma", "Aiolos", "Thymos", "Kratos", "Phoenix"];
