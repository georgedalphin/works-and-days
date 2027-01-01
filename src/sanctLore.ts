/**
 * (Dec 29, George: at Delphi you should be able to talk to everyone, and every strange statue and thing there should
 * tell you what it is.) The people who stand about the sanctuaries, and what the things there are.
 *
 * FOLK_TALK: a figure from a sanctuary's layout (sites.ts Fig.id) that has no talk of its own elsewhere. Each has a
 * name, what they are, a greeting, and a few things you can ask them.
 * DECO_LORE: a picture from a sanctuary's layout (Deco.key) that has nothing else to do. Its label, and what it is;
 * where there are several of a kind (Delphi's tripods), each tells a different one, picked by where it stands.
 */
export interface FolkTalk { name: string; role: string; hello: string; asks: [string, string][] }

export const FOLK_TALK: Record<string, FolkTalk> = {
  // ---------------------------------------------------------------- Delphi
  dlpriest1: { name: "Eumolpos", role: "one of the Hosioi, the five holy men; keeper of the altar fire", hello: "He feeds the fire on the great altar with split laurel and pine, a stick at a time, never letting it sink. \"The god's fire,\" he says. \"It has not gone out since my grandfather's grandfather. Mind the smoke.\"",
    asks: [["Ask about the altar", "\"Goats, mostly, and a bull at the great festivals. Before anyone goes in to the Pythia a goat is sprinkled with cold water from Castalia. If it shivers all over, the god is willing that day. If it stands still, no one goes in, not a king, not anyone.\""],
      ["Ask about the Hosioi", "\"There are five of us, and always have been. Our fathers came down from Deukalion, who rode out the flood in his chest and came to rest on Parnassus above us. We do the things here that must be done exactly right, so the god has no cause to be angry.\""]] },
  dlpriest2: { name: "Kleomedes", role: "the prophetes, who gives the Pythia's words to those who ask", hello: "A tall man with a staff of laurel, standing at the foot of the temple steps where the askers come. \"You've come to ask the god something,\" he says. \"Everyone has. Have you washed?\"",
    asks: [["Ask how the oracle is given", "\"You wash at Castalia, you make your offering, you come up these steps. The Pythia sits on the tripod over the god's breath, chewing laurel, and the god speaks with her mouth. What she says is not always plain. I stand between: I hear it, and I give it to you in measure, in verse, as the god would want it told.\""],
      ["Ask if the god is ever wrong", "\"The god is never wrong. Men hear him wrong. A king asked once whether to march on his neighbors, and was told a great kingdom would fall. It did: his own. Ask carefully, and think about the answer longer than you think about the question.\""]] },
  dlpriest3: { name: "Phemonoe", role: "a priestess of the temple, who keeps the laurel and the barley-meal", hello: "She is grinding barley in a stone bowl by the temple wall, with a basket of laurel leaves beside her. \"For the hearth inside,\" she says. \"Laurel and barley, burned on the god's own hearth every morning before anything else.\"",
    asks: [["Ask about the Pythia", "\"She is a woman of Delphi, chosen from among us; not a girl, not a great lady. When she is the Pythia she is no one's wife and keeps no house. She was once a farmer's widow. Now the god uses her voice, and when he lets her go she is very tired, and sleeps like the dead.\""],
      ["Ask about the temple", "\"This is the fourth house the god has had. The first was a hut of laurel branches, brought from the vale of Tempe. The second the bees built, of wax and feathers. The third was bronze, and the earth swallowed it. This one is stone: Trophonios and Agamedes laid it, and the god paid them with death in their sleep, which he says is the best of gifts.\""]] },
  dlpriest4: { name: "Akakallis", role: "keeper of Apollo's laurel", hello: "An old man sitting on a stone under the great laurel, his hands folded on his stick. \"Don't break a twig of it,\" he says, without looking up. \"I'm too old to chase you.\"",
    asks: [["Ask about the laurel", "\"When Apollo had killed the serpent here, he had blood on his hands, and he went north to Tempe to be clean of it, and served a king there as a herdsman for a year. When he came back he brought a branch of laurel and planted it. This is the tree. He crowns himself with it, and the Pythia chews it, and the victors at his games will wear it.\""],
      ["Ask about Daphne", "\"A river's daughter in Thessaly, who wanted no man, and the god wanted her. She ran, and he ran after, and when he had her by the hair she called on her father and became a laurel under his hands. He loves the tree still. Whether she loves him, nobody has asked her.\""]] },
  dlpriest5: { name: "Hyperochos", role: "an elder of the Hosioi, who keeps the count of the gifts", hello: "He is sitting in a doorway with a tally-stick and a basket of pebbles, counting under his breath. \"Forty-one tripods on the Way,\" he says, \"and two more promised. Kings promise easily.\"",
    asks: [["Ask about the gift-houses", "\"The cities build them to keep their gifts out of the rain, and to be seen giving. Mycenae's is the richest, and they want you to know it. Thebes built hers when Kadmos' people still remembered the cow that led them. Each one is a city saying to the god: remember us.\""],
      ["Ask about the gifts", "\"Gold, when they have it. Bronze, always: tripods and cauldrons and spits and the arms of beaten men. A tenth of the spoils of a war is the god's, and a wise king pays it before the god has to ask.\""]] },
  dlpilgrim1: { name: "Kallirhoe", role: "a woman of Phokis, come to ask the god", hello: "She is wringing out her hair beside the spring, shivering. \"So cold,\" she says. \"They say it makes you clean all through. I think it just makes you cold.\"",
    asks: [["Ask what she's come to ask", "\"Whether to marry the man my father has chosen, or the one I have. My father thinks I'm asking about the harvest. Don't tell him.\""],
      ["Ask about the spring", "\"Kastalia was a girl of Delphi, and the god chased her too, and she threw herself into this spring rather than be caught. Now it's hers. The Muses drink here, they say, and anyone who drinks may come away a singer.\""]] },
  dlpilgrim2: { name: "Dryops", role: "a man from Krisa on the plain below", hello: "\"I come up every year,\" he says, filling a skin from the spring. \"Krisa's down there, by the sea, and our olive groves go right down to the water. The god looks after us. Mostly.\"",
    asks: [["Ask about Krisa", "\"The port where the ships put in for Delphi. Everyone comes through us: kings, cities, beggars. We take a little from all of them for the road up. Some say too much. The god hasn't said so, yet.\""],
      ["Ask about the road", "\"Up from the sea through our olives, up the ravine, and in by the Sacred Way. Watch your feet past the cliffs after rain. The rocks come down.\""]] },
  dlpilgrim3: { name: "Antiphates", role: "a man of Argos, on the Sacred Way", hello: "He and his wife are standing in front of one of the tripods on the Way, reading nothing in particular off it, holding hands. \"We've been walking eleven days,\" he says.",
    asks: [["Ask why they've come", "\"Seven years married, and no child. We've given to Hera at home, and to Eileithyia, and nothing. So we came to ask Apollo whose anger it is, and what will mend it.\""],
      ["Ask about Argos", "\"The oldest city there is, we say, and Mycenae says otherwise. Hera's city: her great sanctuary stands between us and them, and she watches both. Danaos' daughters came to us from Egypt; Perseus was born to us. Ask in Mycenae and they'll tell you he was theirs.\""]] },
  dlpilgrim4: { name: "Polymede", role: "a woman of Argos, on the Sacred Way", hello: "\"Don't mind him,\" she says. \"He gets talkative when he's afraid of the answer.\"",
    asks: [["Ask what she hopes for", "\"A child. Or a reason, if there isn't to be one. A reason would be something. Then I'd know whom to stop praying to.\""],
      ["Ask about the tripods", "\"Every one is a city's thanks, or a king's. If the god gives us a child, we'll give a little bronze bowl. It won't stand on the Way with these. But the god will know whose it is.\""]] },
  dlherald: { name: "Lykoreus", role: "the god's herald, at the gate", hello: "He stands in the gateway in a white robe with a staff, calling out to the people on the Way below in a big trained voice: \"Clean hands, clean hearts! Wash, and come up! The god is at home!\"",
    asks: [["Ask when the god answers", "\"On the seventh of the month, the god's own birthday, and on other days when the signs are good and the goat shivers. In the three winter months he is away among the Hyperboreans at the back of the north wind, and Dionysus keeps the place. No oracles then.\""],
      ["Ask who may go in", "\"Anyone clean. Kings and shepherds, Greeks and strangers. Not anyone with blood on their hands that hasn't been washed off by the proper rites: the god himself had to go and be cleansed once, and he doesn't let anyone else skip it.\""]] },
  dlpilgrim5: { name: "Euandros", role: "a shepherd from Arcadia", hello: "He is squatting by the fire, turning a bit of goat on a stick. \"Sit, sit. Plenty for two, if you're not too hungry.\"",
    asks: [["Ask why he's come", "\"Wolves. Every spring, more of them, and bolder. My father sent me to ask which god we've angered, and what to give. I think it's just wolves. But my father is old, and I came.\""],
      ["Ask about Arcadia", "\"Mountains and oak woods and goats, and Pan. We were there before the moon, we say. Nobody comes to Arcadia to conquer it. There's nothing to take but the goats, and the goats would win.\""]] },
  dlpilgrim6: { name: "Aiglē", role: "a woman from Thessaly", hello: "She is mending a sandal by the fire. \"Five days, waiting,\" she says. \"The goat wouldn't shiver. Again tomorrow.\"",
    asks: [["Ask about the waiting", "\"Everyone waits. You buy your cake for the god and you wait for a good day and your turn. The rich go first, of course, and cities before them. We sit here and eat our bread and tell each other our questions.\""],
      ["Ask about Thessaly", "\"Horses and wide plains, and the vale of Tempe, where the god went to be cleansed. Our witches can pull the moon down out of the sky, they say. I've never seen it. I've never wanted to.\""]] },
  dlpilgrim7: { name: "Mnesitheos", role: "an old man from Athens", hello: "An old man wrapped in a cloak, though it isn't cold, sitting a little apart from the others. \"I came to ask a question,\" he says, \"and I've forgotten it. I'm hoping it comes back to me before my turn.\"",
    asks: [["Ask about Athens", "\"A small city, but old, on its rock, Athena's. We say we sprang from the earth there; Erichthonios our king was born of it. Poseidon and Athena fought for us, and she gave us the olive, and he gave us a salt spring, and we chose the olive. He has never quite forgiven us.\""],
      ["Ask if he's remembered", "He thinks for a long time. \"I think I meant to ask whether I'd done right. About something long ago. But I'm too old now for the answer to change anything, so perhaps it's only that I wanted to see the place once.\""]] },
  // ---------------------------------------------------------------- Knossos
  kncourtier1: { name: "Rhadamanthys", role: "Minos' brother, who judges in the palace", hello: "A stern man in a fine robe, standing near the throne with his arms folded. \"My brother hears the great matters,\" he says. \"I hear the rest. Have you a matter?\"",
    asks: [["Ask about Minos", "\"Zeus' son by Europa, as I am, and Sarpedon. Our mother came here on the back of a bull from the sea. Every ninth year Minos goes up into Zeus' cave on Ida and comes down with new laws. He is a just king. Too just, some say: justice without mercy is a hard stone to sit on.\""],
      ["Ask about Crete's laws", "\"The laws are given by Zeus himself, through my brother. Men eat together in their halls, and the young are raised hard. We have a hundred cities on this island, and the laws hold them all.\""]] },
  knqueen: { name: "Pasiphae", role: "the queen, daughter of Helios", hello: "She is sitting very still in the hall with the dolphins painted on its walls. Her eyes are too bright to look into for long, like light on water. \"A visitor,\" she says. \"How kind. No one visits me.\"",
    asks: [["Ask about her father", "\"Helios, who sees everything. My sister is Circe, on her island; my brother Aietes keeps the golden fleece in Kolchis. We are a family of seers and spellmakers. It does us very little good.\""],
      ["Ask about the bull", "She looks at you for a long moment. \"Minos kept back the god's bull, and Poseidon punished him through me. That is all there is to say about it, and I have said it.\" She turns her face to the painted dolphins."]] },
  kncourtier2: { name: "Akalle", role: "a lady of the court", hello: "\"You're not Cretan,\" she says, looking at your clothes. \"From the mainland? I'm told they wear wool there in summer. Is it true?\"",
    asks: [["Ask about the court", "\"We dance, we watch the bull-leapers, we go out in boats. There are feasts in the court with the bulls let loose, and the young men and women go over their horns. You must see it before you go.\""],
      ["Ask about the frescoes", "\"The painters come from all over the island, and some from Egypt. They paint the wet plaster quickly, before it dries. The colors go into the wall and stay there for ever.\""]] },
  kncourtier3: { name: "Miletos", role: "a young man of the court", hello: "A young man with long dark hair and a slim waist, gold at his wrists. \"Ariadne's friend?\" he says. \"Everyone wants to be Ariadne's friend.\"",
    asks: [["Ask about the Labyrinth", "He lowers his voice. \"Don't. Everyone knows what's in it, and nobody says. Daedalus built it so well that he nearly couldn't find his own way out. Every nine years the Athenians send us their children, and they go in, and that's the end of them.\""],
      ["Ask about himself", "\"I'll have a ship of my own one day, and go east and found a city, and they'll name it after me.\""]] },
  knsteward: { name: "Deukalos", role: "the palace steward", hello: "He has a clay tablet in one hand and a stylus in the other, and doesn't look up. \"Twenty-two jars of oil from Phaistos. Eighteen of wine. If you've brought something, it goes in the west magazines.\"",
    asks: [["Ask about the stores", "\"Oil, wine, grain, figs, wool, honey. Every town on the island sends its share, and every share is marked down. The jars down there would fill a hundred ships. Hunger doesn't come into Knossos.\""],
      ["Ask about the writing", "\"Marks for things and marks for numbers, pressed into clay. The clay keeps until a fire bakes it hard, and then it keeps for ever. A clever thing. Daedalus didn't think of it, whatever he tells you.\""]] },
  knstorer: { name: "Thalos", role: "a storeman in the magazines", hello: "A big man with oil to the elbows, rolling a jar on its rim. \"Mind your feet. The floor's slick in here. One jar of oil spilled is a day's pay.\"",
    asks: [["Ask about the jars", "\"Taller than a man, some of them. You can stand inside one, if you're mad. A thief once hid in one and the steward had it filled with oil before anyone knew he was there.\""],
      ["Ask about the palace", "\"Twelve hundred rooms, they say, and I've been in maybe forty. Up and down stairs, round light-wells. You get lost. You'd think that's what the Labyrinth's named for, but they say the word's for the double axe.\""]] },
  kndancer1: { name: "Kore", role: "a dancer on Ariadne's floor", hello: "She is breathless and laughing, her hands on her knees. \"Again from the start,\" she calls to the others. \"Daedalus made this floor for Ariadne, and she wants it danced properly.\"",
    asks: [["Ask about the dance", "\"A dance like the crane's, winding in and out. It goes the way the Labyrinth goes: in to the middle, and out again. Someone who knows the dance knows the way. Or so Ariadne says.\""], ["Ask about Ariadne", "\"She dances better than any of us, and she's the king's daughter, and she's bored. You can see it on her. She wants to go somewhere.\""]] },
  kndancer2: { name: "Kres", role: "a dancer", hello: "\"Join in!\" he says, holding out a hand. \"No? Then stand out of the circle. It brings bad luck to break it.\"",
    asks: [["Ask about the steps", "\"Hand in hand, a long line, winding. The leader takes you into the middle and you turn and come out. Very easy. Very difficult. Like most things.\""], ["Ask about the festivals", "\"At the great feasts the whole court dances here, and the people watch from the steps. There's a dance for the goddess, and a dance for the bull, and a dance for the dead.\""]] },
  kndancer3: { name: "Phaidra", role: "a girl dancing with the others", hello: "A young girl, younger than the rest. \"Ariadne's my sister,\" she says, proudly. \"I'm going to be a better dancer than her.\"",
    asks: [["Ask about her sister", "\"She's very beautiful and she knows it. She likes heroes. Every time a ship comes in she goes down to see who's on it.\""], ["Ask about growing up", "\"I'm going to marry a king, a great one, from Athens maybe. Ariadne laughs at me.\""]] },
  kndancer4: { name: "Glaukos", role: "a dancer", hello: "\"We practice every morning while it's cool,\" he says. \"By noon the floor's too hot for bare feet.\"",
    asks: [["Ask about his name", "\"The king's son had my name. He fell into a jar of honey when he was little, and drowned. A seer found him and a snake brought him back with an herb. That's the story. My mother thought it was lucky.\""], ["Ask about Crete", "\"The great island, in the middle of the sea. Ships go out from here to everywhere. Where there's an island, there's a Cretan on it.\""]] },
  knseller1: { name: "Karme", role: "a woman selling in the town", hello: "\"Figs, fresh this morning,\" she calls. \"Honey! Saffron! The best saffron on the island, from the hills behind Amnisos.\"",
    asks: [["Ask about the saffron", "\"Crocus flowers, picked by girls in autumn, the little red threads pulled out one by one. A hundred flowers for a pinch. For dye, and medicine, and the goddess. It's worth more than silver.\""], ["Ask about the town", "\"Thousands of us, round the palace, all the way to the river. Potters, smiths, weavers, sailors' widows. Minos rules, but the town feeds him.\""]] },
  knseller2: { name: "Pteras", role: "a potter selling cups in the town", hello: "Rows of cups so thin you can see light through them, painted with lilies and octopuses. \"Eggshell ware,\" he says. \"Don't touch unless you're buying. They break if you look at them hard.\"",
    asks: [["Ask about the pots", "\"Fast wheel, fine clay, a good hand. The octopus is the hardest: eight arms, all winding round the pot, and none of them meeting wrong. I learned it from my father. Nobody on the mainland can do it.\""], ["Ask about the sea", "\"Everything we paint is the sea, or the flowers. Octopus, dolphin, flying fish, seaweed. The sea's our wall. No one comes against Crete across it.\""]] },
  knwater: { name: "Eilithyia", role: "a woman drawing water", hello: "She is balancing a jar on her head with one hand. \"The cleanest water in Knossos,\" she says. \"Piped down from the hills in clay pipes, as far as the palace.\"",
    asks: [["Ask about the pipes", "\"Clay pipes, each one fitting into the next, all the way from the spring. The palace has water flowing through it, and drains under the floors. Even the queen's bath has a drain. Daedalus' work, or his master's.\""], ["Ask about her name", "\"For the goddess of childbirth. Her cave is up the river at Amnisos. My mother had a hard time with me and promised her my name.\""]] },
  kntown1: { name: "Amnisios", role: "a sailor of Knossos", hello: "Weathered, gold ring in his ear. \"Back from Egypt three days ago,\" he says. \"You should see their river. It floods every summer, on purpose.\"",
    asks: [["Ask about his voyages", "\"Egypt, Cyprus, the Syrian coast, all the islands. We take oil and wine and cloth and pots, and bring back gold, ivory, tin, linen, blue stone. Minos' fleet keeps the sea clear of pirates. Mostly.\""], ["Ask about Talos", "\"The bronze man who walks round the island three times a day and throws rocks at strange ships. I've seen him, far off, on the cliffs, shining. Daedalus made him, or Hephaestus, depending on who's telling.\""]] },
  icarus: { name: "Icarus", role: "Daedalus' son", hello: "A boy of fourteen or so, sitting on a bench with feathers in his lap, sorting them by size. \"My father says the island is a prison,\" he says. \"I think it's a fine place. But he says it.\"",
    asks: [["Ask about the feathers", "\"I collect them. Gulls, mostly, and eagles when I can get them. My father wanted the big ones especially. I don't know what for. He doesn't tell me things.\""], ["Ask about his father", "\"He's the cleverest man alive. He killed his nephew for being clever, they say, back in Athens. I asked him once. He went very quiet and then he showed me how to make a saw.\""]] },
  knleaper1: { name: "Ida", role: "a bull-leaper", hello: "A girl with her hair tied back tight, rubbing oil into her arms. \"You've come to watch?\" she says. \"It's best from the steps. Don't come into the court: the bull doesn't know you're a guest.\"",
    asks: [["Ask about the leaping", "\"You run at the bull. When he puts his head down to toss you, you take his horns and he throws you up, and you go over his back and the catcher takes you. You don't think. If you think you die.\""], ["Ask if she's afraid", "\"Always. That's the point. The goddess likes it when we're afraid and do it anyway.\""]] },
  knleaper2: { name: "Kydon", role: "a bull-leaper, the catcher", hello: "A young man with scars down both forearms. \"I'm the one who catches,\" he says. \"Nobody watches the catcher. That's fine. Nobody blames the catcher either, mostly.\"",
    asks: [["Ask about the scars", "\"Horns. Every leaper has them. The bull isn't trying to hurt you; he's trying to get rid of you. You can't blame him.\""], ["Ask about the bulls", "\"We raise them on the plain, and choose the fierce ones. They're sacred. After the feast the best of them goes to the god. Not to Poseidon, mind. Not any more.\""]] },
  knherd: { name: "Boukolos", role: "a herdsman of the king's bulls", hello: "A lean man with a goad, watching the bulls in the court. \"Keep to the walls,\" he says. \"They're calm today. They're calm until they aren't.\"",
    asks: [["Ask about the white bull", "\"Poseidon's. The god sent it up out of the sea for the king to sacrifice, and the king liked it too much and kept it, and gave the god a lesser one. And then... the queen. You'll hear it in the town. Not from me.\""], ["Ask about the herd", "\"Hundreds of head on the plain, all the king's. The best go to the court for the leaping, and the gods get theirs at the feasts.\""]] },
  knpriestess: { name: "Diktynna", role: "a priestess of the goddess", hello: "She stands by the little shrine with a snake wound round each arm, quite calm. \"Don't be afraid of them,\" she says. \"They're the house's snakes. They keep it safe.\"",
    asks: [["Ask about the goddess", "\"The Lady. Mistress of the animals, of the mountain and the snakes and the doves. The double axe is hers and the horns are hers. The men who come over the sea call her by other names. She doesn't mind.\""], ["Ask about the snakes", "\"Every house has its snake, that lives under the floor and keeps the luck of the house. You give it milk. If it goes, the luck goes with it.\""]] },
  knherdsman: { name: "Eumelos", role: "a goatherd among the olives", hello: "\"Lost?\" he says. \"The palace is that way. Everything's that way, here.\"",
    asks: [["Ask about the olives", "\"The king's, every one. They're older than the palace, some of them. My grandfather pruned that one. His grandfather planted it.\""], ["Ask about Ida", "\"The mountain where Zeus was born, in a cave, and the Kouretes clashed their shields so Kronos wouldn't hear him cry. The goat Amaltheia fed him. My goats are her goats' children, my father said.\""]] },
  kntraveller: { name: "Euneos", role: "a traveller on the road", hello: "A dusty man with a staff, resting on a stone. \"From Phaistos,\" he says. \"Two days on the road. Is that the palace? It is bigger than they said.\"",
    asks: [["Ask about Phaistos", "\"The other palace, in the south, on its hill over the Mesara plain. Minos' brother had it once. It's smaller than this and prouder.\""], ["Ask about the road", "\"Good stone road all the way, with guard-posts. Minos keeps it safe. On Crete nobody needs city walls: the sea is the wall, and the king's ships are the gate.\""]] },
  knguard1: { name: "Molos", role: "a guard at the Labyrinth's mouth", hello: "He has a tall shield of oxhide shaped like an eight and a long spear, and plants himself in your way. \"No one goes down there,\" he says. \"No one comes up, either.\"",
    asks: [["Ask what's below", "He looks at the other guard. \"The king's business.\" And then, quieter: \"You hear it at night. Bellowing. Like a bull, but not a bull.\""], ["Ask about his shield", "\"Oxhide over wicker, from neck to ankle. You can stand behind it and nothing gets through. Not arrows, not spears, not horns.\""]] },
  knguard2: { name: "Meriones", role: "a guard at the Labyrinth's mouth", hello: "\"Keep back,\" he says. \"This is the one place on Crete I'll ask you to keep away from.\"",
    asks: [["Ask about the tribute", "\"Every nine years seven youths and seven girls from Athens. They go in that gate with torches, and we close it behind them. Athens killed the king's son Androgeos, and this is the price. I don't like it. It isn't mine to like.\""], ["Ask about Minos", "\"A great king. Fair. Hard. He doesn't forget. Nobody's ever been forgiven by Minos that I know of.\""]] },
  // ---------------------------------------------------------------- (Jan 1) Dodona
  ddpeleia1: { name: "Timarete", role: "eldest of the Doves, the old women who hear the oak", hello: "She sits against the oak's roots with her eyes half shut, listening. \"Hush. He's talking. Not to you. Not yet.\"",
    asks: [["Ask why they're called the Doves", "\"Two black doves flew from Egyptian Thebes, long ago. One flew to Libya, to Ammon. One came here, and sat in this oak, and spoke with a woman's voice, and said there must be an oracle of Zeus here. So there is. We are her daughters, in a way.\""],
      ["Ask how the oak speaks", "\"In the leaves, mostly. In the doves, when they coo or fly up. In the bronze, when it rings true or false. In the spring. You have to listen with more than your ears. It took me forty years.\""]] },
  ddpeleia2: { name: "Promeneia", role: "one of the Doves", hello: "She is sorting folded strips of lead into baskets. \"Questions, questions. Everyone wants to know the same six things.\"",
    asks: [["Ask what people ask", "\"Whether to marry. Whether the child is his. Whether to go to sea. Who stole the sheep. Which god to pray to, to make the rain come. Whether it would be better to buy the field or the house. Mostly the sheep.\""],
      ["Ask if she reads the lead", "\"Of course not. The god reads it. We only hear what he says about it.\" She sniffs. \"Besides, most of them can't spell.\""]] },
  ddpeleia3: { name: "Nikandre", role: "the youngest of the Doves, grey already", hello: "\"Come in through the gap in the wall, not over it,\" she says. \"The bronze doesn't like to be stepped over.\"",
    asks: [["Ask about Dione", "\"She is Zeus' wife here, not Hera. Dione, the mother of Aphrodite. Don't say so at Argos.\""],
      ["Ask about the ring of bronze", "\"Cauldrons on tripods, all round, so close they touch. Strike one and it rings into the next and the next. The pilgrims give them, a tripod each, when the god has answered well. We have more than we know what to do with.\""]] },
  ddsellos1: { name: "Skiron", role: "one of the Selloi, Zeus' men, who sleep on the ground and never wash their feet", hello: "He is lying on a fleece on the bare earth, looking up at the oak. He does not get up. \"We sleep on the ground,\" he says, \"so the god can find us. Sit, if you like. Not on a stool.\"",
    asks: [["Ask about their feet", "\"Homer sings that we never wash our feet. It's true. How else would the earth know us?\" He wiggles his toes at you. They are very black."],
      ["Ask about the spring", "\"Cold as snow. Dip a burning torch in it, it goes out. Dip a dead one, it lights. Don't believe me. Try it.\""]] },
  ddsellos2: { name: "Hellos", role: "the oldest of the Selloi", hello: "An old man sitting in his hut's doorway, whittling an oak twig into nothing. \"Acorns,\" he says. \"Before Demeter gave men grain, we ate acorns here. Still do, in a bad year. Good acorns.\"",
    asks: [["Ask how old the oak is", "\"Older than Zeus being king. When Kronos ruled it was a sapling, and the doves came to it when it was already old. It will be here when we are all gone, and when the god has stopped talking, too.\""],
      ["Ask about the wind", "\"When the wind comes down off Tomaros the bronze boy's whip rings the basin all night, and the cauldrons answer it. You get used to it. Then it stops, and you can't sleep for the quiet.\""]] },
  ddpilgrim1: { name: "Agasikles", role: "a man from Korkyra, come to ask the god", hello: "He is sitting on his pack under an oak, counting out his lead strips. \"Three questions. I could only afford three. Which do I ask first?\"",
    asks: [["Ask what he'll ask", "\"Whether my brother has been cheating me on the ships. Whether I should forgive him if he has. And whether it will rain on my olives.\" He frowns at the strips. \"In that order.\""],
      ["Ask about the bronze boy", "\"We gave that, we Korkyraians: the boy with the whip. The knucklebones on the chains strike the basin when the wind blows. It means the god never stops listening. Also it means nobody here ever sleeps.\""]] },
  ddpilgrim2: { name: "Xenodike", role: "a woman from Ambrakia", hello: "\"I walked nine days,\" she says, and shows you her feet. \"The Selloi laughed at them. Theirs are worse.\"",
    asks: [["Ask what she's come for", "\"To ask which of the gods I've offended, that my children keep dying. The old women said the oak would know.\" She looks away. \"It knew.\""],
      ["Ask about the road", "\"Wolves in the passes. And a village where they put a curse on anyone who won't buy their cheese. I bought the cheese.\""]] },
  ddpriest: { name: "Thrasyllos", role: "priest at Zeus' altar", hello: "He is scraping the ash off the altar into a basket. \"Zeus of the Springs,\" he says. \"Zeus Naios, here. He lives in the water as well as the oak.\"",
    asks: [["Ask about the altar", "\"Bulls, when we get them. Oxen from the plain. The people of Epirus are rich in cattle, and the god likes them fat. The bones and fat go up, the meat comes down to us. That is fair.\""],
      ["Ask about Deukalion", "\"When the flood came, Deukalion built a chest, and when the waters went down he came here first, they say, and the oak told him what to do: throw his mother's bones behind him. He thought, and understood, and threw stones: the bones of Earth. They rose up men.\""]] },
  // ---------------------------------------------------------------- (Jan 1) Olympia
  oltrainer: { name: "Ikkos", role: "a trainer of runners", hello: "An old man with a switch, watching two young men stretch by the sill. \"Legs,\" he says, looking at yours. \"Hm. We'll see.\"",
    asks: [["Ask about the race", "\"One length of the track: a stadion. From the stone to the stone. Heracles marked it out, and paced it himself: six hundred of his feet. It's the oldest race there is. Come, race them, if you think you can.\""],
      ["Ask how to win", "\"Start fast, die slowly. And don't look round. The ones who look round are the ones who lose.\""]] },
  olpriest1: { name: "Iamos", role: "priest of Zeus, of the Iamidai, who read the fire", hello: "He is watching the smoke go up from the ash altar with great attention. \"It goes straight. Good.\"",
    asks: [["Ask about the altar of ash", "\"Every sacrifice since Heracles, its ash wetted with water from the Alpheios and plastered on. No other water will do. It grows a little every year. One day it will be as high as the hill.\""],
      ["Ask about his family", "\"My ancestor was Apollo's son by a nymph, left in the violets as a baby and fed on honey by two snakes. His father gave him the gift of reading fire, and we have had it since. I can see your future in that smoke.\" He looks. \"Ah. Well.\""]] },
  olpriest2: { name: "Basilas", role: "one of the Kings, the priests of Kronos", hello: "A priest in black, at the foot of Pelops' mound. \"Pelops is the first here,\" he says. \"Before Zeus, even, the heroes drink before the gods.\"",
    asks: [["Ask about Pelops", "\"His father Tantalos served him to the gods in a stew, to test them. Only Demeter ate, a shoulder; she was grieving and didn't notice. They put him back together with a shoulder of ivory. He came here, and won the king's daughter, and the land is named for him.\""],
      ["Ask about the Kings", "\"We sacrifice to Kronos on his hill at the spring equinox. He was king here first. It is only polite.\""]] },
  olpriestess: { name: "Physkoa", role: "priestess of Hera, of the Sixteen Women", hello: "She is carrying a folded cloth the color of saffron. \"For the goddess,\" she says. \"We weave her a new robe every four years. Sixteen of us, from sixteen towns.\"",
    asks: [["Ask about Hera's temple", "\"The oldest house of any god in this country. It was wood once, all of it; now the columns are being changed for stone one at a time, as the wood rots. One of them is still oak. Can you find it?\""],
      ["Ask about the girls' race", "\"At Hera's festival the maidens race too, with their hair down and one shoulder bare, a little shorter than the men's course. Hippodameia began it, to thank Hera for her marriage. The winners get an olive crown and a share of the cow.\""]] },
  // ---------------------------------------------------------------- (Jan 1) Helikon and Askra
  hkaskra1: { name: "Dios", role: "a farmer of Askra, old and sour", hello: "He is sitting on a stone by the well, glaring at the mountain. \"Bad in winter,\" he says. \"Hard in summer. Good never.\"",
    asks: [["Ask about Askra", "\"My father came here from Kyme, over the sea, because he was poor. He traded by ship and didn't make a living, so he came here to farm, and didn't make a living. Now I don't make a living here too.\""],
      ["Ask about his sons", "\"One works. The other one went to law with him over the land, and bribed the judges, and spent it all in the agora, and now comes round asking for more.\" He spits. \"Brothers.\""]] },
  hkaskra2: { name: "Melanippe", role: "a woman of Askra", hello: "She is drawing water. \"You've come to see the Muses,\" she says, not asking. \"They all do. Up the path. Mind the goats.\"",
    asks: [["Ask about the Muses", "\"They dance up on the top, round the altar. You can hear them, some mornings, when the wind is right. A shepherd from here went up after a lost kid once and came down a singer, and he never did a day's honest work again.\""],
      ["Ask about the springs", "\"Hippocrene on the top. Aganippe in the valley. Drink from either and you'll be making up songs about your goats all afternoon. And don't look in the pool by Thespiai. You know why.\""]] },
  hkaskra3: { name: "Lykon", role: "a ploughman", hello: "He is leaning on his plough, resting the ox. \"Stony,\" he says of the field. \"Everything here is stony. Even the people.\"",
    asks: [["Ask about ploughing", "\"When you hear the crane calling from the clouds, it's time. Plough naked, sow naked, reap naked, if you want to get it all done in time. Don't look at me like that. It's good advice.\""],
      ["Ask about the weather", "\"In the month Lenaion the north wind comes down off Thrace and flays the ox and goes straight through a goat. Not a sheep, the wool's too thick. Through an old man, though, and bends him like a wheel.\""]] },
  hkshepherd: { name: "Damon", role: "a shepherd on the mountain", hello: "He is sitting on a rock above his sheep, a laurel staff across his knees. \"Don't go up at night,\" he says. \"You'll see them, and then you'll never be right.\"",
    asks: [["Ask about the staff", "\"Cut it myself. It's not the one they give. They gave one to a man from Askra, once, who kept sheep here like me, and breathed a voice into him. I'm still waiting.\""],
      ["Ask about Narcissus", "\"A boy from Thespiai, too beautiful for anyone. A girl who could only say back the last thing said to her loved him, Echo, and he wouldn't have her, and she faded to a voice. Then he saw himself in that pool. Don't look too long.\""]] },
};

export interface DecoLore { label: string; texts: string[] }

export const DECO_LORE: Record<string, DecoLore> = {
  // ---------------------------------------------------------------- Delphi
  dl_tripod: { label: "Look at the tripod", texts: [
    "A great bronze cauldron on three legs, the god's own sign. A priest passing says it was given by the people of Thebes, for the oracle that sent Kadmos after a cow, to found their city where she lay down.",
    "A tall bronze tripod, green at the joints. Given by the Argives, a priest tells you, when the god told them how to be rid of a plague: the herb of the Healer, and an altar to Apollo the Wolf.",
    "A bronze tripod with lions on its handles. Given by Pelops, they say, when he had won his bride and his kingdom by a chariot race that he did not win honestly.",
    "A tripod with a cauldron deep enough to bathe a child in. The gift of Iolkos, for the god's warning to king Pelias to beware a man wearing one sandal.",
    "A plain bronze tripod, old and dented. A shepherd gave it, a priest says, the first man who found the god's breath here: his goats went mad at the cleft, and so did he, and began to prophesy.",
    "A bronze tripod rubbed bright at one leg, where pilgrims touch it for luck. The gift of Corinth, for the god's leave to found a city on its isthmus between two seas.",
    "A tall bronze tripod, its cauldron still faintly sooty inside. Herakles tried to carry off the Pythia's tripod once, when she wouldn't answer him, and the god himself came down to wrestle him for it. Zeus parted them with a thunderbolt. This is said to be one of those made after, in thanks it ended there.",
    "A new tripod, the bronze still pink. The gift of Mycenae: the tally-keeper says it's the third this generation, and Mycenae makes very sure everyone sees them.",
  ] },
  dl_heap: { label: "Look at the heaped gifts", texts: [
    "Gifts heaped by the Way where there's no more room on a stand: bronze cauldrons, bundles of iron spits, a helmet, a battered shield. Things given in thanks or in hope, too humble for a gift-house and too holy to take away.",
    "A heap of small gifts: little clay figures of oxen and horses, cheap bronze pins, a child's toy chariot, a wreath gone dry. The poor people's gifts. The priests say the god doesn't weigh them.",
  ] },
  dl_spoils: { label: "Look at the trophy", texts: [
    "A trophy: a post dressed in a beaten man's armor, his shield and helmet hung on it, two spears crossed behind. A tenth of every war's spoils belongs to the god, and this is how the victors pay.",
    "A trophy of captured arms on a post. The shield is a kind you don't know, long and narrow, from somewhere far off. Whoever set it up wanted the god to know how far they had gone to win it.",
  ] },
  dl_eaglepost: { label: "Look at the eagle on its pillar", texts: [
    "A golden eagle on a white pillar. Zeus let two eagles go from the two ends of the earth, east and west, to find its middle, and they met here, over the stone the priests call the navel.",
  ] },
  dl_laurel: { label: "Look at the laurel", texts: [
    "A young laurel, its dark leaves sharp-scented in the sun. All the laurels on this mountain are the god's. Pilgrims are allowed a leaf, not a branch, and the priests notice the difference.",
  ] },
  dl_gate: { label: "Look at the gate", texts: [
    "The gate of the god's ground, through the old wall. Past it, everything is Apollo's: the earth, the trees, the water, and you, while you're inside. A herald stands in it to call people up, and to stop anyone with blood on them who hasn't been made clean.",
  ] },
  dl_tent0: { label: "Look at the tent", texts: ["A pilgrim's tent, of patched hides, pegged down against the wind off the mountain. A family's things are piled inside: a waterskin, a cloak, a little bundle wrapped carefully, for the god."] },
  dl_tent1: { label: "Look at the tent", texts: ["A pilgrim's tent of dyed cloth, better than most here. Someone of means, then, but waiting their turn like everyone else for a good day and a shivering goat."] },
  dl_campfire: { label: "Look at the fire", texts: ["The pilgrims' fire, where everyone waiting for the oracle comes to sit at night. Every question in the world gets told round it in the end, the priests say, and that is why the god knows so much."] },
  dl_temple: { label: "Look at the temple", texts: [
    "The god's house, of stone, its porch faced with bronze shields and hung with garlands. This is the fourth temple here: the first was laurel boughs, the second beeswax and feathers, the third bronze. Trophonios and Agamedes built this one, and the god paid them with a gentle death.",
  ] },
  // ---------------------------------------------------------------- Knossos
  kn_labrys: { label: "Look at the double axe", texts: [
    "A great bronze double axe set up on a stand, taller than a man, its blades cut with patterns. The Cretans' holiest sign: the goddess's, and the bull's death. Labrys, they call it, and some say the Labyrinth is named for it: the house of the double axe.",
  ] },
  kn_horns: { label: "Look at the horns", texts: [
    "Horns of stone along the roof's edge, carved like a bull's, set up against the sky. The horns of consecration: wherever they stand, the place is holy, and the god is near.",
  ] },
  kn_fr_bulls: { label: "Look at the fresco", texts: [
    "A painted bull, huge and charging, and three youths in the air over him: one gripping the horns, one turning over his back, one landing behind with arms out. The painters have made the bull's legs stretch further than any bull's could, so you feel the speed of it.",
    "Bulls painted on the wet plaster, red-brown and white-dappled, charging across a blue ground. The Cretans paint what they love, and they love their bulls.",
  ] },
  kn_fr_procession: { label: "Look at the fresco", texts: [
    "A procession painted along the wall at life size: young men bearing jars and cups and cloths, marching toward the goddess. Their eyes are big and black and their waists narrow, and every one has the same calm face.",
    "Painted gift-bearers, walking in a line. The one in front carries a great rhyton in the shape of a bull's head. You've seen the real one, perhaps, in the palace.",
  ] },
  kn_fr_spirals: { label: "Look at the painted spirals", texts: [
    "Running spirals painted around the walls, red and blue and yellow, each winding into the next. They go round the room without beginning or end, like the dance on Ariadne's floor.",
    "Spirals and rosettes, painted in a band. Look too long and they begin to turn.",
  ] },
  kn_fr_griffins: { label: "Look at the griffins", texts: [
    "Two griffins painted on either side of the throne, lying among lilies: lion bodies, eagle heads, crests of peacock plumes. Guards of the king, and of whatever the king guards.",
  ] },
  kn_fr_dolphins: { label: "Look at the dolphins", texts: [
    "Dolphins painted swimming across the wall over a blue sea, with little fish darting round them. The queen's hall. You'd think the sea came in through the door.",
  ] },
  kn_kouloura: { label: "Look at the stone pit", texts: [
    "A round pit walled with stone, deep as a man is tall. A grain store, the steward says, or a place for the god's broken things. Opinions differ, and neither side is sure.",
  ] },
  kn_steps: { label: "Look at the steps", texts: [
    "Broad shallow steps, where the court stands to watch the dances and processions. They're worn in the middle by generations of feet.",
  ] },
  kn_bench: { label: "Look at the bench", texts: ["A stone bench worn smooth. Daedalus sits here in the evenings, the townsfolk say, and watches the birds."] },
  kn_stall: { label: "Look at the stall", texts: ["A market stall under an awning of striped cloth: saffron in little cloth bags, figs, honey in jars, and painted cups thin as an eggshell."] },
  kn_hill: { label: "Look at the hill", texts: ["A low hill east of the palace, honeycombed with something below: the guards won't say what. The grass on it never grows quite right."] },
  kn_throne: { label: "Look at the throne", texts: ["A high-backed throne of stone, its back shaped like a wave, or a mountain. Minos sits here to judge. Benches run round the walls for his counsellors, and griffins watch from either side."] },
  // ---------------------------------------------------------------- (Jan 1) Dodona, Olympia, Helikon
  dd_cauldron: { label: "Look at the cauldron", texts: [
    "A bronze cauldron on its tripod, touching its neighbors on either side. A name is scratched on one leg: a man of Thesprotia, who asked the god whether to buy a field, and was told yes.",
    "An old cauldron, green with age, one handle mended with a rivet. Its rim touches the next cauldron's rim, so that the ringing of one goes on into the other, all round the oak.",
    "A bright new tripod, given this spring. A folded strip of lead is tucked under its foot, a question someone never asked.",
  ] },
  dd_whip: { label: "Look at the bronze boy", texts: [
    "A bronze boy on a column, the gift of the Korkyraians, holding a whip whose three chains end in knucklebones. When the wind blows, they strike the bronze basin below him, and it rings, and the cauldrons answer. \"The Korkyraian whip,\" the pilgrims say, of anyone who never stops talking.",
  ] },
  dd_sleeper: { label: "Look at the sleeping man", texts: [
    "One of the Selloi, asleep on a fleece on the bare ground, his feet black and bare. They sleep on the earth so the god can send them dreams through it.",
    "A man of the Selloi, lying on his back with his eyes open, listening to the oak. He lifts one hand to you without moving anything else.",
  ] },
  dd_lead: { label: "Look at the strips of lead", texts: [
    "A heap of thin lead strips, each folded, each scratched with a question: \"Shall I marry?\" \"Is the child mine?\" \"Who stole my blankets and my pillows?\" \"Shall I do better by sailing, or farming?\"",
  ] },
  dd_hut: { label: "Look at the hut", texts: [
    "A low wattle hut with a steep thatch, one of the Selloi's. No bed inside, only fleeces on the earth floor.",
  ] },
  ol_post: { label: "Look at the post", texts: [
    "A stone post at the end of the track, worn smooth at hand height by runners slapping it as they finish.",
    "The turning post. In the long race, they say, the runners go round it and back; today they race one length only, from the stone sill to the stone sill.",
  ] },
  hk_altar: { label: "Look at the Muses' altar", texts: [
    "A little altar of white stone with a garland round it, honey cakes and violets on top. The Muses dance round it on soft feet, the shepherds say, at dawn, and their singing can be heard in Askra when the wind is from the mountain.",
  ] },
};

/** Which of a kind's tellings belongs to the one standing at p. */
export const loreText = (L: DecoLore, p: [number, number]) => L.texts[Math.abs(p[0] * 31 + p[1] * 17) % L.texts.length];
