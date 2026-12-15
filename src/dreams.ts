/**
 * Dreams (Dec 15): what you dreamed, told as plain words on the dawn screen, with nothing to do or gain. Some nights
 * draw on your own life (the people you're close to, your family, your beasts, the god who knows you best, the
 * season), some are only strange; and a whole dream can be put together from pieces, so they seldom repeat. The
 * dreams that circle your doom, and a god at the foot of your bed, are kept in state.ts with the omens.
 *
 * It imports nothing at run time but the villagers' names (state.ts reads it, so no folk.ts here).
 */
import type { GameState } from "./state";
import { VILLAGERS } from "./village";

const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** Whole dreams, only strange. */
const STRANGE = [
  "You dream of walking a furrow that never ends, and the soil is warm under your feet.",
  "You dream of your house full of people you have not met yet, all of them waiting for you to speak.",
  "You dream of a river speaking your name, and wake before it finishes.",
  "You dream of bees building comb inside your chest. It does not hurt; it hums.",
  "You dream of an old man counting olives, and every count comes out different, and he is pleased each time.",
  "You dream you are a stone in a field wall, and the seasons go over you like breath.",
  "You dream of a ship sailing over the hills, its oars dipping into the grass.",
  "You dream that every door in the village opens onto the same small room, and in it a lamp burning.",
  "You dream of a woman weaving the sky, and a thread of it coming loose and drifting down to you.",
  "You dream you have a second shadow, and it walks a little ahead of you, and knows the way.",
  "You dream of an owl reading aloud from a tablet in a language that is almost yours.",
  "You dream of a well so deep that the bucket comes up full of stars.",
  "You dream of rain falling upward from the furrows into a clear sky.",
  "You dream of a feast where every dish is something you once lost: a knife, a sandal, a word.",
  "You dream of a horse made of wind galloping round and round the threshing floor.",
  "You dream of your own hands, very old, planting a seed, and you watch them without fear.",
  "You dream that the mountain behind the village is breathing, slowly, the way a sleeper breathes.",
  "You dream of a long table under the stars, set for a hundred guests, and only you have come.",
  "You dream of a gate in the middle of a field, with no wall on either side, and you cannot bring yourself to go around it.",
  "You dream of snow falling in summer, settling on the ripe barley without melting.",
  "You dream that you can hear what the goats are thinking. It is mostly about salt.",
  "You dream of a lyre that plays itself on the hillside, and the sheep all lying down to listen.",
  "You dream of a staircase cut into the sea, going down, and lamps lit on every step.",
  "You dream you are very small, riding a beetle across the threshing floor, and it is a great journey.",
  "You dream of a cave full of sleeping people, all of them smiling, none of them old.",
  "You dream of walking into the village and nobody can see you, and it is restful, and then it is lonely.",
  "You dream of a tree with bronze leaves that ring when the wind moves them.",
  "You dream of a mirror that shows the room as it was a hundred years ago, and someone in it waving.",
  "You dream of a jar of honey that never empties, and everyone you love dipping bread in it.",
  "You dream of the moon coming down to drink at the spring, and going back up dripping.",
  "You dream you have forgotten how to walk, and must learn again, and it is easy, and you laugh.",
  "You dream of a road lined with herms, each one turning its head to watch you pass.",
  "You dream of a fire that burns without wood, in the middle of a lake, and fish circling it.",
  "You dream of writing your name in the sand and the sea writing back.",
  "You dream of a cloak so large it covers the whole village, and everyone asleep under it.",
  "You dream that the stars are holes in a great bronze bowl, and someone on the other side is looking through.",
  "You dream of an empty cradle rocking by itself, gently, in a sunlit room.",
  "You dream of a hound with a man's eyes, sitting by the door, waiting to be let in.",
  "You dream of eating a fig that tastes of every summer you have ever had.",
  "You dream of being chased, and turning, and finding nothing there but a hare, embarrassed.",
  "You dream of a boat made of bread, and you row it across a sea of milk.",
  "You dream of the old women at the well all singing the same song, and the song is about you.",
  "You dream of carrying water in your cupped hands across a field, and not spilling a drop.",
  "You dream of a spindle that spins thread out of mist, and the thread is warm.",
  "You dream that the village has moved in the night to the top of a cloud, and nobody minds.",
  "You dream of an orchard where every tree bears a different fruit, and one bears small bronze bells.",
  "You dream of counting the stars and getting the same number as the grains in your storeroom.",
  "You dream of a kingfisher sitting on your shoulder, as light as a thought.",
  "You dream of trying to run, and the air is thick as honey, and somehow you are still winning.",
  "You dream of a letter you have not written yet, arriving at your door, in your own hand.",
  "You dream that the plough turns up a buried face, calm and stone, that opens its eyes and smiles.",
  "You dream of a dance in the square where everyone moves backward, and it is the most beautiful dance you have ever seen.",
  "You dream of your own name carved over the gate of a city, and the letters slowly filling with moss.",
  "You dream of an endless shelf of jars, each holding a different smell from your childhood.",
  "You dream of a great fish swimming slowly through the air above the fields, casting a cool shadow.",
  "You dream of a lamp you must keep lit through the night, and you do, and in the morning it is a small sun.",
  "You dream that your house has an extra room you never noticed, full of light and very old furniture.",
  "You dream of a girl with a goat's ears teaching you a song with no words.",
  "You dream of losing your teeth, one by one, and each one becoming a white pebble on a path.",
  "You dream of a dead tree flowering all at once, white blossom, while you watch.",
  "You dream of the gods at dinner, arguing about the weather, and one of them passes you the salt.",
  "You dream of a long corridor of doors, each one a year of your life, and one of them locked.",
  "You dream of a little boat drifting on a pond no bigger than a cloak, and you are the size to sail it.",
  "You dream of a market where everything costs a memory, and you buy a loaf of bread.",
  "You dream of an eagle dropping a tortoise, and the tortoise floating gently down like a leaf.",
  "You dream of a bridge made of spiders' thread across a gorge, and it holds you.",
  "You dream that you are the wind, going over the barley, and every stalk bows to you.",
  "You dream of a hearth in the middle of a forest, and a kettle singing, and no one home.",
];
/** Whole dreams, by season (from Hekatombaion: summer, autumn, winter, spring). */
const SEASONAL = [
  ["You dream of a fig tree so heavy with fruit it bows to the ground, and children asleep in its shade.", "You dream of the Dog Star rising, and all the dogs of the village sitting up to watch it.", "You dream of cicadas so loud the air shakes, and then all at once, silence, and a cool wind.", "You dream of the threshing floor at noon, and the chaff rising like gold smoke into the sky.", "You dream of lying in the shade of a plane tree while the whole world bakes, and the shade growing until it covers everything."],
  ["You dream of the vats full of new wine, and a face looking up at you from the dark of one, laughing.", "You dream of acorns falling all night on a roof, like slow rain.", "You dream of grapes being trodden, and the must running red and endless down the hillside.", "You dream of cranes going over in a long line, calling, and one of them calling your name.", "You dream of the first rain, and the smell of it on dry earth, so strong you wake still smelling it."],
  ["You dream of the stars very close and cold, close enough to touch, and they are warm.", "You dream of a cave where the bears sleep, and their breathing keeping the whole mountain warm.", "You dream of snow on the mountain, and someone lighting a fire on the very top of it.", "You dream of a long night by the hearth, the story going round and round, and never ending.", "You dream of the sea in a winter storm, grey and enormous, and a single gull riding it, unafraid."],
  ["You dream of the first lambs, and one of them looking at you as if it knew you from before.", "You dream of the river in flood, brown and fast and glad, carrying flowers down to the sea.", "You dream of almond blossom falling like snow, and walking through it barefoot.", "You dream of the swallows coming back, each one carrying a thread of a different colour.", "You dream of green shoots pushing up through the floor of your house, and you let them."],
];
/** Pieces, for a dream put together. */
const WHERE = ["in a ship's hold full of sleeping sheep", "in the market of a city under the sea", "at the edge of the world, where the land stops like a table", "in a field of poppies taller than you", "in the palace of a king who has no face", "on the stadion track, running and running", "on a shore you have never seen", "in a hall with no roof", "at the bottom of the village well", "on the road to a city made of salt", "in your own field, but at night, with the furrows glowing", "in a grove where all the trees are women standing very still", "on the back of a great tortoise crossing the sea", "in the theater at the gymnasion, every bench empty", "on a mountain above the clouds", "in a house you lived in long ago, though you never did", "at a crossroads where five roads meet", "in a cave lit by burning honeycombs"];
const SAW = ["your mother as a girl", "a chariot with no horses, moving by itself", "a tree hung with masks", "an old woman spinning in the road", "a great wave standing still, like a wall", "a golden hound guarding nothing", "a blind man reading the stars aloud", "a shield with your face on it", "a bull with gilded horns", "a child who knew your name", "a woman with a lamp and no face", "your own grave, well tended", "a ship with black sails", "a flock of white birds that turned into letters", "a stranger mending your sandals", "an altar heaped with flowers that were still growing", "a door standing open onto bright water", "a fox wearing a crown of wheat", "a bronze helmet full of bees", "the dead feasting and laughing", "a golden ladder let down from the sky", "a lyre strung with hair", "a snake asleep on a sword"];
const THEN = ["and it speaks, but you can't remember what it says", "and you are not afraid at all", "and you weep, though you do not know why", "and then the dream turns into a different one, about bread", "and someone behind you whispers that it is not yet time", "and you know it is a sign, but not of what", "and it is gone when you reach for it", "and you laugh until you wake", "and the light is the colour of honey", "and all the while a dog is barking far off", "and you wake with the taste of salt on your lips", "and it is the most ordinary thing in the world", "and it bows to you", "and you follow it a long way", "and you remember it from somewhere, long ago", "and it is singing, very softly", "and you give it your cloak", "and it turns into a flock of starlings and is gone", "and it waits, as if you owed it something"];
const FEEL = ["Everything is very quiet.", "It is raining, warm rain.", "It is dawn, and stays dawn.", "Your feet are bare and the ground is warm.", "There is music somewhere, a flute, far off.", "The sky is the wrong colour, and it doesn't matter.", "You are carrying something heavy, and glad of it.", "You are someone else, and then yourself again."];

/** What you dreamed: words only. Sometimes it's about your own life. */
export function dreamFor(G: GameState): string {
  const d = G.data, r = Math.random(), season = Math.floor(((d.month ?? 0) % 12) / 3);
  const close = Object.keys(VILLAGERS).filter((id) => G.rel(id) >= 3).map((id) => VILLAGERS[id].name);
  const parents = (d.family?.parents ?? []).map((p) => p.name).filter(Boolean);
  const beasts = (d.beasts ?? []).map((b) => b.name).filter(Boolean);
  const god = Object.entries(d.favor ?? {}).filter(([, f]) => f >= 2).sort((a, b) => b[1] - a[1])[0]?.[0];
  const personal: (() => string)[] = [];
  if (close.length) { const n = pick(close); personal.push(
    () => `You dream that ${n} is standing in your field at dawn, trying to tell you something, but every word comes out as birdsong.`,
    () => `You dream of a feast at ${n}'s house, and everyone you have ever known is there, and ${n} keeps filling your cup.`,
    () => `You dream that you and ${n} are children again, though you never were children together, racing to the well.`,
    () => `You dream that ${n} has gone away over the sea, and you are waving from the shore, and then ${n} is beside you, waving too.`); }
  if (parents.length) { const p = pick(parents); personal.push(
    () => `You dream of ${p} calling you in from the fields, the way it was when you were small, and the sun never quite setting.`,
    () => `You dream that ${p} is younger than you, and asks you for advice, and you give it, and it is good.`); }
  if (beasts.length) { const b = pick(beasts); personal.push(
    () => `You dream that ${b} can talk, and has a great deal to say about you, most of it fond.`,
    () => `You dream of ${b} walking ahead of you down a long white road, looking back now and then to see you're still coming.`); }
  if (god) personal.push(
    () => `You dream of ${god}'s altar with no one at it, and the fire burning anyway, and a warmth on your face as you pass.`,
    () => `You dream of a voice you think is ${god}'s, very far off, laughing at something you can't see.`);
  personal.push(() => `You dream of your own farm from high above, small and green, like a toy someone loves.`, () => `You dream that ${d.name || "someone"} is a name everyone in the world knows, and you are the only one who has forgotten whose it is.`);
  if (r < 0.28) return pick(personal)();
  if (r < 0.38) return pick(SEASONAL[season]);
  if (r < 0.55) return `You dream you are ${pick(WHERE)}, and you see ${pick(SAW)}, ${pick(THEN)}.`;
  if (r < 0.7) { const saw = pick(SAW); return `You dream of ${saw} ${pick(WHERE)}. ${pick(FEEL)} ${pick(THEN).replace(/^and /, "").replace(/^./, (c) => c.toUpperCase())}.`; }
  return pick(STRANGE);
}
