/**
 * The Chthonic Arts (Thaumas): magic of death, spirits and the boundary between the living and the dead.
 * Hades favors proper death and judgment, Hecate the command of spirits. Five are in the game:
 * Speak with the Dead, Spirit Guidance, Ancestral Communion, Soul Binding and the forbidden Raise Corpse.
 * (Peaceful Passing, Grief Healing and the Death Curse want dying, grieving or guilty people the game hasn't yet.)
 *
 * The CRs are Thaumas' own, eased a little as the Rural Arts are, since every component and condition lowers them.
 * Who teaches them: the keepers of graves (Speak with the Dead, then Spirit Guidance), Myrrhine (Ancestral
 * Communion, at friendship 7), and Melinoe at the mountain crossroads (Soul Binding, and Raise Corpse).
 */
import { ARTS } from "./gods";

ARTS.speak = {
  id: "speak", name: "Speak with the Dead", patron: "Hades", teacher: "graves", teachAt: 0, where: "shade", kinds: ["spirits", "communication"], instant: true,
  requirement: "By night, with a shade before you. The dead are to be asked, not commanded; treated well, they answer truly.",
  cost: { Hubris: 1 },
  checks: [
    { aretai: "Pneuma", label: "Reach across the boundary to the dead", cr: 11 },
    { aretai: "Logos", label: "Ask clearly, and understand what is said", cr: 10 },
    { aretai: "Kardia", label: "Hold steady before the dead", cr: 9 },
  ],
  components: [
    { item: "Asphodel", label: "Asphodel, the flower of the dead" },
    { item: ["dish_melikraton", "Honey", "Milk"], label: "Honey and milk poured for them (melikraton best)" },
    { item: "@coin", label: "A silver coin for the shade" },
  ],
  timing: [
    { id: "deepnight", label: "Deep night", cr: -3 },
    { id: "newmoon", label: "The dark of the moon, Hecate's time", cr: -2 },
    { id: "noumenia", label: "Noumenia, when the dead come near", cr: -3 },
    { id: "shadeKnows", label: "The shade knows you", cr: -2 },
    { id: "deadGround", label: "A graveyard or a crossroads", cr: -2 },
  ],
  location: { label: "Wherever a shade stands", cr: 0 },
  effect: "The shade speaks: who it was, what it knows of the hidden places of the land, and something of what lies ahead. It will know you after.",
  days: 0,
  failure: { text: "You reach the wrong one: something cold and angry answers, and comes for you.", likelihood: 4 },
};

ARTS.guide = {
  id: "guide", name: "Spirit Guidance", patron: "Hades", teacher: "graves", teachAt: 2, where: "shade", kinds: ["spirits", "death"], instant: true,
  requirement: "With a lost shade before you: guide it down to Hades' realm, where it can rest. The true work of a psychopomp.",
  cost: { Pathos: 2 },
  checks: [
    { aretai: "Pneuma", label: "Know the roads of the dead", cr: 12 },
    { aretai: "Gnosis", label: "Know where the soul must go, and how", cr: 11 },
    { aretai: "Ourania", label: "Guide it with the right order of things", cr: 10 },
  ],
  components: [
    { item: "Asphodel", label: "Asphodel, to strew the way" },
    { item: ["@dish", "Honey", "Wine"], label: "Burial offerings: food, honey or wine" },
    { item: "@coin", label: "An obol for Charon the ferryman" },
    { item: "Torch", label: "A flame to light its way down (kept)", keep: true },
  ],
  timing: [
    { id: "dusk", label: "Dusk or dawn, the turning times", cr: -2 },
    { id: "noumenia", label: "Noumenia", cr: -3 },
    { id: "shadeKnows", label: "The shade knows and trusts you", cr: -3 },
    { id: "deadGround", label: "A graveyard or a crossroads", cr: -2 },
  ],
  location: { label: "Wherever a lost shade stands", cr: 0 },
  effect: "The shade goes down to Hades' realm and rests. The dead of this place stay quiet for a month; Hades and Hermes the guide of souls are pleased, and the living will hear of it.",
  days: 0,
  failure: { text: "The shade is lost worse than before: it turns on you in its confusion.", likelihood: 3 },
};

ARTS.ancestors = {
  id: "ancestors", name: "Ancestral Communion", patron: "Hades", teacher: "myrrhine", teachAt: 7, where: "altar", kinds: ["spirits", "protection"],
  requirement: "At your household altar, with offerings your forebears would know. You ask; they are glad to be asked.",
  cost: { Pathos: 1 },
  checks: [
    { aretai: "Oikos", label: "The bond of family and household", cr: 11 },
    { aretai: "Pneuma", label: "Call them across", cr: 12 },
    { aretai: "Gnosis", label: "Understand what they tell you", cr: 10 },
  ],
  components: [
    { item: "Wine", label: "Wine poured as a libation" },
    { item: ["Laurel", "Sage", "Thyme"], label: "Herbs burned for a sweet smoke" },
    { item: "@dish", label: "A meal set out for them" },
  ],
  timing: [
    { id: "dusk", label: "Dusk or dawn", cr: -2 },
    { id: "noumenia", label: "Noumenia, the dead's own night", cr: -3 },
    { id: "ghostFest", label: "A festival of the dead", cr: -3 },
  ],
  location: { label: "Your household altar", cr: -2 },
  effect: "Your ancestors come to the altar and speak: of what lies ahead, and of what is fated for you. For a month they keep watch over your house: the dead do no harm on your homestead.",
  days: 30,
  failure: { text: "They come, but they are offended: something was done wrongly. Your sleep is troubled tonight.", likelihood: 3 },
};

ARTS.binding = {
  id: "binding", name: "Soul Binding", patron: "Hecate", teacher: "melinoe", teachAt: 0, where: "shade", kinds: ["binding", "spirits"], instant: true,
  requirement: "With a shade before you that is willing (one that knows you as a friend) or beaten down (wounded by fire or silver). You bind it to yourself, or to your homestead. Binding the unwilling is a grave wrong to every god below.",
  cost: { Hubris: 3 },
  checks: [
    { aretai: "Pneuma", label: "Overmaster the spirit, or win its trust", cr: 13 },
    { aretai: "Techne", label: "Make the vessel that will hold it", cr: 11 },
    { aretai: "Logos", label: "Set the terms of the binding, exactly", cr: 12 },
  ],
  components: [
    { item: ["Vase", "Amphora", "Lamp"], label: "A vessel to hold it" },
    { item: ["SilverDagger", "@coin"], label: "Silver" },
    { item: "@blood", label: "Your own blood (2 Vitality)" },
  ],
  timing: [
    { id: "newmoon", label: "The dark of the moon", cr: -3 },
    { id: "deepnight", label: "Deep night", cr: -2 },
    { id: "shadeWilling", label: "The shade is willing", cr: -3 },
    { id: "crossroads", label: "A crossroads, where the spirits pass", cr: -3 },
  ],
  location: { label: "Wherever the shade stands", cr: 0 },
  effect: "The shade is yours. Bound to you, it walks with you by night and drives off what comes at you; bound to your homestead, it guards the farm by night. A willing shade serves faithfully; an enthralled one grudgingly, and may slip free.",
  days: 0,
  failure: { text: "The binding turns back on you: the shade's cold goes through you, and it flees.", likelihood: 4 },
};

ARTS.raise = {
  id: "raise", name: "Raise Corpse", patron: "Hecate", teacher: "melinoe", teachAt: 3, where: "corpse", kinds: ["death", "transformation"], instant: true,
  requirement: "Forbidden. A fresh death before you (a kill not a day old), your own blood, the dark. It serves a day and is dust. Hades counts it as theft from his realm.",
  cost: { Hubris: 6 },
  checks: [
    { aretai: "Pneuma", label: "Force the echo of life back into dead flesh", cr: 14 },
    { aretai: "Thymos", label: "Master the unwilling thing", cr: 13 },
    { aretai: "Metis", label: "Keep your hold on it", cr: 12 },
  ],
  components: [
    { item: "@blood", label: "Your own blood (2 Vitality)" },
    { item: "Asphodel", label: "Asphodel" },
    { item: ["Obsidian", "Copper"], label: "Black stone or metal to hold it" },
  ],
  timing: [
    { id: "deepnight", label: "Deep night", cr: -3 },
    { id: "newmoon", label: "The dark of the moon", cr: -2 },
    { id: "deadGround", label: "A place of the dead (a graveyard, a crossroads)", cr: -3 },
  ],
  location: { label: "Wherever the dead body lies", cr: 0 },
  effect: "The carcass rises and serves you for a day: it follows you and pulls down what comes at you. Then it falls to dust, and Hades remembers.",
  days: 0,
  failure: { text: "It rises, and turns on you, and then falls apart.", likelihood: 5 },
};

/** Who teaches each Chthonic Art, for the journal and the Arts menu. */
export const CHTHONIC_TEACHERS: Record<string, string> = {
  speak: "the keeper of the graves at a graveyard, by day; or Circe on Aiaia",
  guide: "the keeper of the graves, once you can speak with the dead and Hades knows you (favor 2)",
  ancestors: "Myrrhine the priestess (friendship 7)",
  binding: "Melinoe, met by night at a crossroads in the mountains",
  raise: "Melinoe, when Hecate favors you (3)",
};
export const CHTHONIC_IDS = ["speak", "guide", "ancestors", "binding", "raise"];
