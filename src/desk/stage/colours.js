/* Colours of the dots and the 3D objects. They are drawn and can't read CSS; the page's own colours are in desk.css.
   Two meanings run through everything: done by software (green, in Frost Aurora blue) and a person (plum, violet).
   Loaded with the stage, after look.js has settled which theme is showing. */
const frost = document.documentElement.dataset.look === "frost";
/** The box and the AirRAG panel are made of glass (look.js). */
export const glassy = document.documentElement.dataset.glass === "on";

/** Three close tones each, for the dots that stand for people and for software. */
export const PEOPLE = frost ? ["#7c3aed", "#6d28d9", "#8b3ff0"] : ["#66396c", "#5a3060", "#75487b"];
export const SOFTWARE = frost ? ["#1397c4", "#1f8fe0", "#0fa0bd"] : ["#229a84", "#1a8b76", "#33a892"];

const DESK = {
  base: "#cfe9ca", warm: "#eadcec", low: "#b6dab3", // slabs: software, people, and what stands on them
  tool: "#8fb092", slot: "#587a5d", key: "#739677", dark: "#789a7c", off: "#9dbf9f", // what is already there
  paper: "#ffffff", line: "#9bbd9d", guide: "#51645a", name: "#0f1f18",
  soft: "#1f9b83", softMid: "#157a66", softDeep: "#0a4438",
  person: "#70457a", personDeep: "#eadcec",
};
const FROST = {
  base: "#cfe0fb", warm: "#e0d6fb", low: "#b4c8ee",
  tool: "#8ea3c8", slot: "#5d7099", key: "#7389b3", dark: "#7f95bd", off: "#9db0d2",
  paper: "#ffffff", line: "#9fb0cc", guide: "#61728c", name: "#0c1626",
  soft: "#3f8cff", softMid: "#2c6fe0", softDeep: "#173f8f",
  person: "#8b4af2", personDeep: "#4d2a91",
};
export const SOLID = frost ? FROST : DESK;

/** Light on the objects from below, from above and from the lamp; how dark shadows are; how much gloss there is. */
export const LIGHT = {
  uBelow: frost ? [0.3, 0.32, 0.38] : [0.34, 0.37, 0.34], uAbove: frost ? [0.46, 0.48, 0.54] : [0.5, 0.52, 0.5],
  uKey: [0.66, 0.65, 0.63], uDeep: 0.62, uShine: 0.25,
};
