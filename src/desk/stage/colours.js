/* Colours of the dots and the 3D objects. They are drawn and can't read CSS; the page's own colours are in desk.css.
   Two meanings run through everything: green = done by software, plum = a person. */

/** Three close tones each, for the dots that stand for people and for software. */
export const PEOPLE = ["#66396c", "#5a3060", "#75487b"];
export const SOFTWARE = ["#229a84", "#1a8b76", "#33a892"];

export const SOLID = {
  base: "#cfe9ca", warm: "#eadcec", low: "#b6dab3", // slabs: software, people, and what stands on them
  tool: "#8fb092", slot: "#587a5d", key: "#739677", dark: "#789a7c", off: "#9dbf9f", // what is already there
  paper: "#ffffff", line: "#9bbd9d", guide: "#51645a", name: "#0f1f18",
  soft: "#1f9b83", softMid: "#157a66", softDeep: "#0a4438",
  person: "#70457a", personDeep: "#eadcec",
};

/** Light on the objects from below, from above and from the lamp; how dark shadows are; how much gloss there is. */
export const LIGHT = { uBelow: [0.34, 0.37, 0.34], uAbove: [0.5, 0.52, 0.5], uKey: [0.66, 0.65, 0.63], uDeep: 0.62, uShine: 0.25 };
