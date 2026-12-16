// Pixel sprites for the bus stop cat. Each string is one row; "." is transparent.
// Sprites face right and are mirrored when the cat faces left.
// o body, s stripes and shade, e eye, n nose, w white fur.

export type Sprite = readonly string[];

export const CAT_SIT: Sprite = [
  "......o...o",
  "......oo.oo",
  "......ooooo",
  "......oeoeo",
  "......oonoo",
  ".......ooo.",
  "......sooos",
  ".....oosooo",
  ".s...oooooo",
  ".s...ooswoo",
  "..sssoowwoo",
  "......w..w.",
];

export const CAT_BLINK: Sprite = CAT_SIT.map((row, index) => index === 3 ? "......ososo" : row);

export const CAT_TAIL_UP: Sprite = CAT_SIT.map((row, index) => (
  index === 7 ? "s....oosooo" : index === 8 ? ".s...oooooo" : index === 9 ? "..s..ooswoo" : index === 10 ? "...ssoowwoo" : row
));

// The raised paw sits just in front of the chest; the swipe lands it on the ground ahead.
export const CAT_PAW_UP: Sprite = [
  "......o...o.",
  "......oo.oo.",
  "......ooooo.",
  "......oeoeo.",
  "......oonoo.",
  ".......ooo..",
  "......sooosw",
  ".....oosooow",
  ".s...oooooo.",
  ".s...ooswoo.",
  "..sssoowwoo.",
  "......w.....",
];

export const CAT_PAW_DOWN: Sprite = [
  "......o...o..",
  "......oo.oo..",
  "......ooooo..",
  "......oeoeo..",
  "......oonoo..",
  ".......ooo...",
  "......sooos..",
  ".....oosooo..",
  ".s...oooooo..",
  ".s...ooswooo.",
  "..sssoowwooo.",
  "......w....ww",
];

export const CAT_WALK_A: Sprite = [
  "..........o.o.",
  "s.........oooo",
  ".s........ooeo",
  "..ooooooooooon",
  "..oososooooo..",
  "..oooooooooo..",
  "..o.o....o.o..",
  "..w.w....w.w..",
];

export const CAT_WALK_B: Sprite = [
  "..........o.o.",
  ".s........oooo",
  "s.........ooeo",
  "..ooooooooooon",
  "..oososooooo..",
  "..oooooooooo..",
  "...o.o..o.o...",
  "...w.w..w.w...",
];

export const CAT_CROUCH: Sprite = [
  "..........o.o.",
  "..........oooo",
  "s.........ooeo",
  ".sooooooooooon",
  "..oososooooo..",
  "..oooooooooo..",
  "..ww.....ww...",
];

export const CAT_JUMP: Sprite = [
  "............o.o.",
  "............oooo",
  "ss..........ooeo",
  "..soooooooooooon",
  "...oososooooo...",
  "..ww.......oow..",
  ".w...........w..",
];

export const CAT_SLEEP_A: Sprite = [
  "........o.o.",
  "..ooooo.oooo",
  ".oososooooso",
  ".oooooooooon",
  "oooooooooooo",
  ".sssssssss..",
];

export const CAT_SLEEP_B: Sprite = [
  "........o.o.",
  ".oooooo.oooo",
  "ooososooooso",
  "ooooooooooon",
  "oooooooooooo",
  ".sssssssss..",
];

export const CAT_ROLL_A: Sprite = [
  "..w..w..w..w.",
  "..o..o..o..o.",
  ".oowwwwwwoooo",
  "soooooooooeoo",
  ".sooooooooon.",
];

export const CAT_ROLL_B: Sprite = [
  ".w..w....w..w",
  "..o..o..o..o.",
  ".oowwwwwwoooo",
  "soooooooooeoo",
  ".sooooooooon.",
];

export const ZZZ: Sprite = [
  "zzzz",
  "..z.",
  ".z..",
  "zzzz",
];

export const MOON: Sprite = [
  ".mmm.",
  "mm...",
  "m....",
  "mm...",
  ".mmm.",
];

// 3 x 5 LED digits for the departure board; "1" is a lit pixel.
export const LED_GLYPHS: Record<string, readonly string[]> = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  ":": ["0", "1", "0", "1", "0"],
};
