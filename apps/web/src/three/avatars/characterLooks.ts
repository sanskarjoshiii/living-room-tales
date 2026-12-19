export type HairStyle =
  | 'silver_bun'
  | 'short_grey'
  | 'dark_bun'
  | 'swept_beard'
  | 'wavy_long'
  | 'side_part'
  | 'neat_short';

export interface CharacterLook {
  skin: string;
  hairColor: string;
  hairStyle: HairStyle;
  shirtColor: string;
  innerShirtColor: string;
  pantsColor: string;
  shoeColor: string;
  glasses: boolean;
  bindi: boolean;
  beard: 'none' | 'moustache' | 'full';
  headScale: number;
  shoulderScale: number;
}

/**
 * Subtle, warm character styling for the Deshmukh family roster.
 * Rohan's look (blue open overshirt, pale yellow tee, swept brown hair, full beard)
 * directly echoes the user's reference illustration.
 */
const CHARACTER_LOOKS: Record<string, CharacterLook> = {
  aaji: {
    skin: '#d7a98c',
    hairColor: '#c9c6c1',
    hairStyle: 'silver_bun',
    shirtColor: '#9b3d4a',
    innerShirtColor: '#f0d8a8',
    pantsColor: '#6f2934',
    shoeColor: '#4e3528',
    glasses: true,
    bindi: true,
    beard: 'none',
    headScale: 0.98,
    shoulderScale: 0.96,
  },
  baba: {
    skin: '#cc9b7a',
    hairColor: '#4a4540',
    hairStyle: 'short_grey',
    shirtColor: '#2d6a68',
    innerShirtColor: '#e8e0cf',
    pantsColor: '#2f3640',
    shoeColor: '#3b2b22',
    glasses: true,
    bindi: false,
    beard: 'moustache',
    headScale: 1.0,
    shoulderScale: 1.06,
  },
  aai: {
    skin: '#d4a282',
    hairColor: '#261d19',
    hairStyle: 'dark_bun',
    shirtColor: '#b5544a',
    innerShirtColor: '#f5e6c8',
    pantsColor: '#4c2630',
    shoeColor: '#4a3026',
    glasses: false,
    bindi: true,
    beard: 'none',
    headScale: 0.97,
    shoulderScale: 0.95,
  },
  rohan: {
    skin: '#e0b093',
    hairColor: '#5c3416',
    hairStyle: 'swept_beard',
    shirtColor: '#1f5a8a',
    innerShirtColor: '#f7f18b',
    pantsColor: '#242938',
    shoeColor: '#343a40',
    glasses: false,
    bindi: false,
    beard: 'full',
    headScale: 1.0,
    shoulderScale: 1.05,
  },
  priya: {
    skin: '#d9a788',
    hairColor: '#2a1d17',
    hairStyle: 'wavy_long',
    shirtColor: '#8d4b75',
    innerShirtColor: '#f7efe3',
    pantsColor: '#2c3140',
    shoeColor: '#4a362e',
    glasses: false,
    bindi: false,
    beard: 'none',
    headScale: 0.97,
    shoulderScale: 0.94,
  },
  kaka: {
    skin: '#c89574',
    hairColor: '#2e2520',
    hairStyle: 'side_part',
    shirtColor: '#3d6b4d',
    innerShirtColor: '#ede4d1',
    pantsColor: '#32363d',
    shoeColor: '#3d2c22',
    glasses: false,
    bindi: false,
    beard: 'moustache',
    headScale: 1.0,
    shoulderScale: 1.08,
  },
  kaku: {
    skin: '#d6a688',
    hairColor: '#2b201b',
    hairStyle: 'dark_bun',
    shirtColor: '#c28336',
    innerShirtColor: '#fbf1dc',
    pantsColor: '#5a3a28',
    shoeColor: '#453023',
    glasses: false,
    bindi: true,
    beard: 'none',
    headScale: 0.98,
    shoulderScale: 0.96,
  },
  chintu: {
    skin: '#dda98b',
    hairColor: '#281d18',
    hairStyle: 'neat_short',
    shirtColor: '#2b709c',
    innerShirtColor: '#f6d57a',
    pantsColor: '#2b3446',
    shoeColor: '#374151',
    glasses: false,
    bindi: false,
    beard: 'none',
    headScale: 0.95,
    shoulderScale: 0.88,
  },
};

export function resolveCharacterLook(playerId: string, fallbackColor: string): CharacterLook {
  const known = CHARACTER_LOOKS[playerId];
  if (known) return known;
  return {
    skin: '#d8a688',
    hairColor: '#32231b',
    hairStyle: 'side_part',
    shirtColor: fallbackColor,
    innerShirtColor: '#f5ecd9',
    pantsColor: '#2c313d',
    shoeColor: '#3a2b22',
    glasses: false,
    bindi: false,
    beard: 'none',
    headScale: 1,
    shoulderScale: 1,
  };
}
