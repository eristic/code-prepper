import type { Stage } from './types';

// Pixel art for the road scene, kept as text so it is easy to edit.
// Each character is one pixel; '.' is transparent.

export const WALKER_COLORS: Record<string, string> = {
  k: '#161a2e', // outline
  h: '#6b4423', // hair
  s: '#f2c79b', // skin
  b: '#2743f0', // shirt
  r: '#e0503f', // backpack
  o: '#a8352b', // backpack shadow
  p: '#3a4066', // trousers
  w: '#f4f1e8', // shoes
};

// The walker is seen from behind, 16 x 24.
const BODY = [
  '......kkkk......',
  '.....khhhhk.....',
  '....khhhhhhk....',
  '....khhhhhhk....',
  '....khhhhhhk....',
  '....kshhhhsk....',
  '.....kssssk.....',
  '...kkkbbbbkkk...',
  '..kbbkrrrrkbbk..',
  '..kbbkrrrrkbbk..',
  '..kbbkrrrrkbbk..',
  '..kbbkrrrrkbbk..',
  '..kssoooooossk..',
  '...kkbbbbbbkk...',
  '....kppppppk....',
  '....kppppppk....',
];

const LEGS_STAND = [
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '...kwwwkkwwwk...',
  '...kkkkkkkkkk...',
];

// Left foot lifted, right foot planted.
const LEGS_STEP = [
  '....kppkkppk....',
  '....kppkkppk....',
  '....kppkkppk....',
  '...kwwwkkppk....',
  '...kkkkkkppk....',
  '.......kkppk....',
  '........kwwwk...',
  '........kkkkk...',
];

const mirror = (rows: string[]) => rows.map((r) => [...r].reverse().join(''));

/** Walk cycle: left step, stand, right step, stand. */
export const WALKER_FRAMES: string[][] = [
  [...BODY, ...LEGS_STEP],
  [...BODY, ...LEGS_STAND],
  [...BODY, ...mirror(LEGS_STEP)],
  [...BODY, ...LEGS_STAND],
];
export const WALKER_STAND = 1;

export const DIGITS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '001', '001'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
};

export interface Palette {
  sky: [string, string, string, string];
  sun: string;
  stars: boolean;
  hills: string;
  hillCap: string | null;
  grass: [string, string];
  road: [string, string];
  rumble: [string, string];
  line: string;
  tree: [string, string];
  trunk: string;
}

/** One landscape per stage, so the road changes as the cards get harder. */
export const PALETTES: Record<Stage, Palette> = {
  starter: {
    sky: ['#8fd0f2', '#b3e0f5', '#d6eef6', '#fbeedd'],
    sun: '#fff7c2',
    stars: false,
    hills: '#7fbf7a',
    hillCap: null,
    grass: ['#8fd16a', '#82c55f'],
    road: ['#8a8578', '#817c70'],
    rumble: ['#fbfbf4', '#f08fa6'],
    line: '#fff6c4',
    tree: ['#f29bb4', '#f7bccb'],
    trunk: '#7a5236',
  },
  easy: {
    sky: ['#58aeee', '#78c1f3', '#a3d6f7', '#d2ecfb'],
    sun: '#fff3a8',
    stars: false,
    hills: '#4c9a6a',
    hillCap: null,
    grass: ['#5cb34c', '#50a343'],
    road: ['#6d7180', '#646876'],
    rumble: ['#f3f3f3', '#d6453d'],
    line: '#f6ecab',
    tree: ['#2f7d3a', '#3c9347'],
    trunk: '#6b4423',
  },
  moderate: {
    sky: ['#ef8748', '#f5a55a', '#f9c582', '#fde3b6'],
    sun: '#fff5d6',
    stars: false,
    hills: '#96603f',
    hillCap: null,
    grass: ['#c2ae48', '#b3a03f'],
    road: ['#746c68', '#6a635f'],
    rumble: ['#f6ead2', '#b6502c'],
    line: '#fbe9a6',
    tree: ['#a8582a', '#c97a2e'],
    trunk: '#5a3a22',
  },
  helpers: {
    sky: ['#256a8c', '#3b8ba4', '#66b0b6', '#a9d9cf'],
    sun: '#f4fbe6',
    stars: false,
    hills: '#1f5266',
    hillCap: null,
    grass: ['#41a38d', '#39937f'],
    road: ['#5d6b77', '#55626d'],
    rumble: ['#eaf6f2', '#e08a3c'],
    line: '#e9f5c9',
    tree: ['#1d6b5c', '#27806e'],
    trunk: '#3d3a2c',
  },
  advanced: {
    sky: ['#12183a', '#1b2250', '#292e69', '#3d3c88'],
    sun: '#e9edff',
    stars: true,
    hills: '#0d112e',
    hillCap: null,
    grass: ['#24426e', '#1f3a62'],
    road: ['#3b3e55', '#35384d'],
    rumble: ['#cdd0e6', '#8a3566'],
    line: '#c9cdf0',
    tree: ['#152a4d', '#1c3760'],
    trunk: '#0f1630',
  },
  multiline: {
    sky: ['#e38cae', '#efa7b7', '#f7c7c3', '#fde7da'],
    sun: '#fffaf0',
    stars: false,
    hills: '#8c86b9',
    hillCap: '#fbfbff',
    grass: ['#eef3f9', '#dfe7f1'],
    road: ['#72768d', '#696d83'],
    rumble: ['#ffffff', '#c8516f'],
    line: '#fdf3c2',
    tree: ['#4f7d78', '#f4f8fb'],
    trunk: '#5b4a4a',
  },
};

export const GATE = {
  passed: { post: '#0b7f56', banner: '#0b7f56', ink: '#ffffff' },
  current: { post: '#1b30bd', banner: '#2743f0', ink: '#ffffff' },
  locked: { post: '#4a556f', banner: '#eceff3', ink: '#4a556f' },
};
