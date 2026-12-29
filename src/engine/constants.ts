import type { PlanetName } from '../types';

export interface ZodiacSignDef {
  index: number; // 1-12
  name: string;
  sanskrit: string;
  lord: PlanetName;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  varna: 'Brahmin' | 'Kshatriya' | 'Vaishya' | 'Shudra';
  vashya: 'Chatushpad' | 'Manava' | 'Jalchar' | 'Vanchar' | 'Keeta';
}

export const ZODIAC_SIGNS: ZodiacSignDef[] = [
  { index: 1, name: 'Aries', sanskrit: 'Mesha', lord: 'Mars', element: 'Fire', varna: 'Kshatriya', vashya: 'Chatushpad' },
  { index: 2, name: 'Taurus', sanskrit: 'Vrishabha', lord: 'Venus', element: 'Earth', varna: 'Vaishya', vashya: 'Chatushpad' },
  { index: 3, name: 'Gemini', sanskrit: 'Mithuna', lord: 'Mercury', element: 'Air', varna: 'Shudra', vashya: 'Manava' },
  { index: 4, name: 'Cancer', sanskrit: 'Karka', lord: 'Moon', element: 'Water', varna: 'Brahmin', vashya: 'Jalchar' },
  { index: 5, name: 'Leo', sanskrit: 'Simha', lord: 'Sun', element: 'Fire', varna: 'Kshatriya', vashya: 'Vanchar' },
  { index: 6, name: 'Virgo', sanskrit: 'Kanya', lord: 'Mercury', element: 'Earth', varna: 'Vaishya', vashya: 'Manava' },
  { index: 7, name: 'Libra', sanskrit: 'Tula', lord: 'Venus', element: 'Air', varna: 'Shudra', vashya: 'Manava' },
  { index: 8, name: 'Scorpio', sanskrit: 'Vrishchika', lord: 'Mars', element: 'Water', varna: 'Brahmin', vashya: 'Keeta' },
  { index: 9, name: 'Sagittarius', sanskrit: 'Dhanu', lord: 'Jupiter', element: 'Fire', varna: 'Kshatriya', vashya: 'Manava' },
  { index: 10, name: 'Capricorn', sanskrit: 'Makara', lord: 'Saturn', element: 'Earth', varna: 'Vaishya', vashya: 'Jalchar' },
  { index: 11, name: 'Aquarius', sanskrit: 'Kumbha', lord: 'Saturn', element: 'Air', varna: 'Shudra', vashya: 'Manava' },
  { index: 12, name: 'Pisces', sanskrit: 'Meena', lord: 'Jupiter', element: 'Water', varna: 'Brahmin', vashya: 'Jalchar' },
];

export interface NakshatraDef {
  index: number; // 0-26
  name: string;
  lord: PlanetName;
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  nadi: 'Adi' | 'Madhya' | 'Antya';
  yoni: string;
  yoniGender: 'M' | 'F';
}

export const NAKSHATRAS: NakshatraDef[] = [
  { index: 0, name: 'Ashwini', lord: 'Ketu', gana: 'Deva', nadi: 'Adi', yoni: 'Horse', yoniGender: 'M' },
  { index: 1, name: 'Bharani', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Elephant', yoniGender: 'M' },
  { index: 2, name: 'Krittika', lord: 'Sun', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Sheep', yoniGender: 'F' },
  { index: 3, name: 'Rohini', lord: 'Moon', gana: 'Manushya', nadi: 'Antya', yoni: 'Serpent', yoniGender: 'M' },
  { index: 4, name: 'Mrigashira', lord: 'Mars', gana: 'Deva', nadi: 'Madhya', yoni: 'Serpent', yoniGender: 'F' },
  { index: 5, name: 'Ardra', lord: 'Rahu', gana: 'Manushya', nadi: 'Adi', yoni: 'Dog', yoniGender: 'F' },
  { index: 6, name: 'Punarvasu', lord: 'Jupiter', gana: 'Deva', nadi: 'Adi', yoni: 'Cat', yoniGender: 'F' },
  { index: 7, name: 'Pushya', lord: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 'Sheep', yoniGender: 'M' },
  { index: 8, name: 'Ashlesha', lord: 'Mercury', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Cat', yoniGender: 'M' },
  { index: 9, name: 'Magha', lord: 'Ketu', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Rat', yoniGender: 'M' },
  { index: 10, name: 'Purva Phalguni', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Rat', yoniGender: 'F' },
  { index: 11, name: 'Uttara Phalguni', lord: 'Sun', gana: 'Manushya', nadi: 'Adi', yoni: 'Cow', yoniGender: 'M' },
  { index: 12, name: 'Hasta', lord: 'Moon', gana: 'Deva', nadi: 'Adi', yoni: 'Buffalo', yoniGender: 'F' },
  { index: 13, name: 'Chitra', lord: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Tiger', yoniGender: 'F' },
  { index: 14, name: 'Swati', lord: 'Rahu', gana: 'Deva', nadi: 'Antya', yoni: 'Buffalo', yoniGender: 'M' },
  { index: 15, name: 'Vishakha', lord: 'Jupiter', gana: 'Rakshasa', nadi: 'Antya', yoni: 'Tiger', yoniGender: 'M' },
  { index: 16, name: 'Anuradha', lord: 'Saturn', gana: 'Deva', nadi: 'Madhya', yoni: 'Deer', yoniGender: 'F' },
  { index: 17, name: 'Jyeshtha', lord: 'Mercury', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Deer', yoniGender: 'M' },
  { index: 18, name: 'Mula', lord: 'Ketu', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Dog', yoniGender: 'M' },
  { index: 19, name: 'Purva Ashadha', lord: 'Venus', gana: 'Manushya', nadi: 'Madhya', yoni: 'Monkey', yoniGender: 'M' },
  { index: 20, name: 'Uttara Ashadha', lord: 'Sun', gana: 'Manushya', nadi: 'Antya', yoni: 'Mongoose', yoniGender: 'M' },
  { index: 21, name: 'Shravana', lord: 'Moon', gana: 'Deva', nadi: 'Antya', yoni: 'Monkey', yoniGender: 'F' },
  { index: 22, name: 'Dhanishta', lord: 'Mars', gana: 'Rakshasa', nadi: 'Madhya', yoni: 'Lion', yoniGender: 'F' },
  { index: 23, name: 'Shatabhisha', lord: 'Rahu', gana: 'Rakshasa', nadi: 'Adi', yoni: 'Horse', yoniGender: 'F' },
  { index: 24, name: 'Purva Bhadrapada', lord: 'Jupiter', gana: 'Manushya', nadi: 'Adi', yoni: 'Lion', yoniGender: 'M' },
  { index: 25, name: 'Uttara Bhadrapada', lord: 'Saturn', gana: 'Manushya', nadi: 'Madhya', yoni: 'Cow', yoniGender: 'F' },
  { index: 26, name: 'Revati', lord: 'Mercury', gana: 'Deva', nadi: 'Antya', yoni: 'Elephant', yoniGender: 'F' },
];

export const VIMSHOTTARI_ORDER: { planet: PlanetName; years: number }[] = [
  { planet: 'Ketu', years: 7 },
  { planet: 'Venus', years: 20 },
  { planet: 'Sun', years: 6 },
  { planet: 'Moon', years: 10 },
  { planet: 'Mars', years: 7 },
  { planet: 'Rahu', years: 18 },
  { planet: 'Jupiter', years: 16 },
  { planet: 'Saturn', years: 19 },
  { planet: 'Mercury', years: 17 },
];

export const EXALTATION_SIGN: Record<PlanetName, number> = {
  Sun: 1,     // Aries
  Moon: 2,    // Taurus
  Mars: 10,   // Capricorn
  Mercury: 6, // Virgo
  Jupiter: 4, // Cancer
  Venus: 12,  // Pisces
  Saturn: 7,  // Libra
  Rahu: 2,    // Taurus (traditional Parashari variant; Gemini also cited)
  Ketu: 8,    // Scorpio
};

export const DEBILITATION_SIGN: Record<PlanetName, number> = {
  Sun: 7,     // Libra
  Moon: 8,    // Scorpio
  Mars: 4,    // Cancer
  Mercury: 12,// Pisces
  Jupiter: 10,// Capricorn
  Venus: 6,   // Virgo
  Saturn: 1,  // Aries
  Rahu: 8,    // Scorpio
  Ketu: 2,    // Taurus
};

export const OWN_SIGNS: Record<PlanetName, number[]> = {
  Sun: [5],
  Moon: [4],
  Mars: [1, 8],
  Mercury: [3, 6],
  Jupiter: [9, 12],
  Venus: [2, 7],
  Saturn: [10, 11],
  Rahu: [11],
  Ketu: [8],
};

/**
 * Natural planetary friendship (Naisargika Maitri) per Brihat Parashara Hora Shastra.
 */
export const NATURAL_RELATIONS: Record<
  Exclude<PlanetName, 'Rahu' | 'Ketu'>,
  { friends: PlanetName[]; neutrals: PlanetName[]; enemies: PlanetName[] }
> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

/**
 * Classical combustion orbs (degrees from Sun) per Surya Siddhanta / BPHS.
 */
export const COMBUSTION_ORBS: Partial<Record<PlanetName, { direct: number; retro: number }>> = {
  Moon: { direct: 12, retro: 12 },
  Mars: { direct: 17, retro: 17 },
  Mercury: { direct: 14, retro: 12 },
  Jupiter: { direct: 11, retro: 11 },
  Venus: { direct: 10, retro: 8 },
  Saturn: { direct: 15, retro: 15 },
};
