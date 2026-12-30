/**
 * (Dec 30, George) Nymphs and satyrs as living people. Every nymph and satyr you meet is someone: the dryad of her oak,
 * the naiad of a spring, the nymphs of a grotto, the satyrs of the revel by the jar and of the den, and the ones you come
 * on by chance (a dryad whose tree the ivy is choking, an oread calling from her crag, nymphs bathing, a satyr piping, a
 * satyr thief, a satyr asleep in the grass). Each has a home they come back to, but they go about their own day: bathing
 * at dawn, wandering, singing, piping, drinking, stealing, napping, dancing at dusk, sleeping at night; and sometimes
 * they're off on a neighbouring stretch of country. Getting their attention is the first thing (a nymph is shy, a
 * satyr busy and wild); then you can talk with them like anyone: about what they care for, about themselves, what they
 * wish for, and win them, and court them, and marry them, each kind in its own way.
 *
 * This module is the people: who they are (temper, interests, story, wish), where they are at any hour, and what they
 * say. The scene (main.ts, "wildlings") puts them on the map and speaks with them; nymphs keep the NymphRec of
 * nymphs.ts, satyrs the FolkRec of wildfolk.ts (KIN), so all that's been won with them so far carries over.
 */
import type { NymphRec, NymphKind } from "./nymphs";
import type { FolkRec } from "./wildfolk";

export type WildKind = "nymph" | "satyr" | "merfolk";
export type WildPlace = "tree" | "crag" | "spring" | "shallows" | "grotto" | "den" | "jar" | "haunt" | "sea" | "seacave";
/** What they're doing (the scene's state machine): their activities, by kind. */
export type WildDoing = "bathe" | "wander" | "sing" | "weave" | "echo" | "ivy" | "dance" | "asleep" | "pipe" | "drink" | "roam" | "thief" | "nap" | "revel" | "bask" | "swim" | "deep" | "netted";
/** How they came to be met: an old chance meeting, now one of their habits. */
export type WildSpecial = "ivy" | "echo" | "bathe" | "piper" | "thief" | "sleeper" | "race" | "netted";

export interface WildOne {
  id: string; kind: WildKind;
  /** Where their record lives: on their home screen's record (a dwelling nymph), in the revel's or a lair's folk, or here. */
  src: "screen" | "revel" | "lair" | "inline"; idx?: number;
  nym?: NymphRec; sat?: FolkRec; nymKind?: NymphKind;
  /** Home: the screen, the kind of place, where they stand there (px), and for the water-folk where they bathe. */
  home: string; place: WildPlace; hx: number; hy: number; water?: [number, number];
  temper: string; interests: string[];
  /** The day each topic was last talked about; how much of their story they've told; what they wish for. */
  topicDay: Record<string, number>; story: number; wish?: string; wishDone?: boolean; wishTold?: boolean;
  special?: WildSpecial; specialDone?: boolean;
  /** The last day they went off in a huff or a fright: not seen again that day. */
  goneDay?: number;
}

// ---------------------------------------------------------------- who they are
export const TEMPERS: Record<WildKind, { id: string; word: string; shy: number; wild: number }[]> = {
  nymph: [
    { id: "shy", word: "shy", shy: 2, wild: 0.04 },
    { id: "proud", word: "proud", shy: 1, wild: 0.06 },
    { id: "merry", word: "merry", shy: 0, wild: 0.1 },
    { id: "wistful", word: "wistful", shy: 1, wild: 0.03 },
  ],
  satyr: [
    { id: "merry", word: "merry", shy: 0, wild: 0.08 },
    { id: "greedy", word: "greedy", shy: 0, wild: 0.1 },
    { id: "sly", word: "sly", shy: 1, wild: 0.16 },
    { id: "boastful", word: "boastful", shy: 0, wild: 0.12 },
  ],
  merfolk: [
    { id: "curious", word: "curious", shy: 0, wild: 0.08 },
    { id: "proud", word: "proud", shy: 1, wild: 0.08 },
    { id: "playful", word: "playful", shy: 0, wild: 0.14 },
    { id: "wary", word: "wary", shy: 2, wild: 0.05 },
  ],
};
export const temperOf = (w: WildOne) => TEMPERS[w.kind].find((t) => t.id === w.temper) ?? TEMPERS[w.kind][0];

/** What there is to talk about with them, by kind; each cares for two of these. */
export const TOPICS: Record<WildKind, string[]> = {
  nymph: ["song", "flowers", "the hunt", "water", "the stars", "the gods", "love", "the old days"],
  satyr: ["wine", "music", "dancing", "mischief", "love", "the gods", "food", "the old days"],
  merfolk: ["the sea", "storms", "ships", "the deep", "song", "the gods", "love", "the land"],
};
/** What they say about a topic they care for: three lines each. ({name} for theirs.) */
export const TOPIC_LOVED: Record<WildKind, Record<string, string[]>> = {
  nymph: {
    song: ["She sings you the song the wind makes in reeds, and then the one it makes in pines. They're not the same song at all, she insists, and after a while you can hear it.", "\"Apollo came here once and played, and all the nightingales stopped to listen. I didn't. I sang along.\"", "She hums something old and wandering. \"Echo taught me that. Before Hera took her voice.\""],
    flowers: ["She knows every flower by name and by temper. \"Violets sulk. Narcissus stares at itself. Hyacinth weeps for a boy Apollo killed by accident.\"", "\"Crocus first, then anemone, then the iris. If you see them out of order, something's wrong with the year.\"", "She weaves as she talks, and by the end there's a crown in her lap, and she puts it on your head without asking."],
    "the hunt": ["\"I ran with Artemis's band, when I was younger. We could run down a hind on the mountain, all of us barefoot.\"", "She shows you how to stand so the deer doesn't see you: not still, but moving like the grass moves.", "\"Never kill the doe with a fawn at foot. The goddess sees. She always sees.\""],
    water: ["\"Every spring is a different water. This one tastes of iron, that one of the moon.\" She makes you taste. She's right.", "\"Rivers are our fathers. Old Acheloos fathered half the springs in Greece, and he's very proud of it.\"", "She trails her fingers in the water and tells you what it's seen: a fox drinking, a girl crying, a god passing."],
    "the stars": ["She lies back and names them: the Pleiades, the Bear, the Crown. \"Those were girls once, like me. Zeus put them up there out of the way.\"", "\"Callisto was one of us. Now she's the Bear, and never sets, and never rests.\"", "\"When the Dog Star rises the springs go low. We hide in the deep places and sleep.\""],
    "the gods": ["\"Artemis is fierce but fair. Apollo is fair, and then fierce. Pan is neither.\"", "She lowers her voice. \"Zeus comes down into the woods sometimes, as a bull or a swan or a shower of gold. We all know to hide.\"", "\"Dionysus was nursed by nymphs on Mount Nysa. Very sweet baby. Became very loud.\""],
    love: ["\"Mortals are so quick. You love and you're old and you're gone, all in the time an oak takes to put on a ring.\"", "She tells you about Daphne, and Syrinx, and Arethusa, who ran from gods and became laurel and reeds and a spring. \"We are not easy to catch,\" she says.", "\"Hylas came to our spring for water, and the nymphs pulled him in, for love. He's still down there. He doesn't seem to mind.\""],
    "the old days": ["\"Before Zeus, before Kronos even, the mountains had their own nymphs, and Earth spoke through all of us.\"", "\"I was born when this tree was an acorn,\" she says, or the spring was a trickle, or the crag was young: \"a long time, by your counting.\"", "She tells you about the flood, when Deukalion's chest came to rest on the mountain, and the nymphs came down to see who had lived."],
  },
  satyr: {
    wine: ["\"Wine,\" he says reverently. \"The god's own blood. Thasian is best, then Chian. Then whatever's in front of you.\"", "He tells you how the god taught Ikarios to make wine, and Ikarios' neighbours drank it and thought they'd been poisoned. \"Amateurs.\"", "\"Never mix it with less than three parts water,\" he says, wagging a finger. \"Unless no one's watching.\""],
    music: ["He plays you something on his pipes, fast and twisting, and then something so slow and sad you almost cry. \"Marsyas wrote that. Before Apollo skinned him.\"", "\"Pan made the first pipes out of Syrinx, after she turned into reeds to get away from him. Romantic, really. Bit sad.\"", "He teaches you a rhythm with his hooves, and laughs when you can't keep it."],
    dancing: ["He shows you the sikinnis, the satyrs' dance, all kicks and leaps. You try. He has to sit down, he's laughing so hard.", "\"Dance till you fall over, then dance lying down. That's the only rule.\"", "\"When the god comes, the women dance on the mountain, and the hills dance with them. I've seen a pine tree dance. Well. I'd had some wine.\""],
    mischief: ["He tells you, in great detail, how he once swapped a priest's sacrificial wine for vinegar. He's still very proud.", "\"Steal a little from everyone, and no one's poor. That's philosophy.\"", "\"We crept into Athamas's hall and tied all the sleeping men's beards together. That was a good night.\""],
    love: ["\"Nymphs,\" he sighs. \"They run. Always they run. Sometimes I catch one and she turns into a tree. Very discouraging.\"", "\"Love is like wine: too little and you're sad, too much and you're sad and also on the floor.\"", "He sings you a love song. It is extremely rude. It is also, somehow, touching."],
    "the gods": ["\"Dionysus is the best of them. He came back from India on a cart pulled by panthers, and we walked behind it the whole way, drunk.\"", "\"Old Silenus taught the god when he was a boy. Silenus! Can you imagine? He was drunk the whole time and the god turned out fine.\"", "\"Pan is our cousin. Or uncle. Something. Don't ask him which; he'll start shouting.\""],
    food: ["He describes, lovingly, a roast kid stuffed with figs that he once stole from a wedding.", "\"Bread is good. Bread dipped in wine is better. Bread dipped in wine and honey is what the gods eat when nobody's looking.\"", "\"Never eat squill. Never. I did once. Never.\""],
    "the old days": ["\"Before there were towns we had the whole mountain to ourselves. Now there are fences. Fences!\"", "He remembers when Herakles came through and drank the centaurs' wine, and how the fight went on for three days. \"Good times.\"", "\"My grandfather saw the god born from Zeus's thigh. Or that's what he told us. He told us a lot of things.\""],
  },
  merfolk: {
    "the sea": ["\"You think it's one sea. It's a hundred, one on top of another: the warm one, the green one, the cold dark one where the big fish are.\"", "He tells you the colours of the sea at different depths, and you find you've no words for most of them.", "\"The sea is never still. Even the deep moves, slowly, like someone breathing in their sleep.\""],
    storms: ["\"We go down when the storm comes, below the waves. It's quiet down there. You can hear the ships breaking up above.\" He doesn't say it unkindly.", "\"Poseidon's anger comes from the west, mostly. Watch the long swell before the wind. The swell is the storm sending word ahead.\"", "He tells you about a storm that lasted nine days, and threw whales up onto the beaches of Crete."],
    ships: ["\"Your ships are so loud. We hear the oars a stadion off. Creak, splash, creak, splash, and someone singing out of tune.\"", "He knows the ships of every town by their hulls from underneath: \"Corinthian, broad in the belly. Cretan, narrow. Phoenician, smells of purple.\"", "\"There's a ship down off the cape, with jars still in her. Wine, I think. We don't drink it. We just like to look.\""],
    "the deep": ["\"Down where the light stops, there are fish that carry their own lamps, and old Phorkys's daughters, who you don't want to meet.\"", "He tells you about the halls of Nereus at the bottom of the sea, all mother-of-pearl, and the old man asleep on his couch of kelp.", "\"Things live down there older than the gods. Ketos, the great ones. They sleep, mostly. Mostly.\""],
    song: ["He sings you a song with no words, only the sound of the swell and something like whales calling, and you sit very still until it's done.", "\"The Sirens learned to sing from us. Then they used it for drowning sailors. We don't talk to them now.\"", "\"Your songs are nice. Very short. Ours take a tide to sing.\""],
    "the gods": ["\"Poseidon is our father's master. He's not cruel, only big. A big god doesn't notice what he steps on.\"", "\"Amphitrite is the queen of the sea. She's kind. She has a hall of dolphins.\"", "\"Aphrodite came up out of the foam not far from here. We all watched. The foam's never been quite the same since.\""],
    love: ["\"Thetis married a mortal man, Peleus. All the gods came to the wedding. It didn't end well. It never does, the old ones say. I don't believe them.\"", "He tells you about Glaukos, a fisherman who ate a magic herb and turned into one of them, and fell in love with Scylla, before she was Scylla.", "\"When one of us loves one of you, we come up onto the land and walk, and it hurts, every step. Some of us do it anyway.\""],
    "the land": ["He asks you about trees, and what it's like to stand on something that doesn't move, and whether you're ever afraid of falling off.", "\"Goats! Tell me about goats again.\" He listens to everything you know about goats with enormous attention.", "\"I went up a river once, as far as the fresh water. It tasted of nothing at all. How do you live like that?\""],
  },
};
/** And about a topic they don't care for. */
export const TOPIC_BORED: Record<WildKind, string[]> = {
  nymph: ["She listens politely, the way a cat listens to rain, and then asks you whether you've noticed the light on the water.", "\"Mortal things,\" she says, a little bored, and looks away into the trees.", "She doesn't answer. When you look she's plaiting grass and humming, and you're not sure she heard."],
  satyr: ["He yawns, enormously, showing all his teeth. \"Is there wine in this story?\"", "\"Boring!\" he says cheerfully, and kicks a stone at a tree.", "He's stopped listening halfway and is trying to balance a pinecone on his nose."],
  merfolk: ["He listens with his head on one side, the way a seal listens, and then ducks under and comes up somewhere else.", "\"Land things,\" he says, and flicks water at you with his tail.", "He's watching a gull while you talk. When you stop he says \"Mm,\" politely."],
};

/** What they'll tell you of themselves, a piece a day: where they came from, what they want, what they fear. */
export const STORY: Record<WildKind, string[][]> = {
  nymph: [
    ["\"My father is the river below the hills. He never says much. Rivers don't.\"", "\"I was born out of the mountain's dew, on a morning with no wind. That's all a nymph needs to be born.\"", "\"My mother was one of Artemis's own band. She's a laurel now, in Thessaly. I visit her.\""],
    ["\"I'd like to see the sea, once. The real sea. The naiads say it's too salty and the Nereids are stuck up, but I'd like to see.\"", "\"I want someone to remember me the way the old songs remember Echo. Without the sad part.\"", "\"I'd like to dance once at the god's festival, in the open, with the mortals watching and not afraid.\""],
    ["\"Fire,\" she says. \"Only fire. A nymph whose tree burns doesn't come back.\"", "\"Being forgotten. When no one leaves flowers at a spring, it goes quiet, and then it goes dry.\"", "\"Gods,\" she says, very quietly. \"When they want something, they don't ask.\""],
  ],
  satyr: [
    ["\"I was born in a vineyard on Naxos, under a vine, on the first night of the vintage. My mother says. I don't remember. I was drunk.\"", "\"My father was old Silenus, or one of his brothers. There were a lot of brothers. It was a busy year.\"", "\"I came over the sea with the god's ship, the one with the vines growing up the mast. Then I fell off it.\""],
    ["\"I want a jar of wine so big I can live in it. I'd have a little window.\"", "\"I want to win a piping contest against Pan. Just once. In front of everyone.\"", "\"I want a nymph to not run away. Just to see what happens next.\""],
    ["\"Apollo,\" he says, and touches his own skin, and doesn't laugh. \"After Marsyas. We all are.\"", "\"Getting old and slow. A satyr who can't dance just sits on a rock and complains. I've seen it.\"", "\"Water,\" he says darkly. \"Wells. Rivers. The sea. Too much of it, all over the place.\""],
  ],
  merfolk: [
    ["\"I was born in a sea-cave off Euboea, in the year of the great tides. My mother says I came out singing.\"", "\"My father is one of Triton's sons. There are a lot of them. He blows the conch for the storms.\"", "\"I hatched. No, I'm joking. I don't know where I came from. The sea, I suppose. Everyone does.\""],
    ["\"I want to see snow. They say it's water that's forgotten how to be water. I'd like to see that.\"", "\"I want to hear a whole city at once, all its voices. From the harbour, at night, with my head just out of the water.\"", "\"I'd like to be the one who finds the drowned bell of Helike. It still rings, they say, at the bottom of the gulf.\""],
    ["\"Nets,\" he says, and his face goes dull. \"Once, I was in a net. All night, drying in the air.\"", "\"Drying out. Being caught on the land when the tide goes out and the sun comes up.\"", "\"The things in the deep that are older than the gods. If they wake up all at once.\""],
  ],
};
/** What they wish for: a thing to bring them (none they can't bear). */
export const WISHES: Record<WildKind, string[]> = {
  nymph: ["Mirror", "Pearl", "Garland", "RockCrystal", "Lily", "Narcissus", "Amber", "Hyacinth"],
  satyr: ["Aulos", "Syrinx", "Wine", "Must", "Figs", "OldCoin", "Garland", "Cheese"],
  merfolk: ["Mirror", "Garland", "Bread", "Honey", "Amber", "Lyre", "Pomegranate", "Figs"],
};

/** The kind's sprite. */
export const wildTex = (w: WildOne, doing?: WildDoing) => (w.kind === "merfolk" ? (w.special === "race" || w.special === "netted" || w.sat?.triton ? "merfolk" : "seafolk") : w.kind === "satyr" ? (doing === "asleep" || doing === "nap" ? "satyrsleep" : "satyr") : `nymph_${w.nymKind ?? "dryad"}`);
/** And its frame, for the sea-folk (a mermaid or a merman; a triton; a triton in a net). */
export const wildFrame = (w: WildOne, female?: boolean, doing?: WildDoing) => (w.kind !== "merfolk" ? 0 : w.special === "race" || w.special === "netted" || w.sat?.triton ? (doing === "netted" ? 2 : 1) : female ? 0 : 1);

// ---------------------------------------------------------------- where they are, and what they're doing
const hash = (...n: number[]) => { let h = 2166136261; for (const x of n) { h ^= x | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } return (h >>> 0) / 4294967296; };
const idNum = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) | 0, 7);

/** The time of day, as their days go: dawn, day, dusk, night (hours from sunrise; dl the daylight). */
export function wildSlot(h: number, dl: number): "dawn" | "day" | "dusk" | "night" {
  return h < 1.5 ? "dawn" : h < dl - 1.5 ? "day" : h < dl + 2.5 ? "dusk" : "night";
}
/**
 * Where one of them is now, and doing what: at home most of the time, but by day a nymph is off on a neighbouring
 * stretch now and then, and a satyr often (only to country you've seen, and of the right sort). A third of the day each
 * part of it, so they come and go while you're about. Night: nymphs asleep at home (unseen), satyrs reveling at home
 * till late and then asleep where they fell.
 */
export function wildWhere(w: WildOne, day: number, h: number, dl: number, neighbours: (home: string, kind: WildKind) => string[]): { key: string; doing: WildDoing } {
  const slot = wildSlot(h, dl), part = slot === "day" ? Math.min(2, Math.floor(((h - 1.5) / Math.max(1, dl - 3)) * 3)) : 0;
  const r = hash(idNum(w.id), day, part, slot.length), r2 = hash(idNum(w.id), day * 7 + part, 3);
  const N = neighbours(w.home, w.kind), away = (p: number) => (N.length && r < p ? N[Math.floor(r2 * N.length)] : w.home);
  const sp = w.specialDone ? undefined : w.special;
  if (w.kind === "nymph") {
    const wet = !!w.water || w.place === "spring" || w.place === "shallows" || w.place === "grotto" || w.place === "seacave";
    if (slot === "night") return { key: w.home, doing: "asleep" };
    if (slot === "dusk") return { key: w.home, doing: "dance" };
    if (slot === "dawn") return { key: w.home, doing: wet || sp === "bathe" ? "bathe" : "sing" };
    if (sp === "ivy") return { key: w.home, doing: "ivy" };
    if (sp === "bathe" && part === 0) return { key: w.home, doing: "bathe" };
    const key = sp ? w.home : away(w.nymKind === "naiad" || w.nymKind === "nereid" ? 0.12 : 0.3);
    const acts: WildDoing[] = key !== w.home ? ["wander", "wander", "sing", "weave"] : w.place === "crag" || sp === "echo" ? ["echo", "sing", "wander", "weave"] : wet ? ["bathe", "wander", "sing", "weave"] : ["wander", "sing", "weave", "weave"];
    return { key, doing: acts[Math.floor(r2 * 997) % acts.length] };
  }
  // The sea-folk: on a rock in the sun at dawn, about the sea by day (often off along it), singing at dusk, down in the deep by night.
  if (w.kind === "merfolk") {
    if (sp === "netted") return { key: w.home, doing: "netted" };
    if (slot === "night") return { key: w.home, doing: "deep" };
    if (slot === "dusk") return { key: w.home, doing: "sing" };
    if (slot === "dawn") return { key: w.home, doing: "bask" };
    return { key: away(0.4), doing: r2 < 0.75 ? "swim" : "bask" };
  }
  // Satyrs.
  if (slot === "night") return { key: w.home, doing: h < dl + 6 ? "revel" : "asleep" };
  if (slot === "dusk") return { key: w.home, doing: "revel" };
  if (slot === "dawn") return { key: sp === "sleeper" ? w.home : away(0.3), doing: "nap" };
  const key = sp === "piper" || sp === "sleeper" ? w.home : away(0.5);
  if (sp === "thief" && r2 < 0.6) return { key, doing: "thief" };
  if (sp === "piper" && r2 < 0.7) return { key, doing: "pipe" };
  if (sp === "sleeper" && r2 < 0.6) return { key, doing: "nap" };
  const acts: WildDoing[] = ["roam", "pipe", "drink", "nap", "roam", "dance", "thief"];
  const a = acts[Math.floor(r2 * 991) % acts.length];
  return { key, doing: a === "thief" && hash(idNum(w.id), day, 9) > 0.35 ? "roam" : a };
}

/** Their temper, interests, and wish, drawn once from their seed. */
export function wildPerson(w: WildOne, seed: number, hates: string[]) {
  const r = (i: number) => hash(seed, i, 41);
  const T = TEMPERS[w.kind]; w.temper ??= T[Math.floor(r(1) * T.length)].id;
  if (!w.interests?.length) { const p = [...TOPICS[w.kind]]; const a = p.splice(Math.floor(r(2) * p.length), 1)[0], b = p.splice(Math.floor(r(3) * p.length), 1)[0]; w.interests = [a, b]; }
  w.topicDay ??= {}; w.story ??= 0;
  if (w.wish === undefined) { const p = WISHES[w.kind].filter((x) => !hates.includes(x)); w.wish = p[Math.floor(r(4) * p.length)]; }
}
/** A piece of their story, in order: origin, wish, fear (each drawn by seed). */
export const storyLine = (w: WildOne, seed: number) => { const part = STORY[w.kind][Math.min(2, w.story)]; return part[Math.floor(hash(seed, w.story, 77) * part.length)]; };
