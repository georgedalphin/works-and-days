/**
 * The first of the great arts (Thaumas): hard workings, with CRs no one meets by skill alone. They become likely
 * only when the hour, the moon, the place and the right rare things all line up, and they cost Kleos, Pathos or
 * Hubris whether or not they hold. Each is a rite like the rest (UIScene.planRitual).
 */
import { ARTS } from "./gods";

const FIRST_FRUITS = ["Figs", "Grapes", "Olives", "Melon", "Barley", "Wheat", "Millet"];

ARTS.flight = {
  id: "flight", name: "Flight", patron: "Hermes", teacher: "wisewoman", teachAt: 0, where: "outdoors", instant: true, kinds: ["air", "travel"],
  requirement: "Outdoors, with room to rise. You don't sprout wings: you ride the air as if on an invisible mount, and must keep moving.",
  cost: { Kleos: 5 },
  checks: [
    { aretai: "Aiolos", label: "Command the currents of the air", cr: 14 },
    { aretai: "Phoenix", label: "Keep aloft, and keep your nerve", cr: 13 },
  ],
  components: [
    { item: "PegasusFeather", label: "A feather from Pegasus' wing" },
    { item: ["EagleFeather", "Feather"], label: "Eagle feathers (any feathers, at a pinch)" },
    { item: "OliveOil", label: "Oil to anoint your feet" },
  ],
  timing: [
    { id: "windy", label: "A windy day", cr: -3 },
    { id: "dawn", label: "Dawn", cr: -2 },
    { id: "peak", label: "A mountaintop: a sacred peak", cr: -3 },
    { id: "heights", label: "Open skies over high ground", cr: -1 },
  ],
  location: { label: "Outdoors", cr: 0 },
  effect: "You rise into the air and fly, over brush and rock and water, for an hour (Space or E to come down on open ground before then).",
  days: 0,
  failure: { text: "You rise, falter, and fall: a hard landing (Vitality −4).", likelihood: 5 },
};

ARTS.invisibility = {
  id: "invisibility", name: "Invisibility", patron: "Hermes", teacher: "wisewoman", teachAt: 0, where: "outdoors", instant: true, kinds: ["concealment"],
  requirement: "Anywhere you can stand still a moment. You still make sound, leave footprints, and can be touched; striking anything ends it.",
  cost: { Kleos: 4 },
  checks: [
    { aretai: "Aiolos", label: "Bend the light around you", cr: 15 },
    { aretai: "Metis", label: "Hold the stillness in your mind", cr: 14 },
  ],
  components: [
    { item: "FoxFur", label: "A fox's fur" },
    { item: "OliveOil", label: "Oil, rubbed into the skin" },
  ],
  timing: [
    { id: "midnight", label: "Midnight, the thief's hour", cr: -3 },
    { id: "newmoon", label: "The new moon", cr: -2 },
    { id: "shadowed", label: "In shadow: a deep wood, a cave, the night", cr: -3 },
    { id: "familiar", label: "Familiar ground (near home)", cr: -2 },
  ],
  location: { label: "Anywhere", cr: 0 },
  effect: "No eye can see you for an hour: beasts and men alike pass you by. Strike at anything and you are seen again.",
  days: 0,
  failure: { text: "You flicker instead of fading: everything near you notices you at once, and comes to look.", likelihood: 4 },
};

ARTS.shapeshift = {
  id: "shapeshift", name: "Shapeshifting Dance", patron: "Dionysus", teacher: "satyrs", teachAt: 3, where: "wild", instant: true, kinds: ["transformation", "beasts"],
  requirement: "Out in the wild, dancing yourself into an ecstatic trance, wearing a beast's skin. Dionysus becomes bull, lion and leopard, and changes others.",
  cost: { Pathos: 8, Hubris: 4 },
  checks: [
    { aretai: "Thymos", label: "Primal passion: let the beast in", cr: 16 },
    { aretai: "Metis", label: "Understand the animal you become", cr: 15 },
    { aretai: "Aiolos", label: "The transforming dance", cr: 17 },
  ],
  components: [
    { item: ["LionPelt", "FoxFur", "Hide"], label: "A beast's skin, worn for the dance" },
    { item: "SnakeSkin", label: "A serpent's shed skin" },
    { item: "Wine", label: "Unmixed wine, for the god" },
    { item: "@pipes", label: "Pipes or drum for the dance", keep: true },
  ],
  timing: [
    { id: "fullmoon", label: "The full moon", cr: -3 },
    { id: "festDionysus", label: "A festival of Dionysus", cr: -4 },
    { id: "wildwood", label: "Deep in the wild forest", cr: -5 },
    { id: "peak", label: "On the sacred mountains, where the maenads run", cr: -3 },
  ],
  location: { label: "The wild", cr: 0 },
  effect: "You become a beast for an hour, keeping your own mind: a wolf (swift, a hard bite, wolves your kin), a deer (swiftest of all, but no fight in it), or a bear (slow, terrible blows).",
  days: 0,
  failure: { text: "The beast takes the dance from you: you come to yourself hours later, filthy and spent (Energy −40, +1 Hubris).", likelihood: 5 },
};

ARTS.prophecy = {
  id: "prophecy", name: "Prophetic Verses", patron: "Apollo", teacher: "chiron", teachAt: 7, where: "outdoors", instant: true, kinds: ["divination", "communication"],
  requirement: "With a lyre, chewing laurel, the verses coming as they come. Apollo speaks through those who make themselves an instrument.",
  cost: { Pathos: 6 },
  checks: [
    { aretai: "Techne", label: "Shape the vision into verse", cr: 15 },
    { aretai: "Gnosis", label: "Divine insight", cr: 16 },
    { aretai: "Ourania", label: "See the pattern of what comes", cr: 14 },
  ],
  components: [
    { item: "Lyre", label: "A lyre", keep: true },
    { item: "Laurel", label: "Laurel leaves to chew" },
    { item: ["Frankincense", "Myrrh"], label: "Incense: frankincense or myrrh" },
    { item: FIRST_FRUITS, label: "First fruits offered" },
  ],
  timing: [
    { id: "noon", label: "Noon, Apollo's height", cr: -3 },
    { id: "festApollo", label: "A festival of Apollo", cr: -4 },
    { id: "solstice", label: "A solstice", cr: -2 },
    { id: "delphi", label: "At Delphi", cr: -5 },
    { id: "peak", label: "A mountaintop, near the gods", cr: -3 },
    { id: "cave", label: "A cave or grotto", cr: -2 },
  ],
  location: { label: "Under the sky", cr: 0 },
  effect: "The verses come: where something terrible lairs that you haven't found, a truth about the world you didn't know, and the sky of the days ahead.",
  days: 0,
  failure: { text: "The vision floods you and drowns the words: you come to yourself shaking (Energy −30).", likelihood: 4 },
};

ARTS.beastspeech = {
  id: "beastspeech", name: "Beast Speech", patron: "Artemis", teacher: "chiron", teachAt: 5, where: "beast", instant: true, kinds: ["beasts", "communication"],
  requirement: "Close to a creature that isn't frightened of you or coming at you, with patience: a request, never a command.",
  cost: { Pathos: 2 },
  checks: [
    { aretai: "Pneuma", label: "Spiritual empathy with the animal", cr: 13 },
    { aretai: "Gnosis", label: "Knowledge of how it lives", cr: 12 },
    { aretai: "Oikos", label: "Kinship with the natural world", cr: 11 },
  ],
  components: [
    { item: "Honey", label: "Honey: animals appreciate sweetness" },
    { item: ["Meat", "Millet", "Oats", "Fiber", "Figs", "Grapes"], label: "Food it likes" },
  ],
  timing: [
    { id: "beastSeason", label: "Its season: mating, migrating or denning", cr: -2 },
    { id: "beastCalm", label: "It is calm, and not afraid", cr: -2 },
    { id: "dusk", label: "Quiet dawn or dusk", cr: -1 },
    { id: "festArtemis", label: "A festival of Artemis", cr: -3 },
    { id: "wildwood", label: "Its own wild country", cr: -3 },
    { id: "waterNear", label: "By water, where beasts gather", cr: -2 },
  ],
  location: { label: "Near the creature", cr: 0 },
  effect: "You speak with the creature as with a friend: you learn how its kind lives (lore to Deep), it will not turn on you, and it may tell you what it has seen in the wild.",
  days: 0,
  failure: { text: "You startle it badly: it bolts, or turns on you.", likelihood: 4 },
};

export const GREAT_IDS = ["flight", "invisibility", "shapeshift", "prophecy", "beastspeech"];
export const GREAT_TEACHERS: Record<string, string> = {
  flight: "Hecate's wise woman at her crossroads, by night",
  invisibility: "Hecate's wise woman at her crossroads, by night",
  shapeshift: "the satyrs, once they trust you deeply; or Circe on Aiaia",
  prophecy: "Chiron (friendship 7)",
  beastspeech: "Chiron (friendship 5); or Circe on Aiaia",
};
