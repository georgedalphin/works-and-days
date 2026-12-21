// The things of the road down (katabasis.ts): registered into ITEMS at load, with their icons.
import { ITEMS } from "./data";

type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

ITEMS.SopCake = { id: "SopCake", value: 2, name: "Poppy honey-cake", greek: "melitta", kind: "material", desc: "Barley and honey and poppy, baked by Hecate's wise woman for the hound at the gate of the dead. Three heads; three cakes, at least." };
ITEMS.GoldenBough = { id: "GoldenBough", value: 0, name: "The golden bough", greek: "thallos chryseos", kind: "find", desc: "A branch of gold leaves that came away in your hand, as it comes for those the Fates allow. Show it to the ferryman; lay it at Persephone's door." };
ITEMS.DeadSeeds = { id: "DeadSeeds", value: 0, name: "Seeds of the pomegranate of the dead", greek: "rhoa", kind: "meal", desc: "Red as wet coral. Persephone ate six. Whoever eats the food of the dead belongs to them." };
ITEMS.TantalusPear = { id: "TantalusPear", value: 0, name: "A pear from Tantalus' tree", greek: "onchne", kind: "meal", desc: "Gold and heavy and smelling of summer. It is the food of the dead: whoever eats it stays." };
ITEMS.ElysianApple = { id: "ElysianApple", value: 0, name: "An apple of Elysium", greek: "melon", kind: "meal", desc: "The sweetest thing you have ever smelled. It is the food of the dead: whoever eats it stays." };
ITEMS.DisBread = { id: "DisBread", value: 0, name: "Bread from Hades' table", greek: "artos", kind: "meal", desc: "Grey bread, warm. It is the food of the dead: whoever eats it stays." };
ITEMS.FatherSickle = { id: "FatherSickle", value: 0, name: "Your father's sickle", greek: "drepanon", kind: "find", desc: "The old bronze sickle, the edge worn to a thin moon. He wanted you to have it. Carried, it lends you a level of Farming." };

export const UNDER_ICON_IDS = ["SopCake", "GoldenBough", "DeadSeeds", "TantalusPear", "ElysianApple", "DisBread", "FatherSickle"];

export function drawUnderIcon(c: Ctx, o: number, id: string): boolean {
  switch (id) {
    case "SopCake": px(c, o + 3, 7, 10, 5, "#8a5a2a"); px(c, o + 3, 6, 10, 2, "#d8a050"); px(c, o + 4, 5, 8, 1, "#e8c070"); px(c, o + 5, 7, 1, 1, "#3a2a1a"); px(c, o + 9, 6, 1, 1, "#3a2a1a"); px(c, o + 7, 8, 1, 1, "#c8302a"); px(c, o + 3, 12, 10, 1, "#5a3a1a"); return true;
    case "GoldenBough": px(c, o + 3, 13, 1, 2, "#8a6a2a"); for (let i = 0; i < 10; i++) px(c, o + 3 + i, 13 - i, 1, 1, "#a87a2a");
      for (const [x, y] of [[5, 9], [7, 7], [9, 5], [11, 3], [6, 12], [8, 10], [10, 8], [12, 6]]) { px(c, o + x, y, 2, 2, "#e8c040"); px(c, o + x, y, 1, 1, "#fff0a0"); } return true;
    case "DeadSeeds": for (const [x, y] of [[5, 6], [8, 5], [10, 7], [6, 9], [9, 9], [7, 11], [11, 10]]) { px(c, o + x, y, 2, 2, "#b8182a"); px(c, o + x, y, 1, 1, "#f05060"); } return true;
    case "TantalusPear": px(c, o + 7, 2, 1, 3, "#5a3a1a"); px(c, o + 6, 5, 4, 3, "#d8b040"); px(c, o + 5, 8, 6, 5, "#d8b040"); px(c, o + 6, 13, 4, 1, "#a88020"); px(c, o + 6, 6, 1, 4, "#f0e080"); return true;
    case "ElysianApple": px(c, o + 7, 2, 1, 3, "#5a3a1a"); px(c, o + 8, 2, 3, 2, "#5a9a3a"); px(c, o + 4, 5, 8, 8, "#e8d040"); px(c, o + 5, 13, 6, 1, "#b89a20"); px(c, o + 5, 6, 2, 3, "#fff8c0"); px(c, o + 10, 9, 2, 3, "#d0a020"); return true;
    case "DisBread": px(c, o + 2, 7, 12, 6, "#7a7470"); px(c, o + 3, 6, 10, 1, "#9a948e"); px(c, o + 4, 8, 2, 1, "#5a5450"); px(c, o + 9, 9, 2, 1, "#5a5450"); px(c, o + 2, 13, 12, 1, "#4a4440"); return true;
    case "FatherSickle": px(c, o + 7, 9, 2, 6, "#6a4a2a"); for (const [x, y] of [[8, 8], [9, 7], [10, 6], [11, 5], [11, 4], [10, 3], [9, 2], [7, 2], [6, 3]]) px(c, o + x, y, 1, 1, "#a8783a"); px(c, o + 10, 4, 1, 1, "#e0c080"); return true;
  }
  return false;
}
