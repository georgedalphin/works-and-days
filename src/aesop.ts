/**
 * Aesop (Jan 1, George): a teller of fables who turns up on the sixth day and stays, wandering the whole farm,
 * trailing after animals, and telling one fable a day. Tortoises come to the farm once he is there.
 * These are our own short tellings of the old fables, in his voice.
 */

/** He turns up this many days after the farm first knows of him (the sixth day of a new life). */
export const AESOP_AFTER = 5;
/** Once he is here: the chance each day that a tortoise has wandered onto the farm, and that a second one has. */
export const AESOP_TORTOISE = 0.35, AESOP_TORTOISE2 = 0.25;

export interface Fable { title: string; text: string; moral: string }

export const FABLES: Fable[] = [
  { title: "The Tortoise and the Hare", text: "The hare laughed at the tortoise's feet, so the tortoise offered him a race. The hare ran far ahead, and, sure of winning, lay down in the shade for a nap. He woke to find the tortoise plodding over the line.", moral: "Slow and steady wins the race." },
  { title: "The Fox and the Grapes", text: "A hungry fox saw fat grapes hanging high on a vine. He leapt and leapt and could not reach them. At last he trotted off with his nose in the air. \"They were sour anyway.\"", moral: "It is easy to scorn what you cannot have." },
  { title: "The Ant and the Grasshopper", text: "All summer the grasshopper sang while the ant carried grain to her store. When winter came the grasshopper, starving, knocked at the ant's door. \"You sang all summer,\" said the ant. \"Then dance all winter.\"", moral: "Work today for the days you will need it." },
  { title: "The Lion and the Mouse", text: "A lion caught a mouse and was about to eat it when the mouse begged, \"Spare me, and one day I'll repay you.\" The lion laughed and let it go. Later the lion was caught in a hunter's net, and the mouse gnawed through the ropes.", moral: "No kindness is wasted, and the small can help the great." },
  { title: "The Boy Who Cried Wolf", text: "A shepherd boy, bored on the hillside, cried \"Wolf!\" to watch the villagers come running. He did it twice and laughed at them twice. The third time a wolf really came, and he cried and cried, and no one came at all.", moral: "A liar is not believed even when he tells the truth." },
  { title: "The Crow and the Pitcher", text: "A thirsty crow found a pitcher with a little water at the bottom, too low for her beak. One by one she dropped pebbles into it until the water rose, and she drank.", moral: "Need teaches what strength cannot." },
  { title: "The North Wind and the Sun", text: "The North Wind and the Sun argued over who was stronger, and agreed that whoever could strip a traveller of his cloak would win. The Wind blew a gale, and the man only wrapped it tighter. Then the Sun shone warmly, and the man took the cloak off himself.", moral: "Gentleness does what force cannot." },
  { title: "The Goose That Laid the Golden Eggs", text: "A farmer's goose laid one golden egg every day. Growing greedy, he thought the goose must be full of gold, so he killed it and cut it open. There was nothing inside, and no more eggs.", moral: "Greed loses what it has." },
  { title: "The Town Mouse and the Country Mouse", text: "A town mouse visited his country cousin and sneered at his plain barley, so the country mouse went to town to feast. They had barely begun on the figs and cheese when the dogs burst in, and they ran for their lives. \"Keep your feasts,\" said the country mouse. \"I'll eat my barley in peace.\"", moral: "Better a crust in safety than a banquet in fear." },
  { title: "The Dog and His Reflection", text: "A dog crossing a stream with a bone in his mouth saw his reflection and thought it was another dog with a bigger bone. He snapped at it, and his own bone fell into the water and was gone.", moral: "Grasp at the shadow and you lose the substance." },
  { title: "The Wolf in Sheep's Clothing", text: "A wolf wrapped himself in a sheepskin and slipped in among the flock. That evening the shepherd, wanting mutton for his supper, picked the fattest sheep and killed it. It was the wolf.", moral: "The disguise that hides you can also undo you." },
  { title: "The Fox and the Crow", text: "A crow sat in a tree with a piece of cheese. A fox below praised her shining feathers and said surely her voice must be lovely too. The crow opened her beak to sing, and the cheese dropped straight into the fox's mouth.", moral: "Beware of flatterers." },
  { title: "The Frogs Who Wanted a King", text: "The frogs begged Zeus for a king. He threw down a log, and they were pleased until they saw it never moved. They begged again, and he sent them a water snake, which ate them one by one.", moral: "Be careful what you pray for." },
  { title: "The Oak and the Reed", text: "A great oak mocked the reed for bowing to every breeze. Then a storm came. The reed bent flat and rose again, and the oak, which would not bend, was torn out by the roots.", moral: "Better to bend than to break." },
  { title: "The Fox and the Stork", text: "The fox invited the stork to dinner and served soup in a flat dish. He lapped it up while she could only wet the tip of her beak. The stork asked him back, and served her dinner in a tall, narrow jar.", moral: "One bad turn deserves another." },
  { title: "The Milkmaid and Her Pail", text: "A milkmaid walked to market with a pail on her head, thinking: the milk buys eggs, the eggs make chickens, the chickens buy a fine dress, and in it I'll toss my head at the young men. She tossed her head. The pail fell.", moral: "Don't count your chickens before they hatch." },
  { title: "The Bundle of Sticks", text: "An old farmer's sons were always quarreling. He gave them a bundle of sticks and told each to break it, and none could. Then he untied it, and they snapped the sticks one at a time.", moral: "Together you are strong; apart, easily broken." },
  { title: "The Belling of the Cat", text: "The mice met to decide what to do about the cat. A young mouse said, \"Hang a bell around her neck, and we'll hear her coming.\" Everyone cheered. Then an old mouse asked, \"Good. Who will bell the cat?\"", moral: "It is one thing to propose, another to do." },
  { title: "The Lion's Share", text: "The lion, the fox and the ass went hunting together. The ass divided the kill into three fair parts, and the lion ate him. Then the fox heaped nearly everything for the lion and kept a scrap for himself. \"Who taught you to divide so well?\" asked the lion. \"The ass,\" said the fox.", moral: "We learn from others' misfortunes." },
  { title: "The Farmer and the Viper", text: "A farmer found a viper frozen in the snow and, pitying it, warmed it against his chest. As soon as it woke, it bit him.", moral: "Kindness to the wicked is often repaid with harm." },
  { title: "The Hare and the Hounds", text: "A hound chased a hare and gave up. A goatherd mocked him: \"The little one ran faster than you.\" \"Not so strange,\" said the hound. \"I was running for a meal. She was running for her life.\"", moral: "Need makes the swiftest runner." },
  { title: "The Ass in the Lion's Skin", text: "An ass found a lion's skin and put it on, and the animals fled from him, and he enjoyed it greatly. Then he brayed. The fox, who had run too, laughed. \"I'd have feared you myself, if I hadn't heard you.\"", moral: "Fine clothes can't hide a fool who talks." },
  { title: "The Shepherd and the Sea", text: "A shepherd by the shore saw the sea lying calm and sold his flock to buy dates to trade by ship. A storm sank the ship and the dates with it. Years later, a friend admired the calm sea. \"It wants more dates,\" the shepherd said.", moral: "Misfortune teaches what calm seas hide." },
  { title: "The Bat, the Birds and the Beasts", text: "When the birds and beasts went to war, the bat kept to whichever side was winning, a bird one day and a mouse the next. When peace was made, neither side would have him, and now he flies only by night.", moral: "Whoever is on every side is trusted by none." },
  { title: "The Eagle and the Tortoise", text: "A tortoise begged an eagle to teach it to fly. The eagle carried it high into the air and let go. The tortoise fell onto a rock, and that was the end of it.", moral: "Don't long for what your nature forbids." },
  { title: "The Stag at the Pool", text: "A stag admired his antlers in a pool and was ashamed of his thin legs. Then hunters came. His legs carried him far, until his antlers caught in a thicket and held him there for the hounds.", moral: "What we prize may ruin us, and what we scorn may save us." },
  { title: "The Travellers and the Bear", text: "Two friends were walking when a bear appeared. One scrambled up a tree; the other fell flat and played dead. The bear sniffed his ear and wandered off. \"What did it whisper?\" asked the first. \"Never travel with a friend who leaves you to the bear.\"", moral: "Trouble shows who your friends are." },
  { title: "The Gnat and the Bull", text: "A gnat settled on a bull's horn, and after a long rest asked politely whether he should go, so as not to burden him. \"I never knew you'd come,\" said the bull, \"and I won't know when you've gone.\"", moral: "The small often think themselves larger than they are." },
  { title: "The Mice and the Weasels", text: "The mice, always beaten by the weasels, chose generals and gave them horned helmets so all could see them. The weasels won again. The common mice slipped down their holes, and the generals, their horns stuck at the doors, were eaten.", moral: "Vanity can be heavy to carry." },
  { title: "The Farmer and His Sons", text: "A dying farmer told his lazy sons that treasure was buried in the vineyard. They dug up every row and found no gold, but the vines, so well turned, bore the richest harvest anyone had seen.", moral: "The treasure is in the work." },
  { title: "Hermes and the Woodcutter", text: "A woodcutter dropped his axe in a river. Hermes brought up a golden axe, then a silver one, and each time the man said, \"Not mine.\" When the god brought his own iron axe, he took it gladly, and Hermes gave him all three. A neighbor threw his own axe in and claimed the golden one, and got nothing back at all.", moral: "Honesty is the best policy." },
  { title: "The Tortoise and the Wedding", text: "Zeus invited all the animals to his wedding, and only the tortoise stayed home. Asked why, the tortoise said, \"There's no place like home.\" So Zeus made it carry its home on its back forever.", moral: "Take care what you say you love: you may be given it." },
];

/** What he calls out when you come near. */
export const AESOP_CALLS = {
  first: ["\"Ho there! Is this your land? A fine place for a story.\"", "\"Don't mind me, friend. I'm only passing. Slowly.\""],
  idle: ["\"That goat of yours has opinions, I can tell.\"", "\"Do you know what the fox said to the lion? No? Later, then.\"", "\"Every creature here has a story. I'm only listening.\"", "\"The ants are busy today. Shame on us both.\"", "\"Have you seen a tortoise go by? I lost mine. Or it lost me.\""],
  ready: ["\"I have a story in me today, if you want it.\"", "\"Come, sit. I've thought of one.\""],
  night: ["\"Even the owl is asleep. Nearly.\"", "\"Go on to bed. The stories will keep.\""],
  rain: ["\"The frogs are singing, the fools. They'll want a king next.\""],
};

/** Things he says when you sit with him. */
export const AESOP_SAYS = [
  "\"I was a slave once, on Samos. My master set me to carry the heaviest basket on the road: the bread. By evening it was the lightest.\"",
  "\"They say I'm ugly. So is the tortoise, and look how it gets on.\"",
  "\"A story is a little lie that tells a big truth. Don't let the priests hear me say that.\"",
  "\"I'll tell you what I told a king once: the bigger the man, the louder the fall.\"",
  "\"I don't follow the animals. We're going the same way, that's all.\"",
  "\"When the wolf preaches, look to your sheep.\"",
  "\"Look at the ants. Nobody tells them to work. Nobody needs to.\"",
];
